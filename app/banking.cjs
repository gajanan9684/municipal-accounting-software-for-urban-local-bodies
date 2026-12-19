const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const BANK_OBJECTS=['4821','4822','4823','4830'];
function required(value,label,max=200){if(typeof value!=='string'||!value.trim()||value.length>max)throw Error(label+' is required and must fit '+max+' characters.');return value.trim();}
function date(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||'')||new Date(value+'T12:00:00Z').toISOString().slice(0,10)!==value)throw Error('Choose a valid opening date.');return value;}
function init(store){
 const db=store.db;
 if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='bank_accounts'").get()&&db.prepare('SELECT count(*) n FROM users').get().n){const folder=path.join(store.dir,'backups');fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'before-bank-upgrade-'+Date.now()+'.sqlite'),store.snapshot());}
 db.exec(`CREATE TABLE IF NOT EXISTS bank_accounts(
 id TEXT PRIMARY KEY,bank_code TEXT NOT NULL UNIQUE,bank_name TEXT NOT NULL,branch TEXT NOT NULL,
 account_name TEXT NOT NULL,account_number TEXT NOT NULL,ifsc TEXT NOT NULL,account_type TEXT NOT NULL,
 fund TEXT NOT NULL,ledger_code TEXT NOT NULL REFERENCES heads(code),purpose TEXT NOT NULL,
 approval_reference TEXT NOT NULL,maximum_balance INTEGER,operating_instructions TEXT NOT NULL,
 opening_date TEXT NOT NULL,opening_balance INTEGER NOT NULL,opening_reference TEXT NOT NULL,
 opening_contra TEXT,opening_journal_id TEXT REFERENCES journals(id),created_by TEXT NOT NULL,created_at TEXT NOT NULL,
 UNIQUE(ifsc,account_number));`);
 db.exec(`CREATE TABLE IF NOT EXISTS cheque_series(
 id TEXT PRIMARY KEY,bank_account_id TEXT NOT NULL REFERENCES bank_accounts(id),
 prefix TEXT NOT NULL DEFAULT '',start_number INTEGER NOT NULL,end_number INTEGER NOT NULL,
 created_by TEXT NOT NULL,created_at TEXT NOT NULL,
 CHECK(start_number>=0 AND end_number>=start_number),UNIQUE(bank_account_id,prefix,start_number,end_number));`);
 if(!db.prepare('PRAGMA table_info(lines)').all().some(c=>c.name==='bank_account_id'))db.exec('ALTER TABLE lines ADD COLUMN bank_account_id TEXT REFERENCES bank_accounts(id)');
 db.exec('CREATE INDEX IF NOT EXISTS lines_bank_account ON lines(bank_account_id,journal_id)');
}
const methods={
 bankAccount(id){return this.db.prepare('SELECT * FROM bank_accounts WHERE id=?').get(id);},
 chequeSeries(bankId){return this.db.prepare('SELECT * FROM cheque_series WHERE bank_account_id=? ORDER BY prefix,start_number').all(bankId);},
 usedChequeNumbers(bankId,excludeVoucherId=null){const used=new Set();
  for(const v of this.docs('vouchers')){
   const items=(v.cancellations||[]).map(c=>c.payment);
   if(v.id!==excludeVoucherId)items.push(v.payment);
   for(const p of items)if(p?.mode==='Bank'&&p.bankAccountId===bankId)used.add(String(p.reference));
  }
  return used;
 },
 availableChequeNumbers(bankId,excludeVoucherId=null){const used=this.usedChequeNumbers(bankId,excludeVoucherId),out=[];for(const s of this.chequeSeries(bankId)){const limit=Math.min(s.end_number,s.start_number+4999);for(let n=s.start_number;n<=limit;n++){const ref=`${s.prefix||''}${n}`;if(!used.has(ref))out.push(ref);}}return out;},
 validateChequeNumber(bankId,reference,excludeVoucherId=null){const ref=String(reference||'').trim();if(!/^\d{1,20}$/.test(ref))throw Error('Select a valid cheque number from the registered cheque series.');const n=Number(ref),series=this.chequeSeries(bankId).find(s=>!s.prefix&&n>=s.start_number&&n<=s.end_number);if(!series)throw Error('This cheque number is outside the registered series for the selected bank account.');if([...this.usedChequeNumbers(bankId,excludeVoucherId)].some(x=>Number(x)===n))throw Error('This cheque number has already been used. Select an available cheque number.');return ref;},
 addChequeSeries(actor,p){
  if(!['cashier','chief','accounts'].includes(actor.role))throw Error('Cashier, Accounts Officer or Chief Officer access required.');
  const bank=this.bankAccount(p.bankAccountId);if(!bank)throw Error('Choose a registered council bank account.');
  const prefix=String(p.prefix||'').trim().slice(0,20);if(prefix)throw Error('Cheque series must use numeric cheque numbers without a prefix.');
  const start=Number(p.startNumber),end=Number(p.endNumber);if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<1||end<start||end-start>100000)throw Error('Enter a valid cheque number series (maximum 100,001 numbers).');
  if(this.db.prepare('SELECT 1 FROM cheque_series WHERE bank_account_id=? AND NOT(end_number<? OR start_number>?)').get(bank.id,start,end))throw Error('This cheque series overlaps an existing series for the bank account.');
  const id=crypto.randomUUID(),at=new Date().toISOString();this.db.prepare('INSERT INTO cheque_series(id,bank_account_id,prefix,start_number,end_number,created_by,created_at) VALUES(?,?,?,?,?,?,?)').run(id,bank.id,prefix,start,end,actor.id,at);this.audit(actor,'cheque.series.added',id,null,{bankAccountId:bank.id,startNumber:start,endNumber:end});return {id};
 },
 bankBalance(id,asOf){return this.db.prepare('SELECT coalesce(sum(l.debit-l.credit),0) n FROM lines l JOIN journals j ON j.id=l.journal_id WHERE l.bank_account_id=? AND j.date<=?').get(id,asOf).n;},
 bankAccounts(asOf){return this.db.prepare('SELECT * FROM bank_accounts ORDER BY CAST(bank_code AS INTEGER),bank_code').all().map(b=>({...b,balance:this.bankBalance(b.id,asOf),chequeSeries:this.chequeSeries(b.id).map(s=>({...s,available:this.availableChequeNumbers(b.id)}))}));},
 validateBankLines(p){for(const l of p.lines){
  if(l.bank_account_id){const b=this.bankAccount(l.bank_account_id);if(!b||b.ledger_code!==l.code||b.fund!==p.fund)throw Error('The selected bank account must match the ledger head and fund.');if(p.date<b.opening_date)throw Error('Bank entries cannot predate the account opening balance.');}
  else if(BANK_OBJECTS.includes(l.code.slice(3))&&this.db.prepare('SELECT id FROM bank_accounts WHERE ledger_code=? AND fund=? LIMIT 1').get(l.code,p.fund))throw Error('Select the individual council bank account for this bank ledger line.');
 }},
 addBankAccount(actor,p){
  if(!['chief','accounts'].includes(actor.role))throw Error('Only the Chief Officer or Accounts Officer can register bank accounts.');
  const {domain,today}=require('./database.cjs');
  const bank_name=required(p.bankName,'Bank name',120),branch=required(p.branch,'Branch',120),account_name=required(p.accountName,'Council account name',150),account_number=required(p.accountNumber,'Bank account number',34),ifsc=required(p.ifsc,'IFSC',11).toUpperCase();
  if(!/^\d{3,34}$/.test(account_number))throw Error('Enter the bank account number as 3–34 digits, keeping leading zeroes.');
  if(!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc))throw Error('Enter a valid 11-character IFSC.');
  if(!['Savings','Current','Cash Credit / Overdraft'].includes(p.accountType))throw Error('Choose an account type.');
  if(!domain.FUNDS.includes(p.fund))throw Error('Choose a prescribed fund.');
  if(p.schemeId)this.requireScheme(p.schemeId,p.fund);
  const head=this.db.prepare('SELECT * FROM heads WHERE code=? AND verified=1').get(p.ledgerCode);
  if(!head||!BANK_OBJECTS.includes(head.code.slice(3)))throw Error('Choose a verified bank account head from the chart.');
  const opening_date=date(p.openingDate);if(opening_date>today()||this.getMeta('closed:'+domain.fy(opening_date)))throw Error('Opening date cannot be in the future or a closed financial year.');
  if(!Number.isSafeInteger(p.openingBalance)||p.openingBalance<0||p.openingBalance>1e12||!['debit','credit'].includes(p.balanceSide))throw Error('Enter a valid opening balance and debit / credit side.');
  const opening_balance=p.openingBalance*(p.balanceSide==='credit'?-1:1),opening_contra=p.openingContra||null;
  if(opening_balance){const contra=this.db.prepare('SELECT * FROM heads WHERE code=? AND verified=1').get(opening_contra);if(!contra||!['3','4'].includes(contra.code[3])||contra.code.slice(3,5)==='48')throw Error('Select the verified balance-sheet counterpart from the approved opening balances; a bank or income/expense head cannot be the counterpart.');}
  if(this.db.prepare('SELECT id FROM bank_accounts WHERE ifsc=? AND account_number=?').get(ifsc,account_number))throw Error('This bank account is already registered.');
  const next=Number(this.db.prepare('SELECT coalesce(max(CAST(bank_code AS INTEGER)),0)+1 n FROM bank_accounts').get().n),bank_code=String(p.bankCode||next).trim();
  if(!/^[1-9]\d{0,7}$/.test(bank_code))throw Error('Council bank code must be 1–8 digits without leading zeroes.');
  if(this.db.prepare('SELECT id FROM bank_accounts WHERE bank_code=?').get(bank_code))throw Error('This council bank code is already in use.');
  const purpose=required(p.purpose,'Fund / scheme / account purpose',250),approval_reference=required(p.approvalReference,'Opening approval / resolution reference',250),opening_reference=required(p.openingReference,'Opening balance verification reference',250),operating_instructions=String(p.operatingInstructions||'').trim();if(operating_instructions.length>1000)throw Error('Operating instructions are too long.');
  let maximum_balance=null;if(p.maximumBalance!==undefined&&p.maximumBalance!==null&&p.maximumBalance!==''){if(!Number.isSafeInteger(p.maximumBalance)||p.maximumBalance<0||p.maximumBalance>1e12)throw Error('Enter a valid maximum balance.');maximum_balance=p.maximumBalance;}
  const id=crypto.randomUUID(),created_at=new Date().toISOString();
  this.db.prepare(`INSERT INTO bank_accounts(id,bank_code,bank_name,branch,account_name,account_number,ifsc,account_type,fund,ledger_code,purpose,approval_reference,maximum_balance,operating_instructions,opening_date,opening_balance,opening_reference,opening_contra,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id,bank_code,bank_name,branch,account_name,account_number,ifsc,p.accountType,p.fund,p.ledgerCode,purpose,approval_reference,maximum_balance,operating_instructions,opening_date,opening_balance,opening_reference,opening_contra,actor.id,created_at);
  if(opening_balance){const amount=Math.abs(opening_balance),journal=this.post(actor,{date:opening_date,fund:p.fund,department:'All departments',narrative:`Opening bank balance: ${bank_name} / ${bank_code}; ${opening_reference}`,source:'bank.opening:'+id,lines:[{code:p.ledgerCode,debit:opening_balance>0?amount:0,credit:opening_balance<0?amount:0,bank_account_id:id},{code:opening_contra,debit:opening_balance<0?amount:0,credit:opening_balance>0?amount:0}]});this.db.prepare('UPDATE bank_accounts SET opening_journal_id=? WHERE id=?').run(journal.id,id);}
  if(p.schemeId){const scheme=this.scheme(p.schemeId);this.setSchemeBanks(scheme.id,[...scheme.bankIds,id]);this.audit(actor,'scheme.bank.linked',scheme.id,scheme.bankIds,[...scheme.bankIds,id]);}
  const result=this.bankAccount(id);this.audit(actor,'bank.account.added',id,null,result);return result;
 }
};
module.exports={init,methods,BANK_OBJECTS};

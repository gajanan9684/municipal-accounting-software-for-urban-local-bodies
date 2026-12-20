const {DatabaseSync}=require('node:sqlite');
const {BUDGET_PARTS, acceptsObject, expenditureBudget} = require('./budget-parts.cjs');
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {modules,roles}=require('./modules.cjs');
const domain=require('./payment-domain.cjs');
const {FUNCTION_CODES}=require('./function-codes.cjs');
const {OBJECT_CODES}=require('./object-codes.cjs');
const BASE_FUNCTIONS=structuredClone(domain.FUNCTIONS),BASE_OBJECTS=structuredClone(domain.OBJECTS);
// Until Appendix IB is loaded, do not manufacture a Cartesian product of
// every IA function with unrelated object codes. Keep only the operational
// administrative ledgers needed by the existing payroll/bank workflows.
const SEED_FUNCTIONS=BASE_FUNCTIONS.filter(([code])=>['030','040'].includes(code));
const CAPITAL=[['4110','Lands',125],['4120','Buildings and Premises',125],['4131','Bridges',125],['4132','Gutters and Nallahs',125],['4133','Roads and Foot Paths',125],['4134','Water Supply System',125],['4135','Sewerage System',125],['4136','Toilets',125],['4140','Plant and Machinery',125],['4150','Electrical Installations',125],['4151','Generator Plant',125],['4152','Centralised A.C. Plant',125],['4153','Elevators',125],['4154','Street Lighting',125],['4155','Traffic Signals',125]];
for(const row of CAPITAL)if(!domain.OBJECTS.some(x=>x[0]===row[0]))domain.OBJECTS.push(row);
const uid=()=>crypto.randomUUID(),now=()=>new Date().toISOString(),today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
function text(x,max=500){if(typeof x!=='string'||!x.trim()||x.length>max)throw Error('Required text is missing or too long.');return x.trim();}
function paymentSource(v){
 const count=v.cancellations?.length||0;
 return 'voucher-payment:'+v.id+(count?':'+count:'');
}
function money(x){if(!Number.isSafeInteger(x)||x<0||x>1e12)throw Error('Invalid amount (integer paise required).');return x;}
function hash(password,salt=crypto.randomBytes(16).toString('hex')){return salt+':'+crypto.scryptSync(password,salt,64).toString('hex');}
function passwordOK(password,encoded){const [salt,value]=String(encoded).split(':');if(!salt||!value)return false;const actual=hash(password,salt).split(':')[1];return crypto.timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(value,'hex'));}
class CouncilDB{
 constructor(directory){this.dir=directory;fs.mkdirSync(directory,{recursive:true});this.db=new DatabaseSync(path.join(directory,'council.sqlite'));this.db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,username TEXT UNIQUE COLLATE NOCASE,name TEXT NOT NULL,role TEXT NOT NULL,department TEXT NOT NULL,password TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS departments(name TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS heads(code TEXT PRIMARY KEY CHECK(length(code)=7),name TEXT NOT NULL,source TEXT NOT NULL,verified INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS function_codes(code TEXT PRIMARY KEY CHECK(length(code)=3),name TEXT NOT NULL,source TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS object_codes(code TEXT PRIMARY KEY CHECK(length(code)=4),category TEXT NOT NULL,name TEXT NOT NULL,source TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY,bucket TEXT NOT NULL,department TEXT NOT NULL,payload TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS journals(id TEXT PRIMARY KEY,number TEXT UNIQUE,date TEXT NOT NULL,fund TEXT NOT NULL,department TEXT NOT NULL,narrative TEXT NOT NULL,source TEXT UNIQUE,reversed_by TEXT,created_by TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS lines(id INTEGER PRIMARY KEY,journal_id TEXT REFERENCES journals(id),code TEXT REFERENCES heads(code),debit INTEGER NOT NULL CHECK(debit>=0),credit INTEGER NOT NULL CHECK(credit>=0),CHECK((debit>0 AND credit=0) OR (credit>0 AND debit=0)));
 CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY,at TEXT NOT NULL,actor TEXT NOT NULL,action TEXT NOT NULL,entity TEXT NOT NULL,before_json TEXT,after_json TEXT,previous_hash TEXT NOT NULL,hash TEXT NOT NULL);
 CREATE TRIGGER IF NOT EXISTS protect_lines_update BEFORE UPDATE ON lines BEGIN SELECT RAISE(ABORT,'Posted ledger lines are immutable');END;
 CREATE TRIGGER IF NOT EXISTS protect_lines_delete BEFORE DELETE ON lines BEGIN SELECT RAISE(ABORT,'Posted ledger lines cannot be deleted');END;
 CREATE TRIGGER IF NOT EXISTS protect_audit_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'Audit history is immutable');END;
 CREATE TRIGGER IF NOT EXISTS protect_audit_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'Audit history cannot be deleted');END;`);
 for(const [name,type] of [['recovery_question','TEXT'],['recovery_answer','TEXT'],['mobile','TEXT'],['email','TEXT']]){try{this.db.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`)}catch(e){if(!String(e.message).includes('duplicate column'))throw e;}}
 require('./banking.cjs').init(this);
 require('./schemes.cjs').init(this);
 this.db.exec('BEGIN IMMEDIATE');
 try {
   this.seedFunctionCodes();
   this.seedObjectCodes();
   require('./payroll.cjs').seedObjectCodes(this);
   this.seedHeads();
   this.seedBankHeads();
   this.ensureObjectHeads();
   this.db.exec('COMMIT');
 } catch (error) {
   this.db.exec('ROLLBACK');
   throw error;
 }
 require('./payroll.cjs').init(this);
 if(!this.getMeta('settings'))this.setMeta('settings',{name:'Municipal Council',delegation:'',softwareAuthority:'',languageOrder:''});
 for(const d of domain.emptyState().departments)this.db.prepare('INSERT OR IGNORE INTO departments VALUES (?)').run(d);
 }
 seedFunctionCodes(){const ins=this.db.prepare('INSERT INTO function_codes(code,name,source,active) VALUES (?,?,?,1) ON CONFLICT(code) DO UPDATE SET name=excluded.name,source=excluded.source,active=1');for(const x of FUNCTION_CODES)ins.run(x.code,x.name,x.source);}
 seedObjectCodes(){const ins=this.db.prepare('INSERT INTO object_codes(code,category,name,source,active) VALUES (?,?,?,?,1) ON CONFLICT(code) DO UPDATE SET category=excluded.category,name=excluded.name,source=excluded.source,active=1');for(const x of OBJECT_CODES)ins.run(x.code,x.category,x.name,x.source);}
 ensureObjectHeads() {
   this.db.exec(`INSERT OR IGNORE INTO heads(code,name,source,verified)
     SELECT f.code || o.code, f.name || ' / ' || o.name, o.source, 1
     FROM function_codes f CROSS JOIN object_codes o
     WHERE f.active=1 AND o.active=1`);
 }
 validateFunctionCode(code){if(!/^\d{3}$/.test(String(code))||!this.db.prepare('SELECT code FROM function_codes WHERE code=? AND active=1').get(String(code)))throw Error('Select a valid Appendix IA function code.');}
 getMeta(k){const x=this.db.prepare('SELECT value FROM meta WHERE key=?').get(k);return x?JSON.parse(x.value):null;}
 seedBankHeads(){const ins=this.db.prepare('INSERT OR IGNORE INTO heads VALUES (?,?,?,1)');for(const [f,n,p] of SEED_FUNCTIONS)for(const [code,name]of [['4821','Cash at Nationalised Bank'],['4822','Cash at Co-operative Bank'],['4823','Cash at Scheduled Bank'],['4830','Cash in Post Office Account']])ins.run(f+code,n+' / '+name,`Appendix IA PDF p.${p}; IB PDF p.131`);}
 authorisePaymentHead(code){const h=this.db.prepare('SELECT * FROM heads WHERE code=? AND verified=1').get(code);if(!h)throw Error('The payment / budget head must be source-verified first.');const f=code.slice(0,3),o=code.slice(3);if(!domain.FUNCTIONS.some(x=>x[0]===f))domain.FUNCTIONS.push([f,h.name,0]);if((o.startsWith('2')||o.startsWith('41')||o.startsWith('42'))&&!domain.OBJECTS.some(x=>x[0]===o))domain.OBJECTS.push([o,h.name,0]);return h;}
 setMeta(k,v){this.db.prepare('INSERT INTO meta VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,JSON.stringify(v));}
 seedHeads(){const objects=[...BASE_OBJECTS,...CAPITAL,...domain.RECOVERIES,['3630','Bills passed for payment but not paid',122],['3640','Bills received but not passed for payment',122],['4110','Lands',125],['4120','Buildings and Premises',125],['4133','Roads and Foot Paths',125],['4140','Plant and Machinery',125],['4510','Stores',129],['4610','Receivable for Tax Revenue',129],['4630','Grants Receivable',130],['4640','Receivable for Rental Income',130],['4650','Receivable from Fees and User Charges',130],['4710','Loans and Advances to Employees',130],['4730','Advances to Contractors',130],['4750','Temporary Advance',130],['4810','Cash in Hand',130]];const ins=this.db.prepare('INSERT OR IGNORE INTO heads VALUES (?,?,?,1)');for(const [f,fn,fp]of SEED_FUNCTIONS)for(const [o,on,op]of objects)ins.run(f+o,fn+' / '+on,`Appendix IA PDF p.${fp}; IB PDF p.${op}`);}
 audit(actor,action,entity,before,after){const prev=this.db.prepare('SELECT hash FROM audit ORDER BY seq DESC LIMIT 1').get()?.hash||'GENESIS',at=now(),a=JSON.stringify(before??null),b=JSON.stringify(after??null),raw=JSON.stringify([at,actor.id||actor,action,entity,a,b,prev]),h=crypto.createHash('sha256').update(raw).digest('hex');this.db.prepare('INSERT INTO audit(at,actor,action,entity,before_json,after_json,previous_hash,hash)VALUES(?,?,?,?,?,?,?,?)').run(at,actor.id||actor,action,entity,a,b,prev,h);}
 transaction(fn){this.db.exec('BEGIN IMMEDIATE');let result;try{result=fn();this.db.exec('COMMIT');}catch(e){if(this.db.isTransaction)this.db.exec('ROLLBACK');throw e;}try{this.dailyBackup();this.backupError=null;}catch(e){this.backupError=e.message;}return result;}
 snapshot(){const folder=fs.mkdtempSync(path.join(this.dir,'.snapshot-'));try{const file=path.join(folder,'snapshot.sqlite');this.db.prepare('VACUUM INTO ?').run(file);return fs.readFileSync(file);}finally{fs.rmSync(folder,{recursive:true,force:true});}}
 dailyBackup(){const d=path.join(this.dir,'backups');fs.mkdirSync(d,{recursive:true});const filename=path.join(d,`${today()}.sqlite`),temp=filename+'.tmp';fs.writeFileSync(temp,this.snapshot());fs.renameSync(temp,filename);}
 setup(p){return this.transaction(()=>{if(this.db.prepare('SELECT count(*) n FROM users').get().n)throw Error('Council already configured.');this.newUser({id:'SETUP',role:'chief'}, {...p,role:'chief',department:'All departments'});this.setMeta('settings',{...this.getMeta('settings'),name:text(p.council,100)});});}
 newUser(actor,p){if(actor.role!=='chief')throw Error('Chief Officer access required.');if(!roles[p.role])throw Error('Invalid officer designation.');if(typeof p.password!=='string'||p.password.length<12||p.password.length>200)throw Error('Use a password of 12–200 characters.');if(!/^[a-zA-Z0-9._-]{3,60}$/.test(p.username))throw Error('Username must have 3–60 letters, digits, dots, underscores or hyphens.');if(p.role==='hod'&&!this.db.prepare('SELECT name FROM departments WHERE name=?').get(p.department))throw Error('Choose a department.');const id=uid();this.db.prepare('INSERT INTO users(id,username,name,role,department,password)VALUES(?,?,?,?,?,?)').run(id,p.username,text(p.name,100),p.role,p.role==='hod'?p.department:'All departments',hash(p.password));this.audit(actor,'user.created',id,null,{username:p.username,name:p.name,role:p.role,department:p.department});return id;}
 login(username,password){const user=this.db.prepare('SELECT * FROM users WHERE username=? COLLATE NOCASE AND active=1').get(username);if(!user||!passwordOK(password,user.password))throw Error('Invalid username or password.');const token=crypto.randomBytes(32).toString('hex');this.db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(crypto.createHash('sha256').update(token).digest('hex'),user.id,Date.now()+12*3600000);this.audit(user,'login',user.id,null,null);return token;}
 authenticate(token){if(!token)return null;const h=crypto.createHash('sha256').update(token).digest('hex');return this.db.prepare('SELECT u.id,u.username,u.name,u.role,u.department,u.active,u.mobile,u.email,u.recovery_question FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>? AND u.active=1').get(h,Date.now())||null;}
 logout(token){this.db.prepare('DELETE FROM sessions WHERE token=?').run(crypto.createHash('sha256').update(token||'').digest('hex'));}
 userList(){return this.db.prepare('SELECT id,username,name,role,department,active FROM users ORDER BY name').all();}
 setRecovery(actor,p){if(typeof p.question!=='string'||p.question.trim().length<8||p.question.length>300)throw Error('Recovery question must be 8–300 characters.');if(typeof p.answer!=='string'||p.answer.trim().length<3||p.answer.length>200)throw Error('Recovery answer must be 3–200 characters.');const u=this.db.prepare('SELECT password FROM users WHERE id=?').get(actor.id);if(!u||!passwordOK(p.current||'',u.password))throw Error('Current password is incorrect.');this.db.prepare('UPDATE users SET recovery_question=?,recovery_answer=? WHERE id=?').run(p.question.trim(),hash(p.answer.trim().toLowerCase()),actor.id);this.audit(actor,'user.recovery.updated',actor.id,null,{question:p.question.trim()});}
 chiefReset(actor,p){if(actor.role!=='chief')throw Error('Chief Officer access required.');if(typeof p.password!=='string'||p.password.length<12||p.password.length>200)throw Error('Use a password of 12–200 characters.');const user=this.db.prepare('SELECT id,username FROM users WHERE id=? AND active=1').get(p.id);if(!user)throw Error('Officer account not found.');this.db.prepare('UPDATE users SET password=? WHERE id=?').run(hash(p.password),user.id);this.db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);this.audit(actor,'user.password.reset',user.id,null,{username:user.username});}
 recoverPassword(p){const u=this.db.prepare('SELECT * FROM users WHERE username=? COLLATE NOCASE AND active=1').get(String(p.username||''));if(!u||!u.recovery_question||!u.recovery_answer)throw Error('No recovery question is configured for this officer. Ask the Chief Officer to reset the password.');if(!passwordOK(String(p.answer||'').trim().toLowerCase(),u.recovery_answer))throw Error('Recovery answer is incorrect.');if(typeof p.next!=='string'||p.next.length<12||p.next.length>200)throw Error('Use a password of 12–200 characters.');this.db.prepare('UPDATE users SET password=? WHERE id=?').run(hash(p.next),u.id);this.db.prepare('DELETE FROM sessions WHERE user_id=?').run(u.id);this.audit({id:u.id},'user.password.recovered',u.id,null,{username:u.username});return true;}
 updateProfile(actor,p){if(typeof p.mobile!=='string'||p.mobile.length>30||typeof p.email!=='string'||p.email.length>160)throw Error('Enter valid mobile and email details.');if(typeof p.current!=='string'||!passwordOK(p.current,this.db.prepare('SELECT password FROM users WHERE id=?').get(actor.id).password))throw Error('Current password is incorrect.');this.db.prepare('UPDATE users SET mobile=?,email=? WHERE id=?').run(p.mobile.trim(),p.email.trim(),actor.id);this.audit(actor,'user.profile.updated',actor.id,null,{mobile:p.mobile.trim(),email:p.email.trim()});}
 docs(bucket,actor){let rows=this.db.prepare('SELECT * FROM documents WHERE bucket=?').all(bucket);if(actor?.role==='hod')rows=rows.filter(x=>x.department===actor.department);return rows.map(x=>({...JSON.parse(x.payload),revision:x.revision}));}
 put(bucket,value){this.db.prepare('INSERT INTO documents(id,bucket,department,payload)VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=documents.revision+1').run(value.id,bucket,value.department||'All departments',JSON.stringify(value));}
 paymentState(){const members=this.userList().map(u=>({...u,email:u.username,active:!!u.active}));return {settings:this.getMeta('settings'),members,departments:this.db.prepare('SELECT name FROM departments ORDER BY name').all().map(x=>x.name),bills:this.docs('bills'),budgets:this.docs('budgets'),payrollHolds:this.payrollHolds(),vouchers:this.docs('vouchers'),events:[]};}
 post(actor,p){if(!['chief','accounts','cashier'].includes(actor.role))throw Error('Accounts or Cashier posting access required.');domain.fy(p.date);if(p.date>today()&&!(p.system&&p.payrollPeriod===today().slice(0,7)&&p.date===require('./payroll.cjs').monthInfo(p.payrollPeriod).end&&(p.source?.startsWith('payroll-accrual:')||p.payrollReversal)))throw Error('Future ledger dates are not allowed.');if(this.getMeta('closed:'+domain.fy(p.date)))throw Error('This financial year is closed.');if(!domain.FUNDS.includes(p.fund))throw Error('Choose a prescribed fund.');if(!Array.isArray(p.lines)||p.lines.length<2||p.lines.length>(p.system&&p.payrollPeriod?10000:100))throw Error('Invalid journal line count.');let dr=0,cr=0;for(const l of p.lines){money(l.debit);money(l.credit);if(!(l.debit>0&&l.credit===0||l.credit>0&&l.debit===0))throw Error('Each line must contain one debit or one credit.');if(!this.db.prepare('SELECT code FROM heads WHERE code=? AND verified=1').get(l.code))throw Error('Only source-verified account heads can be posted.');dr+=l.debit;cr+=l.credit;}if(dr!==cr||!dr)throw Error('Debits and credits must balance exactly in paise.');this.validateBankLines(p);this.validateSchemeJournal(p);if(!p.system&&!p.source?.startsWith('reversal:'))this.assertCashAvailable(p);if(actor.role==='cashier'&&!p.system)throw Error('Cashier posts through the approved payment / receipt process.');const id=uid(),number='JV-'+domain.fy(p.date)+'/'+String(this.db.prepare('SELECT count(*) n FROM journals WHERE date>=? AND date<=?').get(domain.fy(p.date).slice(0,4)+'-04-01',String(Number(domain.fy(p.date).slice(0,4))+1)+'-03-31').n+1).padStart(6,'0');this.db.prepare('INSERT INTO journals(id,number,date,fund,department,narrative,source,created_by,scheme_id)VALUES(?,?,?,?,?,?,?,?,?)').run(id,number,p.date,p.fund,p.department||'All departments',text(p.narrative,1000),p.source||null,actor.id,p.schemeId||null);const ins=this.db.prepare('INSERT INTO lines(journal_id,code,debit,credit,bank_account_id)VALUES(?,?,?,?,?)');for(const l of p.lines)ins.run(id,l.code,l.debit,l.credit,l.bank_account_id||null);this.audit(actor,'journal.posted',id,null,{number,...p});return {id,number};}
 reverse(actor,p,payrollInternal=false,voucherInternal=false,grantInternal=false){if(actor.role!=='chief')throw Error('Chief Officer authorisation is required to reverse a posted entry.');text(p.reason);const j=this.db.prepare('SELECT * FROM journals WHERE id=?').get(p.id);if(!j||j.reversed_by)throw Error('Journal not found or already reversed.');if((p.date||today())<j.date)throw Error('Reversal cannot predate the original journal.');
 if(j.source?.startsWith('grant-correction:')&&!grantInternal)throw Error('Use grant correction for a replacement receipt.');
 if(j.source?.startsWith('reversal:'))throw Error('Reversal journals cannot be reversed independently.');
 if(j.source?.startsWith('voucher-')&&!voucherInternal)throw Error('Use the voucher return or payment cancellation workflow.');
 if(j.source?.startsWith('payroll-')&&!payrollInternal)throw Error('Return the salary bill through its payroll workflow; salary entries cannot be reversed independently.');const lines=this.db.prepare('SELECT code,credit AS debit,debit AS credit,bank_account_id FROM lines WHERE journal_id=?').all(j.id),rev=this.post(actor,{date:p.date||today(),fund:j.fund,department:j.department,narrative:`REVERSAL of ${j.number}: ${p.reason}`,source:'reversal:'+j.id,schemeId:j.scheme_id,allowInactiveScheme:true,system:payrollInternal,payrollPeriod:payrollInternal?j.date.slice(0,7):null,payrollReversal:payrollInternal,lines});this.db.prepare('UPDATE journals SET reversed_by=? WHERE id=?').run(rev.id,j.id);return rev;}
 record(actor,p,editing=null){if(p.module==='payroll'&&!this.payrollCanManage(actor))throw Error('General Administration payroll access required.');const mod=modules.find(m=>m.key===p.module),kind=mod?.kinds.find(k=>k.key===p.kind);if(!mod||!kind||!['chief',...mod.writers].includes(actor.role))throw Error('This record type is not available for your designation.');let value={};for(const field of kind.fields){let v=p.values[field.key];if(field.required&&(v===undefined||v===null||v===''))throw Error(`${field.label} is required.`);if(v===undefined||v===null||v===''){value[field.key]='';continue;}if(field.type==='money')v=money(v);else if(field.type==='signedmoney'){if(!Number.isSafeInteger(v))throw Error('Enter a signed paise amount.');}else if(field.type==='number'){if(!Number.isFinite(v)||v<0)throw Error(`Invalid ${field.label}`);}else{v=text(String(v),field.type==='textarea'?20000:500);if(field.type==='date')domain.fy(v);if(field.options&&!field.options.includes(v))throw Error('Invalid choice.');}value[field.key]=v;}
 if(value.date>today()||this.getMeta('closed:'+domain.fy(value.date)))throw Error('Date is in the future or a closed financial year.');
 this.inheritRecordScheme({...p,department:actor.role==='hod'?actor.department:p.department},value);
 const records=this.docs('records').filter(r=>r.id!==editing?.id);if(records.some(r=>r.module===p.module&&r.kind===p.kind&&r.values.reference===value.reference))throw Error('This reference is already registered.');
 if(p.module==='payroll'&&p.kind==='salary'){if(value.deductions>value.amount)throw Error('Salary deductions exceed gross.');value.net=Math.round((value.amount-value.deductions)/100)*100;}
 if(p.module==='nontax'&&p.kind==='meter'&&value.current<value.previous)throw Error('Current meter reading is below previous reading.');
 if(p.module==='receipts'&&p.kind==='receipt'&&value.demandId){const demand=records.find(r=>r.id===value.demandId&&['tax','nontax'].includes(r.module)&&r.kind==='demand');if(!demand||demand.fund!==p.fund)throw Error('Choose a demand in the same fund.');const collected=records.filter(r=>r.module==='receipts'&&r.kind==='receipt'&&r.values.demandId===value.demandId).reduce((n,r)=>n+r.values.amount,0);if(collected+value.amount>demand.values.amount)throw Error('Receipt exceeds the outstanding demand.');}
 if(p.module==='bank'&&p.kind==='reconciliation'){const bank=this.bankAccount(value.bankAccount);if(!bank||bank.fund!==p.fund)throw Error('Choose a registered council bank account in the same fund.');if(value.date<bank.opening_date)throw Error('Reconciliation cannot predate the bank opening balance.');value.bankName=bank.bank_name;value.bankCode=bank.bank_code;value.bookBalance=this.bankBalance(bank.id,value.date);value.adjustedStatement=value.statement-value.unpresented+value.uncleared+value.other;value.difference=value.bookBalance-value.adjustedStatement;value.reconciliationStatus=value.difference===0?'reconciled':'unresolved difference';}
 if(p.module==='grants'&&p.kind==='receipt'){if(!value.bankAccount)throw Error('Select the bank account into which the grant was received.');const bank=this.bankAccount(value.bankAccount);if(!bank||bank.fund!==p.fund)throw Error('Choose a registered council bank account in the same fund.');value.bankName=bank.bank_name;value.bankCode=bank.bank_code;}
 if(p.module==='works'&&p.kind==='workorder'&&value.amount>value.estimate)throw Error('Work order exceeds its recorded estimate.');
 if(p.module==='loans'&&p.kind==='repayment'&&value.principal+value.interest!==value.amount)throw Error('Principal plus interest must equal the repayment.');
 const relations={grants:{receipt:'sanction',utilisation:'sanction'},loans:{repayment:'borrowing'},advances:{refund:'deposit',adjustment:'advance'}};
 const expected=relations[p.module]?.[p.kind];if(expected){const parent=records.find(r=>r.id===value.parentId&&r.module===p.module&&r.kind===expected);if(!parent||parent.fund!==p.fund)throw Error('Choose the correct source record in the same fund.');const total=records.filter(r=>r.module===p.module&&r.kind===p.kind&&r.values.parentId===value.parentId).reduce((n,r)=>n+(p.kind==='repayment'?r.values.principal:r.values.amount),0),part=p.kind==='repayment'?value.principal:value.amount;if(total+part>parent.values.amount)throw Error('This exceeds the available source amount / principal.');}
 if(p.module==='stores'&&['receipt','issue'].includes(p.kind)){if(value.quantity<=0)throw Error('Quantity must be positive.');const balance=records.filter(r=>r.module==='stores'&&r.values.item===value.item&&r.fund===p.fund).reduce((n,r)=>n+(r.kind==='receipt'?r.values.quantity:r.kind==='issue'?-r.values.quantity:0),0);if(p.kind==='issue'&&value.quantity>balance)throw Error('Stock issue exceeds quantity on hand.');}
 if(p.module==='registers'){if(!Number.isInteger(Number(value.form))||Number(value.form)<1||Number(value.form)>101)throw Error('Invalid prescribed form.');try{JSON.parse(value.schedule);}catch{throw Error('Schedule rows must be valid JSON.');}}
 const department=actor.role==='hod'?actor.department:p.department;if(!this.db.prepare('SELECT name FROM departments WHERE name=?').get(department))throw Error('Choose a valid department.');if(!domain.FUNDS.includes(p.fund))throw Error('Choose a prescribed fund.');if(editing){
   if(p.module==='grants'&&p.kind==='sanction'){
     const children=records.filter(r=>r.module==='grants'&&r.values.parentId===editing.id);
     for(const kind of ['receipt','utilisation']){
       const total=children.filter(r=>r.kind===kind).reduce((sum,r)=>sum+money(r.values.amount),0);
       if(total>value.amount)throw Error('Sanction cannot fall below recorded '+kind+' totals.');
     }
     if(children.length && (value.schemeId||'')!==(editing.values.schemeId||''))throw Error('A linked sanction cannot change schemes.');
   }
   return value;
 }
 const result={id:uid(),module:p.module,kind:p.kind,department,fund:p.fund,values:value,created:now(),createdBy:actor.id,status:'registered'};this.put('records',result);this.audit(actor,'record.registered',result.id,null,result);return result;
 }
 balance(code,date,fund){return this.db.prepare('SELECT coalesce(sum(l.debit-l.credit),0) AS n FROM lines l JOIN journals j ON j.id=l.journal_id WHERE l.code=? AND j.date<=? AND j.fund=?').get(code,date,fund).n;}
 assertCashAvailable(p){
  // A backdated cash credit must not make any later day's cash book negative.
  const deltas=new Map();
  for(const line of p.lines)if(line.code.slice(3)==='4810')deltas.set(line.code,(deltas.get(line.code)||0)+line.debit-line.credit);
  for(const [code,delta] of deltas){
   if(delta>=0)continue;
   let running=0,checkedDate=false;
   const days=this.db.prepare('SELECT j.date, sum(l.debit-l.credit) AS movement FROM lines l JOIN journals j ON j.id=l.journal_id WHERE l.code=? AND j.fund=? GROUP BY j.date ORDER BY j.date').all(code,p.fund);
   for(const day of days){
    if(!checkedDate&&day.date>=p.date){
     if(running+delta<0)throw Error('Cash in hand cannot become negative. Verify the opening balance and posting date.');
     checkedDate=true;
    }
    running+=day.movement;
    if(day.date>=p.date&&running+delta<0)throw Error('Cash in hand cannot become negative. Verify the opening balance and posting date.');
   }
   if(!checkedDate&&running+delta<0)throw Error('Cash in hand cannot become negative. Verify the opening balance and posting date.');
  }
 }
 assertBudgetOpen(year){
   if(this.getMeta('closed:'+year))throw Error('Budget financial year is closed.');
 }
 action(actor,a,p){return this.transaction(()=>{
  if(a.startsWith('payroll.'))return this.payrollAction(actor,a.slice(8),p);
  if(a==='scheme.save')return this.saveScheme(actor,p);
  if(a==='scheme.toggle')return this.toggleScheme(actor,p);
  if(a==='bank.add')return this.addBankAccount(actor,p);
  if(a==='cheque.series.add')return this.addChequeSeries(actor,p);
  if(a==='user.add')return this.newUser(actor,p);
  if(a==='user.recovery')return this.setRecovery(actor,p);
  if(a==='user.profile')return this.updateProfile(actor,p);
  if(a==='user.reset')return this.chiefReset(actor,p);
  if(a==='department.add'){if(actor.role!=='chief')throw Error('Chief Officer access required.');const name=text(p.name,70);this.db.prepare('INSERT INTO departments VALUES (?)').run(name);this.audit(actor,a,name,null,p);return;}
  if(a==='settings'){if(actor.role!=='chief')throw Error('Chief Officer access required.');const before=this.getMeta('settings'),after={name:text(p.name,100),delegation:text(p.delegation,200),softwareAuthority:String(p.softwareAuthority||'').slice(0,200),languageOrder:String(p.languageOrder||'').slice(0,200)};this.setMeta('settings',after);this.audit(actor,a,'settings',before,after);return;}
  if(a==='user.toggle'){if(actor.role!=='chief'||p.id===actor.id)throw Error('Cannot change this access.');const old=this.db.prepare('SELECT id,active FROM users WHERE id=?').get(p.id);if(!old)throw Error('Officer not found.');this.db.prepare('UPDATE users SET active=? WHERE id=?').run(old.active?0:1,p.id);this.audit(actor,a,p.id,old,{active:!old.active});return;}
  if(a==='password'){if(typeof p.current!=='string'||!passwordOK(p.current,this.db.prepare('SELECT password FROM users WHERE id=?').get(actor.id).password))throw Error('Current password is incorrect.');if(typeof p.next!=='string'||p.next.length<12||p.next.length>200)throw Error('Use a password of 12–200 characters.');this.db.prepare('UPDATE users SET password=? WHERE id=?').run(hash(p.next),actor.id);this.db.prepare('DELETE FROM sessions WHERE user_id=?').run(actor.id);this.audit(actor,a,actor.id,null,null);return;}
  if(a==='head.add'){if(!['chief','accounts'].includes(actor.role))throw Error('Accounts access required.');if(!/^\d{7}$/.test(p.code)||!['1','2','3','4'].includes(p.code[3]))throw Error('Enter a 3-digit function and 4-digit object code.');this.db.prepare('INSERT INTO heads VALUES (?,?,?,0)').run(p.code,text(p.name,200),text(p.source,300));this.audit(actor,a,p.code,null,p);return;}
  if(a==='object.add'){if(!['chief','accounts'].includes(actor.role))throw Error('Accounts access required.');if(!/^\d{4}$/.test(String(p.code)))throw Error('Enter a four-digit object code.');const code=String(p.code),name=text(p.name,200),category=text(p.category,80),source=text(p.source,300);this.db.prepare('INSERT INTO object_codes(code,category,name,source,active) VALUES (?,?,?,?,1)').run(code,category,name,source);const ins=this.db.prepare('INSERT OR IGNORE INTO heads(code,name,source,verified) VALUES (?,?,?,1)');for(const f of this.db.prepare('SELECT code,name FROM function_codes WHERE active=1').all())ins.run(f.code+code,f.name+' / '+name,source);this.audit(actor,a,p.code,null,p);return;}
  if(a==='head.verify'){if(actor.role!=='chief')throw Error('Chief Officer verification required.');text(p.reason);this.db.prepare('UPDATE heads SET verified=1 WHERE code=?').run(p.code);this.audit(actor,a,p.code,null,{reason:p.reason});return;}
  if(a==='record.add')return this.record(actor,p);
  if(a==='record.update'){if(!['accounts','chief'].includes(actor.role))throw Error('Only Accounts or Chief Officer can edit source records.');const r=this.docs('records').find(x=>x.id===p.id);if(!r)throw Error('Source record not found.');const posted=!!this.db.prepare('SELECT 1 FROM journals WHERE source=?').get('record:'+r.id);if(posted)throw Error('Posted source records cannot be edited. Review the original journal.');
   if(this.getMeta('closed:'+domain.fy(r.values.date)))throw Error('This financial year is closed.');
   if(p.revision!==undefined&&p.revision!==r.revision)throw Error('Refresh this record before editing.');
   const values=this.record(actor,{...r,values:{...r.values,...p.values}},r);
   const edit={at:now(),actor:actor.name||actor.username||actor.id,actorId:actor.id,reason:text(p.reason||'Source record correction',1000),posted};const updated={...r,values,revision:(r.revision||1)+1,editTrail:[...(r.editTrail||[]),{before:r.values,after:values,...edit}]};this.db.prepare('UPDATE documents SET payload=?, revision=? WHERE id=? AND bucket=?').run(JSON.stringify(updated),updated.revision,r.id,'records');this.audit(actor,'record.updated',r.id,r,updated);return updated;}
  if(a==='grant.correct')return require('./grant-correction.cjs').correctGrant(this,actor,p);
  if(a==='payment.cancel'){
    if(actor.role!=='chief')throw Error('Chief Officer authorisation required.');
    const v=this.docs('vouchers').find(x=>x.id===p.id);
    if(!v||v.status!=='paid'||!v.payment||p.version!==v.version)throw Error('Refresh and select a paid voucher.');
    const reason=text(p.reason,500),source=paymentSource(v);
    const j=this.db.prepare('SELECT * FROM journals WHERE source=?').get(source);
    const accrual=this.db.prepare('SELECT * FROM journals WHERE number=?').get(v.journalRef);
    if(!j||j.reversed_by||!accrual||accrual.reversed_by||!accrual.source?.startsWith('voucher-accrual:'+v.id+':'))
      throw Error('Payment and accrual must both be active. Review the ledger.');
    if(this.getMeta('closed:'+domain.fy(j.date)))throw Error('Payment year is closed.');
    const reversal=this.reverse(actor,{id:j.id,date:today(),reason},false,true);
    const event={id:uid(),at:now(),actor:actor.name,actorId:actor.id,role:actor.role,action:'payment cancelled',note:reason,voucherId:v.id};
    const updated={...v,status:'approved',version:v.version+1,updated:event.at,history:[...v.history,event],
      cancellations:[...(v.cancellations||[]),{payment:v.payment,source,reversal,reason,at:event.at}]};
    delete updated.payment;
    this.put('vouchers',updated);
    this.audit(actor,a,v.id,v,updated);
    return reversal;
  }
  if(a==='payment.correct'){if(!['cashier','chief','accounts'].includes(actor.role))throw Error('Cashier, Accounts Officer or Chief Officer access required.');const v=this.docs('vouchers').find(x=>x.id===p.id);if(!v||v.status!=='paid'||!v.payment)throw Error('Only a completed payment can be corrected.');if(this.getMeta('closed:'+domain.fy(v.payment.date)))throw Error('Payment year is closed.');const reason=text(p.reason,1000);if(v.payment.mode!=='Bank')throw Error('Only cheque payments can be corrected here.');const reference=this.validateChequeNumber(v.payment.bankAccountId,p.reference,v.id);const before=structuredClone(v),updated={...v,payment:{...v.payment,reference},paymentEdits:(v.paymentEdits||0)+1,history:[...(v.history||[]),{id:uid(),at:now(),actor:actor.name||actor.username||actor.id,actorId:actor.id,role:actor.role,action:'payment reference corrected',note:reason,voucherId:v.id,before:JSON.stringify({reference:before.payment.reference})}],updated:now(),version:(v.version||1)+1};this.db.prepare('UPDATE documents SET payload=?,revision=revision+1 WHERE id=? AND bucket=?').run(JSON.stringify(updated),v.id,'vouchers');this.audit(actor,'payment.reference.corrected',v.id,before,updated);return updated;}
  if(a==='journal.post'){const q={date:p.date,fund:p.fund,department:p.department,narrative:p.narrative,lines:p.lines,source:null,schemeId:p.schemeId||null,system:false};if(p.recordId){const r=this.docs('records').find(r=>r.id===p.recordId);if(!r)throw Error('Record not found.');if(r.module==='grants'&&r.kind==='sanction')throw Error('Grant sanction records are authorization records and cannot be posted. Post the linked Grant received record instead.');if(r.module==='grants'&&r.kind==='receipt'&&p.lines.filter(l=>l.bank_account_id===r.values.bankAccount).reduce((n,l)=>n+l.debit-l.credit,0)!==r.values.amount)throw Error('Debit the registered grant bank for the receipt amount.');if(p.lines.reduce((n,l)=>n+l.debit,0)!==r.values.amount)throw Error('Journal total must match the source record amount.');q.source='record:'+r.id;q.department=r.department;q.fund=r.fund;if(p.schemeId&&r.values.schemeId&&p.schemeId!==r.values.schemeId)throw Error('The journal must use its source record scheme.');q.schemeId=r.values.schemeId||p.schemeId||null;}return this.post(actor,q);}
  if(a==='journal.reverse')return this.reverse(actor,p);
  if(a==='year.close'){if(actor.role!=='chief')throw Error('Chief Officer authorisation required.');if(!/^\d{4}-\d{2}$/.test(p.year)||Number(p.year.slice(5))!==(Number(p.year.slice(0,4))+1)%100)throw Error('Invalid financial year.');if(this.getMeta('closed:'+p.year))throw Error('Financial year is already closed.');if(p.year>=domain.fy(today()))throw Error('Only an earlier financial year can be closed.');if(this.docs('payruns').some(r=>domain.fy(require('./payroll.cjs').monthInfo(r.month).end)===p.year&&['auditor','accounts','chief'].includes(r.status)))throw Error('Resolve pending salary approvals before closing the year.');if(this.docs('vouchers').some(v=>domain.fy(v.date)===p.year&&!['paid','returned','draft'].includes(v.status)))throw Error('Resolve pending vouchers before closing.');this.setMeta('closed:'+p.year,{at:now(),by:actor.id,reference:text(p.reference)});this.audit(actor,a,p.year,null,p);return;}
  if(a==='budget.transfer'){if(actor.role!=='chief')throw Error('Chief Officer authorisation required.');text(p.reference);money(p.amount);if(p.amount===0||p.from===p.to)throw Error('Choose distinct allocations and a positive amount.');const s=this.paymentState(),from=s.budgets.find(x=>x.id===p.from),to=s.budgets.find(x=>x.id===p.to);if(!from||!to||from.fund!==to.fund||from.fy!==to.fy)throw Error('Allocations must share a fund and financial year.');this.assertBudgetOpen(from.fy);if(expenditureBudget(from)!==expenditureBudget(to))throw Error('Receipt and expenditure allocations cannot be transferred into one another.');if(from.amount-domain.budgetUsed(s,from)-(s.payrollHolds[[from.account,from.fund,from.fy].join('|')]||0)<p.amount)throw Error('Transfer exceeds uncommitted allocation.');const before=[structuredClone(from),structuredClone(to)];from.amount-=p.amount;to.amount+=p.amount;this.put('budgets',from);this.put('budgets',to);this.audit(actor,a,p.reference,before,[from,to]);return;}
  if(a==='budget.update'){if(!['accounts','chief'].includes(actor.role))throw Error('Only Accounts Officer or Chief Officer can edit budget allocations.');const old=this.docs('budgets').find(b=>b.id===p.id);if(!old)throw Error('Budget allocation not found.');if(p.revision!==undefined&&p.revision!==old.revision)throw Error('This allocation changed. Refresh before editing.');money(p.amount);const state=this.paymentState(),used=domain.budgetUsed(state,old)+(state.payrollHolds[[old.account,old.fund,old.fy].join('|')]||0);
   this.assertBudgetOpen(old.fy);
   if(p.amount<used)throw Error('Budget cannot fall below recorded commitments and opening utilisation.');
   let classification = {};
   if (p.budgetType && p.budgetType !== old.budgetType) {
     if (old.budgetType) throw Error('This allocation already has a recorded budget part.');
     const code = old.account.slice(3);
     const obj = this.db.prepare('SELECT category FROM object_codes WHERE code=? AND active=1').get(code);
     if (!obj || !acceptsObject(p.budgetType, obj.category)) throw Error('Choose a budget part compatible with this object code.');
     if (!expenditureBudget({budgetType:p.budgetType}) && used > old.openingUsed) throw Error('An allocation with expenditure commitments must use an expenditure part.');
     classification = {budgetType:p.budgetType, functionCode:old.account.slice(0,3), objectCode:code};
   }
   const updated={...old,...classification,amount:p.amount,sanction:p.sanction||old.sanction,revision:(old.revision||1)+1,editTrail:[...(old.editTrail||[]),{at:now(),actor:actor.name||actor.username||actor.id,reason:text(p.reason||'Budget allocation correction',1000),beforeAmount:old.amount,afterAmount:p.amount,committedAmount:used,shortfall:Math.max(0,used-p.amount)}]};this.put('budgets',updated);this.audit(actor,'budget.updated',old.id,old,updated);return updated;}
  if(a.startsWith('payment.')){
   const op=a.slice(8);if(!['bill','budget','saveVoucher','submit','approve','return','pay'].includes(op))throw Error('Unsupported payment operation.');const s=this.paymentState(),member=s.members.find(x=>x.id===actor.id),before=s.vouchers.find(x=>x.id===p.id),original=before?structuredClone(before):null;if(op==='saveVoucher')for(const att of p.attachments||[])if(!/^[a-f0-9-]{36}\/[a-f0-9-]{36}$/.test(att.key)||!att.key.startsWith(actor.id+'/')||!fs.existsSync(path.join(this.dir,'attachments',att.key)))throw Error('Missing or unauthorised attachment.');
   if (op === 'budget') {
     this.assertBudgetOpen(p.fy);
     const split = p.functionCode !== undefined || p.objectCode !== undefined;
     const account = split ? String(p.functionCode) + String(p.objectCode) : p.account;
     if (split && (!/^\d{3}$/.test(p.functionCode) || !/^\d{4}$/.test(p.objectCode) || (p.account !== undefined && p.account !== account))) {
       throw Error('Choose matching three-digit function and four-digit object codes.');
     }
     if (!/^\d{7}$/.test(account)) throw Error('Choose a function code and an object code.');
     this.validateFunctionCode(account.slice(0,3));
     this.authorisePaymentHead(account);
     const object = this.db.prepare('SELECT category FROM object_codes WHERE code=? AND active=1').get(account.slice(3));
     const budgetType = p.budgetType ?? (!split && (account[3] === '2' ? 'Revenue expenditure' : /^4[12]/.test(account.slice(3)) ? 'Capital expenditure' : undefined));
     if (!object || !BUDGET_PARTS.includes(budgetType) || !acceptsObject(budgetType, object.category)) throw Error('Choose an active object code for the selected budget part.');
     p = {...p, account, budgetType};
   }
   if(op==='saveVoucher'){this.validateFunctionCode(p.functionCode);if(!/^\d{4}$/.test(String(p.objectCode)))throw Error('Enter a four-digit Appendix IB object code.');}if(['submit','approve','pay'].includes(op)&&before)this.authorisePaymentHead(before.functionCode+before.objectCode);const recoveryRows=op==='saveVoucher'?p.deductions:before?.deductions;if(['saveVoucher','submit','approve','pay'].includes(op)){if(!Array.isArray(recoveryRows)||recoveryRows.length>50)throw Error('Use up to 50 itemised deductions or recoveries.');for(const d of recoveryRows){if(!/^\d{7}$/.test(d.code)||!(d.code[3]==='3'||d.code.slice(3,5)==='47'))throw Error('Choose a verified liability or loan/advance recovery account.');this.authorisePaymentHead(d.code);}}const payload={...p};if(op==='saveVoucher'&&p.schemeId===undefined)payload.schemeId=before?.schemeId||null;
   if(op==='saveVoucher'&&payload.schemeId)this.requireScheme(payload.schemeId,p.fund,actor.department);if(['submit','approve','pay'].includes(op)&&before?.schemeId)this.requireScheme(before.schemeId,before.fund,before.department);
   if(op==='pay'&&before?.status==='approved'&&actor.role==='cashier'&&p.mode==='Bank'){const bank=this.bankAccount(p.bankAccountId);if(!bank||bank.fund!==before.fund)throw Error('Choose a registered council bank account in the voucher fund.');if(p.date<bank.opening_date)throw Error('Payment cannot predate the bank opening balance.');payload.bankCode=bank.bank_code;payload.bankLedger=bank.ledger_code;payload.bankAccountId=bank.id;payload.reference=this.validateChequeNumber(bank.id,p.chequeNumber||p.reference);const scheme=before.schemeId?this.scheme(before.schemeId):null;if(scheme?.bankIds.length&&!scheme.bankIds.includes(bank.id))throw Error('Choose a bank account linked to this scheme.');}
   if(op==='approve'&&actor.role==='accounts'&&before){const v=before,G=domain.amount(v).gross,D=domain.amount(v).deductions,rows=[{code:domain.account(v),debit:G,credit:0},...v.deductions.filter(d=>d.amount).map(d=>({code:d.code,debit:0,credit:d.amount})),{code:v.functionCode+'3630',debit:0,credit:G-D}];const j=this.post(actor,{date:v.date,fund:v.fund,department:v.department,narrative:`Accrual for ${v.ref}`,source:`voucher-accrual:${v.id}:${v.version}`,schemeId:v.schemeId||null,lines:rows});payload.journalRef=j.number;}
   if(op==='submit'&&before)this.assertBudgetOpen(domain.fy(before.date));
   const payrollOpenings=new Map(s.budgets.map(b=>[b.id,b.openingUsed]));for(const b of s.budgets)b.openingUsed+=(s.payrollHolds[[b.account,b.fund,b.fy].join('|')]||0);// Include cancelled references in payment sequence and uniqueness checks only.
   const activeCount=s.vouchers.length;
   if(op==='pay')s.vouchers.push(...s.vouchers.flatMap(v=>v.cancellations||[]).map(c=>({payment:c.payment})));
   domain.apply(s,member,op,payload);
   if(op==='pay')s.vouchers.length=activeCount;
   for(const b of s.budgets)if(payrollOpenings.has(b.id))b.openingUsed=payrollOpenings.get(b.id);if(op==='saveVoucher'){const saved=s.vouchers.find(v=>v.id===p.id)||s.vouchers.at(-1);saved.schemeId=payload.schemeId||null;}if(op==='pay'&&p.mode==='Bank'){const paid=s.vouchers.find(v=>v.id===p.id);paid.payment.bankAccountId=payload.bankAccountId;paid.payment.bankLedger=payload.bankLedger;}
   if(op==='return'&&before?.journalRef){const j=this.db.prepare('SELECT id FROM journals WHERE number=? AND reversed_by IS NULL').get(before.journalRef);if(j){if(actor.role!=='chief')throw Error('Only Chief Officer may reverse an already posted accrual.');this.reverse(actor,{id:j.id,date:today(),reason:p.note},false,true);}}
   if(op==='pay'&&before){const v=before,A=domain.amount(v),bankLedger=payload.bankLedger;if(!/^\d{7}$/.test(bankLedger)||bankLedger.slice(3,5)!=='48')throw Error('Choose a verified cash / bank ledger account.');if((p.mode==='Cash')!==(bankLedger.slice(3)==='4810'))throw Error('Payment mode must match the cash / bank ledger.');if((p.mode==='Bank'?this.bankBalance(payload.bankAccountId,p.date):this.balance(bankLedger,p.date,v.fund))<A.net)throw Error('Insufficient recorded cash / bank balance. Verify and post opening funds first.');const rows=[{code:v.functionCode+'3630',debit:A.gross-A.deductions,credit:0},{code:bankLedger,debit:0,credit:A.net,bank_account_id:p.mode==='Bank'?payload.bankAccountId:null}];if(A.rounding){if(!p.roundingCode||p.roundingCode[3]!==String(A.rounding>0?2:1))throw Error('Select the verified expense / income rounding account.');rows.push({code:p.roundingCode,debit:Math.max(A.rounding,0),credit:Math.max(-A.rounding,0)});}this.post(actor,{date:p.date,fund:v.fund,department:v.department,narrative:`Payment ${v.payment.voucherNumber} for ${v.ref}`,source:paymentSource(v),schemeId:v.schemeId||null,lines:rows,system:true});}
   for(const bucket of ['bills','budgets','vouchers'])for(const value of s[bucket]){const existing=this.db.prepare('SELECT payload FROM documents WHERE id=?').get(value.id);const clean={...value};delete clean.revision;if(!existing||existing.payload!==JSON.stringify(clean))this.put(bucket,clean);}
   this.audit(actor,a,p.id||'register',original,s.vouchers.find(v=>v.id===p.id)||p);return;
  }
  throw Error('Unknown operation.');
 });}
 view(actor){const state=this.paymentState(),payments=domain.visibleState(state,state.members.find(m=>m.id===actor.id));const records=this.docs('records',actor).filter(r=>r.module!=='payroll'||this.payrollCanRead(actor)),journals=this.db.prepare('SELECT * FROM journals ORDER BY date,number').all().filter(j=>actor.role!=='hod'||j.department===actor.department),ids=new Set(journals.map(j=>j.id)),lines=this.db.prepare('SELECT * FROM lines').all().filter(l=>ids.has(l.journal_id));return {actor,payroll:this.payrollView(actor),schemes:this.schemes(actor),bankAccounts:actor.role==='hod'?[]:this.bankAccounts(today()),settings:state.settings,departments:state.departments,users:actor.role==='chief'?this.userList():[],functions:this.db.prepare('SELECT * FROM function_codes WHERE active=1 ORDER BY code').all(),objectCodes:this.db.prepare('SELECT * FROM object_codes WHERE active=1 ORDER BY code').all(),heads:this.db.prepare('SELECT * FROM heads ORDER BY code').all(),payments,records,journals,lines,audit:actor.role==='hod'?[]:this.db.prepare('SELECT a.*,u.name AS actor_name FROM audit a LEFT JOIN users u ON u.id=a.actor ORDER BY a.seq DESC').all(),closed:this.db.prepare("SELECT key,value FROM meta WHERE key LIKE 'closed:%'").all()};}
 verifyAudit(){let prev='GENESIS';for(const a of this.db.prepare('SELECT * FROM audit ORDER BY seq').all()){const raw=JSON.stringify([a.at,a.actor,a.action,a.entity,a.before_json,a.after_json,a.previous_hash]);if(a.previous_hash!==prev||crypto.createHash('sha256').update(raw).digest('hex')!==a.hash)return false;prev=a.hash;}return true;}
 close(){this.db.close();}
}
Object.assign(CouncilDB.prototype,require('./banking.cjs').methods,require('./schemes.cjs').methods,require('./payroll.cjs').methods);
module.exports={CouncilDB,hash,passwordOK,domain,today};



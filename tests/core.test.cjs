const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {CouncilDB,domain,today}=require('../app/database.cjs'),{modules}=require('../app/modules.cjs');
const directory=path.join(__dirname,'.runtime',crypto.randomUUID()),db=new CouncilDB(directory),secret='Test-only-password-2026';let count=0;function test(name,f){f();count++;console.log('PASS '+name)}
db.setup({council:'Test Council - not operational',username:'chief-test',password:secret,name:'Test Chief'});let chief=db.userList().find(u=>u.role==='chief');
for(const[role,name,dept]of [['accounts','Accounts','All departments'],['auditor','Auditor','All departments'],['cashier','Cashier','All departments'],['hod','HOD','General Administration'],['hod','Water HOD','Water Supply']])db.action(chief,'user.add',{username:'test-'+name.toLowerCase().replaceAll(' ','-'),password:secret,name,role,department:dept});
const users=db.userList(),accounts=users.find(u=>u.role==='accounts'),auditor=users.find(u=>u.role==='auditor'),cashier=users.find(u=>u.role==='cashier'),hod=users.find(u=>u.name==='HOD'),water=users.find(u=>u.name==='Water HOD');
test('20 modules and distinct officer identities',()=>{assert.equal(modules.length,20);assert.equal(new Set(modules.map(m=>m.id)).size,20);const t=db.login('chief-test',secret);assert.equal(db.authenticate(t).id,chief.id);db.logout(t);assert.equal(db.authenticate(t),null);assert.throws(()=>db.login('chief-test','wrong'));});
test('Cashier and HOD cannot manage staff',()=>{assert.throws(()=>db.action(cashier,'user.add',{}),/Chief/);assert.throws(()=>db.action(hod,'department.add',{name:'X'}),/Chief/)});
test('Balanced journal posting and unverified head gate',()=>{assert.throws(()=>db.action(accounts,'journal.post',{date:today(),fund:'General Fund',narrative:'Bad',lines:[{code:'0304810',debit:100,credit:0},{code:'0303630',debit:0,credit:99}]}),/balance/);db.action(accounts,'head.add',{code:'0301998',name:'TEST income head - not a legal catalogue assertion',source:'Test fixture only'});assert.throws(()=>db.action(accounts,'journal.post',{date:today(),fund:'General Fund',narrative:'Not verified',lines:[{code:'0304821',debit:100,credit:0},{code:'0301998',debit:0,credit:100}]}),/verified/);db.action(chief,'head.verify',{code:'0301998',reason:'Synthetic test verification only'});db.action(accounts,'journal.post',{date:today(),fund:'General Fund',department:'General Administration',narrative:'Test opening funds',lines:[{code:'0304810',debit:1000000,credit:0},{code:'0303630',debit:0,credit:1000000}]});});
test('Posted ledger rows cannot be updated or deleted',()=>{assert.throws(()=>db.db.prepare('UPDATE lines SET debit=1').run(),/immutable/);assert.throws(()=>db.db.prepare('DELETE FROM lines').run(),/cannot be deleted/)});
const testBank=db.action(chief,'bank.add',{bankName:'TEST Bank',branch:'TEST Branch',accountName:'TEST Council',accountNumber:'000987654321',ifsc:'TEST0000001',accountType:'Savings',fund:'General Fund',ledgerCode:'0304821',purpose:'TEST general fund',approvalReference:'TEST resolution',openingDate:today(),openingBalance:1000000,balanceSide:'debit',openingContra:'0303630',openingReference:'TEST opening schedule',bankCode:'35'});
const testScheme=db.action(chief,'scheme.save',{name:'TEST DPC Scheme',code:'TEST-DPC',source:'District Planning Committee (DPC)',authority:'TEST DPC',fund:'General Fund',department:'All departments',reference:'TEST order',bankIds:[testBank.id]});
test('Budget parts and split account codes survive a database read',()=>{
 const allocation = {fund:'General Fund',fy:domain.fy(today()),amount:50000,openingUsed:0,sanction:'Synthetic budget reference'};
 db.action(accounts,'object.add',{code:'3998',category:'Liabilities',name:'Test capital receipt',source:'Synthetic test only'});
 for(const [budgetType,functionCode,objectCode] of [
   ['Revenue receipt','010','1100'],['Revenue expenditure','010','2211'],
   ['Capital receipt','030','3998'],['Capital expenditure','215','4133']
 ]) {
   db.action(accounts,'payment.budget',{...allocation,budgetType,functionCode,objectCode});
   const saved = db.docs('budgets').find(b=>b.account===functionCode+objectCode);
   assert.deepEqual([saved.functionCode,saved.objectCode,saved.budgetType],[functionCode,objectCode,budgetType]);
 }
 const codes = {functionCode:'010',objectCode:'1100',budgetType:'Revenue receipt'};
 assert.throws(()=>db.action(accounts,'payment.budget',{...allocation,...codes,account:'0102211'}),/matching/);
 assert.throws(()=>db.action(accounts,'payment.budget',{...allocation,...codes,budgetType:'Revenue expenditure'}),/budget part/);
 assert.throws(()=>db.action(accounts,'payment.budget',{...allocation,...codes}),/exists/);
});
let v;
test('Actual payment workflow posts accrual and bank journal atomically',()=>{
 db.action(chief,'settings',{name:'Test Council',delegation:'TEST delegation only',softwareAuthority:'TEST authorisation only',languageOrder:'TEST English order'});
 db.action(accounts,'payment.budget',{account:'0302215',fund:'General Fund',fy:domain.fy(today()),amount:500000,openingUsed:0,sanction:'TEST budget'});
 db.action(accounts,'payment.bill',{payee:'TEST supplier',invoice:'TEST-001',date:today(),received:today(),department:hod.department});const bill=db.paymentState().bills[0];
 const key=hod.id+'/'+crypto.randomUUID();fs.mkdirSync(path.join(directory,'attachments',hod.id),{recursive:true});fs.writeFileSync(path.join(directory,'attachments',key),'%PDF-TEST ONLY');
 db.action(hod,'payment.saveVoucher',{billId:bill.id,schemeId:testScheme.id,date:today(),workOrder:'TEST-WO',sanction:'TEST sanction',kind:'First',functionCode:'030',objectCode:'2215',fund:'General Fund',ward:'Ward 1',functionary:'TEST HOD',lines:[{description:'Test office supplies',qty:1,rate:10000,unit:'Lot'}],deductions:[],measurement:'N/A goods receipt',stock:'TEST stock 1',previousPayments:'',completion:'',checks:true,attachments:[{key,name:'test.pdf',size:14}]});v=db.paymentState().vouchers[0];assert.equal(v.schemeId,testScheme.id);
 assert.throws(()=>db.action(water,'payment.submit',{id:v.id,version:v.version}),/another department/);db.action(hod,'payment.submit',{id:v.id,version:v.version});v=db.paymentState().vouchers[0];assert.equal(v.status,'auditor');
 assert.throws(()=>db.action(chief,'payment.approve',{id:v.id,version:v.version,confirm:true}),/not assigned/);
 db.action(auditor,'payment.approve',{id:v.id,version:v.version,confirm:true,note:'TEST checked'});v=db.paymentState().vouchers[0];
 db.action(accounts,'payment.approve',{id:v.id,version:v.version,confirm:true,note:'TEST ledger checked'});v=db.paymentState().vouchers[0];assert.ok(v.journalRef);assert.ok(db.db.prepare('SELECT id FROM journals WHERE number=?').get(v.journalRef));
 db.action(chief,'payment.approve',{id:v.id,version:v.version,confirm:true,delegation:'TEST delegation'});v=db.paymentState().vouchers[0];assert.equal(v.status,'approved');
 assert.throws(()=>db.action(accounts,'payment.pay',{id:v.id,version:v.version}),/Cashier/);
 const emptyBank=db.action(chief,'bank.add',{bankName:'TEST empty Bank',branch:'TEST Branch',accountName:'TEST Council',accountNumber:'000987654320',ifsc:'TEST0000001',accountType:'Savings',fund:'General Fund',ledgerCode:'0304821',purpose:'TEST isolated balance',approvalReference:'TEST resolution',openingDate:today(),openingBalance:0,balanceSide:'debit',openingContra:'',openingReference:'TEST zero opening',schemeId:testScheme.id});
 for(const bank of [emptyBank,testBank]) db.action(cashier,'cheque.series.add',{bankAccountId:bank.id,startNumber:1001,endNumber:1010});
 assert.throws(()=>db.action(cashier,'payment.pay',{id:v.id,version:v.version,mode:'Bank',bankAccountId:emptyBank.id,chequeNumber:'1001',date:today(),cashbook:'Test',receiver:'Test'}),/Insufficient/);
 assert.equal(db.paymentState().vouchers[0].status,'approved');assert.equal(db.bankBalance(testBank.id,today()),1000000);
 db.action(cashier,'payment.pay',{id:v.id,version:v.version,mode:'Bank',bankAccountId:testBank.id,chequeNumber:'1001',date:today(),cashbook:'Test Bank Book / 1',receiver:'Test receipt'});v=db.paymentState().vouchers[0];assert.equal(v.status,'paid');assert.equal(db.balance('0304821',today(),'General Fund'),990000);assert.equal(db.db.prepare('SELECT scheme_id FROM journals WHERE source=?').get('voucher-payment:'+v.id).scheme_id,testScheme.id);assert.equal(db.db.prepare('SELECT scheme_id FROM journals WHERE number=?').get(v.journalRef).scheme_id,testScheme.id);
});
test('Posted payment cannot be resubmitted, re-paid or revised',()=>{assert.throws(()=>db.action(hod,'payment.saveVoucher',v),/draft/);assert.throws(()=>db.action(cashier,'payment.pay',{id:v.id,version:v.version}),/Cashier/)});
test('Officer-only authorised reversal leaves original ledger intact',()=>{const j=db.db.prepare("SELECT id FROM journals WHERE source IS NULL LIMIT 1").get();assert.throws(()=>db.action(accounts,'journal.reverse',{id:j.id,reason:'TEST'}),/Chief/);const result=db.action(chief,'journal.reverse',{id:j.id,date:today(),reason:'TEST correcting opening'});assert.ok(result.id);assert.equal(db.db.prepare('SELECT reversed_by FROM journals WHERE id=?').get(j.id).reversed_by,result.id)});
test('Stock issues cannot exceed quantity on hand',()=>{const base={module:'stores',fund:'General Fund',department:hod.department,values:{reference:'TEST-STOCK-1',date:today(),party:'Test vendor',amount:1000,authority:'Test',notes:'Test',item:'PAPER',quantity:5,rate:200}};db.action(hod,'record.add',{...base,kind:'receipt'});assert.throws(()=>db.action(hod,'record.add',{...base,kind:'issue',values:{...base.values,reference:'TEST-ISSUE-1',quantity:6,requisition:'TEST'}}),/Stock issue/);});
test('Loan instalment total and principal ceiling are checked',()=>{const vals={reference:'TEST-LOAN',date:today(),party:'TEST Bank',amount:10000,authority:'Test sanction',notes:'Test',rate:5,maturity:'2028-01-01'};const loan=db.action(accounts,'record.add',{module:'loans',kind:'borrowing',fund:'General Fund',department:hod.department,values:vals});assert.throws(()=>db.action(accounts,'record.add',{module:'loans',kind:'repayment',fund:'General Fund',department:hod.department,values:{...vals,reference:'TEST-REPAY',amount:12000,principal:11000,interest:1000,parentId:loan.id}}),/exceeds/);});
test('Salary net is calculated after deductions and rounded only at net',()=>{const r=db.action(accounts,'record.add',{module:'payroll',kind:'salary',fund:'General Fund',department:hod.department,values:{reference:'TEST-SAL',date:today(),party:'TEST Employee',amount:10049,deductions:20,authority:'Test pay',notes:'Test',month:'2026-11',attendance:'Test attendance'}});assert.equal(r.values.net,10000)});
test('HOD views are department scoped and do not reveal password hashes',()=>{const view=db.view(water);assert.equal(view.payments.vouchers.length,0);assert.equal(view.users.length,0);assert.equal(JSON.stringify(db.view(chief)).includes(secret),false);assert.equal(JSON.stringify(db.view(chief)).includes('password'),false)});
test('Audit chain verifies and rejects updates',()=>{assert.equal(db.verifyAudit(),true);assert.throws(()=>db.db.prepare("UPDATE audit SET action='erased'").run(),/immutable/);assert.ok(fs.existsSync(path.join(directory,'backups',today()+'.sqlite')))});
test('Coverage inventory has 101 unique forms, a source gap and two bundled blank vouchers', () => {
 const root = path.resolve(__dirname, '../public/reference');
 const forms = JSON.parse(fs.readFileSync(path.join(root, 'forms.json')));
 const manifest = JSON.parse(fs.readFileSync(path.join(root, 'source-manifest.json')));
 assert.equal(forms.length, 101);
 assert.equal(new Set(forms.map(form => form.number)).size, 101);
 for (const language of ['en', 'mr']) {
  const pdf = fs.readFileSync(path.join(root, `form64-blank-${language}.pdf`));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
 }
 assert.deepEqual(manifest.missingRequestedRange, [539, 666]);
});
const {review}=require('../app/review.cjs');
test('Reversals cannot predate a journal or undo a reversal',()=>{
 const j=db.action(accounts,'journal.post',{date:today(),fund:'General Fund',narrative:'Synthetic',lines:[{code:'0304810',debit:5,credit:0},{code:'0303630',debit:0,credit:5}]});
 const day=new Date(Date.parse(today())-86400000).toISOString().slice(0,10);
 const undo=id=>db.action(chief,'journal.reverse',{id,reason:'Synthetic',date:today()});
 assert.throws(()=>db.action(chief,'journal.reverse',{id:j.id,date:day,reason:'Synthetic'}),/predate/);
 assert.throws(()=>undo(undo(j.id).id),/independently/);
});
test('Prior-year allocations, transfers and new heads freeze on closure',()=>{
 const fy='2023-24',add=account=>db.action(accounts,'payment.budget',{account,fy,fund:'General Fund',amount:10000,openingUsed:0,sanction:'Synthetic'});
 add('0302215');add('0102211');
 const [a,b]=db.docs('budgets').filter(x=>x.fy===fy);
 db.action(chief,'year.close',{year:fy,reference:'Synthetic'});
 assert.throws(()=>add('0302219'),/closed/);
 assert.throws(()=>db.action(accounts,'budget.update',{id:a.id,amount:20000}),/closed/);
 assert.throws(()=>db.action(chief,'budget.transfer',{from:a.id,to:b.id,amount:10,reference:'Test'}),/closed/);
});
test('Budget floor counts commitments once and rejects a one-paisa shortfall',()=>{
 const b=db.docs('budgets').find(x=>x.account==='0302215'&&x.fy===domain.fy(today()));
 assert.throws(()=>db.action(accounts,'budget.update',{id:b.id,amount:9999}),/commitments/);
 db.action(accounts,'budget.update',{id:b.id,amount:10000});
 const row=review(db,auditor).budgets.find(x=>x.account===b.account);
 assert.deepEqual([row.actual,row.used,row.available,row.variance],[10000,10000,0,0]);
 assert.throws(()=>review(db,hod),/access/);
 assert.equal(review(db,accounts).payments.length,0);
});
test('Voucher cancellation rolls back on failure, restores liability and permits a fresh cheque',()=>{
 const current=()=>db.paymentState().vouchers[0],paid=current();
 for(const j of db.db.prepare("SELECT id FROM journals WHERE source LIKE 'voucher-%'").all()){
   assert.throws(()=>db.action(chief,'journal.reverse',{id:j.id,date:today(),reason:'Test'}),/voucher/);
 }
 const cancel=actor=>db.action(actor,'payment.cancel',{id:paid.id,version:paid.version,reason:'Cheque voided'});
 assert.throws(()=>cancel(accounts),/Chief/);
 db.db.exec("CREATE TEMP TRIGGER reject_void BEFORE UPDATE ON documents WHEN old.bucket='vouchers' BEGIN SELECT RAISE(ABORT,'forced rollback'); END");
 assert.throws(()=>cancel(chief),/forced rollback/);
 db.db.exec("DROP TRIGGER reject_void");
 assert.equal(db.bankBalance(testBank.id,today()),990000);
 assert.equal(current().status,'paid');
 const liability=db.balance('0303630',today(),'General Fund');
 cancel(chief);
 assert.equal(current().status,'approved');
 assert.equal(current().payment,undefined);
 assert.equal(db.bankBalance(testBank.id,today()),1000000);
 assert.equal(db.balance('0303630',today(),'General Fund'),liability-10000);
 assert.throws(()=>cancel(chief),/Refresh/);
 const pay=chequeNumber=>db.action(cashier,'payment.pay',{id:paid.id,version:current().version,mode:'Bank',bankAccountId:testBank.id,chequeNumber,date:today(),cashbook:'Bank book',receiver:'Test receipt'});
 assert.throws(()=>pay('1001'),/already/);
 assert.throws(()=>pay('01001'),/already/);
 pay('1002');
 assert.notEqual(current().payment.voucherNumber,paid.payment.voucherNumber);
 assert.equal(review(db,chief).payments.length,1);
 assert.equal(db.bankBalance(testBank.id,today()),990000);
 assert.equal(db.verifyAudit(),true);
});
db.close();const reopened=new CouncilDB(directory);test('SQLite records survive application restart',()=>{assert.equal(reopened.paymentState().vouchers[0].status,'paid');assert.equal(reopened.verifyAudit(),true)});reopened.close();console.log(`${count} offline accounting checks passed. Test-only data: ${directory}`);



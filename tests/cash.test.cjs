const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {test}=require('node:test');
const {CouncilDB}=require('../app/database.cjs');

test('manual cash journals cannot overdraw any day of the cash book',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'municipal-cash-test-'));
 const db=new CouncilDB(dir);
 try{
  db.setup({council:'Synthetic Cash Council',username:'chief-cash',password:'Test-only-password-2026',name:'Test Chief'});
  const chief=db.userList().find(u=>u.role==='chief');
  db.action(chief,'user.add',{username:'accounts-cash',password:'Test-only-password-2026',name:'Test Accounts',role:'accounts'});
  const accounts=db.userList().find(u=>u.role==='accounts');
  const post=(date,cashDelta)=>db.action(accounts,'journal.post',{date,fund:'General Fund',department:'General Administration',narrative:'Synthetic cash check',lines:cashDelta>0?
   [{code:'0304810',debit:cashDelta,credit:0},{code:'0303630',debit:0,credit:cashDelta}]:
   [{code:'0302215',debit:-cashDelta,credit:0},{code:'0304810',debit:0,credit:-cashDelta}]});
  const balance=date=>db.balance('0304810',date,'General Fund');
  const count=()=>db.db.prepare('SELECT count(*) n FROM journals').get().n;

  assert.throws(()=>post('2024-04-01',-100),/Cash in hand cannot become negative/);
  assert.equal(balance('2024-04-01'),0);
  assert.equal(count(),0);
  post('2024-04-01',10000);
  post('2024-04-03',-8000);
  assert.equal(balance('2024-04-03'),2000);
  assert.throws(()=>post('2024-04-02',-3000),/Cash in hand cannot become negative/);
  assert.equal(balance('2024-04-02'),10000);
  assert.equal(balance('2024-04-03'),2000);
  assert.equal(count(),2);
  post('2024-04-02',-2000);
  assert.equal(balance('2024-04-03'),0);
  assert.equal(count(),3);
 }finally{db.db.close();fs.rmSync(dir,{recursive:true,force:true});}
});

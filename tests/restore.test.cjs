const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {CouncilDB,today}=require('../app/database.cjs');

test('Local server restores ledger, attachment and audit chain and ends the old session', {timeout:30000}, async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'municipal-restore-'));
  const db=new CouncilDB(dir),password='Synthetic-testing-only-2026';
  db.setup({council:'Restore test',name:'Synthetic chief',username:'chief-test',password});
  const chief=db.userList()[0];
  db.action(chief,'journal.post',{date:today(),fund:'General Fund',narrative:'Synthetic cash',lines:[
    {code:'0304810',debit:12345,credit:0},{code:'0303630',debit:0,credit:12345}]});
  const folder=path.join(dir,'attachments',chief.id);
  const file=path.join(folder,crypto.randomUUID());
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(file,'%PDF-test attachment');
  db.close();
  // Ask the OS for an available loopback port. Random numeric ports can land
  // in Windows' excluded/reserved ranges even when no process owns them.
  const port=await new Promise((resolve,reject)=>{
    const listener=require('node:net').createServer();
    listener.once('error',reject);
    listener.listen(0,'127.0.0.1',()=>{
      const available=listener.address().port;
      listener.close(error=>error?reject(error):resolve(available));
    });
  });
  const origin='http://127.0.0.1:'+port;
  const server=spawn(process.execPath,[require.resolve('../app/server.cjs')],{
    env:{...process.env,NAGAR_PORT:String(port),NAGAR_DATA_DIR:dir},stdio:['ignore','pipe','inherit']});
  t.after(async()=>{
    if(server.exitCode===null&&server.signalCode===null){
      const exit=once(server,'exit');server.kill();await exit;
    }
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  });
  await Promise.race([
    once(server.stdout,'data'),
    once(server,'exit').then(([code,signal])=>{throw Error(`Local restore server exited before listening (code ${code}, signal ${signal})`);})
  ]);
  let cookie='';
  async function request(endpoint,payload){
    const res=await fetch(origin+'/api/'+endpoint,{headers:{origin,cookie,'content-type':'application/json'},
      method:payload?'POST':'GET',body:JSON.stringify(payload)});
    if(endpoint==='login'&&res.ok)cookie=res.headers.get('set-cookie').split(';')[0];
    const data=await res.json();
    if(!res.ok)throw Error(data.error);
    return data;
  }
  const login=()=>request('login',{username:'chief-test',password});
  await assert.rejects(request('review'),/Sign in/);
  await login();
  const before=await request('data'),backup=await request('backup');
  assert.equal(backup.attachments.length,1);
  assert.equal((await request('review')).chief,true);
  await request('action',{action:'settings',payload:{name:'Temporary',delegation:'Test'}});
  fs.unlinkSync(file);
  await assert.rejects(request('restore',{password,backup:{...backup,sha256:'wrong'}}),/checksum/);
  assert.equal((await request('data')).settings.name,'Temporary');
  await request('restore',{password,backup});
  await assert.rejects(request('data'),/Sign in/);
  await login();
  const after=await request('data');
  assert.equal(after.settings.name,before.settings.name);
  assert.deepEqual(after.lines,before.lines);
  assert.deepEqual(after.journals,before.journals);
  assert.equal(fs.readFileSync(file,'utf8'),'%PDF-test attachment');
  assert.deepEqual(await request('verify-audit'),{valid:true,integrity:'ok'});
});

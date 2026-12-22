// Runs on the actual extracted Windows package. No production data or GUI is used.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const net=require('node:net');
const http=require('node:http');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {setTimeout:delay}=require('node:timers/promises');

async function freePort(){
 const socket=net.createServer();
 socket.listen(0,'127.0.0.1');await once(socket,'listening');
 const port=socket.address().port;
 socket.close();await once(socket,'close');return port;
}
async function status(port){
 const res=await fetch('http://127.0.0.1:'+port+'/api/status',{signal:AbortSignal.timeout(1000)});
 assert.equal(res.status,200);return res.json();
}
async function start(root,data,port){
 const child=spawn(path.join(root,'runtime','node.exe'),[path.join(root,'app','server.cjs')],{
  cwd:root,env:{...process.env,NAGAR_PORT:String(port),NAGAR_DATA_DIR:data},stdio:'ignore',windowsHide:true
 });
 try{
  for(let i=0;i<100;i++){
   if(child.exitCode!==null)throw Error('Test server exited: '+child.exitCode);
   let result;try{result=await status(port);}catch{}
   if(result?.installationId)return {child,result};
   await delay(100);
  }
  throw Error('Test server did not start');
 }catch(e){await stop(child);throw e;}
}
async function stop(child){
 if(!child||child.exitCode!==null)return;
 const done=once(child,'exit');child.kill();await done;
}
async function launch(root,port){
 const child=spawn(path.join(root,'Municipalaccounting.exe'),['--check-launch',String(port)],{cwd:root,stdio:['ignore','pipe','pipe'],windowsHide:true});
 let details='';child.stdout.on('data',b=>details+=b);child.stderr.on('data',b=>details+=b);
 const [code]=await once(child,'close');console.log('Launcher check ('+path.basename(root)+'): '+code+' '+details.trim());return code;
}
async function main(){
 assert.equal(process.platform,'win32','This test requires the compiled Windows EXE');
 const source=path.resolve(process.argv[2]);
 const work=fs.mkdtempSync(path.join(os.tmpdir(),'Nagar launcher isolation '));
 const a=path.join(work,'First Copy'),b=path.join(work,'Second Copy');
 const dataA=path.join(a,'data'),dataB=path.join(b,'data');
 let child,legacy,legacyPort;
 try{
  fs.cpSync(source,a,{recursive:true});fs.cpSync(source,b,{recursive:true});
  assert.equal(fs.existsSync(dataA),false,'First fixture must start empty');
  assert.equal(fs.existsSync(dataB),false,'Second fixture must start empty');
  let port=await freePort();
  let first=await start(a,dataA,port);child=first.child;
  assert.equal(first.result.setupRequired,true);
  assert.equal(await launch(a,port),0,'Same install must reuse its own service');
  assert.equal(await launch(b,port),1,'Different installation must refuse the same-version service');
  assert.equal(fs.existsSync(dataB),false,'Rejected launch must not create another ledger');
  assert.equal((await status(port)).installationId,first.result.installationId,'Existing service must remain alive and unchanged');
  await stop(child);child=null;

  let second=await start(b,dataB,port);child=second.child;
  assert.notEqual(first.result.installationId,second.result.installationId,'Copied folders must have distinct identities');
  assert.equal(await launch(b,port),0);
  const alias=path.join(work,'Alias of Second Copy');
  fs.symlinkSync(b,alias,'junction');
  assert.equal(await launch(alias,port),0,'A directory junction to the same physical installation must reuse it');
  fs.unlinkSync(alias);
  assert.equal(await launch(a,port),1);
  await stop(child);child=null;

  // Same installed code but different data path must also be refused.
  const alternate=await start(a,path.join(a,'alternate-data'),port);child=alternate.child;
  assert.notEqual(alternate.result.installationId,first.result.installationId);
  assert.equal(await launch(a,port),1);
  await stop(child);child=null;

  // Same directory but a different version must not be silently reused.
  const packageFile=path.join(a,'package.json');
  const oldPackage=JSON.parse(fs.readFileSync(packageFile,'utf8'));
  fs.writeFileSync(packageFile,JSON.stringify({...oldPackage,version:'0.7.2'}));
  const old=await start(a,dataA,port);child=old.child;
  assert.equal(old.result.installationId,first.result.installationId);
  assert.equal(await launch(a,port),1);
  await stop(child);child=null;
  fs.writeFileSync(packageFile,JSON.stringify(oldPackage));

  // Older releases did not report installationId.
  legacy=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({application:'NagarLedgerOffline',version:'0.7.2',setupRequired:true}));});
  legacy.listen(0,'127.0.0.1');await once(legacy,'listening');
  legacyPort=legacy.address().port;
  assert.equal(await launch(a,legacyPort),1,'Legacy service must be refused');
  assert.equal((await status(legacyPort)).version,'0.7.2','Legacy listener must not be stopped');
  console.log('Windows launcher isolation: same install accepted; different folder, alternate data, old version and legacy service rejected.');
 }finally{
  await stop(child);
  if(legacy){legacy.close();await once(legacy,'close');}
  fs.rmSync(work,{recursive:true,force:true,maxRetries:5,retryDelay:200});
 }
}
main().catch(e=>{console.error(e);process.exitCode=1;});

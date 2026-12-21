const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const root = path.join(__dirname,'..','web-demo');

test('synthetic browser journals reject invalid funds and preserve balanced data', async () => {
  const sample = JSON.parse(fs.readFileSync(path.join(root,'demo-state.json'),'utf8'));
  const storage = new Map();
  const window = {fetch: async () => new Response(JSON.stringify(sample)),addEventListener(){}};
  const context = {window, sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},document:{addEventListener(){}},Response,URL,location:{href:'https://demo.invalid/'},crypto:require('node:crypto'),Date};
  vm.runInNewContext(fs.readFileSync(path.join(root,'demo-api.js'),'utf8'),context);
  const before=(await (await window.fetch('/api/data')).json()).journals.length;
  const codes=sample.data.heads.filter(h=>h.verified).slice(0,2).map(h=>h.code);
  assert.equal(codes.length,2);
  const payload={date:'2024-04-01',fund:'Invalid Fund',narrative:'Synthetic validation',lines:[{code:codes[0],debit:100,credit:0},{code:codes[1],debit:0,credit:100}]};
  const post=()=>window.fetch('/api/action',{method:'POST',body:JSON.stringify({action:'journal.post',payload})});
  assert.equal((await post()).status,400);
  assert.equal((await (await window.fetch('/api/data')).json()).journals.length,before);
  payload.fund='General Fund'; assert.equal((await post()).status,200);
  const after=(await (await window.fetch('/api/data')).json());
  assert.equal(after.journals.length,before+1);
  assert.equal(after.journals.at(-1).fund,'General Fund');
  payload.lines[1].credit=99; assert.equal((await post()).status,400);
  assert.equal((await (await window.fetch('/api/data')).json()).journals.length,before+1);
});

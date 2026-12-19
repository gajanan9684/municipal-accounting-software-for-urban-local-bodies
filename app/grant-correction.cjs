'use strict';
const {randomUUID}=require('node:crypto');

// Called only inside CouncilDB.action's immediate transaction. Preserve the
// original ledger rows and append both offset and replacement journals.
function correctGrant(store,actor,p){
  const {domain,today}=require('./database.cjs');
  if(actor.role!=='chief')throw Error('Chief Officer authorisation required.');
  const r=store.docs('records').find(row=>row.id===p.id&&row.module==='grants'&&row.kind==='receipt');
  if(!r||p.revision!==r.revision)throw Error('Refresh the grant receipt before correcting it.');
  if(typeof p.reason!=='string'||!p.reason.trim()||p.reason.length>400)throw Error('Enter a correction reason of up to 400 characters.');
  const reason=p.reason.trim(),date=today();
  if(!Number.isSafeInteger(p.amount)||p.amount<=0||p.amount===r.values.amount)throw Error('Enter a different positive receipt amount.');
  const source=r.currentGrantSource||'record:'+r.id;
  const j=store.db.prepare('SELECT * FROM journals WHERE source=?').get(source);
  if(!j||j.reversed_by||j.fund!==r.fund||domain.fy(j.date)!==domain.fy(date)||domain.fy(r.values.date)!==domain.fy(date))
    throw Error('Only active current-year grant receipts can be corrected here.');
  const lines=store.db.prepare('SELECT code,debit,credit,bank_account_id FROM lines WHERE journal_id=?').all(j.id);
  const dr=lines.find(x=>x.debit),cr=lines.find(x=>x.credit);
  if(lines.length!==2||dr?.bank_account_id!==r.values.bankAccount||!cr||cr.bank_account_id||
     dr.debit!==r.values.amount||cr.credit!==dr.debit||(r.values.schemeId||null)!==j.scheme_id)
    throw Error('Review the bank, scheme and original journal before correcting this receipt.');
  const values=store.record(actor,{...r,values:{...r.values,amount:p.amount}},r);
  const reversal=store.reverse(actor,{id:j.id,date,reason},false,false,true);
  const currentGrantSource='grant-correction:'+r.id+':'+randomUUID();
  const replacement=store.post(actor,{date,fund:j.fund,department:j.department,narrative:'Grant correction for '+j.number+' / '+reason,
    schemeId:j.scheme_id,source:currentGrantSource,lines:[{...dr,debit:p.amount},{...cr,credit:p.amount}]});
  const edit={at:new Date().toISOString(),actorId:actor.id,actor:actor.name,role:actor.role,reason,posted:true,
    before:r.values,after:values,original:j.number,reversal:reversal.number,replacement:replacement.number};
  const updated={...r,values,currentGrantSource,editTrail:[...(r.editTrail||[]),edit],revision:r.revision+1};
  store.put('records',updated);
  store.audit(actor,'grant.corrected',r.id,r,updated);
  return {reversal,replacement};
}
module.exports={correctGrant};

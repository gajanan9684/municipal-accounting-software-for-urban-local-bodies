'use strict';
const {expenditureBudget}=require('./budget-parts.cjs');
const {domain,today}=require('./database.cjs');

// Read only. Keep commitments and GL movements separate: an accrual can appear in both.
function review(store,actor,year=domain.fy(today())){
  if(!['accounts','chief','auditor'].includes(actor.role))throw Error('Accounts, Chief Officer or Auditor access required.');
  const state=store.paymentState(),records=store.docs('records');
  const journals=store.db.prepare('SELECT * FROM journals ORDER BY date,number').all();
  const years=new Set([domain.fy(today()),...state.budgets.map(b=>b.fy),...journals.map(j=>domain.fy(j.date))]);
  if(!years.has(year))throw Error('Unknown financial year.');
  const sources=new Map(journals.filter(j=>j.source).map(j=>[j.source,j]));
  const entries=new Map(journals.map(j=>[j.id,j]));
  const key=(fund,account)=>JSON.stringify([fund,account]);
  const movements=new Map(),totals=new Map(),exceptions=[],grants=[],payments=[],banks=[];
  const flag=(kind,reference,detail)=>exceptions.push({kind,reference,detail});
  for(const j of journals){
    if(j.source?.startsWith('reversal:')){
      const original=entries.get(j.source.slice(9));
      if(original&&j.date<original.date)flag('Earlier reversal',j.number,original.number);
    }
  }
  for(const line of store.db.prepare('SELECT * FROM lines').iterate()){
    const j=entries.get(line.journal_id);
    totals.set(j.id,(totals.get(j.id)||0)+line.debit);
    const original=j.source?.startsWith('reversal:')?entries.get(j.source.slice(9)):j;
    if(domain.fy(j.date)!==year||original?.source?.startsWith('bank.opening:'))continue;
    const k=key(j.fund,line.code);
    movements.set(k,(movements.get(k)||0)+line.debit-line.credit);
  }
  const budgets=state.budgets.filter(b=>b.fy===year).map(b=>{
    const expense=expenditureBudget(b);
    const k=key(b.fund,b.account),actual=(movements.get(k)||0)*(expense?1:-1);
    movements.delete(k);
    const used=expense?domain.budgetUsed(state,b)+(state.payrollHolds[[b.account,b.fund,year].join('|')]||0):null;
    if(used>b.amount||actual>b.amount&&expense)flag('Budget exceeded',b.account,b.fund+' / '+year);
    return {fund:b.fund,account:b.account,part:b.budgetType||'Expenditure',allocation:b.amount,
      opening:b.openingUsed,used,available:expense?b.amount-used:null,actual,variance:b.amount-actual};
  });
  for(const [k,amount] of movements){
    const [fund,account]=JSON.parse(k);
    if(amount&&['1','2'].includes(account[3]))flag('Unbudgeted movement',account,fund+' / '+year);
  }
  for(const v of state.vouchers.filter(v=>v.status==='paid')){
    const n=v.cancellations?.length||0;
    const j=sources.get('voucher-payment:'+v.id+(n?':'+n:''));
    if(!j||j.reversed_by||!v.payment)flag('Paid without active payment',v.ref,v.id);
    else if(actor.role==='chief'&&domain.fy(j.date)===year)payments.push({id:v.id,version:v.version,
      ref:v.ref,payee:v.payee,date:j.date,number:v.payment.voucherNumber,reference:v.payment.reference,net:domain.amount(v).net});
  }
  const sanctions=new Map();
  for(const r of records.filter(r=>r.module==='grants'&&r.kind==='sanction'))
    sanctions.set(r.id,{r,receipt:0,utilisation:0});
  for(const r of records){
    const x=r.values;
    if(r.module==='grants'&&['receipt','utilisation'].includes(r.kind)){
      const parent=sanctions.get(x.parentId);
      if(parent)parent[r.kind]+=x.amount;
      else flag('Missing sanction',x.reference,r.id);
      const j=sources.get(r.currentGrantSource||'record:'+r.id);
      if(r.kind==='receipt'&&actor.role==='chief'&&j&&!j.reversed_by&&domain.fy(j.date)===year&&year===domain.fy(today()))
        grants.push({id:r.id,revision:r.revision,reference:x.reference,bank:x.bankName,amount:x.amount,number:j.number});
      if(j&&(j.reversed_by||totals.get(j.id)!==x.amount||j.fund!==r.fund||(x.schemeId&&j.scheme_id!==x.schemeId)))
        flag('Review grant journal',x.reference,j.number);
    }
    if(r.module==='bank'&&r.kind==='reconciliation'&&domain.fy(x.date)===year){
      const book=store.bankBalance(x.bankAccount,x.date),adjusted=x.statement-x.unpresented+x.uncleared+x.other;
      banks.push({reference:x.reference,date:x.date,bank:x.bankName+' / '+x.bankCode,book,adjusted,difference:book-adjusted,change:book-x.bookBalance});
      if(book!==adjusted||book!==x.bookBalance)flag('Review bank reconciliation',x.reference,x.date);
    }
  }
  for(const {r,receipt,utilisation} of sanctions.values()){
    if(Math.max(receipt,utilisation)>r.values.amount)flag('Sanction exceeded',r.values.reference,r.id);
  }
  const closed=new Set();
  for(const entry of store.db.prepare("SELECT action,entity,after_json FROM audit WHERE action IN ('year.close','budget.updated','budget.transfer','payment.budget') ORDER BY seq").iterate()){
    if(entry.action==='year.close'){closed.add(entry.entity);continue;}
    for(const b of [JSON.parse(entry.after_json)].flat()){
      if(b&&closed.has(b.fy))flag('Budget changed after close',b.account||b.functionCode+b.objectCode,b.fund+' / '+b.fy);
    }
  }
  return {year,years:[...years].sort().reverse(),budgets,banks,exceptions,grants,payments,chief:actor.role==='chief'};
}
module.exports={review};

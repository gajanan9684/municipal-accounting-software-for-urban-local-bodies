'use strict';
const byId=id=>document.getElementById(id);
const rupees=new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
function table(id,columns,rows){
  const host=byId(id);
  host.replaceChildren();
  if(!rows.length){host.textContent='No matching entries.';return;}
  const t=document.createElement('table'),head=t.createTHead().insertRow(),body=t.createTBody();
  for(const [name,,numeric] of columns){
    const th=document.createElement('th');
    th.textContent=name;
    if(numeric)th.className='num';
    head.append(th);
  }
  for(const row of rows){
    const tr=body.insertRow();
    for(const [,key,numeric] of columns){
      const cell=tr.insertCell(),value=row[key];
      if(key==='cancel'||key==='correct'){
        const button=document.createElement('button');
        button.textContent=key==='cancel'?'Cancel payment':'Correct amount';
        button.onclick=()=>key==='cancel'?cancel(row,button):correct(row,button);
        cell.append(button);
      }else{
        cell.textContent=value==null?'—':numeric?rupees.format(value/100):value;
        if(numeric)cell.className='num'+(value<0||(['difference','change'].includes(key)&&value!==0)?' alert':'');
      }
    }
  }
  host.append(t);
}
async function read(url,options){
  const response=await fetch(url,options),data=await response.json();
  if(!response.ok)throw Error(data.error||'Unable to read the council ledger.');
  return data;
}
async function correct(row,button){
  const raw=prompt('Revised total in rupees for '+row.reference);
  if(raw===null)return;
  if(!/^\d+(?:\.\d{1,2})?$/.test(raw.trim()))return alert('Enter rupees with up to two decimal places.');
  const amount=Math.round(Number(raw)*100);
  const reason=prompt('Reason for replacing '+row.number+' with ₹'+rupees.format(amount/100));
  if(!reason?.trim()||!confirm('Reverse and replace '+row.number+' for ₹'+rupees.format(amount/100)+'?'))return;
  button.disabled=true;
  try{
    await read('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      action:'grant.correct',payload:{id:row.id,revision:row.revision,amount,reason}
    })});
    await load('Grant corrected. Check the new journal and bank reconciliation.');
  }catch(e){alert(e.message);button.disabled=false;}
}
async function cancel(row,button){
  const reason=prompt('Reason for cancelling '+row.number+' for '+row.payee+' (₹'+rupees.format(row.net/100)+')');
  if(!reason?.trim()||!confirm('Confirm funds recovered or payment stopped. Reverse '+row.number+' today?'))return;
  button.disabled=true;
  try{
    await read('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      action:'payment.cancel',payload:{id:row.id,version:row.version,reason}
    })});
    await load('Payment reversed. Voucher returned to the approved queue.');
  }catch(e){alert(e.message);button.disabled=false;}
}
async function load(message=''){
  const year=byId('year');
  year.disabled=true;
  byId('results').hidden=true;
  try{
    const data=await read('/api/review?year='+encodeURIComponent(year.value));
    year.replaceChildren(...data.years.map(y=>new Option(y,y,false,y===data.year)));
    table('budgets',[['Fund','fund'],['Head','account'],['Part','part'],['Allocation','allocation',1],['Opening used','opening',1],['Used','used',1],['Available','available',1],['Ledger actual','actual',1],['Variance','variance',1]],data.budgets);
    table('banks',[['Bank','bank'],['Date','date'],['Reference','reference'],['Book','book',1],['Adjusted statement','adjusted',1],['Difference','difference',1],['Change','change',1]],data.banks);
    table('exceptions',[['Check','kind'],['Reference','reference'],['Details','detail']],data.exceptions);
    byId('correct').hidden=byId('cancel').hidden=!data.chief;
    table('grants',[['Receipt','reference'],['Journal','number'],['Bank','bank'],['Registered','amount',1],['Action','correct']],data.grants);
    table('payments',[['Voucher','number'],['Date','date'],['Payee','payee'],['Reference','reference'],['Net','net',1],['Action','cancel']],data.payments);
    byId('message').textContent=message;
    byId('results').hidden=false;
  }catch(e){byId('message').textContent=e.message;}
  finally{year.disabled=false;}
}
byId('year').onchange=()=>load();
byId('print').onclick=()=>window.print();
load();

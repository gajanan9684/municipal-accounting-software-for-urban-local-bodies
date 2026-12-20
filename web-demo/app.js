(() => {
  'use strict';
  const accounts = [
    {code:'0304821',name:'Bank · General Fund',type:'Asset'},
    {code:'0303630',name:'Payables / opening funds',type:'Liability'},
    {code:'0302215',name:'General administration expenditure',type:'Expenditure',allocation:50000000},
    {code:'0402211',name:'Water supply expenditure',type:'Expenditure',allocation:32000000},
    {code:'0301100',name:'Municipal receipts',type:'Revenue'}
  ];
  const opening = [
    {id:'OPEN-001',date:'2026-04-01',reference:'OPEN-001',narration:'Sample opening bank balance',debit:'0304821',credit:'0303630',paise:20000000},
    {id:'DEMO-002',date:'2026-04-16',reference:'DEMO-002',narration:'Sample municipal receipt',debit:'0304821',credit:'0301100',paise:1500000},
    {id:'DEMO-003',date:'2026-05-02',reference:'DEMO-003',narration:'Sample water supply expense paid',debit:'0402211',credit:'0304821',paise:750000}
  ];
  const storageKey='municipal-accounting-public-demo-v1';
  const $=id=>document.getElementById(id);
  const format=paise=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(paise/100);
  function read(){try{const data=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(data)&&data.every(valid))return data;}catch{}return structuredClone(opening);}
  function valid(row){return row&&typeof row.id==='string'&&typeof row.reference==='string'&&typeof row.narration==='string'&&/^\d{4}-\d\d-\d\d$/.test(row.date)&&accounts.some(a=>a.code===row.debit)&&accounts.some(a=>a.code===row.credit)&&row.debit!==row.credit&&Number.isSafeInteger(row.paise)&&row.paise>0&&row.paise<=1000000000;}
  let entries=read();
  function cell(row,value,className){const td=document.createElement('td');td.textContent=value;if(className)td.className=className;row.append(td);}
  function table(id,rows){$(id).replaceChildren(...rows);}
  function label(code){const a=accounts.find(a=>a.code===code);return `${code} · ${a.name}`;}
  function render(){
    const expense=code=>entries.reduce((sum,e)=>sum+(e.debit===code?e.paise:0)-(e.credit===code?e.paise:0),0);
    const balance=entries.reduce((sum,e)=>sum+(e.debit==='0304821'?e.paise:0)-(e.credit==='0304821'?e.paise:0),0);
    const spent=expense('0302215')+expense('0402211');
    $('bank-balance').textContent=format(balance);$('expenditure').textContent=format(spent);
    $('available').textContent=format(82000000-spent);$('entry-count').textContent=`${entries.length} entries`;
    table('journal-rows',entries.map(e=>{const tr=document.createElement('tr');[e.date,e.reference,e.narration,label(e.debit),label(e.credit)].forEach(v=>cell(tr,v));cell(tr,format(e.paise),'right');return tr;}));
    table('budget-rows',accounts.filter(a=>a.allocation).map(a=>{const tr=document.createElement('tr');cell(tr,label(a.code));cell(tr,a.type);cell(tr,format(a.allocation),'right');cell(tr,format(expense(a.code)),'right');cell(tr,format(a.allocation-expense(a.code)),'right');return tr;}));
    let running=0;const bankRows=[];
    for(const e of entries.filter(e=>e.debit==='0304821'||e.credit==='0304821').sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id))){
      const debit=e.debit==='0304821'?e.paise:0,credit=e.credit==='0304821'?e.paise:0;
      running+=debit-credit;
      const tr=document.createElement('tr');cell(tr,e.date);cell(tr,e.reference);cell(tr,e.narration);cell(tr,debit?format(debit):'—','right');cell(tr,credit?format(credit):'—','right');cell(tr,format(running),'right');bankRows.push(tr);
    }
    table('bank-rows',bankRows);
  }
  for(const id of ['debit','credit']){
    for(const a of accounts){const option=document.createElement('option');option.value=a.code;option.textContent=label(a.code);$(id).append(option);}
  }
  $('debit').value='0302215';$('credit').value='0304821';$('date').value=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
  $('entry-form').addEventListener('submit',event=>{
    event.preventDefault();const reference=$('reference').value.trim(),narration=$('narration').value.trim();
    const value=$('amount').value.trim(),paise=Math.round(Number(value)*100);
    const row={id:crypto.randomUUID(),date:$('date').value,reference,narration,debit:$('debit').value,credit:$('credit').value,paise};
    const error=$('form-message');error.textContent='';
    if(!/^\d+(?:\.\d{1,2})?$/.test(value)||!valid(row)){error.textContent='Enter a valid amount and use different debit and credit accounts.';return;}
    if(entries.some(e=>e.reference.toLowerCase()===reference.toLowerCase())){error.textContent='This reference is already in the sample journal.';return;}
    entries.push(row);localStorage.setItem(storageKey,JSON.stringify(entries));render();$('entry-form').reset();$('date').value=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});$('debit').value='0302215';$('credit').value='0304821';error.textContent='Sample journal posted in this browser.';
  });
  $('reset').addEventListener('click',()=>{if(!confirm('Reset all sample entries in this browser?'))return;entries=structuredClone(opening);localStorage.removeItem(storageKey);render();$('form-message').textContent='Sample entries reset.';});
  $('export').addEventListener('click',()=>{const quote=value=>'"'+String(value).replaceAll('"','""')+'"';const rows=[['Date','Reference','Narration','Debit account','Credit account','Amount INR'],...entries.map(e=>[e.date,e.reference,e.narration,e.debit,e.credit,(e.paise/100).toFixed(2)])];const csv='\ufeff'+rows.map(row=>row.map(quote).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='municipal-accounting-sample.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  render();
})();

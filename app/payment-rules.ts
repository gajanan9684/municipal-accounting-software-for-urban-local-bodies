import {FUNCTION_CODES} from './function-codes.cjs';
import {BUDGET_PARTS, expenditureBudget} from './budget-parts.cjs';
export type Role = 'hod'|'auditor'|'accounts'|'chief'|'cashier';
export type Stage = 'draft'|'auditor'|'accounts'|'chief'|'approved'|'returned'|'paid';
export const ROLES:Record<Role,string> = {hod:'Head of Department',auditor:'Internal Auditor',accounts:'Accounts Officer',chief:'Chief Officer',cashier:'Cashier'};
export const STAGES:Record<Stage,string> = {draft:'Draft',auditor:'Internal audit',accounts:'Accounts review',chief:'Chief approval',approved:'Ready for payment',returned:'Returned',paid:'Paid'};
const LEGACY_FUNCTIONS = [
 ['030','General Administration',81],['040','Finance / Accounts / Audit',81],
 ['211','Bridges and Fly Overs',84],['212','Cement Concrete Roads',84],['213','Cement Roads',84],['214','Asphalt / Tar Roads',84],['215','WBM Roads',84],['216','Paver Blocks',84],['217','Murrum Roads',84],['220','Pedestrian Facilities',84],['221','Pavements / Footpaths',84],['230','Storm Water Drains',84],['231','Road Side Drains',84],['232','Nallah Works',84],['240','Street Lighting',84],['241','Street Lightings',84],['242','Traffic Signals',84],['250','Parking Facilities',84],
 ['310','Piped Water Supply',85],['311','Water Source',85],['312','Purchase of Water',85],['313','Transmission Mains',85],['314','Water Treatment',85],['315','ESR / GSR',85],['316','Distribution Pipelines',85],['320','Other Water Supply',85],['321','Tankers Supply',85],['330','Sewerage and Sullage',85],['331','Sewage Treatment Plant',85],['332','Sewerage Lines',85],['333','Sewage Pumping Stations',85],
 ['340','Solid Waste Management',86],['341','Collection & Transportation',86],['342','Secondary Storage',86],['343','Road Cleaning',86],['344','Litter Bins',86],['345','Cleaning of Gutters / Nallahs',86],['346','Waste Processing',86],['347','Dumping Grounds',86],['350','Public Conveniences',86],['351','Public Washing Places',86],['352','Public Toilets in Slums',86],['353','Toilets in Public Places',86],['354','Urinals in Public Places',86],['355','Mobile Toilets',86],['356','Mobile Urinals',86],['410','Licensing Services',86],
] as const;
// Appendix IA is the source-of-truth function master. Object codes stay in
// OBJECTS until Appendix IB is supplied and imported separately.
export const FUNCTIONS = FUNCTION_CODES.map(x=>[x.code,x.name,0] as const);
export const OBJECTS = [
 ['2211','Water Charges',106],['2212','Electricity Charges',106],['2213','Expenditure on Refreshment',106],['2214','Printing and Stationery',106],['2215','Purchases of Office Consumables',106],['2216','Insurance of Property',106],['2219','Other Office Expenses',106],['2221','Telephones',106],['2222','Mobiles',106],['2223','Fax and Telegrams',106],
 ['2271','Audit Fees',108],['2272','Legal Fees',108],['2273','Engineering Services',108],['2274','Other Professionals',108],['2279','Other Fees',108],['2281','General Advertisements',108],['2282','Publicity of Schemes',108],['2283','Advertisements on Special Occasions',108],
 ['2310','Interest on Loan from GoI',109],['2320','Interest on Loan from GoM',109],['2330','Interest on Loan from Bank',109],['2340','Bank Charges',109],['2410','Repairs: Lands',109],['2420','Repairs: Buildings & Premises',109],['2431','Repairs: Bridges',109],['2432','Repairs: Gutters & Nallahs',109],['2433','Repairs: Roads & Foot Paths',109],['2434','Repairs: Toilets',109],['2440','Repairs: Plant and Machineries',109],['2450','Repairs: Electrical Installations',110],['2460','Repairs: Vehicles',110],['2470','Repairs: Office Equipment / Computers',110],['2480','Repairs: Furniture and Fixtures',110],['2490','Repairs: Other Assets',110],
 ['2510','Purchase of Water for Supply',111],['2520','Purchase of Consumables',111],['2531','Books for Distribution to Public',111],['2532','Medicines for Distribution to Public',111],['2533','Water Meters',111],['2540','Maintenance of Premises (other than R&M)',111],['2550','Works & Operation Contract',111],['2560','Hire Charges',111],['2571','Felicitations and Functions',111],['2572','Security Expenses',111],['2579','Other Programme Expenses',111],['2580','Municipal and Other Government Taxes',111],
] as const;
export const FUNDS = ['General Fund','Education Fund','Transport Fund','Water Supply and Sewerage Fund','General Provident Fund','Pension Fund','Tree Authority Fund','Salary Reserve Fund','Woman and Child Welfare Fund','Economically Weaker Section Fund','Sinking Fund'];
export const RECOVERIES=[['3620','Security Deposits',122],['3670','Deductions',122],['3819','Other Recoveries on Behalf of Government',123]] as const;
export type Member={id:string;email:string;name:string;role:Role;department:string;userId?:string;active:boolean};
export type Bill={id:string;number:string;invoice:string;payee:string;date:string;received:string;department:string};
export type Line={description:string;qty:number;rate:number;unit:string};
export type Deduction={name:string;code:string;amount:number;basis:string};
export type Attachment={key:string;name:string;size:number};
export type Event={id:string;at:string;actor:string;actorId:string;role:Role;action:string;note:string;voucherId?:string;before?:string};
export type Voucher={id:string;ref:string;billId:string;department:string;payee:string;invoice:string;date:string;workOrder:string;sanction:string;kind:'First'|'Running'|'Final';functionCode:string;objectCode:string;fund:string;ward:string;functionary:string;lines:Line[];deductions:Deduction[];measurement:string;stock:string;previousPayments:string;completion:string;checks:boolean;attachments:Attachment[];status:Stage;creator:string;created:string;updated:string;history:Event[];journalRef?:string;delegation?:string;payment?:{mode:string;reference:string;date:string;bankCode:string;voucherNumber:string;cashbook:string;receiver:string};version:number};
export type Budget={id:string;account:string;functionCode?:string;objectCode?:string;budgetType?:string;fund:string;fy:string;amount:number;openingUsed:number;sanction:string};
export type State={settings:{name:string;delegation:string;softwareAuthority:string;languageOrder:string};members:Member[];departments:string[];bills:Bill[];vouchers:Voucher[];budgets:Budget[];events:Event[]};
export function emptyState():State{return {settings:{name:'Municipal Council',delegation:'',softwareAuthority:'',languageOrder:''},members:[],departments:['Public Works','Water Supply','Sanitation','General Administration','Street Lighting','Education','Health'],bills:[],vouchers:[],budgets:[],events:[]};}
export function fy(date:string){const d=new Date(date+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date)throw Error('Enter a valid date.');const y=d.getUTCFullYear()-(d.getUTCMonth()<3?1:0);return `${y}-${String(y+1).slice(-2)}`;}
export function amount(v:Pick<Voucher,'lines'|'deductions'>){const gross=v.lines.reduce((s,l)=>s+Math.round(l.qty*l.rate),0),deductions=v.deductions.reduce((s,d)=>s+d.amount,0),beforeRound=gross-deductions,net=Math.round(beforeRound/100)*100;if(![gross,deductions,net].every(Number.isSafeInteger)||gross>1e12||deductions>1e12)throw Error('Voucher totals exceed the supported monetary range.');return {gross,deductions,net,rounding:net-beforeRound};}
export const account=(v:Pick<Voucher,'functionCode'|'objectCode'>)=>v.functionCode+v.objectCode;
export function budgetUsed(s:State,b:Budget,exclude=''){return b.openingUsed+s.vouchers.filter(v=>v.id!==exclude&&account(v)===b.account&&v.fund===b.fund&&fy(v.date)===b.fy&&!['returned','draft'].includes(v.status)).reduce((n,v)=>n+amount(v).gross,0);}
export function event(m:Member,action:string,note='',voucherId?:string):Event{return {id:crypto.randomUUID(),at:new Date().toISOString(),actor:m.name,actorId:m.id,role:m.role,action,note,voucherId};}
function text(v:unknown,max=300){if(typeof v!=='string'||!v.trim()||v.length>max)throw Error(`A required text field is missing or exceeds ${max} characters.`);return v.trim();}
function money(v:unknown){if(!Number.isSafeInteger(v)||Number(v)<0||Number(v)>1e12)throw Error('Enter a valid non-negative amount in paise.');return Number(v);}
function access(m:Member,v:Voucher){if(m.role==='hod'&&m.department!==v.department)throw Error('This voucher belongs to another department.');}
export function validate(s:State,v:Voucher){
 const bill=s.bills.find(b=>b.id===v.billId);if(!bill||bill.department!==v.department)throw Error('Select a bill registered by the Accounts Officer (Form 13).');
 if(bill.payee!==v.payee||bill.invoice!==v.invoice)throw Error('Payee and invoice must match the bill register.');
 text(v.workOrder,80);text(v.sanction,160);text(v.ward,60);text(v.functionary,80);fy(v.date);
 if(v.date<bill.date||v.date>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}))throw Error('Voucher date must be on or after the bill and cannot be in the future.');
 if(!FUNCTIONS.some(x=>x[0]===v.functionCode)||!/^[0-9]{4}$/.test(v.objectCode))throw Error('Choose a valid Appendix IA function and enter a four-digit object code. Appendix IB validation will be applied after import.');
 if(!FUNDS.includes(v.fund))throw Error('Choose a prescribed fund.');
 if(!['First','Running','Final'].includes(v.kind))throw Error('Choose First, Running or Final bill.');
 if(!v.lines?.length||v.lines.length>50)throw Error('Enter between one and 50 voucher item lines.');
 v.lines.forEach(l=>{text(l.description,600);text(l.unit,30);money(l.rate);if(!Number.isFinite(l.qty)||l.qty<=0||l.qty>1e7)throw Error('Quantity must be greater than zero.');});
 if(!v.deductions||v.deductions.length>50)throw Error('Use up to 50 itemised deductions or recoveries.');
 v.deductions.forEach(d=>{text(d.name,150);text(d.basis,600);if(!/^\d{7}$/.test(d.code)||!FUNCTIONS.some(x=>x[0]===d.code.slice(0,3))||!(d.code[3]==='3'||d.code.slice(3,5)==='47'))throw Error('Every recovery needs a verified liability or loan/advance account head.');money(d.amount);});
 const a=amount(v);if(a.gross<=0||a.deductions>a.gross||a.net<=0)throw Error('The bill must have a positive net amount; deductions cannot exceed gross.');
 if(!v.measurement.trim()||!v.stock.trim())throw Error('Enter measurement and stock book references, or a reason why each is not applicable.');
 if(v.kind!=='First'&&!v.previousPayments.trim())throw Error('Running and final bills require the prior payment and retention schedule (rule 154).');
 if(v.kind==='Final'&&!v.completion.trim())throw Error('Final bills require completion / asset-ready / defect liability details (rule 155).');
 if(!v.checks)throw Error('Confirm the HOD verification checklist.');
 const b=s.budgets.find(b=>expenditureBudget(b)&&b.account===account(v)&&b.fund===v.fund&&b.fy===fy(v.date));
 if(!b)throw Error('No sanctioned budget exists for this account, fund and financial year.');
 if(b.amount-budgetUsed(s,b,v.id)<a.gross)throw Error('Insufficient uncommitted budget.');
}
export function apply(s:State,m:Member,action:string,p:any):State{
 const now=new Date().toISOString();if(!m.active)throw Error('Your access is disabled.');
 if(action==='settings'){if(m.role!=='chief')throw Error('Only the Chief Officer can configure the council.');s.settings={name:text(p.name,100),delegation:text(p.delegation,200),softwareAuthority:String(p.softwareAuthority||'').slice(0,200),languageOrder:String(p.languageOrder||'').slice(0,200)};s.events.push(event(m,'Council settings updated'));return s;}
 if(action==='department'){if(m.role!=='chief')throw Error('Only the Chief Officer can add departments.');const name=text(p.name,70);if(s.departments.includes(name))throw Error('Department already exists.');s.departments.push(name);s.events.push(event(m,'Department added',name));return s;}
 if(action==='member'){if(m.role!=='chief')throw Error('Only the Chief Officer can manage access.');if(!Object.keys(ROLES).includes(p.role))throw Error('Choose a valid role.');const email=text(p.email,150).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Enter a valid email.');if(s.members.some(x=>x.email===email))throw Error('An access record for this email already exists.');if(p.role==='hod'&&!s.departments.includes(p.department))throw Error('Choose a department.');s.members.push({id:crypto.randomUUID(),email,name:text(p.name,100),role:p.role,department:p.role==='hod'?p.department:'All departments',active:true});s.events.push(event(m,'Staff access added',`${email} · ${ROLES[p.role as Role]}`));return s;}
 if(action==='toggleMember'){if(m.role!=='chief')throw Error('Only the Chief Officer can manage access.');const target=s.members.find(x=>x.id===p.id);if(!target||target.id===m.id)throw Error('Your own account cannot be disabled.');target.active=!target.active;s.events.push(event(m,target.active?'Staff access enabled':'Staff access disabled',target.email));return s;}
 if(action==='bill'){if(m.role!=='accounts')throw Error('Bills are first registered by the Accounts Department (rule 145).');if(!s.departments.includes(p.department))throw Error('Choose a department.');const invoice=text(p.invoice,70),payee=text(p.payee,100);if(s.bills.some(b=>b.invoice.toLowerCase()===invoice.toLowerCase()&&b.payee.toLowerCase()===payee.toLowerCase()))throw Error('This payee / invoice is already registered.');fy(p.date);fy(p.received);if(p.received<p.date)throw Error('Receipt date cannot precede the invoice.');const period=p.received.slice(5,7)+p.received.slice(2,4),seq=s.bills.filter(b=>b.received.slice(0,7)===p.received.slice(0,7)).length+1;const b={id:crypto.randomUUID(),number:`${seq}-${period}`,invoice,payee,date:p.date,received:p.received,department:p.department};s.bills.push(b);s.events.push(event(m,'Bill registered',`${b.number} · ${payee}`));return s;}
 if (action === 'budget') {
   if (m.role !== 'accounts') throw Error('Only Accounts can record sanctioned budget allocations.');
   const {account, budgetType, fund, fy: year, amount, openingUsed, sanction} = p;
   if (!/^\d{7}$/.test(account) || !BUDGET_PARTS.includes(budgetType)) throw Error('Choose an account and budget part.');
   if (!FUNDS.includes(fund) || !/^\d{4}-\d{2}$/.test(year)) throw Error('Choose a fund and financial year.');
   money(amount);
   money(openingUsed);
   text(sanction,160);
   if (amount < openingUsed) throw Error('Opening utilisation exceeds the allocation.');
   if (s.budgets.some(b => b.account === account && b.fund === fund && b.fy === year)) throw Error('Allocation exists. Reappropriation requires a separate authorised process.');
   s.budgets.push({id:crypto.randomUUID(), account, functionCode:account.slice(0,3), objectCode:account.slice(3), budgetType, fund, fy:year, amount, openingUsed, sanction});
   s.events.push(event(m,'Sanctioned budget recorded',account+' · '+sanction));
   return s;
 }
 if(action==='saveVoucher'){
  if(m.role!=='hod')throw Error('Only an HOD can prepare vouchers.');const bill=s.bills.find(b=>b.id===p.billId&&b.department===m.department);if(!bill)throw Error('Select a registered bill for your department.');
  let v=s.vouchers.find(v=>v.id===p.id);if(v){access(m,v);if(v.creator!==m.id||!['draft','returned'].includes(v.status))throw Error('Only your own draft / returned voucher may be revised.');if(v.version!==p.version)throw Error('This voucher changed. Refresh before editing.');}else{if(s.vouchers.some(v=>v.billId===bill.id))throw Error('A voucher already exists for this bill.');}
  const allowed=['date','workOrder','sanction','kind','functionCode','objectCode','fund','ward','functionary','lines','deductions','measurement','stock','previousPayments','completion','checks','attachments'];const fields:any={};allowed.forEach(k=>fields[k]=p[k]);
  const next:Voucher={...fields,id:v?.id||crypto.randomUUID(),ref:v?.ref||`PV-${fy(p.date)}/${String(s.vouchers.length+1).padStart(4,'0')}`,billId:bill.id,payee:bill.payee,invoice:bill.invoice,department:bill.department,status:'draft',creator:m.id,created:v?.created||now,updated:now,version:(v?.version||0)+1,history:[...(v?.history||[]),event(m,v?'Draft revised':'Draft created','',v?.id)]};
  if(!Array.isArray(next.lines)||!Array.isArray(next.deductions)||!Array.isArray(next.attachments))throw Error('Invalid voucher data.');
  const audit=next.history[next.history.length-1];audit.voucherId=next.id;if(v){const {history,...before}=v;audit.before=JSON.stringify(before);audit.note='Previous voucher values retained in the original-record snapshot.';s.vouchers[s.vouchers.indexOf(v)]=next;}else s.vouchers.push(next);s.events.push(audit);return s;
 }
 const v=s.vouchers.find(v=>v.id===p.id);if(!v)throw Error('Voucher not found.');access(m,v);if(v.version!==p.version)throw Error('The voucher changed in another session. Refresh and review it again.');
 let note=String(p.note||'').trim().slice(0,1000);
 if(action==='submit'){if(m.role!=='hod'||v.creator!==m.id||v.status!=='draft')throw Error('Only the preparing HOD can submit a draft.');validate(s,v);v.status='auditor';note='HOD verified claim, sanction, updated deduction basis, measurements, prior bills and budget.';}
 else if(action==='approve'){
  if(m.role!==v.status||!['auditor','accounts','chief'].includes(v.status))throw Error('This voucher is not assigned to your approval stage.');
  if(v.history.some(e=>e.action==='approve'&&e.actorId===m.id&&e.role!==m.role))throw Error('Approval stages require distinct officers.');validate(s,v);
  if(!p.confirm)throw Error('Confirm that the required checks are complete.');
  if(m.role==='accounts'){v.journalRef=text(p.journalRef,100);note=text(note,1000);}
  if(m.role==='chief'){v.delegation=text(p.delegation||s.settings.delegation,200);if(!s.settings.softwareAuthority)throw Error('Record Government / DMA software authorisation under rule 480 in Council settings before final live approval.');}
  v.status=m.role==='auditor'?'accounts':m.role==='accounts'?'chief':'approved';
 }
 else if(action==='return'){if(m.role!==v.status||!['auditor','accounts','chief'].includes(v.status))throw Error('Only the assigned reviewer can return this voucher.');note=text(note,1000);v.status='returned';}
 else if(action==='pay'){
  if(m.role!=='cashier'||v.status!=='approved')throw Error('Only the separate Cashier can record payment after all approvals.');
  if(!v.delegation||!v.journalRef)throw Error('Final sanction and journal references are required.');
  if(!['Bank','Cash'].includes(p.mode))throw Error('Choose a payment mode.');fy(p.date);if(p.date>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}))throw Error('Payment date cannot be in the future.');if(p.date<v.date||p.date<new Date(v.updated).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}))throw Error('Payment cannot precede the voucher or final approval.');
  const bankCode=p.mode==='Bank'?text(p.bankCode,8):'';if(bankCode&&!/^\d{1,8}$/.test(bankCode))throw Error('Bank account code must be numeric.');
  const period=p.date.slice(5,7)+p.date.slice(2,4),prefix=p.mode==='Cash'?'C':`B${bankCode}`,seq=s.vouchers.filter(x=>x.payment?.mode===p.mode&&x.payment?.bankCode===bankCode&&x.payment.date.slice(0,7)===p.date.slice(0,7)).length+1;
  const reference=text(p.reference,100);if(s.vouchers.some(x=>x.payment?.mode===p.mode&&x.payment?.reference.toUpperCase()===reference.toUpperCase()&&x.payment?.bankCode===bankCode))throw Error('This payment reference was already recorded.');
  v.payment={mode:p.mode,reference,date:p.date,bankCode,voucherNumber:`${prefix}${String(seq).padStart(4,'0')}${period}`,cashbook:text(p.cashbook,100),receiver:text(p.receiver,100)};v.status='paid';note=`Net payment ${amount(v).net/100}; ${p.mode} ${reference}; ${v.payment.cashbook}`;
 }else throw Error('Unknown action.');
 v.version++;v.updated=now;const e=event(m,action,note,v.id);v.history.push(e);s.events.push(e);return s;
}
export function visibleState(s:State,m:Member):State{if(m.role==='hod')return {...s,members:s.members.filter(x=>x.id===m.id),bills:s.bills.filter(b=>b.department===m.department),vouchers:s.vouchers.filter(v=>v.department===m.department),budgets:s.budgets.map(b=>({...b,openingUsed:b.openingUsed+s.vouchers.filter(v=>v.department!==m.department&&account(v)===b.account&&v.fund===b.fund&&fy(v.date)===b.fy&&!['draft','returned'].includes(v.status)).reduce((n,v)=>n+amount(v).gross,0)})),events:s.events.filter(e=>e.voucherId&&s.vouchers.some(v=>v.id===e.voucherId&&v.department===m.department))};return {...s,members:m.role==='chief'?s.members:[]};}

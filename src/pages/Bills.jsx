import {useState} from 'react';
import {useStore} from '../store.jsx';
import {Modal,Field,Select,DatePicker,Switch,Segmented,PageHead,Empty,useUI,cx} from '../ui.jsx';
import {Ic,Plus,Pencil,Trash2,Check,Repeat} from '../icons.js';
import {today,daysBetween,dateLabel,addDays,addMonths} from '../lib.js';
const FREQ=[['monthly','Monthly'],['weekly','Weekly'],['yearly','Yearly'],['once','One time']].map(([value,label])=>({value,label}));
const RFREQ=[['daily','Daily'],['weekly','Weekly'],['monthly','Monthly'],['yearly','Yearly']].map(([value,label])=>({value,label}));
const num=(f,k,set)=>({className:'inp',inputMode:'decimal',value:f[k],onChange:e=>set({...f,[k]:e.target.value.replace(/[^0-9.]/g,'')})});
const OK=(s,b)=>[{value:'',label:'None'},...s.categories.filter(c=>c.type===b).map(c=>({value:c.id,label:c.name,icon:c.icon}))];
function BillModal({b,onClose}){
const {s,A}=useStore();const {toast}=useUI();
const [f,setF]=useState({title:b?b.title:'',amount:b?String(b.amount):'',due:b?b.due:today(),freq:b?b.freq:'monthly',wallet:b?b.wallet:s.wallets[0]?s.wallets[0].id:'',category:b?b.category:''});
const save=()=>{const a=parseFloat(f.amount);if(!f.title.trim()||!(a>0)){toast('Title and amount are required',{kind:'warn'});return}const p={title:f.title.trim(),amount:a,due:f.due,freq:f.freq,wallet:f.wallet,category:f.category};if(b)A.upd('bills',b.id,p);else A.add('bills',p);onClose()};
return <Modal open onClose={onClose} title={b?'Edit bill':'New bill'} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
<Field label="Title"><input className="inp" value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="Electricity, Netflix, Rent"/></Field>
<div className="two"><Field label="Amount"><input {...num(f,'amount',setF)}/></Field><Field label="Next due"><DatePicker value={f.due} onChange={v=>setF({...f,due:v})}/></Field></div>
<div className="two"><Field label="Repeats"><Select value={f.freq} onChange={v=>setF({...f,freq:v})} options={FREQ}/></Field><Field label="Pay from"><Select value={f.wallet} onChange={v=>setF({...f,wallet:v})} options={s.wallets.map(w=>({value:w.id,label:w.name,icon:w.icon}))}/></Field></div>
<Field label="Category"><Select value={f.category} onChange={v=>setF({...f,category:v})} placeholder="Choose category" options={OK(s,'expense')}/></Field></Modal>}
function RecModal({r,onClose}){
const {s,A}=useStore();const {toast}=useUI();
const [f,setF]=useState({type:r?r.type:'expense',title:r?r.title:'',amount:r?String(r.amount):'',category:r?r.category:'',wallet:r?r.wallet:s.wallets[0]?s.wallets[0].id:'',freq:r?r.freq:'monthly',next:r?r.next:today()});
const cats=s.categories.filter(c=>c.type===f.type);
const save=()=>{const a=parseFloat(f.amount);if(!f.title.trim()||!(a>0)){toast('Title and amount are required',{kind:'warn'});return}const cat=cats.some(c=>c.id===f.category)?f.category:(cats[0]?cats[0].id:'');const p={type:f.type,title:f.title.trim(),amount:a,category:cat,wallet:f.wallet,freq:f.freq,next:f.next,active:r?r.active:true};if(r)A.upd('recurring',r.id,p);else A.add('recurring',p);onClose()};
return <Modal open onClose={onClose} title={r?'Edit recurring':'New recurring'} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
<Segmented value={f.type} onChange={v=>setF({...f,type:v,category:''})} options={[{value:'expense',label:'Expense'},{value:'income',label:'Income'}]}/>
<Field label="Title"><input className="inp" value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="Salary, Gym, Allowance"/></Field>
<div className="two"><Field label="Amount"><input {...num(f,'amount',setF)}/></Field><Field label="Repeats"><Select value={f.freq} onChange={v=>setF({...f,freq:v})} options={RFREQ}/></Field></div>
<div className="two"><Field label="Category"><Select value={cats.some(c=>c.id===f.category)?f.category:''} onChange={v=>setF({...f,category:v})} placeholder="Choose" options={cats.map(c=>({value:c.id,label:c.name,icon:c.icon}))}/></Field><Field label="Wallet"><Select value={f.wallet} onChange={v=>setF({...f,wallet:v})} options={s.wallets.map(w=>({value:w.id,label:w.name,icon:w.icon}))}/></Field></div>
<Field label="Next date"><DatePicker value={f.next} onChange={v=>setF({...f,next:v})}/></Field></Modal>}
function DebtModal({d,onClose}){
const {A}=useStore();const {toast}=useUI();
const [f,setF]=useState({dir:d?d.dir:'owed_to_me',who:d?d.who:'',amount:d?String(d.amount):'',has:!!(d&&d.due),due:d&&d.due?d.due:today(),note:d?d.note:''});
const save=()=>{const a=parseFloat(f.amount);if(!f.who.trim()||!(a>0)){toast('Name and amount are required',{kind:'warn'});return}const p={dir:f.dir,who:f.who.trim(),amount:a,due:f.has?f.due:'',note:f.note.trim(),settled:d?d.settled:false};if(d)A.upd('debts',d.id,p);else A.add('debts',p);onClose()};
return <Modal open onClose={onClose} title={d?'Edit entry':'New utang'} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
<Segmented value={f.dir} onChange={v=>setF({...f,dir:v})} options={[{value:'owed_to_me',label:'They owe me'},{value:'i_owe',label:'I owe'}]}/>
<Field label="Person"><input className="inp" value={f.who} onChange={e=>setF({...f,who:e.target.value})}/></Field>
<Field label="Amount"><input {...num(f,'amount',setF)}/></Field>
<Field label="Due date"><div className="dl"><Switch on={f.has} onChange={v=>setF({...f,has:v})}/>{f.has&&<DatePicker value={f.due} onChange={v=>setF({...f,due:v})}/>}</div></Field>
<Field label="Note"><input className="inp" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/></Field></Modal>}
export default function Bills(){
const {s,A,fmt}=useStore();const {toast,confirm}=useUI();
const [tab,setTab]=useState('bills');const [bm,setBm]=useState(null);const [rm,setRm]=useState(null);const [dm,setDm]=useState(null);const t=today();
const bills=[...s.bills].sort((a,b)=>(+!!a.done)-(+!!b.done)||a.due.localeCompare(b.due));
const monthly=s.bills.filter(b=>!b.done).reduce((a,b)=>a+(b.freq==='weekly'?b.amount*4.33:b.freq==='yearly'?b.amount/12:b.freq==='once'?0:b.amount),0);
const pay=b=>{A.addTx({type:'expense',title:b.title,amount:b.amount,date:t,category:b.category||'',wallet:b.wallet,tags:['bill']});if(b.freq==='once')A.upd('bills',b.id,{done:true});else A.upd('bills',b.id,{due:b.freq==='weekly'?addDays(b.due,7):b.freq==='yearly'?addMonths(b.due,12):addMonths(b.due,1)});toast(b.title+' marked paid',{kind:'ok'})};
const rmv=(k,x)=>confirm({title:'Delete?',text:'This entry will be removed.',danger:true,ok:'Delete',onOk:()=>{const r=A.del(k,x.id);toast('Deleted',{action:()=>A.restore(k,r)})}});
const owed=s.debts.filter(d=>!d.settled&&d.dir==='owed_to_me').reduce((a,d)=>a+d.amount,0),owe=s.debts.filter(d=>!d.settled&&d.dir==='i_owe').reduce((a,d)=>a+d.amount,0);
return <div className="page">
<PageHead title="Bills and Debts" sub="Never miss a payment"><button className="btn primary sm" onClick={()=>tab==='bills'?setBm('new'):tab==='rec'?setRm('new'):setDm('new')}><Plus size={15}/>Add</button></PageHead>
<Segmented value={tab} onChange={setTab} options={[{value:'bills',label:'Bills'},{value:'rec',label:'Recurring'},{value:'debts',label:'Utang'}]}/>
{tab==='bills'&&<><div className="sumbar rv"><span>Monthly bills <b>{fmt(monthly)}</b></span><span>Active <b>{s.bills.filter(b=>!b.done).length}</b></span></div>
{bills.length?<div className="card list">{bills.map((b,i)=>{const n=daysBetween(t,b.due);return <div className={cx('row rv',b.done&&'dim')} style={{'--i':i%8}} key={b.id}><div className="ic"><Ic n="bill"/></div><div className="rm"><b>{b.title}</b><small className="muted">{b.done?'Paid':dateLabel(b.due)+' · '+b.freq}</small></div><span className={cx('badge',b.done?'ok':n<0?'bad':n<=3?'warn':'info')}>{b.done?'Paid':n<0?'Overdue':n===0?'Today':n+'d'}</span><b className="amtv">{fmt(b.amount)}</b><div className="acts on">{!b.done&&<button className="ib ok-b" title="Mark paid" onClick={()=>pay(b)}><Check size={15}/></button>}<button className="ib" onClick={()=>setBm(b)}><Pencil size={15}/></button><button className="ib" onClick={()=>rmv('bills',b)}><Trash2 size={15}/></button></div></div>})}</div>:<Empty icon="bill" title="No bills" text="Add rent, utilities or subscriptions to get reminders."/>}</>}
{tab==='rec'&&(s.recurring.length?<div className="card list">{s.recurring.map((r,i)=><div className="row rv" style={{'--i':i%8}} key={r.id}><div className="ic"><Repeat size={18}/></div><div className="rm"><b>{r.title}</b><small className="muted">{r.freq} · next {dateLabel(r.next)}</small></div><b className={'amtv '+r.type}>{r.type==='income'?'+':'−'}{fmt(r.amount)}</b><Switch on={r.active} onChange={v=>A.upd('recurring',r.id,{active:v})}/><div className="acts on"><button className="ib" onClick={()=>setRm(r)}><Pencil size={15}/></button><button className="ib" onClick={()=>rmv('recurring',r)}><Trash2 size={15}/></button></div></div>)}</div>:<Empty icon="coins" title="No recurring items" text="Salary, allowance or subscriptions are added automatically on schedule."/>)}
{tab==='debts'&&<><div className="grid g2"><div className="card rv rule"><span className="muted sm">Owed to me</span><b className="big ok-t">{fmt(owed)}</b></div><div className="card rv rule"><span className="muted sm">I owe</span><b className="big bad-t">{fmt(owe)}</b></div></div>
{s.debts.length?<div className="card list">{s.debts.map((d,i)=><div className={cx('row rv',d.settled&&'dim')} style={{'--i':i%8}} key={d.id}><div className="ic">{d.dir==='i_owe'?<Ic n="card"/>:<Ic n="cash"/>}</div><div className="rm"><b>{d.who}</b><small className="muted">{d.settled?'Settled':(d.due?'Due '+dateLabel(d.due):'No due date')}{d.note?' · '+d.note:''}</small></div><b className="amtv">{fmt(d.amount)}</b><div className="acts on"><button className="ib ok-b" title={d.settled?'Reopen':'Settle'} onClick={()=>A.upd('debts',d.id,{settled:!d.settled})}><Check size={15}/></button><button className="ib" onClick={()=>setDm(d)}><Pencil size={15}/></button><button className="ib" onClick={()=>rmv('debts',d)}><Trash2 size={15}/></button></div></div>)}</div>:<Empty icon="heart" title="No utang tracked" text="Keep a record of money you lent or borrowed."/>}</>}
{bm&&<BillModal b={bm==='new'?null:bm} onClose={()=>setBm(null)}/>}{rm&&<RecModal r={rm==='new'?null:rm} onClose={()=>setRm(null)}/>}{dm&&<DebtModal d={dm==='new'?null:dm} onClose={()=>setDm(null)}/>}</div>}
import {useState} from 'react';
import {useStore} from '../store.jsx';
import {Modal,Field,Select,DatePicker,Switch,IconPick,Bar,PageHead,useUI,cx} from '../ui.jsx';
import {Ic,Plus,Pencil,Trash2} from '../icons.js';
import {today,daysBetween,dateLabel} from '../lib.js';
const TPL=[['Emergency Fund','shield'],['Travel','plane'],['New Gadget','phone'],['Family','heart'],['Education','edu'],['Home','home']];
function GoalModal({g,preset,onClose}){
const {A}=useStore();const {toast}=useUI();
const [f,setF]=useState({name:g?g.name:preset?preset[0]:'',icon:g?g.icon:preset?preset[1]:'target',target:g?String(g.target):'',saved:g?String(g.saved):'0',has:!!(g&&g.deadline),deadline:g&&g.deadline?g.deadline:today()});
const save=()=>{const target=parseFloat(f.target);if(!f.name.trim()||!(target>0)){toast('Name and target are required',{kind:'warn'});return}const p={name:f.name.trim(),icon:f.icon,target,saved:parseFloat(f.saved)||0,deadline:f.has?f.deadline:''};if(g)A.upd('goals',g.id,p);else A.add('goals',{...p,created:today()});onClose()};
return <Modal open onClose={onClose} title={g?'Edit goal':'New goal'} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
<Field label="Goal name"><input className="inp" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></Field>
<div className="two"><Field label="Target amount"><input className="inp" inputMode="decimal" value={f.target} onChange={e=>setF({...f,target:e.target.value.replace(/[^0-9.]/g,'')})}/></Field><Field label="Already saved"><input className="inp" inputMode="decimal" value={f.saved} onChange={e=>setF({...f,saved:e.target.value.replace(/[^0-9.]/g,'')})}/></Field></div>
<Field label="Icon"><IconPick value={f.icon} onChange={v=>setF({...f,icon:v})}/></Field>
<Field label="Deadline"><div className="dl"><Switch on={f.has} onChange={v=>setF({...f,has:v})}/>{f.has&&<DatePicker value={f.deadline} onChange={v=>setF({...f,deadline:v})}/>}</div></Field></Modal>}
function FundModal({g,onClose}){
const {s,A,fmt}=useStore();const {toast}=useUI();const [amt,setAmt]=useState('');const [w,setW]=useState('');
const save=()=>{const a=parseFloat(amt);if(!(a>0)){toast('Enter an amount',{kind:'warn'});return}A.upd('goals',g.id,{saved:g.saved+a});if(w){const sc=s.categories.find(c=>c.name==='Savings');A.addTx({type:'expense',title:'Goal: '+g.name,amount:a,date:today(),category:sc?sc.id:'',wallet:w,tags:['goal']})}toast(fmt(a)+' added to '+g.name,{kind:'ok'});onClose()};
return <Modal open onClose={onClose} title={'Add to '+g.name} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Add funds</button></>}>
<Field label="Amount"><input autoFocus className="inp" inputMode="decimal" value={amt} onChange={e=>setAmt(e.target.value.replace(/[^0-9.]/g,''))}/></Field>
<Field label="Deduct from wallet"><Select value={w} onChange={setW} options={[{value:'',label:'Do not deduct'},...s.wallets.map(x=>({value:x.id,label:x.name,icon:x.icon}))]}/></Field></Modal>}
export default function Goals(){
const {s,A,fmt}=useStore();const {toast,confirm}=useUI();const [gm,setGm]=useState(null);const [fund,setFund]=useState(null);
const ch=s.challenge,base=ch.base||10;const done=ch.w.reduce((a,x,i)=>a+(x?(i+1)*base:0),0),total=base*1378;
const del=g=>confirm({title:'Delete goal?',text:g.name+' will be removed.',danger:true,ok:'Delete',onOk:()=>{const r=A.del('goals',g.id);toast('Goal deleted',{action:()=>A.restore('goals',r)})}});
return <div className="page">
<PageHead title="Goals" sub="Save for what matters"><button className="btn primary sm" onClick={()=>setGm({g:null,p:null})}><Plus size={15}/>New goal</button></PageHead>
{s.goals.length?<div className="grid g2">{s.goals.map((g,i)=>{const p=g.target>0?g.saved/g.target:0;const mo=g.deadline?Math.max(1,Math.ceil(daysBetween(today(),g.deadline)/30)):0;return <div className={cx('card rv',p>=1&&'done')} style={{'--i':i%8}} key={g.id}><div className="ch"><b className="ico"><Ic n={g.icon} size={17}/>{g.name}</b><span className="acts on"><button className="ib" onClick={()=>setGm({g,p:null})}><Pencil size={15}/></button><button className="ib" onClick={()=>del(g)}><Trash2 size={15}/></button></span></div><div className="split"><b className="big">{fmt(g.saved)}</b><span className="muted">of {fmt(g.target)}</span></div><Bar p={p}/><div className="split sm"><span>{Math.round(p*100)}%{p>=1?' reached':''}</span><span className="muted">{g.deadline?dateLabel(g.deadline)+(p<1&&mo?' · '+fmt((g.target-g.saved)/mo)+'/mo':''):'No deadline'}</span></div><button className="btn soft sm block" onClick={()=>setFund(g)}>Add funds</button></div>})}</div>:<div className="card rv"><div className="eg"><Ic n="target" size={26}/></div><b>No goals yet</b><p className="muted">Pick a template or create your own.</p><div className="chips">{TPL.map(t=><button key={t[0]} className="chip" onClick={()=>setGm({g:null,p:t})}><Ic n={t[1]} size={15}/>{t[0]}</button>)}</div></div>}
<div className="card rv"><div className="ch"><b>52-week savings challenge</b><div style={{width:150}}><Select value={base} onChange={v=>A.patch({challenge:{...ch,base:v}})} options={[10,20,50,100].map(v=>({value:v,label:'Start '+v}))}/></div></div>
<p className="muted sm">Save week number × {base}. Tap a week when done.</p><div className="split"><b className="big">{fmt(done)}</b><span className="muted">of {fmt(total)}</span></div><Bar p={done/total}/>
<div className="wks">{ch.w.map((x,i)=><button key={i} className={cx('wk',x&&'on')} onClick={()=>A.week(i)}><small>W{i+1}</small><b>{(i+1)*base}</b></button>)}</div></div>
{gm&&<GoalModal g={gm.g} preset={gm.p} onClose={()=>setGm(null)}/>}{fund&&<FundModal g={fund} onClose={()=>setFund(null)}/>}</div>}
import {useMemo,useState} from 'react';
import {useStore} from '../store.jsx';
import {Modal,Field,Bar,MonthPicker,PageHead,useUI} from '../ui.jsx';
import {Ic,Pencil,Sparkles} from '../icons.js';
import {today,mk,dim,sum,addMk} from '../lib.js';
export default function Budgets(){
const {s,A,fmt}=useStore();const {toast}=useUI();
const [m,setM]=useState(mk(today()));const [ed,setEd]=useState(null);
const D=useMemo(()=>{const tx=s.tx.filter(x=>mk(x.date)===m);const by={};tx.forEach(x=>{if(x.type==='expense')by[x.category]=(by[x.category]||0)+x.amount});return {by,tot:sum(tx,'expense'),inc:sum(tx,'income')}},[s.tx,m]);
const cats=s.categories.filter(c=>c.type==='expense');const bo=s.budgets.overall;const cur=m===mk(today());const dl=cur?dim(m)-(+today().slice(8))+1:0;
const suggest=()=>{const cat={};cats.forEach(c=>{let t=0;for(let i=1;i<=3;i++)t+=s.tx.filter(x=>x.type==='expense'&&x.category===c.id&&mk(x.date)===addMk(m,-i)).reduce((a,x)=>a+x.amount,0);if(t>0)cat[c.id]=Math.ceil(t/3*1.1/100)*100});const overall=Object.values(cat).reduce((a,b)=>a+b,0);A.setBudgets({overall:overall||bo,cat});toast('Budgets suggested from your last 3 months',{kind:'ok'})};
const save=()=>{A.budget(ed.key,parseFloat(String(ed.val).replace(/,/g,''))||0);setEd(null);toast('Budget saved',{kind:'ok'})};
return <div className="page">
<PageHead title="Budgets" sub="Plan your spending and stay on track"><MonthPicker value={m} onChange={setM}/><button className="btn soft sm" onClick={suggest}><Sparkles size={15}/>Suggest</button></PageHead>
<div className="card rv"><div className="ch"><b>Overall monthly budget</b><button className="ib" onClick={()=>setEd({key:'overall',name:'Overall budget',val:String(bo||'')})}><Pencil size={16}/></button></div>
{bo>0?<><div className="split"><span className="big">{fmt(D.tot)}</span><span className="muted">of {fmt(bo)}</span></div><Bar p={D.tot/bo} warn={D.tot/bo>=.8}/>
<div className="split sm"><span className={bo-D.tot<0?'bad-t':'ok-t'}>{bo-D.tot>=0?fmt(bo-D.tot)+' left':fmt(D.tot-bo)+' over'}</span>{cur&&dl>0&&bo-D.tot>0&&<span className="muted">{fmt((bo-D.tot)/dl)} per day for {dl} days</span>}</div></>:<p className="muted">Set an overall budget to track your month.</p>}</div>
<div className="card rv"><div className="ch"><b>50 / 30 / 20 guide</b><small className="muted">{D.inc>0?'from this month income':'no income yet'}</small></div><div className="grid g3">{[['Needs 50%',.5],['Wants 30%',.3],['Savings 20%',.2]].map(([n,k])=><div className="rule" key={n}><span className="muted sm">{n}</span><b className="big">{fmt(D.inc*k)}</b></div>)}</div></div>
<div className="grid g3">{cats.map((c,i)=>{const b=s.budgets.cat[c.id]||0,sp=D.by[c.id]||0,p=b>0?sp/b:0;return <div className="card rv" style={{'--i':i%8}} key={c.id}><div className="ch"><b className="ico"><Ic n={c.icon} size={16}/>{c.name}</b><button className="ib" onClick={()=>setEd({key:c.id,name:c.name,val:String(b||'')})}><Pencil size={15}/></button></div><div className="split"><b>{fmt(sp)}</b><span className="muted sm">{b>0?'of '+fmt(b):'No limit'}</span></div><Bar p={p} warn={p>=.8}/>{b>0&&<small className={p>=1?'bad-t':'muted'}>{p>=1?fmt(sp-b)+' over':fmt(b-sp)+' left'}</small>}</div>})}</div>
<Modal open={!!ed} onClose={()=>setEd(null)} title={ed?ed.name:''} foot={<><button className="btn ghost" onClick={()=>setEd(null)}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>{ed&&<Field label="Monthly limit (0 removes it)"><input autoFocus className="inp" inputMode="decimal" value={ed.val} onChange={e=>setEd({...ed,val:e.target.value.replace(/[^0-9.]/g,'')})}/></Field>}</Modal></div>}
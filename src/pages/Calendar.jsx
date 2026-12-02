import {useMemo,useState} from 'react';
import {useStore} from '../store.jsx';
import {Modal,MonthPicker,PageHead,TxIc} from '../ui.jsx';
import {Plus} from '../icons.js';
import {today,mk,pad,sum,dateLabel} from '../lib.js';
export default function CalendarPage({openTx}){
const {s,fmt,catMap}=useStore();const [m,setM]=useState(mk(today()));const [day,setDay]=useState(null);
const D=useMemo(()=>{const by={};s.tx.forEach(x=>{if(mk(x.date)===m){const o=by[x.date]||(by[x.date]={e:0,i:0});if(x.type==='expense')o.e+=x.amount;else if(x.type==='income')o.i+=x.amount}});const mx=Math.max(1,...Object.values(by).map(o=>o.e));const bl={};s.bills.forEach(b=>{if(!b.done&&mk(b.due)===m)bl[b.due]=1});return {by,mx,bl}},[s.tx,s.bills,m]);
const [y,mo]=m.split('-').map(Number);const first=new Date(y,mo-1,1).getDay(),n=new Date(y,mo,0).getDate();const cells=[...Array(first).fill(null),...Array.from({length:n},(_,i)=>i+1)];
const dl=day?s.tx.filter(x=>x.date===day):[];
return <div className="page"><PageHead title="Calendar" sub="Your month at a glance"><MonthPicker value={m} onChange={setM}/></PageHead>
<div className="card rv"><div className="cgrid">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d} className="dow">{d}</span>)}{cells.map((d,i)=>{if(!d)return <span key={i}/>;const k=m+'-'+pad(d),o=D.by[k];return <button key={i} className={'cday'+(k===today()?' td':'')} style={o&&o.e?{background:'rgba(37,99,235,'+(.07+o.e/D.mx*.33)+')'}:undefined} onClick={()=>setDay(k)}><b>{d}</b>{o&&o.e>0&&<small>{fmt(o.e,true)}</small>}{o&&o.i>0&&<i className="dot in"/>}{D.bl[k]&&<i className="dot bill"/>}</button>})}</div>
<div className="legend"><span><i className="dot in"/>Income</span><span><i className="dot bill"/>Bill due</span><span>Darker = more spent</span></div></div>
<Modal open={!!day} onClose={()=>setDay(null)} title={day?dateLabel(day,{weekday:'long',month:'long',day:'numeric'}):''} foot={<button className="btn primary" onClick={()=>{const d=day;setDay(null);openTx({type:'expense',date:d})}}><Plus size={15}/>Add for this day</button>}>
{dl.length?dl.map(x=>{const c=catMap[x.category];return <div className="row" key={x.id} onClick={()=>{setDay(null);openTx(x)}}><div className="ic"><TxIc x={x} c={c}/></div><div className="rm"><b>{x.title}</b><small className="muted">{c?c.name:''}</small></div><b className={'amtv '+x.type}>{fmt(x.amount)}</b></div>}):<p className="muted">No transactions on this day.</p>}
{dl.length>0&&<div className="split"><span className="muted">Spent</span><b>{fmt(sum(dl,'expense'))}</b></div>}</Modal></div>}
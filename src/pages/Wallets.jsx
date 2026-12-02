import {useState} from 'react';
import {useStore} from '../store.jsx';
import {Modal,Field,IconPick,Swatches,PageHead,Empty,Num,useUI} from '../ui.jsx';
import {Ic,Plus,Pencil,Trash2,ArrowLeftRight} from '../icons.js';
import {PAL,mk,today,sum} from '../lib.js';
function WalletModal({w,onClose}){
const {A}=useStore();const {toast}=useUI();
const [f,setF]=useState({name:w?w.name:'',icon:w?w.icon:'cash',color:w?w.color:PAL[0],open:w?String(w.open):'0'});
const save=()=>{if(!f.name.trim()){toast('Name is required',{kind:'warn'});return}const p={name:f.name.trim(),icon:f.icon,color:f.color,open:parseFloat(f.open)||0};if(w)A.upd('wallets',w.id,p);else A.add('wallets',p);onClose()};
return <Modal open onClose={onClose} title={w?'Edit wallet':'New wallet'} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
<Field label="Name"><input className="inp" value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="e.g. Maya, BPI, Piggy bank"/></Field>
<Field label="Opening balance"><input className="inp" inputMode="decimal" value={f.open} onChange={e=>setF({...f,open:e.target.value.replace(/[^0-9.-]/g,'')})}/></Field>
<Field label="Icon"><IconPick value={f.icon} onChange={v=>setF({...f,icon:v})}/></Field>
<Field label="Color"><Swatches value={f.color} onChange={v=>setF({...f,color:v})}/></Field></Modal>}
export default function Wallets({openTx}){
const {s,A,fmt,bal,net}=useStore();const {toast,confirm}=useUI();const [wm,setWm]=useState(null);const m=mk(today());
const del=w=>{if(s.tx.some(x=>x.wallet===w.id||x.to===w.id)){toast('This wallet has transactions and cannot be deleted',{kind:'warn'});return}confirm({title:'Delete wallet?',text:w.name+' will be removed.',danger:true,ok:'Delete',onOk:()=>{const r=A.del('wallets',w.id);toast('Wallet deleted',{action:()=>A.restore('wallets',r)})}})};
return <div className="page">
<PageHead title="Wallets" sub="Where your money lives"><button className="btn ghost sm" onClick={()=>openTx({type:'transfer'})}><ArrowLeftRight size={15}/>Transfer</button><button className="btn primary sm" onClick={()=>setWm('new')}><Plus size={15}/>Wallet</button></PageHead>
<section className="hero rv slim"><i className="hc c1"/><div className="hl"><small>Total across wallets</small><h2><Num v={net} f={v=>fmt(v)}/></h2></div></section>
{s.wallets.length?<div className="grid g3">{s.wallets.map((w,i)=>{const tx=s.tx.filter(x=>x.wallet===w.id&&mk(x.date)===m);return <div className="card rv wcard" style={{'--i':i%8}} key={w.id}><div className="wtop"><span className="wi" style={{background:w.color+'26',color:w.color}}><Ic n={w.icon} size={20}/></span><div className="acts on"><button className="ib" onClick={()=>setWm(w)}><Pencil size={15}/></button><button className="ib" onClick={()=>del(w)}><Trash2 size={15}/></button></div></div><span className="muted sm">{w.name}</span><b className="big">{fmt(bal[w.id]||0)}</b><div className="split sm"><span className="ok-t">+{fmt(sum(tx,'income'))}</span><span className="bad-t">−{fmt(sum(tx,'expense'))}</span></div><i className="wbar" style={{background:w.color}}/></div>})}</div>:<Empty icon="wallet" title="No wallets" text="Add a wallet to start tracking balances."/>}
{wm&&<WalletModal w={wm==='new'?null:wm} onClose={()=>setWm(null)}/>}</div>}
import {useMemo,useState} from 'react';
import {useStore} from '../store.jsx';
import {useUI,Select,Segmented,Empty,PageHead,TxIc,cx} from '../ui.jsx';
import {Search,Pencil,Copy,Trash2,Download,Filter,Check,Plus} from '../icons.js';
import {today,mk,addMk,dateLabel,sum,download,txCsv} from '../lib.js';
const PER=[['month','This month'],['last','Last month'],['3m','Last 3 months'],['year','This year'],['all','All time']].map(([value,label])=>({value,label}));
const SORT=[['new','Newest first'],['old','Oldest first'],['high','Highest amount'],['low','Lowest amount']].map(([value,label])=>({value,label}));
export default function Transactions({openTx}){
const {s,A,fmt,catMap,walMap}=useStore();const {toast}=useUI();
const [q,setQ]=useState('');const [type,setType]=useState('all');const [cat,setCat]=useState('all');const [wal,setWal]=useState('all');const [per,setPer]=useState('month');const [sort,setSort]=useState('new');const [adv,setAdv]=useState(false);const [min,setMin]=useState('');const [max,setMax]=useState('');const [sel,setSel]=useState([]);const [mode,setMode]=useState(false);const [lim,setLim]=useState(40);
const list=useMemo(()=>{const t=today(),m=mk(t);let from='0000',to='9999';
if(per==='month'){from=m+'-01';to=m+'-31'}else if(per==='last'){const k=addMk(m,-1);from=k+'-01';to=k+'-31'}else if(per==='3m'){from=addMk(m,-2)+'-01';to=m+'-31'}else if(per==='year'){from=t.slice(0,4)+'-01-01';to=t.slice(0,4)+'-12-31'}
const ql=q.trim().toLowerCase(),mn=parseFloat(min),mx=parseFloat(max);
const r=s.tx.filter(x=>x.date>=from&&x.date<=to&&(type==='all'||x.type===type)&&(cat==='all'||x.category===cat)&&(wal==='all'||x.wallet===wal||x.to===wal)&&(!(mn>=0)||x.amount>=mn)&&(!(mx>=0)||x.amount<=mx)&&(!ql||(x.title+' '+(x.note||'')+' '+(x.tags||[]).join(' ')+' '+((catMap[x.category]||{}).name||'')).toLowerCase().includes(ql)));
return [...r].sort(sort==='new'?(a,b)=>b.date.localeCompare(a.date):sort==='old'?(a,b)=>a.date.localeCompare(b.date):sort==='high'?(a,b)=>b.amount-a.amount:(a,b)=>a.amount-b.amount)},[s.tx,catMap,q,type,cat,wal,per,sort,min,max]);
const shown=list.slice(0,lim);
const del=ids=>{const rm=A.delTx(ids);setSel([]);toast(rm.length+' deleted',{action:()=>A.restoreTx(rm),label:'Undo'})};
const tog=id=>setSel(x=>x.includes(id)?x.filter(y=>y!==id):[...x,id]);
const groups=[];if(sort==='new'||sort==='old'){shown.forEach(x=>{const g=groups[groups.length-1];if(g&&g.d===x.date)g.l.push(x);else groups.push({d:x.date,l:[x]})})}else groups.push({d:null,l:shown});
let idx=0;
const row=x=>{const c=catMap[x.category],w=walMap[x.wallet],tr=x.type==='transfer';
return <div key={x.id} className={cx('row rv',sel.includes(x.id)&&'picked')} style={{'--i':(idx++)%8}} onClick={()=>mode?tog(x.id):openTx(x)}>
{mode&&<span className={cx('ck',sel.includes(x.id)&&'on')}>{sel.includes(x.id)&&<Check size={13}/>}</span>}
<div className="ic"><TxIc x={x} c={c}/></div>
<div className="rm"><b>{x.title}</b><small className="muted">{tr?(w?w.name:'?')+' → '+((walMap[x.to]||{}).name||'?'):(c?c.name:'')+(w?' · '+w.name:'')}{(x.tags||[]).map(t=><span key={t} className="tag">#{t}</span>)}</small></div>
<b className={'amtv '+x.type}>{x.type==='income'?'+':x.type==='expense'?'−':''}{fmt(x.amount)}</b>
<div className="acts" onClick={e=>e.stopPropagation()}><button className="ib" title="Duplicate" onClick={()=>openTx({...x,id:undefined,date:today()})}><Copy size={15}/></button><button className="ib" title="Edit" onClick={()=>openTx(x)}><Pencil size={15}/></button><button className="ib" title="Delete" onClick={()=>del([x.id])}><Trash2 size={15}/></button></div></div>};
return <div className="page">
<PageHead title="Transactions" sub={list.length+' records'}><button className="btn ghost sm" onClick={()=>download('xpenses-'+today()+'.csv',txCsv(list,catMap,walMap),'text/csv')}><Download size={15}/>CSV</button><button className="btn ghost sm" onClick={()=>{setMode(!mode);setSel([])}}>{mode?'Done':'Select'}</button><button className="btn primary sm" onClick={()=>openTx({type:'expense'})}><Plus size={15}/>New</button></PageHead>
<div className="card rv fbar">
<div className="search"><Search size={17}/><input id="tx-search" placeholder="Search title, note, tag, category" value={q} onChange={e=>{setQ(e.target.value);setLim(40)}}/></div>
<Segmented value={type} onChange={v=>{setType(v);setLim(40)}} options={[{value:'all',label:'All'},{value:'expense',label:'Expense'},{value:'income',label:'Income'},{value:'transfer',label:'Transfer'}]}/>
<div className="frow"><Select value={per} onChange={setPer} options={PER}/><Select value={sort} onChange={setSort} options={SORT}/><button className="btn ghost sm" onClick={()=>setAdv(!adv)}><Filter size={15}/>More</button></div>
{adv&&<div className="frow"><Select value={cat} onChange={setCat} options={[{value:'all',label:'All categories'},...s.categories.map(c=>({value:c.id,label:c.name,icon:c.icon}))]}/><Select value={wal} onChange={setWal} options={[{value:'all',label:'All wallets'},...s.wallets.map(w=>({value:w.id,label:w.name,icon:w.icon}))]}/><input className="inp" inputMode="decimal" placeholder="Min amount" value={min} onChange={e=>setMin(e.target.value)}/><input className="inp" inputMode="decimal" placeholder="Max amount" value={max} onChange={e=>setMax(e.target.value)}/></div>}</div>
<div className="sumbar rv"><span>Income <b className="ok-t">{fmt(sum(list,'income'))}</b></span><span>Expenses <b className="bad-t">{fmt(sum(list,'expense'))}</b></span><span>Net <b>{fmt(sum(list,'income')-sum(list,'expense'))}</b></span></div>
{mode&&sel.length>0&&<div className="bulk"><b>{sel.length} selected</b><button className="btn danger sm" onClick={()=>del(sel)}><Trash2 size={14}/>Delete</button></div>}
{list.length?<div className="card list">{groups.map((g,gi)=><div key={gi}>{g.d&&<div className="gh"><b>{dateLabel(g.d,{weekday:'short',month:'short',day:'numeric'})}</b><span className="muted">{fmt(sum(g.l,'expense'))} spent</span></div>}{g.l.map(row)}</div>)}</div>:<Empty icon="search" title="Nothing found" text="Try different filters or add a new transaction."/>}
{list.length>lim&&<button className="btn ghost block" onClick={()=>setLim(lim+40)}>Load more ({list.length-lim} left)</button>}</div>}
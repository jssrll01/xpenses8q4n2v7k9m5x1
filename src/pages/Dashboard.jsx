import {useMemo,useState} from 'react';
import {useStore} from '../store.jsx';
import {Num,Stat,Bar,Ring,Spark,MonthPicker,Empty,TxIc} from '../ui.jsx';
import {Ic,ArrowUpRight,ArrowDownLeft,PiggyBank,TrendingUp,Flame,Sparkles,Plus,Target,Receipt} from '../icons.js';
import {today,mk,dim,pad,sum,addMk,daysBetween,dateLabel,addDays} from '../lib.js';
const TIPS=['Pay yourself first: move savings out the day you get paid.','Try the 50/30/20 rule: needs, wants, savings.','Review subscriptions monthly and cancel what you do not use.','Small daily expenses add up. Track every peso.','Build an emergency fund of 3 to 6 months of expenses.','Wait 24 hours before buying non-essentials.','Set a weekly money date to review your budget.'];
const pct=(a,b)=>b?((a-b)>=0?'+':'')+Math.round((a-b)/b*100)+'% vs last month':'';
const greet=()=>{const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'};
export default function Dashboard({openTx}){
const {s,fmt,catMap,walMap,bal,net}=useStore();const [m,setM]=useState(mk(today()));
const D=useMemo(()=>{const t=today(),cur=m===mk(t);const tx=s.tx.filter(x=>mk(x.date)===m);const inc=sum(tx,'income'),exp=sum(tx,'expense');
const prev=s.tx.filter(x=>mk(x.date)===addMk(m,-1));const pexp=sum(prev,'expense'),pinc=sum(prev,'income');
const days=cur?+t.slice(8):dim(m);const avg=exp/Math.max(days,1);const proj=cur?avg*dim(m):exp;
const by={};tx.forEach(x=>{if(x.type==='expense')by[x.category]=(by[x.category]||0)+x.amount});
const top=Object.entries(by).sort((a,b)=>b[1]-a[1]);
const months=[...Array(6)].map((_,i)=>sum(s.tx.filter(x=>mk(x.date)===addMk(m,i-5)),'expense'));
const week=[...Array(7)].map((_,i)=>{const d=addDays(t,i-6);return {d,v:s.tx.filter(x=>x.date===d&&x.type==='expense').reduce((a,x)=>a+x.amount,0)}});
let streak=0;const dates=new Set(s.tx.map(x=>x.date));for(let i=0;i<365;i++){if(dates.has(addDays(t,-i)))streak++;else if(i>0)break}
const ex=tx.filter(x=>x.type==='expense');const edays=new Set(ex.map(x=>x.date));let nospend=0;for(let d=1;d<=days;d++)if(!edays.has(m+'-'+pad(d)))nospend++;
const big=ex.reduce((a,x)=>x.amount>a?x.amount:a,0);
const rate=inc>0?(inc-exp)/inc:null;const bo=s.budgets.overall;
let score=rate==null?10:Math.round(Math.max(0,Math.min(1,rate/.3))*40);
score+=bo>0?Math.round(Math.max(0,1-Math.max(0,exp/bo-.7)/.5)*30):15;
score+=Math.round(Math.min(streak,7)/7*15);
score+=s.goals.length?Math.round(Math.min(1,s.goals.reduce((a,g)=>a+(g.target>0?g.saved/g.target:0),0)/s.goals.length)*15):7;
const recent=[...s.tx].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
return {inc,exp,sav:inc-exp,rate,avg,proj,top,months,week,streak,score:Math.max(0,Math.min(100,score)),pexp,pinc,cur,recent,count:tx.length,big,nospend,per:ex.length?exp/ex.length:0}},[s,m]);
const ins=[];
if(D.top[0])ins.push((catMap[D.top[0][0]]||{name:'Other'}).name+' is your biggest expense ('+Math.round(D.top[0][1]/Math.max(D.exp,1)*100)+'% of spending).');
if(D.pexp>0)ins.push(D.exp<=D.pexp?'Spending is down '+Math.round((1-D.exp/D.pexp)*100)+'% vs last month.':'Spending is up '+Math.round((D.exp/D.pexp-1)*100)+'% vs last month.');
if(D.rate!=null)ins.push(D.rate>=.2?'You are saving '+Math.round(D.rate*100)+'% of income, above the 20% rule.':'Savings rate is '+Math.round(D.rate*100)+'%. Aim for 20%.');
if(D.cur&&D.avg>0)ins.push('At this pace you will spend '+fmt(D.proj)+' this month.');
if(!ins.length)ins.push('Add a few transactions to unlock insights.');
const bo=s.budgets.overall;const bills=[...s.bills].filter(b=>!b.done).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
const label=D.score>=80?'Excellent':D.score>=60?'Good':D.score>=40?'Fair':'Needs work';
const mx=Math.max(...D.week.map(x=>x.v),1);
return <div className="page">
<section className="hero rv"><i className="hc c1"/><i className="hc c2"/>
<div className="hl"><span className="hg">{greet()}{s.profile.name?', '+s.profile.name:''}</span><small>Total net worth</small><h2><Num v={net} f={v=>fmt(v)}/></h2>
<div className="hchips"><span><ArrowDownLeft size={14}/>{fmt(D.inc)}</span><span><ArrowUpRight size={14}/>{fmt(D.exp)}</span><span><PiggyBank size={14}/>{fmt(D.sav)}</span></div></div>
<div className="hr"><MonthPicker value={m} onChange={setM} cls="onhero"/><button className="btn white" onClick={()=>openTx({type:'expense'})}><Plus size={16}/>Add</button></div></section>
<div className="grid g4">
<Stat i={0} label="Income" tone="ok" icon={<ArrowDownLeft size={18}/>} value={fmt(D.inc)} sub={pct(D.inc,D.pinc)}/>
<Stat i={1} label="Expenses" tone="bad" icon={<ArrowUpRight size={18}/>} value={fmt(D.exp)} sub={pct(D.exp,D.pexp)}/>
<Stat i={2} label="Savings" tone="pri" icon={<PiggyBank size={18}/>} value={fmt(D.sav)} sub={D.rate!=null?Math.round(D.rate*100)+'% savings rate':'No income yet'}/>
<Stat i={3} label={D.cur?'Projected spend':'Daily average'} tone="warn" icon={<TrendingUp size={18}/>} value={fmt(D.cur?D.proj:D.avg)} sub={fmt(D.avg)+' per day'}/></div>
<div className="cols">
<div className="col">
<div className="card rv"><div className="ch"><b>Spending trend</b><small className="muted">last 6 months</small></div><Spark data={D.months}/>
<div className="mini">{D.week.map((w,i)=><div key={w.d} title={dateLabel(w.d)+': '+fmt(w.v)}><i style={{height:Math.max(6,w.v/mx*100)+'%',animationDelay:i*50+'ms'}}/><small>{dateLabel(w.d,{weekday:'narrow'})}</small></div>)}</div></div>
<div className="card rv"><div className="ch"><b>Month details</b></div><div className="facts"><div><span className="muted sm">Transactions</span><b>{D.count}</b></div><div><span className="muted sm">Avg per expense</span><b>{fmt(D.per)}</b></div><div><span className="muted sm">Biggest expense</span><b>{fmt(D.big)}</b></div><div><span className="muted sm">No-spend days</span><b>{D.nospend}</b></div></div></div>
<div className="card rv"><div className="ch"><b>Recent activity</b><a href="#/transactions" className="lnk">View all</a></div>
{D.recent.length?D.recent.map(x=>{const c=catMap[x.category];return <div className="row" key={x.id} onClick={()=>openTx(x)}><div className="ic"><TxIc x={x} c={c}/></div><div className="rm"><b>{x.title}</b><small className="muted">{dateLabel(x.date)} · {(walMap[x.wallet]||{}).name}</small></div><b className={'amtv '+x.type}>{x.type==='income'?'+':x.type==='expense'?'−':''}{fmt(x.amount)}</b></div>}):<Empty icon="bill" title="No transactions yet" text="Tap Add to record your first one."/>}</div>
<div className="card rv"><div className="ch"><b>Top categories</b><a href="#/reports" className="lnk">Reports</a></div>
{D.top.slice(0,5).map(([id,v])=>{const c=catMap[id]||{name:'Other',icon:'box',color:'#94a3b8'};return <div className="cat" key={id}><span><Ic n={c.icon} size={15}/>{c.name}</span><b>{fmt(v)}</b><Bar p={v/Math.max(D.exp,1)} color={c.color}/></div>})}{!D.top.length&&<p className="muted">No expenses this month.</p>}</div></div>
<div className="col">
<div className="card rv health"><Ring p={D.score/100} label={D.score} sub={label}/><div><b>Financial health</b><p className="muted sm">Savings, budget, streak and goals.</p><span className="badge info"><Flame size={13}/>{D.streak} day streak</span></div></div>
<div className="card rv"><div className="ch"><b><Sparkles size={15}/>Insights</b></div><ul className="ins">{ins.map((t,i)=><li key={i}>{t}</li>)}</ul></div>
<div className="card rv"><div className="ch"><b><Target size={15}/>Monthly budget</b><a href="#/budgets" className="lnk">Manage</a></div>{bo>0?<><Bar p={D.exp/bo} warn={D.exp/bo>=.8}/><div className="split"><span>{fmt(D.exp)} spent</span><span className="muted">{fmt(Math.max(0,bo-D.exp))} left</span></div></>:<p className="muted">No budget set yet.</p>}</div>
<div className="card rv"><div className="ch"><b><Receipt size={15}/>Upcoming bills</b><a href="#/bills" className="lnk">All</a></div>{bills.length?bills.map(b=>{const n=daysBetween(today(),b.due);return <div className="split" key={b.id}><span>{b.title}</span><span className={n<0?'bad-t':'muted'}>{fmt(b.amount)} · {n<0?'overdue':n===0?'today':n+'d'}</span></div>}):<p className="muted">Nothing due.</p>}</div>
<div className="card rv"><div className="ch"><b>Wallets</b><a href="#/wallets" className="lnk">Manage</a></div>{s.wallets.map(w=><div className="split" key={w.id}><span className="ico"><Ic n={w.icon} size={15}/>{w.name}</span><b>{fmt(bal[w.id]||0)}</b></div>)}</div>
<div className="card rv tip"><b><Sparkles size={15}/> Tip of the day</b><p>{TIPS[new Date().getDate()%TIPS.length]}</p></div></div></div></div>}
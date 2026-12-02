import {lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {useStore} from './store.jsx';
import {Modal,Pop,Field,Coin,cx,useUI} from './ui.jsx';
import {TxModal} from './forms.jsx';
import {Home,Receipt,Target,Wallet,PiggyBank,CreditCard,Activity,CalendarDays,Calculator,Settings as Cog,Plus,Search,Bell,Eye,EyeOff,Moon,Sun,Download,Menu,ArrowDownLeft,ArrowUpRight,ArrowLeftRight} from './icons.js';
import {hashPin,demo} from './lib.js';
import {pwa} from './guards.js';
import Dashboard from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import Budgets from './pages/Budgets.jsx';
import Wallets from './pages/Wallets.jsx';
import Goals from './pages/Goals.jsx';
import Bills from './pages/Bills.jsx';
import SettingsPage from './pages/Settings.jsx';
const Reports=lazy(()=>import('./pages/Reports.jsx'));
const Calendar=lazy(()=>import('./pages/Calendar.jsx'));
const Tools=lazy(()=>import('./pages/Tools.jsx'));
const NAV=[['/','Home',Home],['/transactions','Transactions',Receipt],['/budgets','Budgets',Target],['/wallets','Wallets',Wallet],['/goals','Goals',PiggyBank],['/bills','Bills and Debts',CreditCard],['/reports','Reports',Activity],['/calendar','Calendar',CalendarDays],['/tools','Tools',Calculator],['/settings','Settings',Cog]];
const TAB=['/','/transactions','/budgets','/goals'];
const ACC2={'#2563eb':'#1d4ed8','#0ea5e9':'#0284c7','#4f46e5':'#4338ca','#0891b2':'#0e7490'};
function useRoute(){const get=()=>(location.hash.replace(/^#/,'')||'/').split('?')[0];const [r,setR]=useState(get);useEffect(()=>{const f=()=>{setR(get());window.scrollTo({top:0})};window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);return r}
function Lock({pin,onOk}){
const [v,setV]=useState('');const [bad,setBad]=useState(false);
useEffect(()=>{if(v.length===4){hashPin(v).then(h=>{if(h===pin)onOk();else{setBad(true);setTimeout(()=>{setBad(false);setV('')},500)}})}},[v]);
return <div className="lock"><Coin size={72}/><h2>xpenses</h2><p className="muted">Enter your PIN</p><div className={cx('dots',bad&&'bad')}>{[0,1,2,3].map(i=><i key={i} className={v.length>i?'on':''}/>)}</div><div className="keypad">{[1,2,3,4,5,6,7,8,9,'',0,'<'].map((k,i)=>k===''?<span key={i}/>:<button key={i} onClick={()=>k==='<'?setV(v.slice(0,-1)):v.length<4&&setV(v+k)}>{k}</button>)}</div></div>}
function Welcome(){
const {A}=useStore();const [name,setName]=useState('');const [cash,setCash]=useState('');
const start=()=>{A.profile({name:name.trim(),onboarded:true});const c=parseFloat(cash);if(c>0)A.upd('wallets','w_cash',{open:c})};
return <Modal open onClose={()=>{}} title="Welcome to xpenses" foot={<><button className="btn ghost" onClick={()=>A.load(demo())}>Try demo data</button><button className="btn primary" onClick={start}>Get started</button></>}>
<p className="muted">Your smart money tracker in Philippine Peso. Quick setup:</p>
<Field label="What should we call you?"><input className="inp" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></Field>
<Field label="Cash on hand (optional)"><input className="inp" inputMode="decimal" value={cash} onChange={e=>setCash(e.target.value.replace(/[^0-9.]/g,''))} placeholder="0.00"/></Field></Modal>}
function Palette({onClose,run}){
const [q,setQ]=useState('');
const cmds=useMemo(()=>[...NAV.map(([p,l,Ic])=>({k:'go'+p,l:'Go to '+l,Ic,f:()=>{location.hash='#'+p}})),{k:'e',l:'New expense',Ic:ArrowUpRight,f:()=>run({type:'expense'})},{k:'i',l:'New income',Ic:ArrowDownLeft,f:()=>run({type:'income'})},{k:'t',l:'New transfer',Ic:ArrowLeftRight,f:()=>run({type:'transfer'})}],[]);
const list=cmds.filter(c=>c.l.toLowerCase().includes(q.toLowerCase()));
return <Modal open onClose={onClose} title="Quick actions"><div className="search"><Search size={17}/><input autoFocus placeholder="Type a command" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&list[0]){onClose();list[0].f()}}}/></div><div className="pal">{list.map(c=><button key={c.k} onClick={()=>{onClose();c.f()}}><c.Ic size={16}/>{c.l}</button>)}</div></Modal>}
export default function App(){
const {s,A,alerts}=useStore();const {toast}=useUI();const route=useRoute();
const [tx,setTx]=useState(null);const [dial,setDial]=useState(false);const [more,setMore]=useState(false);const [pal,setPal]=useState(false);
const [locked,setLocked]=useState(!!s.settings.pin);const [online,setOnline]=useState(navigator.onLine);const [scrolled,setScrolled]=useState(false);const [,force]=useState(0);const bar=useRef();
const st=s.settings;
useEffect(()=>{const r=document.documentElement;r.dataset.theme=st.theme;r.style.setProperty('--pri',st.accent);r.style.setProperty('--pri2',ACC2[st.accent]||'#1d4ed8');r.classList.toggle('lite',st.anim==='lite');const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.setAttribute('content',st.theme==='dark'?'#071126':st.accent)},[st.theme,st.accent,st.anim]);
useEffect(()=>{let raf=0,last=false;const f=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const h=document.documentElement;if(bar.current)bar.current.style.transform='scaleX('+h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)+')';const v=h.scrollTop>8;if(v!==last){last=v;setScrolled(v)}})};window.addEventListener('scroll',f,{passive:true});return()=>window.removeEventListener('scroll',f)},[]);
useEffect(()=>{const a=()=>setOnline(true),b=()=>setOnline(false),l=()=>setLocked(true),p=()=>force(x=>x+1);window.addEventListener('online',a);window.addEventListener('offline',b);window.addEventListener('xp-lock',l);window.addEventListener('xp-pwa',p);return()=>{window.removeEventListener('online',a);window.removeEventListener('offline',b);window.removeEventListener('xp-lock',l);window.removeEventListener('xp-pwa',p)}},[]);
useEffect(()=>{const k=e=>{const t=e.target;const typing=t&&t.closest&&t.closest('input,textarea');if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setPal(true);return}if(typing||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='n'||e.key==='N')setTx({type:'expense'});else if(e.key==='/'){e.preventDefault();location.hash='#/transactions';setTimeout(()=>{const i=document.getElementById('tx-search');if(i)i.focus()},150)}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const install=async()=>{if(pwa.ev){pwa.ev.prompt();await pwa.ev.userChoice;pwa.ev=null;force(x=>x+1)}else toast('Use your browser menu: Install app / Add to Home Screen',{ms:6000})};
if(locked&&st.pin)return <Lock pin={st.pin} onOk={()=>setLocked(false)}/>;
const title=(NAV.find(n=>n[0]===route)||NAV[0])[1];
let page;switch(route){case '/transactions':page=<Transactions openTx={setTx}/>;break;case '/budgets':page=<Budgets/>;break;case '/wallets':page=<Wallets openTx={setTx}/>;break;case '/goals':page=<Goals/>;break;case '/bills':page=<Bills/>;break;case '/reports':page=<Reports/>;break;case '/calendar':page=<Calendar openTx={setTx}/>;break;case '/tools':page=<Tools/>;break;case '/settings':page=<SettingsPage/>;break;default:page=<Dashboard openTx={setTx}/>}
return <div className="shell"><i className="bg"/><div className="sbar"><i ref={bar}/></div>
<aside className="side"><a className="brand" href="#/"><Coin size={34}/><b>xpenses</b></a>
<nav>{NAV.map(([p,l,Ic])=><a key={p} href={'#'+p} className={cx(route===p&&'on')}><Ic size={19}/><span>{l}</span></a>)}</nav>
<div className="sfoot">{!standalone&&<button className="btn soft block" onClick={install}><Download size={16}/>Install app</button>}<span className={cx('pill',online?'ok':'bad')}>{online?'Online':'Offline mode'}</span></div></aside>
<div className="main"><header className={cx('topbar',scrolled&&'sh')}><h1>{title}</h1><div className="tba">
<button className="ib" aria-label="Search" onClick={()=>setPal(true)}><Search size={18}/></button>
<button className="ib" aria-label="Hide balances" onClick={()=>A.settings({hide:!st.hide})}>{st.hide?<EyeOff size={18}/>:<Eye size={18}/>}</button>
<button className="ib" aria-label="Theme" onClick={()=>A.settings({theme:st.theme==='dark'?'light':'dark'})}>{st.theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
<Pop align="right" width={320} trigger={(o,t)=><button className="ib bell" aria-label="Notifications" onClick={t}><Bell size={18}/>{alerts.length>0&&<em>{alerts.length}</em>}</button>}>{close=><div className="notif"><b>Notifications</b>{alerts.length?alerts.map(a=><a key={a.id} href={'#'+a.go} onClick={close} className={a.kind}>{a.text}</a>):<p className="muted">All clear</p>}</div>}</Pop></div></header>
<main className="content"><Suspense fallback={<div className="skel"/>}><div key={route} className="page">{page}</div></Suspense></main></div>
<nav className="tabbar">{TAB.map(p=>{const n=NAV.find(x=>x[0]===p);const Ic=n[2];return <a key={p} href={'#'+p} className={cx(route===p&&'on')}><Ic size={21}/><span>{n[1]}</span></a>})}<button onClick={()=>setMore(true)} className={cx(!TAB.includes(route)&&'on')}><Menu size={21}/><span>More</span></button></nav>
<div className={cx('fabw',dial&&'open')}>{dial&&<div className="scrim" onClick={()=>setDial(false)}/>}{dial&&<div className="dial">{[['income','Income',ArrowDownLeft],['expense','Expense',ArrowUpRight],['transfer','Transfer',ArrowLeftRight]].map(([t,l,Ic],i)=><button key={t} style={{'--i':i}} onClick={()=>{setTx({type:t});setDial(false)}}><span>{l}</span><i><Ic size={18}/></i></button>)}</div>}<button className="fab" aria-label="Add" onClick={()=>setDial(!dial)}><Plus size={26}/></button></div>
<Modal open={more} onClose={()=>setMore(false)} title="More"><div className="moregrid">{NAV.filter(n=>!TAB.includes(n[0])).map(([p,l,Ic])=><a key={p} href={'#'+p} onClick={()=>setMore(false)}><Ic size={22}/><span>{l}</span></a>)}</div></Modal>
{tx&&<TxModal initial={tx} onClose={()=>setTx(null)}/>}{pal&&<Palette onClose={()=>setPal(false)} run={setTx}/>}{!s.profile.onboarded&&<Welcome/>}</div>}
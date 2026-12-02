import {useEffect,useRef,useState} from 'react';
import {useStore} from '../store.jsx';
import {Modal,Field,Select,Segmented,Switch,IconPick,Swatches,PageHead,useUI} from '../ui.jsx';
import {Ic,Download,Upload,Trash2,Pencil,Plus,Lock,Smartphone,Sparkles} from '../icons.js';
import {CURRENCIES,PAL,today,download,txCsv,hashPin} from '../lib.js';
import {pwa} from '../guards.js';
const ACC=['#2563eb','#0ea5e9','#4f46e5','#0891b2'];
const Row=({t,d,children})=><div className="srow"><div><b>{t}</b>{d&&<p className="muted sm">{d}</p>}</div><div className="sc">{children}</div></div>;
function CatModal({c,onClose}){
const {A}=useStore();const {toast}=useUI();
const [f,setF]=useState({name:c?c.name:'',icon:c?c.icon:'tag',type:c?c.type:'expense',color:c?c.color:PAL[0]});
const save=()=>{if(!f.name.trim()){toast('Name is required',{kind:'warn'});return}const p={name:f.name.trim(),icon:f.icon,type:f.type,color:f.color};if(c)A.upd('categories',c.id,p);else A.add('categories',p);onClose()};
return <Modal open onClose={onClose} title={c?'Edit category':'New category'} foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></>}>
<Segmented value={f.type} onChange={v=>setF({...f,type:v})} options={[{value:'expense',label:'Expense'},{value:'income',label:'Income'}]}/>
<Field label="Name"><input className="inp" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></Field>
<Field label="Icon"><IconPick value={f.icon} onChange={v=>setF({...f,icon:v})}/></Field>
<Field label="Color"><Swatches value={f.color} onChange={v=>setF({...f,color:v})}/></Field></Modal>}
function PinModal({onClose}){
const {A}=useStore();const {toast}=useUI();const [a,setA]=useState('');const [b,setB]=useState('');
const save=async()=>{if(!/^\d{4}$/.test(a)){toast('PIN must be 4 digits',{kind:'warn'});return}if(a!==b){toast('PINs do not match',{kind:'warn'});return}A.settings({pin:await hashPin(a)});toast('PIN lock enabled',{kind:'ok'});onClose()};
return <Modal open onClose={onClose} title="Set PIN lock" foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Enable</button></>}>
<Field label="New 4-digit PIN"><input className="inp" type="password" inputMode="numeric" maxLength={4} value={a} onChange={e=>setA(e.target.value.replace(/\D/g,''))}/></Field>
<Field label="Confirm PIN"><input className="inp" type="password" inputMode="numeric" maxLength={4} value={b} onChange={e=>setB(e.target.value.replace(/\D/g,''))}/></Field>
<p className="muted sm">A casual privacy lock stored on this device only.</p></Modal>}
export default function SettingsPage(){
const {s,A,catMap,walMap}=useStore();const {toast,confirm}=useUI();const st=s.settings;
const [cm,setCm]=useState(null);const [pm,setPm]=useState(false);const fr=useRef();const [,force]=useState(0);
useEffect(()=>{const f=()=>force(x=>x+1);window.addEventListener('xp-pwa',f);return()=>window.removeEventListener('xp-pwa',f)},[]);
const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const install=async()=>{if(pwa.ev){pwa.ev.prompt();await pwa.ev.userChoice;pwa.ev=null;force(x=>x+1)}else toast('Use your browser menu: Install app / Add to Home Screen',{ms:6000})};
const imp=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!Array.isArray(o.tx))throw 0;confirm({title:'Replace all data?',text:'Your current data will be replaced by the backup file.',ok:'Import',danger:true,onOk:()=>{A.load(o);toast('Backup imported',{kind:'ok'})}})}catch(x){toast('That file is not a valid xpenses backup',{kind:'warn'})}};r.readAsText(f);e.target.value=''};
const delCat=c=>{if(s.tx.some(x=>x.category===c.id)){toast('Category is used by transactions',{kind:'warn'});return}const r=A.del('categories',c.id);toast('Category deleted',{action:()=>A.restore('categories',r)})};
return <div className="page"><PageHead title="Settings" sub="Make xpenses yours"/>
<div className="card rv"><h3>Profile</h3><Row t="Your name"><input className="inp" style={{maxWidth:200}} value={s.profile.name} onChange={e=>A.profile({name:e.target.value})} placeholder="Name"/></Row><Row t="Currency" d="Philippine Peso is the default"><div style={{width:220}}><Select value={st.currency} onChange={v=>A.settings({currency:v})} options={CURRENCIES.map(([v,l])=>({value:v,label:v+' · '+l}))}/></div></Row></div>
<div className="card rv"><h3>Appearance</h3><Row t="Theme"><Segmented value={st.theme} onChange={v=>A.settings({theme:v})} options={[{value:'light',label:'Light'},{value:'dark',label:'Navy'}]}/></Row><Row t="Accent blue"><Swatches list={ACC} value={st.accent} onChange={v=>A.settings({accent:v})}/></Row><Row t="Animations" d="Lite is lighter on slow phones"><Segmented value={st.anim} onChange={v=>A.settings({anim:v})} options={[{value:'full',label:'Full'},{value:'lite',label:'Lite'}]}/></Row><Row t="Compact numbers" d="12.5K instead of 12,500"><Switch on={st.compact} onChange={v=>A.settings({compact:v})}/></Row><Row t="Hide balances"><Switch on={st.hide} onChange={v=>A.settings({hide:v})}/></Row></div>
<div className="card rv"><h3>Security and alerts</h3><Row t="PIN lock" d={st.pin?'Enabled':'Off'}>{st.pin?<div className="btns"><button className="btn ghost sm" onClick={()=>window.dispatchEvent(new Event('xp-lock'))}><Lock size={14}/>Lock now</button><button className="btn danger sm" onClick={()=>{A.settings({pin:''});toast('PIN removed')}}>Remove</button></div>:<button className="btn soft sm" onClick={()=>setPm(true)}>Set PIN</button>}</Row><Row t="Budget alerts" d="Warn at 80% and 100%"><Switch on={st.alerts} onChange={v=>A.settings({alerts:v})}/></Row></div>
<div className="card rv"><div className="ch"><h3>Categories</h3><button className="btn soft sm" onClick={()=>setCm('new')}><Plus size={14}/>Add</button></div><div className="catgrid">{s.categories.map(c=><div className="cchip" key={c.id}><span className="cd" style={{background:c.color}}/><span className="ico"><Ic n={c.icon} size={15}/>{c.name}</span><small className="muted">{c.type}</small><button className="ib" onClick={()=>setCm(c)}><Pencil size={13}/></button><button className="ib" onClick={()=>delCat(c)}><Trash2 size={13}/></button></div>)}</div></div>
<div className="card rv"><h3>Data</h3><div className="btns"><button className="btn ghost sm" onClick={()=>download('xpenses-backup-'+today()+'.json',JSON.stringify(s,null,2),'application/json')}><Download size={14}/>Backup JSON</button><button className="btn ghost sm" onClick={()=>download('xpenses-'+today()+'.csv',txCsv(s.tx,catMap,walMap),'text/csv')}><Download size={14}/>Export CSV</button><button className="btn ghost sm" onClick={()=>fr.current.click()}><Upload size={14}/>Import backup</button><input ref={fr} type="file" accept="application/json,.json" hidden onChange={imp}/><button className="btn danger sm" onClick={()=>confirm({title:'Erase everything?',text:'All transactions, budgets, goals and bills will be deleted. This cannot be undone.',danger:true,ok:'Erase',onOk:()=>{A.reset();toast('All data erased')}})}><Trash2 size={14}/>Reset</button></div></div>
<div className="card rv"><h3>App</h3><Row t="Install xpenses" d={standalone?'Installed on this device':'Add it to your home screen for a full-screen app'}>{standalone?<span className="badge ok">Installed</span>:<button className="btn primary sm" onClick={install}><Smartphone size={14}/>Install</button>}</Row><Row t="Keyboard shortcuts" d="N new transaction · / search · Ctrl+K quick actions"/><Row t="Version" d="xpenses 3.0 · works offline"/></div>
{cm&&<CatModal c={cm==='new'?null:cm} onClose={()=>setCm(null)}/>}{pm&&<PinModal onClose={()=>setPm(false)}/>}</div>}
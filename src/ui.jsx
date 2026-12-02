import {createContext,useCallback,useContext,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {X,ChevronDown,ChevronLeft,ChevronRight,Check,Calendar,Ic,ICONKEYS} from './icons.js';
import {today,pad,monthLabel,addMk,dateLabel,MONTHS,PAL} from './lib.js';
export const cx=(...a)=>a.filter(Boolean).join(' ');
export const Coin=({size=32})=><img className="coin" width={size} height={size} src={import.meta.env.BASE_URL+'icon.svg'} alt="" draggable="false"/>;
export const TxIc=({x,c})=><Ic n={x.type==='transfer'?'swap':c?c.icon:'tag'}/>;
export function Pop({trigger,children,align='left',width,minW,cls=''}){
const [open,setOpen]=useState(false);const [pos,setPos]=useState(null);const wr=useRef(),pr=useRef();
const close=useCallback(()=>setOpen(false),[]);
useLayoutEffect(()=>{if(!open){setPos(null);return}const r=wr.current.getBoundingClientRect();const ph=pr.current?pr.current.offsetHeight:280;const below=window.innerHeight-r.bottom;const up=below<ph+16&&r.top>below;const w=width||Math.max(r.width,minW||180);let left=align==='right'?r.right-w:r.left;left=Math.max(8,Math.min(left,window.innerWidth-w-8));setPos({left,w,up,top:up?undefined:r.bottom+6,bottom:up?window.innerHeight-r.top+6:undefined})},[open]);
useEffect(()=>{if(!open)return;
const down=e=>{if(wr.current&&wr.current.contains(e.target))return;if(pr.current&&pr.current.contains(e.target))return;setOpen(false)};
const key=e=>{if(e.key==='Escape')setOpen(false)};
const sc=e=>{if(pr.current&&pr.current.contains(e.target))return;setOpen(false)};
document.addEventListener('pointerdown',down);document.addEventListener('keydown',key);window.addEventListener('scroll',sc,true);window.addEventListener('resize',close);
return()=>{document.removeEventListener('pointerdown',down);document.removeEventListener('keydown',key);window.removeEventListener('scroll',sc,true);window.removeEventListener('resize',close)}},[open,close]);
return <div ref={wr} className={cx('pop',cls)}>{trigger(open,()=>setOpen(o=>!o))}{open&&createPortal(<div ref={pr} className={cx('pop-panel',pos&&pos.up&&'up')} style={{left:pos?pos.left:0,top:pos?pos.top:0,bottom:pos?pos.bottom:undefined,width:pos?pos.w:undefined,visibility:pos?'visible':'hidden'}}>{typeof children==='function'?children(close):children}</div>,document.body)}</div>}
export function Select({value,onChange,options,placeholder='Select',cls=''}){
const cur=options.find(o=>o.value===value);
return <Pop cls={cls} trigger={(open,t)=><button type="button" className={cx('sel',open&&'open')} onClick={t}><span className="sel-v">{cur?<>{cur.icon&&<Ic n={cur.icon} size={16}/>}{cur.label}</>:<em>{placeholder}</em>}</span><ChevronDown size={16}/></button>}>
{close=><div className="opts" role="listbox">{options.map(o=><button type="button" key={String(o.value)} role="option" aria-selected={o.value===value} className={cx('opt',o.value===value&&'on')} onClick={()=>{onChange(o.value);close()}}>{o.icon&&<Ic n={o.icon} size={16}/>}<span>{o.label}</span>{o.value===value&&<Check size={15}/>}</button>)}</div>}</Pop>}
export function DatePicker({value,onChange,cls=''}){
const v=value||today();const [view,setView]=useState(v.slice(0,7));
return <Pop cls={cls} width={300} trigger={(open,t)=><button type="button" className={cx('sel',open&&'open')} onClick={()=>{setView(v.slice(0,7));t()}}><span className="sel-v"><Calendar size={15}/>{dateLabel(v)}</span><ChevronDown size={16}/></button>}>
{close=>{const [y,m]=view.split('-').map(Number);const first=new Date(y,m-1,1).getDay();const n=new Date(y,m,0).getDate();const cells=[...Array(first).fill(null),...Array.from({length:n},(_,i)=>i+1)];
return <div className="cal"><div className="cal-h"><button type="button" className="ib" onClick={()=>setView(addMk(view,-1))}><ChevronLeft size={16}/></button><b>{monthLabel(view,true)}</b><button type="button" className="ib" onClick={()=>setView(addMk(view,1))}><ChevronRight size={16}/></button></div>
<div className="cal-g">{'SMTWTFS'.split('').map((d,i)=><span key={i} className="dow">{d}</span>)}{cells.map((d,i)=>d?<button type="button" key={i} className={cx('day',view+'-'+pad(d)===v&&'on',view+'-'+pad(d)===today()&&'td')} onClick={()=>{onChange(view+'-'+pad(d));close()}}>{d}</button>:<span key={i}/>)}</div>
<div className="cal-f"><button type="button" className="btn sm ghost" onClick={()=>{onChange(today());close()}}>Today</button></div></div>}}</Pop>}
export function MonthPicker({value,onChange,cls=''}){
const [yr,setYr]=useState(+value.slice(0,4));
return <Pop cls={cls} width={270} trigger={(open,t)=><button type="button" className={cx('sel',open&&'open')} onClick={()=>{setYr(+value.slice(0,4));t()}}><span className="sel-v"><Calendar size={15}/>{monthLabel(value)}</span><ChevronDown size={16}/></button>}>
{close=><div className="cal"><div className="cal-h"><button type="button" className="ib" onClick={()=>setYr(yr-1)}><ChevronLeft size={16}/></button><b>{yr}</b><button type="button" className="ib" onClick={()=>setYr(yr+1)}><ChevronRight size={16}/></button></div>
<div className="mg">{MONTHS.map((n,i)=>{const k=yr+'-'+pad(i+1);return <button type="button" key={k} className={cx('day',k===value&&'on')} onClick={()=>{onChange(k);close()}}>{n}</button>})}</div></div>}</Pop>}
export function Segmented({value,onChange,options,cls=''}){const i=Math.max(0,options.findIndex(o=>o.value===value));
return <div className={cx('seg',cls)} style={{'--n':options.length,'--i':i}}><i className="ind"/>{options.map(o=><button type="button" key={String(o.value)} className={cx(o.value===value&&'on')} onClick={()=>onChange(o.value)}>{o.label}</button>)}</div>}
export const Switch=({on,onChange})=><button type="button" role="switch" aria-checked={!!on} className={cx('sw',on&&'on')} onClick={()=>onChange(!on)}><i/></button>;
export const Field=({label,children})=><div className="fld"><span className="lb">{label}</span>{children}</div>;
export const IconPick=({value,onChange})=><div className="emo">{ICONKEYS.map(k=><button type="button" key={k} className={cx(k===value&&'on')} onClick={()=>onChange(k)}><Ic n={k} size={18}/></button>)}</div>;
export const Swatches=({value,onChange,list=PAL})=><div className="swatches">{list.map(c=><button type="button" key={c} style={{background:c}} className={cx(c===value&&'on')} onClick={()=>onChange(c)}/>)}</div>;
export function Modal({open,onClose,title,children,foot}){
useEffect(()=>{if(!open)return;document.documentElement.classList.add('nosc');const k=e=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',k);return()=>{document.documentElement.classList.remove('nosc');document.removeEventListener('keydown',k)}},[open]);
if(!open)return null;
return createPortal(<div className="mback" onPointerDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal" role="dialog"><div className="mh"><h3>{title}</h3><button className="ib" onClick={onClose} aria-label="Close"><X size={18}/></button></div><div className="mb">{children}</div>{foot&&<div className="mf">{foot}</div>}</div></div>,document.body)}
const UI=createContext(null);export const useUI=()=>useContext(UI);
export function UIProvider({children}){
const [toasts,setT]=useState([]);const [dlg,setDlg]=useState(null);
const toast=useCallback((msg,o={})=>{const id=Math.random();setT(t=>[...t.slice(-2),{id,msg,...o}]);setTimeout(()=>setT(t=>t.filter(x=>x.id!==id)),o.ms||4200)},[]);
const confirm=useCallback(o=>setDlg(o),[]);
return <UI.Provider value={{toast,confirm}}>{children}
<div className="toasts">{toasts.map(t=><div key={t.id} className={cx('toast',t.kind)}><span>{t.msg}</span>{t.action&&<button onClick={()=>{t.action();setT(x=>x.filter(y=>y.id!==t.id))}}>{t.label||'Undo'}</button>}</div>)}</div>
<Modal open={!!dlg} onClose={()=>setDlg(null)} title={(dlg&&dlg.title)||'Are you sure?'} foot={dlg&&<><button className="btn ghost" onClick={()=>setDlg(null)}>Cancel</button><button className={cx('btn',dlg.danger?'danger':'primary')} onClick={()=>{dlg.onOk();setDlg(null)}}>{dlg.ok||'Confirm'}</button></>}>{dlg&&<p className="muted">{dlg.text}</p>}</Modal></UI.Provider>}
export function Num({v,f}){
const [d,setD]=useState(0);const from=useRef(0);
useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('lite')){setD(v);from.current=v;return}
const a=from.current,b=v,t0=performance.now();let raf;const step=t=>{const p=Math.min(1,(t-t0)/600);const val=a+(b-a)*(1-Math.pow(1-p,3));setD(val);from.current=val;if(p<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf)},[v]);
return <span>{f(d)}</span>}
export const Bar=({p,color,warn})=><div className="bar"><i className={cx(warn&&'warn')} style={{transform:'scaleX('+Math.min(1,Math.max(0,p||0))+')',background:warn?undefined:color}}/></div>;
export function Ring({p,size=116,label,sub}){
const [m,setM]=useState(0);useEffect(()=>{const r=requestAnimationFrame(()=>setM(1));return()=>cancelAnimationFrame(r)},[]);
const r=46,c=2*Math.PI*r;
return <div className="ring" style={{width:size,height:size}}><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r={r} className="rt"/><circle cx="50" cy="50" r={r} className="rf" style={{strokeDasharray:c,strokeDashoffset:c*(1-Math.min(1,Math.max(0,p||0))*m)}}/></svg><div className="rc"><b>{label}</b><small>{sub}</small></div></div>}
export function Spark({data,h=56}){
const w=200,mx=Math.max(...data,1);const pts=data.map((v,i)=>[i*(w/Math.max(data.length-1,1)),h-5-(v/mx)*(h-10)]);
const d=pts.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
return <svg viewBox={'0 0 '+w+' '+h} preserveAspectRatio="none" className="spark"><path d={d+' L'+w+' '+h+' L0 '+h+' Z'} fill="var(--pri)" opacity=".13"/><path d={d} fill="none" stroke="var(--pri)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg>}
export const Stat=({label,value,icon,tone,sub,i=0})=><div className="card stat rv" style={{'--i':i}}><div className={cx('st-ic',tone)}>{icon}</div><div className="stv"><span className="muted sm">{label}</span><b className="big">{value}</b>{sub&&<small className="muted">{sub}</small>}</div></div>;
export const Empty=({icon='sparkle',title,text,children})=><div className="empty rv"><div className="eg"><Ic n={icon} size={26}/></div><b>{title}</b><p className="muted">{text}</p>{children}</div>;
export const PageHead=({title,sub,children})=><div className="ph rv"><div><h1>{title}</h1>{sub&&<p className="muted">{sub}</p>}</div><div className="pha">{children}</div></div>;
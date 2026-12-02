import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {load,uid,today,addDays,addMonths,mk,daysBetween,defaults,mergeState,money} from './lib.js';
const Ctx=createContext(null);
export const useStore=()=>useContext(Ctx);
function runRecurring(p){const t=today();const add=[];
const rec=p.recurring.map(r=>{if(!r.active)return r;let next=r.next,n=0;
while(next<=t&&n<60){add.push({id:uid(),type:r.type,title:r.title,amount:r.amount,date:next,category:r.category,wallet:r.wallet,note:'Recurring',tags:['recurring']});next=r.freq==='daily'?addDays(next,1):r.freq==='weekly'?addDays(next,7):r.freq==='yearly'?addMonths(next,12):addMonths(next,1);n++}
return n?{...r,next}:r});
return add.length?{...p,tx:[...add,...p.tx],recurring:rec}:p}
export function StoreProvider({children}){
const [s,setS]=useState(load);const ref=useRef(s);ref.current=s;const tm=useRef();
useEffect(()=>{clearTimeout(tm.current);tm.current=setTimeout(()=>{try{localStorage.setItem('xpenses.v2',JSON.stringify(s))}catch(e){}},400)},[s]);
useEffect(()=>{const f=()=>{try{localStorage.setItem('xpenses.v2',JSON.stringify(ref.current))}catch(e){}};const v=()=>{if(document.hidden)f()};window.addEventListener('pagehide',f);document.addEventListener('visibilitychange',v);return()=>{window.removeEventListener('pagehide',f);document.removeEventListener('visibilitychange',v)}},[]);
useEffect(()=>{setS(runRecurring)},[]);
const d=useMemo(()=>{const catMap={},walMap={},bal={};s.categories.forEach(c=>catMap[c.id]=c);s.wallets.forEach(w=>{walMap[w.id]=w;bal[w.id]=Number(w.open)||0});
s.tx.forEach(t=>{if(t.type==='income'){if(bal[t.wallet]!=null)bal[t.wallet]+=t.amount}else if(t.type==='expense'){if(bal[t.wallet]!=null)bal[t.wallet]-=t.amount}else{if(bal[t.wallet]!=null)bal[t.wallet]-=t.amount;if(bal[t.to]!=null)bal[t.to]+=t.amount}});
return {catMap,walMap,bal,net:Object.values(bal).reduce((a,b)=>a+b,0)}},[s.categories,s.wallets,s.tx]);
const fmt=useCallback((n,c)=>s.settings.hide?'••••':money(n,s.settings.currency,c===undefined?s.settings.compact:c),[s.settings.hide,s.settings.currency,s.settings.compact]);
const alerts=useMemo(()=>{const out=[],t=today(),m=mk(t),sp={};let tot=0;
s.tx.forEach(x=>{if(x.type==='expense'&&mk(x.date)===m){tot+=x.amount;sp[x.category]=(sp[x.category]||0)+x.amount}});
const b=s.budgets;
if(b.overall>0){const p=tot/b.overall;if(p>=1)out.push({id:'bo',kind:'bad',text:'Monthly budget exceeded ('+Math.round(p*100)+'%)',go:'/budgets'});else if(p>=.8)out.push({id:'bo',kind:'warn',text:'You used '+Math.round(p*100)+'% of your monthly budget',go:'/budgets'})}
Object.entries(b.cat).forEach(([k,v])=>{const c=d.catMap[k];if(c&&v>0&&sp[k]){const p=sp[k]/v;if(p>=1)out.push({id:'bc'+k,kind:'bad',text:c.name+' is over budget',go:'/budgets'});else if(p>=.8)out.push({id:'bc'+k,kind:'warn',text:c.name+' is at '+Math.round(p*100)+'% of its budget',go:'/budgets'})}});
s.bills.forEach(x=>{if(x.done)return;const n=daysBetween(t,x.due);if(n<0)out.push({id:'bl'+x.id,kind:'bad',text:x.title+' is overdue',go:'/bills'});else if(n<=3)out.push({id:'bl'+x.id,kind:'warn',text:x.title+' is due '+(n===0?'today':'in '+n+' day'+(n>1?'s':'')),go:'/bills'})});
s.debts.forEach(x=>{if(x.settled||!x.due)return;const n=daysBetween(t,x.due);if(n<=3)out.push({id:'db'+x.id,kind:n<0?'bad':'warn',text:(x.dir==='i_owe'?'Pay ':'Collect from ')+x.who+(n<0?' (overdue)':n===0?' today':' in '+n+'d'),go:'/bills'})});
s.goals.forEach(g=>{if(g.target>0&&g.saved>=g.target)out.push({id:'g'+g.id,kind:'info',text:'Goal reached: '+g.name,go:'/goals'})});
return out},[s,d.catMap]);
const A=useMemo(()=>({
patch:p=>setS(x=>({...x,...p})),
settings:p=>setS(x=>({...x,settings:{...x.settings,...p}})),
profile:p=>setS(x=>({...x,profile:{...x.profile,...p}})),
addTx:t=>{const tx={id:uid(),note:'',tags:[],...t};setS(x=>({...x,tx:[tx,...x.tx]}));return tx},
updTx:(id,p)=>setS(x=>({...x,tx:x.tx.map(t=>t.id===id?{...t,...p}:t)})),
delTx:ids=>{const rm=ref.current.tx.filter(t=>ids.includes(t.id));setS(x=>({...x,tx:x.tx.filter(t=>!ids.includes(t.id))}));return rm},
restoreTx:list=>setS(x=>({...x,tx:[...list,...x.tx]})),
add:(k,item)=>{const it={id:uid(),...item};setS(x=>({...x,[k]:[...x[k],it]}));return it},
upd:(k,id,p)=>setS(x=>({...x,[k]:x[k].map(i=>i.id===id?{...i,...p}:i)})),
del:(k,id)=>{const rm=ref.current[k].find(i=>i.id===id);setS(x=>({...x,[k]:x[k].filter(i=>i.id!==id)}));return rm},
restore:(k,item)=>setS(x=>({...x,[k]:[...x[k],item]})),
budget:(key,val)=>setS(x=>key==='overall'?{...x,budgets:{...x.budgets,overall:val}}:{...x,budgets:{...x.budgets,cat:{...x.budgets.cat,[key]:val}}}),
setBudgets:b=>setS(x=>({...x,budgets:b})),
week:i=>setS(x=>{const w=[...x.challenge.w];w[i]=w[i]?0:1;return {...x,challenge:{...x.challenge,w}}}),
load:o=>setS(()=>mergeState(o)),
reset:()=>setS(()=>({...defaults(),profile:{name:'',onboarded:true}}))}),[]);
return <Ctx.Provider value={{s,A,fmt,alerts,...d}}>{children}</Ctx.Provider>}
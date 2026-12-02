export const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
export const pad=n=>String(n).padStart(2,'0');
export const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const today=()=>iso(new Date());
export const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
export const mk=s=>s.slice(0,7);
export const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
export const addMonths=(s,n)=>{const d=parse(s),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
export const addMk=(k,n)=>{const [y,m]=k.split('-').map(Number);const d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
export const dim=k=>{const [y,m]=k.split('-').map(Number);return new Date(y,m,0).getDate()};
export const monthLabel=(k,long)=>new Intl.DateTimeFormat('en',{month:long?'long':'short',year:'numeric'}).format(parse(k+'-01'));
export const dateLabel=(s,o)=>new Intl.DateTimeFormat('en',o||{month:'short',day:'numeric',year:'numeric'}).format(parse(s));
export const daysBetween=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
export const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const PAL=['#2563eb','#0ea5e9','#6366f1','#14b8a6','#8b5cf6','#38bdf8','#1d4ed8','#06b6d4','#a78bfa','#60a5fa','#3b82f6','#0284c7'];
export const CURRENCIES=[['PHP','Philippine Peso'],['USD','US Dollar'],['EUR','Euro'],['GBP','British Pound'],['JPY','Japanese Yen'],['SGD','Singapore Dollar'],['AUD','Australian Dollar'],['CAD','Canadian Dollar'],['KRW','South Korean Won'],['INR','Indian Rupee'],['AED','UAE Dirham'],['SAR','Saudi Riyal']];
const cache={};
export function money(n,cur='PHP',compact=false){const k=cur+compact;let f=cache[k];if(!f){const o={style:'currency',currency:cur};if(compact){o.notation='compact';o.minimumFractionDigits=0;o.maximumFractionDigits=1}f=cache[k]=new Intl.NumberFormat('en-PH',o)}return f.format(Number(n)||0)}
export const sum=(a,t)=>a.reduce((s,x)=>x.type===t?s+x.amount:s,0);
export const lowEnd=()=>typeof navigator!=='undefined'&&(navigator.hardwareConcurrency||8)<=4;
export async function hashPin(p){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('xp:'+p));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return 'p:'+p}}
export function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)}
const esc=v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
export function txCsv(list,cm,wm){const h=['Date','Type','Title','Category','Wallet','To','Amount','Note','Tags'];return '\ufeff'+[h,...list.map(t=>[t.date,t.type,t.title,(cm[t.category]||{}).name||'',(wm[t.wallet]||{}).name||'',(wm[t.to]||{}).name||'',t.amount,t.note||'',(t.tags||[]).join(' ')])].map(r=>r.map(esc).join(',')).join('\n')}
export const defaults=()=>{
const cats=[['Food & Dining','food','expense'],['Transport','bus','expense'],['Bills & Utilities','bolt','expense'],['Shopping','shop','expense'],['Health','health','expense'],['Entertainment','film','expense'],['Education','edu','expense'],['Groceries','cart','expense'],['Savings','pig','expense'],['Others','box','expense'],['Salary','job','income'],['Business','store','income'],['Gifts','gift','income'],['Other Income','coins','income']];
return {v:2,profile:{name:'',onboarded:false},
settings:{currency:'PHP',compact:false,theme:'light',accent:'#2563eb',hide:false,pin:'',alerts:true,anim:lowEnd()?'lite':'full'},
wallets:[{id:'w_cash',name:'Cash',icon:'cash',color:PAL[0],open:0},{id:'w_bank',name:'Bank',icon:'bank',color:PAL[1],open:0},{id:'w_gcash',name:'GCash',icon:'phone',color:PAL[6],open:0}],
categories:cats.map(([name,icon,type],i)=>({id:'c_'+i,name,icon,type,color:PAL[i%PAL.length]})),
tx:[],budgets:{overall:0,cat:{}},goals:[],bills:[],debts:[],recurring:[],challenge:{w:Array(52).fill(0),base:10}}};
export const mergeState=o=>{const d=defaults();return {...d,...o,profile:{...d.profile,...o.profile},settings:{...d.settings,...o.settings,currency:(o.settings&&o.settings.currency)||'PHP'},budgets:{overall:0,cat:{},...o.budgets},challenge:{...d.challenge,...o.challenge}}};
export function load(){
try{const raw=localStorage.getItem('xpenses.v2');if(raw)return mergeState(JSON.parse(raw))}catch(e){}
const d=defaults();
try{const old=JSON.parse(localStorage.getItem('xpenses.transactions')||'null');
if(Array.isArray(old)&&old.length){const by={};d.categories.forEach(c=>by[c.name.toLowerCase()]=c);
const mkc=(nm,type)=>{const k=String(nm||'Others').toLowerCase();if(by[k])return by[k];const c={id:uid(),name:nm||'Others',icon:'tag',type,color:PAL[d.categories.length%PAL.length]};d.categories.push(c);by[k]=c;return c};
d.tx=old.map(t=>{const type=t.type==='income'?'income':'expense';const c=mkc(t.category,type);return {id:t.id||uid(),type,title:t.title||t.description||c.name,amount:Math.abs(Number(t.amount)||0),date:String(t.date||today()).slice(0,10),category:c.id,wallet:'w_cash',note:t.note||'',tags:[]}})}}catch(e){}
return d}
export function demo(){
const d=defaults();const ex=d.categories.filter(c=>c.type==='expense'&&c.name!=='Savings');const by=n=>d.categories.find(c=>c.name===n).id;const now=new Date();const t=[];
for(let i=0;i<120;i++){const day=iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()-i));const n=1+Math.floor(Math.random()*3);for(let j=0;j<n;j++){const c=ex[Math.floor(Math.random()*ex.length)];t.push({id:uid(),type:'expense',title:c.name,amount:Math.round((40+Math.random()*(c.name==='Bills & Utilities'?1500:480))/5)*5,date:day,category:c.id,wallet:d.wallets[j%3].id,note:'',tags:[]})}}
for(let m=0;m<4;m++){t.push({id:uid(),type:'income',title:'Salary',amount:28000,date:iso(new Date(now.getFullYear(),now.getMonth()-m,1)),category:by('Salary'),wallet:'w_bank',note:'',tags:[]})}
d.tx=t.filter(x=>x.date<=today()).sort((a,b)=>b.date.localeCompare(a.date));
d.wallets[0].open=1500;d.wallets[1].open=5000;d.profile={name:'',onboarded:true};
d.budgets={overall:22000,cat:{[by('Food & Dining')]:5000,[by('Transport')]:2500}};
d.goals=[{id:uid(),name:'Emergency Fund',icon:'shield',target:60000,saved:12500,deadline:addMonths(today(),10),created:today()}];
d.bills=[{id:uid(),title:'Internet',amount:1499,due:addDays(today(),3),freq:'monthly',wallet:'w_bank',category:by('Bills & Utilities')}];
d.debts=[{id:uid(),who:'Mark',amount:1500,dir:'owed_to_me',due:addDays(today(),5),note:'Lunch',settled:false}];
return d}
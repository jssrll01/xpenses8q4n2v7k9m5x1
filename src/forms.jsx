import {useMemo,useState} from 'react';
import {Modal,Select,DatePicker,Segmented,Field,useUI} from './ui.jsx';
import {useStore} from './store.jsx';
import {today,mk} from './lib.js';
export function TxModal({onClose,initial={}}){
const {s,A,fmt,catMap}=useStore();const {toast}=useUI();const edit=!!initial.id;
const [f,setF]=useState(()=>({type:'expense',title:'',date:today(),category:'',wallet:s.wallets[0]?s.wallets[0].id:'',to:'',note:'',...initial,amount:initial.amount!=null?String(initial.amount):'',tags:(initial.tags||[]).join(', ')}));
const set=(k,v)=>setF(x=>({...x,[k]:v}));
const cats=useMemo(()=>s.categories.filter(c=>c.type===(f.type==='income'?'income':'expense')),[s.categories,f.type]);
const catVal=cats.some(c=>c.id===f.category)?f.category:(cats[0]?cats[0].id:'');
const sym=(0).toLocaleString('en-PH',{style:'currency',currency:s.settings.currency,minimumFractionDigits:0,maximumFractionDigits:0}).replace(/[\d.,\s]/g,'');
const wopts=s.wallets.map(w=>({value:w.id,label:w.name,icon:w.icon}));
const save=another=>{
const amt=parseFloat(String(f.amount).replace(/,/g,''));
if(!(amt>0)){toast('Enter an amount greater than 0',{kind:'warn'});return}
if(f.type==='transfer'&&(!f.to||f.to===f.wallet)){toast('Pick two different wallets',{kind:'warn'});return}
const cat=f.type==='transfer'?'':catVal;const c=catMap[cat];
const t={type:f.type,title:f.title.trim()||(f.type==='transfer'?'Transfer':c?c.name:'Transaction'),amount:amt,date:f.date,category:cat,wallet:f.wallet,to:f.type==='transfer'?f.to:'',note:f.note.trim(),tags:f.tags.split(',').map(x=>x.trim().replace(/^#/,'')).filter(Boolean)};
if(edit)A.updTx(initial.id,t);else A.addTx(t);
if(t.type==='expense'&&s.settings.alerts&&c){const b=s.budgets.cat[cat];if(b>0){const spent=s.tx.filter(x=>x.type==='expense'&&x.category===cat&&mk(x.date)===mk(t.date)&&x.id!==initial.id).reduce((a,x)=>a+x.amount,0)+amt;if(spent>b)toast(c.name+' is over budget by '+fmt(spent-b),{kind:'warn'});else if(spent>b*.8)toast(c.name+' is at '+Math.round(spent/b*100)+'% of its budget',{kind:'warn'})}}
toast(edit?'Transaction updated':'Saved',{kind:'ok'});
if(another&&!edit)setF(x=>({...x,title:'',amount:'',note:'',tags:''}));else onClose()};
const rm=()=>{const r=A.delTx([initial.id]);onClose();toast('Transaction deleted',{action:()=>A.restoreTx(r)})};
return <Modal open onClose={onClose} title={edit?'Edit transaction':'New transaction'} foot={<>{edit&&<button className="btn danger" onClick={rm}>Delete</button>}<button className="btn ghost" onClick={onClose}>Cancel</button>{!edit&&<button className="btn soft" onClick={()=>save(true)}>Save and add more</button>}<button className="btn primary" onClick={()=>save(false)}>{edit?'Update':'Save'}</button></>}>
<Segmented value={f.type} onChange={v=>setF(x=>({...x,type:v,category:''}))} options={[{value:'expense',label:'Expense'},{value:'income',label:'Income'},{value:'transfer',label:'Transfer'}]}/>
<div className="amt"><span>{sym}</span><input autoFocus inputMode="decimal" placeholder="0.00" value={f.amount} onChange={e=>set('amount',e.target.value.replace(/[^0-9.,]/g,''))}/></div>
<div className="qa">{[100,500,1000,5000].map(q=><button type="button" key={q} onClick={()=>set('amount',String((parseFloat(f.amount)||0)+q))}>+{q.toLocaleString()}</button>)}</div>
<Field label="Title"><input className="inp" value={f.title} onChange={e=>set('title',e.target.value)} placeholder="What was it for?"/></Field>
<div className="two">{f.type!=='transfer'&&<Field label="Category"><Select value={catVal} onChange={v=>set('category',v)} options={cats.map(c=>({value:c.id,label:c.name,icon:c.icon}))}/></Field>}
<Field label={f.type==='transfer'?'From':'Wallet'}><Select value={f.wallet} onChange={v=>set('wallet',v)} options={wopts}/></Field>
{f.type==='transfer'&&<Field label="To"><Select value={f.to} onChange={v=>set('to',v)} options={wopts} placeholder="Choose wallet"/></Field>}</div>
<div className="two"><Field label="Date"><DatePicker value={f.date} onChange={v=>set('date',v)}/></Field><Field label="Tags"><input className="inp" value={f.tags} onChange={e=>set('tags',e.target.value)} placeholder="trip, work"/></Field></div>
<Field label="Note"><input className="inp" value={f.note} onChange={e=>set('note',e.target.value)} placeholder="Optional"/></Field></Modal>}
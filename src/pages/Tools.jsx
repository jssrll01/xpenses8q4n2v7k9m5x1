import {useState} from 'react';
import {useStore} from '../store.jsx';
import {Field,Segmented,PageHead} from '../ui.jsx';
import {Ic} from '../icons.js';
const n=v=>parseFloat(String(v).replace(/,/g,''))||0;
const NI=({label,value,onChange})=><Field label={label}><input className="inp" inputMode="decimal" value={value} onChange={e=>onChange(e.target.value.replace(/[^0-9.]/g,''))}/></Field>;
const Out=({label,value,big})=><div className="split"><span className="muted">{label}</span>{big?<b className="big">{value}</b>:<b>{value}</b>}</div>;
const H=({i,t})=><h3 className="ico"><Ic n={i} size={18}/>{t}</h3>;
function Split({fmt}){const [t,setT]=useState('');const [p,setP]=useState('2');const [tip,setTip]=useState('0');const tot=n(t)*(1+n(tip)/100);
return <div className="card tool rv"><H i="food" t="Split bill"/><NI label="Bill total" value={t} onChange={setT}/><div className="two"><NI label="People" value={p} onChange={setP}/><NI label="Tip %" value={tip} onChange={setTip}/></div><Out label="Total with tip" value={fmt(tot)}/><Out big label="Each pays" value={fmt(n(p)>0?tot/n(p):0)}/></div>}
function Loan({fmt}){const [a,setA]=useState('');const [r,setR]=useState('');const [mo,setMo]=useState('12');const i=n(r)/1200,k=n(mo);const pay=k>0?(i>0?n(a)*i/(1-Math.pow(1+i,-k)):n(a)/k):0;
return <div className="card tool rv"><H i="bank" t="Loan calculator"/><NI label="Loan amount" value={a} onChange={setA}/><div className="two"><NI label="Interest % / year" value={r} onChange={setR}/><NI label="Months" value={mo} onChange={setMo}/></div><Out big label="Monthly payment" value={fmt(pay)}/><Out label="Total interest" value={fmt(Math.max(0,pay*k-n(a)))}/></div>}
function Save({fmt}){const [i0,setI0]=useState('0');const [d,setD]=useState('');const [r,setR]=useState('5');const [y,setY]=useState('5');const mr=n(r)/1200,k=n(y)*12;const fv=n(i0)*Math.pow(1+mr,k)+(mr>0?n(d)*((Math.pow(1+mr,k)-1)/mr):n(d)*k);const dep=n(i0)+n(d)*k;
return <div className="card tool rv"><H i="pig" t="Savings growth"/><div className="two"><NI label="Starting amount" value={i0} onChange={setI0}/><NI label="Monthly deposit" value={d} onChange={setD}/></div><div className="two"><NI label="Interest % / year" value={r} onChange={setR}/><NI label="Years" value={y} onChange={setY}/></div><Out big label="Future value" value={fmt(fv)}/><Out label="Interest earned" value={fmt(fv-dep)}/></div>}
function Vat({fmt}){const [a,setA]=useState('');const [m,setM]=useState('add');const v=m==='add'?n(a)*.12:n(a)-n(a)/1.12;
return <div className="card tool rv"><H i="bill" t="VAT 12%"/><Segmented value={m} onChange={setM} options={[{value:'add',label:'Add VAT'},{value:'rem',label:'Remove VAT'}]}/><NI label="Amount" value={a} onChange={setA}/><Out label="VAT" value={fmt(v)}/><Out big label={m==='add'?'Total':'Net of VAT'} value={fmt(m==='add'?n(a)+v:n(a)-v)}/></div>}
function Disc({fmt}){const [a,setA]=useState('');const [d,setD]=useState('20');const [d2,setD2]=useState('0');const f=n(a)*(1-n(d)/100)*(1-n(d2)/100);
return <div className="card tool rv"><H i="tag" t="Discount"/><NI label="Original price" value={a} onChange={setA}/><div className="two"><NI label="Discount %" value={d} onChange={setD}/><NI label="Extra %" value={d2} onChange={setD2}/></div><Out big label="You pay" value={fmt(f)}/><Out label="You save" value={fmt(n(a)-f)}/></div>}
export default function Tools(){const {fmt}=useStore();const f=v=>fmt(v,false);
return <div className="page"><PageHead title="Tools" sub="Handy money calculators"/><div className="grid g3"><Split fmt={f}/><Loan fmt={f}/><Save fmt={f}/><Vat fmt={f}/><Disc fmt={f}/></div></div>}
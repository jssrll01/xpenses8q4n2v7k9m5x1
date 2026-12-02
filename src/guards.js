export const pwa={ev:null};
export function installGuards(){
const el=e=>e.target&&(e.target.nodeType===1?e.target:e.target.parentElement);
const field=e=>{const t=el(e);return !!(t&&t.closest&&t.closest('input,textarea'))};
const on=(t,f,o)=>window.addEventListener(t,f,o);
on('contextmenu',e=>e.preventDefault());
on('selectstart',e=>{if(!field(e))e.preventDefault()});
on('dragstart',e=>e.preventDefault());
on('keydown',e=>{const k=e.key||'',c=e.ctrlKey||e.metaKey;
if(/^F\d{1,2}$/.test(k)||(c&&(e.shiftKey||e.altKey)&&/^[ijckIJCK]$/.test(k))||(c&&/^[usUS]$/.test(k))||(c&&/^[-+=_0]$/.test(k)))e.preventDefault()},true);
on('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
['gesturestart','gesturechange','gestureend'].forEach(g=>on(g,e=>e.preventDefault()));
on('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
on('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
on('beforeinstallprompt',e=>{e.preventDefault();pwa.ev=e;window.dispatchEvent(new Event('xp-pwa'))});
on('appinstalled',()=>{pwa.ev=null;window.dispatchEvent(new Event('xp-pwa'))})}
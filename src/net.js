const CSS='#xp-net{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-160%);z-index:9998;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;font:600 13px/1.2 system-ui,sans-serif;color:#fff;background:#1e293b;box-shadow:0 8px 24px rgba(15,23,42,.28);transition:transform .35s ease,background .25s;pointer-events:none;max-width:calc(100vw - 24px)}#xp-net.show{transform:translate(-50%,0)}#xp-net.on{background:#2563eb}#xp-net svg{flex:none}';
const SV='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
const OFF=SV+'<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></svg>';
const ON=SV+'<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/></svg>';
let el,timer,first=true;
function ensure(){if(el)return;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);el=document.createElement('div');el.id='xp-net';el.setAttribute('role','status');document.body.appendChild(el)}
function show(online){ensure();clearTimeout(timer);document.documentElement.classList.toggle('offline',!online);
el.className=online?'on':'';
el.innerHTML=(online?ON:OFF)+'<span>'+(online?'Back online':'You are offline. Your data is saved on this device.')+'</span>';
requestAnimationFrame(()=>el.classList.add('show'));
if(online)timer=setTimeout(()=>el.classList.remove('show'),2200);
window.dispatchEvent(new CustomEvent('xp-net',{detail:{online}}))}
window.addEventListener('online',()=>show(true));
window.addEventListener('offline',()=>show(false));
if(!navigator.onLine)show(false);else document.documentElement.classList.remove('offline');
if('serviceWorker' in navigator&&import.meta.env.PROD){window.addEventListener('load',()=>{navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(()=>{})})}

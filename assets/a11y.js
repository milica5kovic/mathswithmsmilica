/* Accessibility settings, shared by every page. Saved on this device only.
   Loaded in <head> so the settings apply before the page draws and before any game sound starts. */
(function(){
const KEY='mm-a11y';
let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const root=document.documentElement;
const OPTS=[
 {k:'font',t:'Easy-read font',d:'Clearer letter shapes and more space between letters'},
 {k:'contrast',t:'High contrast',d:'Black background, white text, no glow'},
 {k:'big',t:'Bigger text',d:'Makes everything about 20% larger'},
 {k:'still',t:'Less movement',d:'Turns off animations and confetti'},
 {k:'mute',t:'Sound off',d:'Mutes all game sounds'}
];
function apply(){
  for(const o of OPTS)root.classList.toggle('a11y-'+o.k,!!S[o.k]);
  if(S.font&&!document.getElementById('a11y-fontlink')){const l=document.createElement('link');l.id='a11y-fontlink';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';document.head.appendChild(l)}
  for(const c of ctxs){try{S.mute?c.suspend():c.resume()}catch(e){}}
}
/* sound: keep track of every audio context the games make, and pause them when sound is off */
const ctxs=[];
for(const name of ['AudioContext','webkitAudioContext']){
  const Orig=window[name];if(!Orig)continue;
  const Wrapped=function(...a){const c=new Orig(...a);ctxs.push(c);if(S.mute){try{c.suspend()}catch(e){}}return c};
  Wrapped.prototype=Orig.prototype;window[name]=Wrapped;
}
/* motion: games check prefers-reduced-motion before confetti, so answer it from the setting too */
const mm=window.matchMedia&&window.matchMedia.bind(window);
if(mm)window.matchMedia=q=>{if(S.still&&/prefers-reduced-motion:\s*reduce/.test(q))return{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}};return mm(q)};
const css=`
html.a11y-font body,html.a11y-font body *:not(.code):not(.code *):not(kbd):not(.secret):not(.wheel *):not(.codes *):not(.ansrow input):not(.lab input){font-family:"Atkinson Hyperlegible",Verdana,Arial,sans-serif!important;letter-spacing:.02em}
html.a11y-font p,html.a11y-font li,html.a11y-font .sub{line-height:1.7!important}
html.a11y-big body{zoom:1.2}
html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
html.a11y-contrast{--bg:#000;--bg2:#000;--panel:#000;--board:#000;--line:#fff;--ink:#fff;--soft:#f0f0f0;--cyan:#00ffff;--lime:#ffff00;--gold:#ffff00;--pink:#ff80ff;--ok:#00ff66;--bad:#ff5555}
html.a11y-contrast body{background:#000!important}
html.a11y-contrast body::before{display:none}
html.a11y-contrast *{text-shadow:none!important;box-shadow:none!important;filter:none!important}
html.a11y-contrast .panel,html.a11y-contrast .card,html.a11y-contrast .opt,html.a11y-contrast .nav,html.a11y-contrast .card .art{background:#000!important;border-color:#fff!important}
html.a11y-contrast a{color:#00ffff}
.a11y-btn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:12px;border:2px solid var(--line);background:none;color:var(--ink);font:700 16px Fredoka,sans-serif;cursor:pointer}
.a11y-btn:hover{border-color:var(--cyan)}
.a11y-ov{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px}
.a11y-box{width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--panel,#151c52);border:2px solid var(--line);border-radius:20px;padding:20px;color:var(--ink)}
.a11y-box h2{font:800 22px Orbitron,sans-serif;margin:0 0 4px}
.a11y-box p{color:var(--soft);margin:0 0 12px;font-size:15px}
.a11y-row{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;padding:12px;border-radius:14px;border:2px solid var(--line);background:none;color:var(--ink);margin-top:8px;cursor:pointer}
.a11y-row b{display:block;font:700 18px Fredoka,sans-serif}
.a11y-row span{font-size:14px;color:var(--soft)}
.a11y-sw{flex:none;width:52px;height:30px;border-radius:99px;background:#2c3a94;position:relative}
.a11y-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}
.a11y-row[aria-pressed=true] .a11y-sw{background:var(--lime)}
.a11y-row[aria-pressed=true] .a11y-sw::after{left:25px;background:#10162f}
.a11y-close{margin-top:14px;width:100%;min-height:44px;border-radius:12px;border:0;background:var(--lime);color:#10162f;font:700 18px Fredoka,sans-serif;cursor:pointer}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
apply();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function openPanel(){
  const ov=document.createElement('div');ov.className='a11y-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Accessibility settings');
  ov.innerHTML=`<div class="a11y-box"><h2>Make it easier</h2><p>These settings are saved on this device and work on every game.</p>${OPTS.map(o=>`<button class="a11y-row" data-k="${o.k}" aria-pressed="${!!S[o.k]}"><div><b>${o.t}</b><span>${o.d}</span></div><i class="a11y-sw" aria-hidden="true"></i></button>`).join('')}<button class="a11y-close">Done</button></div>`;
  document.body.appendChild(ov);
  const close=()=>{ov.remove();document.removeEventListener('keydown',esc);btn&&btn.focus()};
  const esc=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',esc);
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.a11y-close'))return close();const r=e.target.closest('.a11y-row');if(!r)return;const k=r.dataset.k;S[k]=!S[k];r.setAttribute('aria-pressed',!!S[k]);save();apply()});
  ov.querySelector('.a11y-row').focus();
}
let btn=null;
function addButton(){
  const nav=document.querySelector('.nav');if(!nav||nav.querySelector('.a11y-btn'))return;
  btn=document.createElement('button');btn.className='a11y-btn';btn.type='button';btn.setAttribute('aria-label','Accessibility settings');btn.innerHTML='<span aria-hidden="true">Aa</span> Settings';
  btn.addEventListener('click',openPanel);
  const back=nav.querySelector('.back');
  if(back){btn.style.marginLeft='auto';back.style.marginLeft='0';nav.insertBefore(btn,back)}else{btn.style.marginLeft='auto';nav.appendChild(btn)}
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',addButton):addButton();
})();

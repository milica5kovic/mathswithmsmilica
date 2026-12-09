/* small helpers shared by the newer games */
(function(){
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ac=null;
function tone(f,d,when=0,type='triangle',vol=.15){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={ok:()=>{tone(880,.1);tone(1175,.12,.06)},no:()=>tone(180,.25,0,'sawtooth',.1),win:()=>{tone(523,.2);tone(659,.2,.12);tone(784,.3,.24)},click:()=>tone(600,.04,0,'square',.04)};
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
/* save a best score (higher is better) and a label for the home page card */
function saveBest(key,score,max,cardKey){const prev=store.get(key);const better=prev===null||score>+prev;if(better)store.set(key,score);if(cardKey){const t=store.get(cardKey+'-top');if(t===null||score>+t){store.set(cardKey+'-top',score);store.set(cardKey,`${score}/${max}`)}}return{prev,better}}
const show=(ids,id)=>ids.forEach(s=>$(s).classList.toggle('hide',s!==id));
const dots=(n,i,res)=>Array.from({length:n},(_,k)=>`<i class="${res[k]===true?'ok':res[k]===false?'no':k===i?'cur':''}"></i>`).join('');
function options(el,list,cur,attr){el.innerHTML=list.map((o,i)=>`<button class="opt" data-i="${i}" aria-pressed="${i===cur}"><b>${o.t}</b><span>${o.d}</span></button>`).join('')}
window.GM={$,rnd,pick,shuffle,esc,tone,sfx,store,saveBest,show,dots,options};
})();

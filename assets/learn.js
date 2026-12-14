/* Maths with Ms. Milica: XP, levels, badges and mistake review shared by every game */
(function(){
const SUBJ={"duel":"maths","chess":"maths","maze":"ict","science-sort":"science","solar-system":"science","circuits":"science","food-chains":"science","body":"science","elements":"science","showdown":"maths","sprint":"maths","mental":"maths","division":"maths","olympiad":"maths","fractions":"maths","shapes":"maths","clock":"maths","money":"maths","coordinates":"maths","equations":"maths","number-line":"maths","mouse-fun":"ict","keyboard-explorer":"ict","robot-path":"ict","mouse-master":"ict","typing":"ict","turtle":"ict","loop-it":"ict","bug-hunter":"ict","phishing":"ict","passwords":"ict","pixel-binary":"ict","binary":"ict","computer-parts":"ict","shortcuts":"ict","logic-gates":"ict","python-output":"ict","sort-it":"ict","hex-colours":"ict","data-units":"ict","caesar":"ict"};
const slug=(location.pathname.match(/([\w-]+)\.html$/)||[])[1]||'home';
const K='mm-profile';
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
let P=Object.assign({xp:0,correct:0,wins:0,streak:0,best:0,games:{},days:[],badges:[]},load());
const save=()=>{try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}};
const TITLES=['Rookie','Explorer','Problem Solver','Bright Spark','Code Cadet','Number Ninja','Science Star','Super Brain','Mastermind','Legend'];
const need=n=>50*n*(n-1);/* XP needed to reach level n: 0,100,300,600,1000... */
const level=xp=>{let n=1;while(xp>=need(n+1))n++;return n};
const title=n=>TITLES[Math.min(n-1,TITLES.length-1)];
const BADGES=[
 ['first','🎉','First win','Finish your first game'],
 ['ten','🏅','Ten wins','Finish 10 games'],
 ['fifty','🏆','Champion','Finish 50 games'],
 ['c100','💯','Hundred','Get 100 answers right'],
 ['c500','🧠','Brain power','Get 500 answers right'],
 ['streak10','🔥','On fire','10 right answers in a row'],
 ['streak25','☄️','Unstoppable','25 right answers in a row'],
 ['explore5','🧭','Explorer','Finish 5 different games'],
 ['maths3','➗','Maths whiz','Finish 3 different maths games'],
 ['science3','🔬','Scientist','Finish 3 different science games'],
 ['ict3','💻','Coder','Finish 3 different ICT games'],
 ['allsub','🌈','All-rounder','Finish a game in maths, science and ICT'],
 ['perfect','⭐','Perfect','Finish a game with no mistakes'],
 ['comeback','💪','Never give up','Finish a game after 5 or more mistakes'],
 ['days3','📅','Regular','Play on 3 different days']];
/* ---------- styles ---------- */
const css=`.mmx{display:inline-flex;align-items:center;gap:8px;border:2px solid var(--line,#2c3a94);border-radius:12px;padding:6px 12px;min-height:44px;background:rgba(10,14,44,.6);font:600 15px Fredoka,sans-serif;color:#eef2ff;cursor:pointer}
.mmx:hover{border-color:#ffd447}.mmx .lv{background:#ffd447;color:#10162f;border-radius:8px;padding:1px 7px;font-weight:700}.mmx .bar{width:60px;height:7px;border-radius:4px;background:#0a0e2c;overflow:hidden}.mmx .bar i{display:block;height:100%;background:linear-gradient(90deg,#c6ff3d,#3ee6ff)}
.mmtoast{position:fixed;right:18px;top:78px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none}
.mmtoast div{background:linear-gradient(135deg,#1f2a7a,#141b52);border:2px solid #ffd447;color:#eef2ff;border-radius:14px;padding:8px 14px;font:700 16px Fredoka,sans-serif;box-shadow:0 8px 20px #0008;animation:mmin .3s ease-out,mmout .4s ease-in 2.2s forwards}
.mmtoast div.xp{border-color:#c6ff3d;font-size:15px;padding:6px 12px}.mmtoast div.big{font-size:19px;padding:12px 18px}
@keyframes mmin{from{transform:translateX(40px);opacity:0}}@keyframes mmout{to{transform:translateY(-12px);opacity:0}}
.mmmodal{position:fixed;inset:0;z-index:9998;background:#05071acc;display:flex;align-items:center;justify-content:center;padding:16px}
.mmmodal .box{background:linear-gradient(180deg,#1c2668,#121848);border:2px solid #2c3a94;border-radius:22px;max-width:640px;width:100%;max-height:88vh;overflow:auto;padding:22px;color:#eef2ff;position:relative}
.mmmodal h2{font:800 26px Orbitron,sans-serif;margin:0 0 4px}.mmmodal .big{display:flex;align-items:center;gap:14px;margin:10px 0 6px}.mmmodal .big b{font:800 46px Fredoka,sans-serif;color:#ffd447}
.mmmodal .pbar{height:14px;border-radius:8px;background:#0a0e2c;overflow:hidden;margin:6px 0 4px}.mmmodal .pbar i{display:block;height:100%;background:linear-gradient(90deg,#c6ff3d,#3ee6ff)}
.mmmodal .stats{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.mmmodal .stats span{background:#0a0e2c;border:1px solid #2c3a94;border-radius:10px;padding:4px 10px;font:600 14px Fredoka,sans-serif}
.mmmodal .bg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.mmmodal .bd{border:2px solid #2c3a94;border-radius:14px;padding:10px;text-align:center;background:#0e1446}
.mmmodal .bd .e{font-size:34px;display:block}.mmmodal .bd b{display:block;font:700 15px Fredoka,sans-serif}.mmmodal .bd small{color:#a9b3e6;font-size:12px}
.mmmodal .bd.off{opacity:.38;filter:grayscale(1)}.mmmodal .x{position:absolute;right:14px;top:12px;background:none;border:2px solid #2c3a94;border-radius:10px;color:#eef2ff;font-size:18px;width:40px;height:40px;cursor:pointer}
.mmrev{margin:18px auto 0;max-width:620px;text-align:left;background:rgba(10,14,44,.55);border:2px solid #ff6b6b66;border-radius:16px;padding:14px 16px}
.mmrev h3{margin:0 0 8px;font:700 19px Fredoka,sans-serif;color:#ffd447}.mmrev ol{margin:0;padding-left:22px}.mmrev li{margin:0 0 10px;font-size:15px;color:#eef2ff}
.mmrev .g{color:#ff8a8a}.mmrev .a{color:#5dff9a;font-weight:700}.mmrev .w{display:block;color:#a9b3e6;font-size:14px}
.mmrev.ok{border-color:#5dff9a66}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
/* ---------- toasts & widget ---------- */
let tb=null;function toast(h,cls){if(!tb){tb=document.createElement('div');tb.className='mmtoast';tb.setAttribute('aria-live','polite');document.body.appendChild(tb)}const d=document.createElement('div');d.className=cls||'';d.innerHTML=h;tb.appendChild(d);setTimeout(()=>d.remove(),2700)}
let wid=null;
function widget(){const nav=document.querySelector('.nav');if(!nav)return;if(!wid){wid=document.createElement('button');wid.type='button';wid.className='mmx';wid.setAttribute('aria-label','My level and badges');wid.onclick=openModal;
  const ref=nav.querySelector('.a11y-btn')||nav.querySelector('.back');wid.style.marginLeft='auto';if(ref){ref.style.marginLeft='0';nav.insertBefore(wid,ref)}else nav.appendChild(wid)}
  const n=level(P.xp),a=need(n),b=need(n+1);wid.innerHTML=`<span class="lv">Lv ${n}</span><span>${P.xp} XP</span><span class="bar"><i style="width:${Math.round((P.xp-a)/(b-a)*100)}%"></i></span>`}
function openModal(){const n=level(P.xp),a=need(n),b=need(n+1);const m=document.createElement('div');m.className='mmmodal';
  m.innerHTML=`<div class="box" role="dialog" aria-label="My progress"><button class="x" aria-label="Close">✕</button><h2>My progress</h2>
  <div class="big"><b>Level ${n}</b><span>${title(n)}<br><small style="color:#a9b3e6">${P.xp} XP · ${b-P.xp} XP to level ${n+1}</small></span></div>
  <div class="pbar"><i style="width:${Math.round((P.xp-a)/(b-a)*100)}%"></i></div>
  <div class="stats"><span>✅ ${P.correct} right answers</span><span>🏁 ${P.wins} game${P.wins===1?'':'s'} finished</span><span>🎮 ${Object.keys(P.games).length} different game${Object.keys(P.games).length===1?'':'s'}</span><span>🔥 best streak ${P.best}</span></div>
  <h3 style="font:700 18px Fredoka,sans-serif;margin:14px 0 8px">Badges (${P.badges.length} / ${BADGES.length})</h3>
  <div class="bg">${BADGES.map(([id,e,t,d])=>`<div class="bd ${P.badges.includes(id)?'':'off'}"><span class="e">${e}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
  <p style="color:#a9b3e6;font-size:13px;margin:14px 0 0">Progress is saved in this browser on this device.</p></div>`;
  const close=()=>m.remove();m.onclick=e=>{if(e.target===m||e.target.closest('.x'))close()};document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}});document.body.appendChild(m);m.querySelector('.x').focus()}
/* ---------- rules ---------- */
function give(xp,why){P.xp+=xp;const before=level(P.xp-xp),after=level(P.xp);save();widget();if(why)toast(`+${xp} XP ${why}`,'xp');
  if(after>before)setTimeout(()=>toast(`🎊 Level ${after}! You are now a <b>${title(after)}</b>`,'big'),400)}
function badge(id){if(P.badges.includes(id))return;P.badges.push(id);save();const B=BADGES.find(b=>b[0]===id);if(B)setTimeout(()=>toast(`${B[1]} New badge: <b>${B[2]}</b>`,'big'),700)}
function checkBadges(){if(P.wins>=1)badge('first');if(P.wins>=10)badge('ten');if(P.wins>=50)badge('fifty');if(P.correct>=100)badge('c100');if(P.correct>=500)badge('c500');
  if(P.best>=10)badge('streak10');if(P.best>=25)badge('streak25');const fin=Object.keys(P.games).filter(k=>P.games[k].w);if(fin.length>=5)badge('explore5');
  const by=s=>fin.filter(k=>SUBJ[k]===s).length;if(by('maths')>=3)badge('maths3');if(by('science')>=3)badge('science3');if(by('ict')>=3)badge('ict3');if(by('maths')&&by('science')&&by('ict'))badge('allsub');if(P.days.length>=3)badge('days3')}
const today=new Date().toISOString().slice(0,10);if(!P.days.includes(today)){P.days.push(today);P.days=P.days.slice(-30);save()}
let session={miss:[],wrong:0,correct:0};let lastWin=0;
const MM={
  correct(){P.correct++;P.streak++;if(P.streak>P.best)P.best=P.streak;session.correct++;const g=P.games[slug]=P.games[slug]||{w:0};save();give(10,P.streak>=5&&P.streak%5===0?`🔥 ${P.streak} in a row!`:'');checkBadges()},
  wrong(){P.streak=0;session.wrong++;save()},
  finish(){const now=Date.now();if(now-lastWin<1500)return;lastWin=now;P.wins++;const g=P.games[slug]=P.games[slug]||{w:0};g.w++;save();
    const bonus=50+(session.wrong===0&&session.correct>0?25:0);give(bonus,session.wrong===0&&session.correct>0?'🏁 Perfect game!':'🏁 Game finished!');
    if(session.wrong===0&&session.correct>0)badge('perfect');if(session.wrong>=5)badge('comeback');checkBadges();setTimeout(showReview,300)},
  miss(q,given,answer,why){if(session.miss.some(m=>m.q===String(q)))return;session.miss.push({q:String(q),given:given==null?'':String(given),answer:String(answer),why:why?String(why):''});if(session.miss.length>40)session.miss.shift()},
  reset(){session={miss:[],wrong:0,correct:0}},
  reviewHTML(){const M=session.miss;if(!M.length)return session.correct&&!session.wrong?'<div class="mmrev ok"><h3>⭐ No mistakes this time. Brilliant!</h3></div>':'';
    return `<div class="mmrev"><h3>📝 Let’s learn from the mistakes (${M.length})</h3><ol>${M.map(m=>`<li>${m.q}${m.given!==''?` <span class="g">You said: ${m.given}</span>`:''}<br><span class="a">✔ ${m.answer}</span>${m.why?`<span class="w">${m.why}</span>`:''}</li>`).join('')}</ol></div>`},
  open:openModal,toast};

const OWNREV=['division','mental','sprint','caesar','computer-parts','phishing','shortcuts','sort-it','typing','chess','duel','showdown','mouse-fun','keyboard-explorer','turtle','maze'];
const txt=el=>el?el.innerText.replace(/\s+/g,' ').trim():'';
const hh=el=>el?el.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/ (id|class|data-[\w-]+|style|aria-[\w-]+|disabled)="[^"]*"/g,'').replace(/<\/?(button|kbd)[^>]*>/g,'').trim():'';
function autoMiss(){if(OWNREV.includes(slug))return;setTimeout(()=>{
  const vis=el=>el&&el.offsetParent!==null;
  const okB=[...document.querySelectorAll('button.ok,.mc .ok,[class~="ok"][data-i]')].filter(vis);
  if(!okB.length)return;
  const panel=document.querySelector('section.panel:not(.hide)')||document;const q=[...document.querySelectorAll('#qt,#task,#ask,#q,#question,.ask')].find(vis)||[...panel.querySelectorAll('.qq,.q,.stage,h2,h3,.gname,.title')].find(e=>vis(e)&&txt(e));
  let qs=txt(q);const code=document.getElementById('code');if(vis(code)&&slug==='python-output')qs=txt(code)+' → '+qs;
  if(!qs)return;if(session.miss.some(m=>m.q===qs))return;
  const noB=[...document.querySelectorAll('button.no,.mc .no')].filter(vis);
  const ex=[...document.querySelectorAll('#exp,.exp,#fb')].find(e=>vis(e)&&txt(e));
  const why=txt(ex).replace(/^(Not quite\.?|Oops!?|Wrong!?|Not that one\.?)\s*/i,'').replace(/^The answer is [^.]*\.\s*/i,'');
  MM.miss(qs,noB.length?hh(noB[0]):'',okB.map(hh).join(' / '),why)},30)}
MM.auto=autoMiss;window.MM=MM;
function visibleEnd(){const c=[...document.querySelectorAll('#end,.endp,#done,#finish,#result,#over')].filter(e=>e.offsetParent!==null&&!e.classList.contains('hide'));return c[0]||null}
function showReview(){const html=MM.reviewHTML();if(!html){MM.reset();return}const e=visibleEnd();
  let host=e;if(!host){/* no separate end screen: put it under the feedback area of the visible panel */host=document.querySelector('section.panel:not(.hide)');}
  if(!host)return;host.querySelectorAll('.mmrev').forEach(x=>x.remove());const d=document.createElement('div');d.innerHTML=html;const el=d.firstElementChild;
  const anchor=host.querySelector('.row:last-of-type');if(anchor&&anchor.parentElement===host)host.insertBefore(el,anchor);else host.appendChild(el);MM.reset()}
/* ---------- automatic hooks ---------- */
function hook(){
  if(['showdown','duel'].includes(slug)){widget();return}
  if(window.GM&&GM.sfx&&!GM.sfx.__mm){const s=GM.sfx;const o=s.ok,n=s.no,w=s.win;s.ok=function(){MM.correct();return o&&o.apply(this,arguments)};s.no=function(){MM.wrong();autoMiss();return n&&n.apply(this,arguments)};s.win=function(){MM.finish();return w&&w.apply(this,arguments)};s.__mm=1}
  if(typeof window.tone==='function'&&!window.tone.__mm){const t=window.tone;let last=0;const w=function(f,d,when,type,vol){const now=Date.now();if(!when||when===0){if((f===880&&d===.1||f===660&&d===.12)&&now-last>150){last=now;MM.correct()}else if([160,180,200,220].includes(f)&&type==='sawtooth'){MM.wrong();autoMiss()}else if(f===523){MM.finish()}}return t.apply(this,arguments)};w.__mm=1;window.tone=w}
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(/^(go|again|start|restart|replay|playAgain|newGame|startBtn|more|menu2|next)$/i.test(b.id)&&!(b.id==='next'))MM.reset();if(document.querySelector('.mmrev')&&/^(go|again|start|restart|replay|playAgain|newGame|menu|menu2|more)$/i.test(b.id))document.querySelectorAll('.mmrev').forEach(x=>x.remove())},true);
  widget()}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',hook):hook();
})();

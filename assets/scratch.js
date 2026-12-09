/* Scratch-style blocks and a pen "turtle" stage, shared by the Years 4 to 6 coding games.
   A program is an array of blocks: {op, v, body}. ops: flag, move, right, left, repeat, pendown, penup, say, wait */
(function(){
const CSS=`
.sb{font:600 15px/1 "Helvetica Neue",Arial,sans-serif;color:#fff;display:inline-block}
.sb-stack{display:flex;flex-direction:column;align-items:flex-start;gap:0}
.sb-b{position:relative;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 12px;border-radius:6px;margin-top:-1px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18);white-space:nowrap;cursor:default}
.sb-b::after{content:"";position:absolute;left:16px;bottom:-7px;width:22px;height:8px;background:inherit;border-radius:0 0 6px 6px;z-index:1}
.sb-hat{border-radius:22px 22px 6px 6px;padding-top:12px;min-height:52px}
.sb-motion{background:#4c97ff}.sb-control{background:#ffab19}.sb-events{background:#ffbf00;color:#3b2a00}.sb-looks{background:#9966ff}.sb-pen{background:#0fbd8c}
.sb-in{background:#fff;color:#575e75;border-radius:999px;padding:4px 10px;min-width:30px;text-align:center;font-weight:700}
.sb-in select{font:700 15px Arial,sans-serif;color:#575e75;border:0;background:transparent;padding:0 2px;cursor:pointer}
.sb-in.blank{outline:3px dashed #ff5fc8;outline-offset:2px}
.sb-c{display:flex;flex-direction:column;align-items:flex-start;border-radius:6px;background:#ffab19;margin-top:-1px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.sb-c>.sb-b{box-shadow:none;margin:0}
.sb-c>.sb-body{margin-left:18px;padding:2px 0 4px;min-height:24px;display:flex;flex-direction:column;align-items:flex-start}
.sb-c>.sb-foot{height:22px;width:100%;min-width:120px}
.sb-click{cursor:pointer;transition:transform .12s,filter .12s}
.sb-click:hover{filter:brightness(1.12);transform:translateX(3px)}
.sb-pick{outline:4px solid #ff5fc8;outline-offset:2px;z-index:3}
.sb-good{outline:4px solid #5dff9a;outline-offset:2px;z-index:3}
.sb-run{filter:brightness(1.3);box-shadow:0 0 0 3px #fff inset}
.sb-flag{color:#4cbf56;font-size:20px;line-height:1}
.sb-arrow{font-size:18px}
`;
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let uid=0;
/* input: a value, or a blank {blank:true, options:[...], id} rendered as a dropdown */
function inp(v,b){
  if(b&&b.options){const id=b.id;return `<span class="sb-in blank"><select data-blank="${id}" aria-label="Choose a value"><option value="">?</option>${b.options.map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></span>`}
  return `<span class="sb-in">${esc(v)}</span>`;
}
function block(b,path,opt){
  const id=path.join('-'),cls=opt.clickable?' sb-click':'';
  const bl=b.blank;
  switch(b.op){
    case 'flag':return `<div class="sb-b sb-events sb-hat${cls}" data-path="${id}">when <span class="sb-flag">⚑</span> clicked</div>`;
    case 'move':return `<div class="sb-b sb-motion${cls}" data-path="${id}">move ${inp(b.v,bl)} steps</div>`;
    case 'right':return `<div class="sb-b sb-motion${cls}" data-path="${id}">turn <span class="sb-arrow">↻</span> ${inp(b.v,bl)} degrees</div>`;
    case 'left':return `<div class="sb-b sb-motion${cls}" data-path="${id}">turn <span class="sb-arrow">↺</span> ${inp(b.v,bl)} degrees</div>`;
    case 'pendown':return `<div class="sb-b sb-pen${cls}" data-path="${id}">pen down</div>`;
    case 'penup':return `<div class="sb-b sb-pen${cls}" data-path="${id}">pen up</div>`;
    case 'say':return `<div class="sb-b sb-looks${cls}" data-path="${id}">say ${inp(b.v,bl)} for ${inp(b.s||1)} seconds</div>`;
    case 'wait':return `<div class="sb-b sb-control${cls}" data-path="${id}">wait ${inp(b.v,bl)} seconds</div>`;
    case 'repeat':return `<div class="sb-c" data-path="${id}"><div class="sb-b sb-control${cls}" data-path="${id}">repeat ${inp(b.v,bl)}</div><div class="sb-body">${(b.body||[]).map((c,i)=>block(c,[...path,i],opt)).join('')}</div><div class="sb-foot"></div></div>`;
  }
  return '';
}
function render(prog,opt={}){return `<div class="sb"><div class="sb-stack">${prog.map((b,i)=>block(b,[i],opt)).join('')}</div></div>`}
function get(prog,path){let list=prog,b;for(let i=0;i<path.length;i++){b=list[path[i]];list=b&&b.body}return b}
/* run the program and return what it does: line segments, speech, and the step list for animation */
function trace(prog,start={x:-120,y:-60,dir:90}){
  let x=start.x,y=start.y,dir=start.dir,pen=false;const segs=[],steps=[],said=[];let guard=0,started=false;
  function exec(list,path){
    for(let i=0;i<list.length;i++){const b=list[i],p=[...path,i];if(++guard>2000)return;
      if(b.op==='flag'){started=true;steps.push({p,x,y,dir});continue}
      if(!started)return;
      const v=+b.v;
      if(b.op==='move'){const r=(90-dir)*Math.PI/180,nx=x+v*Math.cos(r),ny=y+v*Math.sin(r);if(pen)segs.push([x,y,nx,ny]);x=nx;y=ny}
      else if(b.op==='right')dir+=v;else if(b.op==='left')dir-=v;
      else if(b.op==='pendown')pen=true;else if(b.op==='penup')pen=false;
      else if(b.op==='say')said.push(b.v);
      if(b.op==='repeat'){steps.push({p,x,y,dir,pen});for(let k=0;k<v;k++)exec(b.body||[],p);continue}
      steps.push({p,x,y,dir,pen,seg:b.op==='move'&&pen?segs[segs.length-1]:null,say:b.op==='say'?b.v:null});
    }
  }
  exec(prog,[]);return{segs,steps,said,end:{x,y,dir},started};
}
/* compare two drawings (order and direction of lines do not matter) */
function sameDrawing(a,b){
  const norm=s=>{const r=n=>Math.round(n);let [x1,y1,x2,y2]=s.map(r);if(x1>x2||(x1===x2&&y1>y2))[x1,y1,x2,y2]=[x2,y2,x1,y1];return `${x1},${y1},${x2},${y2}`};
  const A=new Set(a.map(norm)),B=new Set(b.map(norm));if(A.size!==B.size)return false;for(const k of A)if(!B.has(k))return false;return true;
}
const SPRITE='<g class="spr"><circle r="14" fill="#3ee6ff"/><path d="M-6 -4h12v7h-12z" fill="#10164a"/><circle cx="-3" r="1.8" cy="-0.5" fill="#c6ff3d"/><circle cx="3" r="1.8" cy="-0.5" fill="#c6ff3d"/><path d="M0 -14v-8" stroke="#ff5fc8" stroke-width="3"/><path d="M14 0l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>';
function stage(el){
  el.innerHTML=`<svg viewBox="-240 -180 480 360" style="width:100%;height:auto;display:block;background:#fff;border-radius:14px"><g transform="scale(1,-1)"><g class="grid" stroke="#eef1fb">${Array.from({length:17},(_,i)=>`<path d="M${-240+i*30} -180V180"/>`).join('')}${Array.from({length:13},(_,i)=>`<path d="M-240 ${-180+i*30}H240"/>`).join('')}</g><g class="ghost" stroke="#c7cdf0" stroke-width="10" stroke-linecap="round" fill="none"></g><g class="ink" stroke="#ff2e9a" stroke-width="4" stroke-linecap="round" fill="none"></g><g class="me" transform="translate(-120,-60)">${SPRITE}</g></g><g class="bubble"></g></svg>`;
  const svg=el.querySelector('svg');
  return{
    ghost(segs){svg.querySelector('.ghost').innerHTML=segs.map(s=>`<path d="M${s[0]} ${s[1]}L${s[2]} ${s[3]}"/>`).join('')},
    clear(){svg.querySelector('.ink').innerHTML='';svg.querySelector('.bubble').innerHTML=''},
    place(x,y,dir){svg.querySelector('.me').setAttribute('transform',`translate(${x},${y}) rotate(${-(dir-90)})`)},
    async play(t,ms,onStep){
      this.clear();const ink=svg.querySelector('.ink'),bub=svg.querySelector('.bubble');
      if(!t.started)return;
      for(const s of t.steps){if(onStep)onStep(s.p);
        if(s.seg)ink.insertAdjacentHTML('beforeend',`<path d="M${s.seg[0]} ${s.seg[1]}L${s.seg[2]} ${s.seg[3]}"/>`);
        this.place(s.x,s.y,s.dir);
        if(s.say){bub.innerHTML=`<g transform="translate(${s.x+20},${-s.y-50})"><rect x="0" y="0" rx="12" width="${s.say.length*10+30}" height="34" fill="#fff" stroke="#9966ff" stroke-width="2"/><text x="15" y="23" font-family="Arial" font-size="17" fill="#575e75">${esc(s.say)}</text></g>`}
        await new Promise(r=>setTimeout(r,s.say?700:ms));
        if(s.say)bub.innerHTML='';
      }
      if(onStep)onStep(null);
    }
  };
}
window.SB={render,get,trace,sameDrawing,stage,esc};
})();

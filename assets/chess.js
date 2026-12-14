/* Small chess engine for Maths with Ms. Milica: legal moves, SAN, simple alpha-beta AI */
(function(root){
const FILES='abcdefgh';
const sqName=i=>FILES[i%8]+(8-Math.floor(i/8));
const sqIdx=n=>FILES.indexOf(n[0])+(8-+n[1])*8;
const isW=p=>p&&p===p.toUpperCase();
const colorOf=p=>p?(isW(p)?'w':'b'):null;
const N=[-17,-15,-10,-6,6,10,15,17],KD=[-9,-8,-7,-1,1,7,8,9];
const RD=[[-1,0],[1,0],[0,-1],[0,1]],BD=[[-1,-1],[-1,1],[1,-1],[1,1]];
function Game(fen){this.load(fen||'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')}
Game.prototype.load=function(fen){
  const [b,t,c,e,h,f]=fen.trim().split(/\s+/);this.b=[];
  for(const ch of b.replace(/\//g,''))/\d/.test(ch)?this.b.push(...Array(+ch).fill(null)):this.b.push(ch);
  if(this.b.length!==64)throw new Error('bad fen');
  this.turn=t||'w';this.cast=c&&c!=='-'?c:'';this.ep=e&&e!=='-'?sqIdx(e):-1;this.half=+(h||0);this.full=+(f||1);
  this.hist=[];this.reps={};this.reps[this.key()]=1};
Game.prototype.fen=function(){let s='';for(let r=0;r<8;r++){let n=0;for(let c=0;c<8;c++){const p=this.b[r*8+c];if(!p)n++;else{if(n)s+=n;n=0;s+=p}}if(n)s+=n;if(r<7)s+='/'}
  return `${s} ${this.turn} ${this.cast||'-'} ${this.ep>=0?sqName(this.ep):'-'} ${this.half} ${this.full}`};
Game.prototype.key=function(){return this.fen().split(' ').slice(0,4).join(' ')};
Game.prototype.attacked=function(sq,by){const b=this.b,r=sq>>3,c=sq&7;
  const pr=by==='w'?r+1:r-1,pc=by==='w'?'P':'p';
  if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===pc)return true;if(c<7&&b[pr*8+c+1]===pc)return true}
  const kn=by==='w'?'N':'n',kg=by==='w'?'K':'k';
  for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===kn)return true}
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===kg)return true}
  const rq=by==='w'?'RQ':'rq',bq=by==='w'?'BQ':'bq';
  for(const[d,set]of[[RD,rq],[BD,bq]])for(const[dr,dc]of d){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(set.includes(p))return true;break}rr+=dr;cc+=dc}}
  return false};
Game.prototype.kingSq=function(col){return this.b.indexOf(col==='w'?'K':'k')};
Game.prototype.inCheck=function(col){col=col||this.turn;const k=this.kingSq(col);return k>=0&&this.attacked(k,col==='w'?'b':'w')};
Game.prototype.pseudo=function(onlyFrom){const b=this.b,me=this.turn,out=[];
  const add=(f,t,extra)=>out.push(Object.assign({from:f,to:t,piece:b[f],cap:b[t]},extra||{}));
  for(let f=0;f<64;f++){const p=b[f];if(!p||colorOf(p)!==me)continue;if(onlyFrom!==undefined&&f!==onlyFrom)continue;
    const r=f>>3,c=f&7,t=p.toLowerCase();
    if(t==='p'){const dir=me==='w'?-1:1,start=me==='w'?6:1,last=me==='w'?0:7;const one=f+dir*8;
      const push=(to,ex)=>{if((to>>3)===last)for(const pr of'qrbn')add(f,to,Object.assign({promo:me==='w'?pr.toUpperCase():pr},ex));else add(f,to,ex)};
      if(r+dir>=0&&r+dir<8&&!b[one]){push(one);if(r===start&&!b[one+dir*8])add(f,one+dir*8,{flag:'double'})}
      for(const dc of[-1,1]){const cc=c+dc,rr=r+dir;if(cc<0||cc>7||rr<0||rr>7)continue;const to=rr*8+cc;
        if(b[to]&&colorOf(b[to])!==me)push(to);else if(to===this.ep)add(f,to,{flag:'ep',cap:me==='w'?'p':'P'})}}
    else if(t==='n'){for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc;if(!b[to]||colorOf(b[to])!==me)add(f,to)}}
    else if(t==='k'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc;if(!b[to]||colorOf(b[to])!==me)add(f,to)}
      const opp=me==='w'?'b':'w',home=me==='w'?60:4;
      if(f===home&&this.kingSq(me)===home){
        if(this.cast.includes(me==='w'?'K':'k')&&!b[home+1]&&!b[home+2]&&b[home+3]===(me==='w'?'R':'r')&&!this.attacked(home,opp)&&!this.attacked(home+1,opp)&&!this.attacked(home+2,opp))add(f,home+2,{flag:'castleK'});
        if(this.cast.includes(me==='w'?'Q':'q')&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===(me==='w'?'R':'r')&&!this.attacked(home,opp)&&!this.attacked(home-1,opp)&&!this.attacked(home-2,opp))add(f,home-2,{flag:'castleQ'})}}
    else{const dirs=t==='r'?RD:t==='b'?BD:RD.concat(BD);for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const to=rr*8+cc;if(b[to]){if(colorOf(b[to])!==me)add(f,to);break}add(f,to);rr+=dr;cc+=dc}}}}
  return out};
Game.prototype.make=function(m){const b=this.b,u={m,cast:this.cast,ep:this.ep,half:this.half,full:this.full,turn:this.turn};
  b[m.to]=m.promo||m.piece;b[m.from]=null;
  if(m.flag==='ep'){const cs=m.to+(this.turn==='w'?8:-8);u.epSq=cs;b[cs]=null}
  if(m.flag==='castleK'){b[m.to-1]=b[m.to+1];b[m.to+1]=null}
  if(m.flag==='castleQ'){b[m.to+1]=b[m.to-2];b[m.to-2]=null}
  const rm=(s)=>{this.cast=this.cast.replace(s,'')};
  if(m.piece==='K')rm('K'),rm('Q');if(m.piece==='k')rm('k'),rm('q');
  for(const[sq,ch]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.from===sq||m.to===sq)rm(ch);
  this.ep=m.flag==='double'?(m.from+m.to)/2:-1;
  this.half=(m.piece.toLowerCase()==='p'||m.cap)?0:this.half+1;if(this.turn==='b')this.full++;
  this.turn=this.turn==='w'?'b':'w';this.hist.push(u);return u};
Game.prototype.undo=function(){const u=this.hist.pop();if(!u)return null;const m=u.m,b=this.b;
  b[m.from]=m.piece;b[m.to]=m.flag==='ep'?null:m.cap||null;
  if(m.flag==='ep')b[u.epSq]=m.cap;
  if(m.flag==='castleK'){b[m.to+1]=b[m.to-1];b[m.to-1]=null}
  if(m.flag==='castleQ'){b[m.to-2]=b[m.to+1];b[m.to+1]=null}
  this.cast=u.cast;this.ep=u.ep;this.half=u.half;this.full=u.full;this.turn=u.turn;return m};
Game.prototype.moves=function(from){const me=this.turn,out=[];for(const m of this.pseudo(from)){this.make(m);if(!this.inCheck(me))out.push(m);this.undo()}return out};
Game.prototype.san=function(m,all){all=all||this.moves();let s;const t=m.piece.toUpperCase();
  if(m.flag==='castleK')s='O-O';else if(m.flag==='castleQ')s='O-O-O';
  else if(t==='P'){s=(m.cap?FILES[m.from&7]+'x':'')+sqName(m.to)+(m.promo?'='+m.promo.toUpperCase():'')}
  else{const amb=all.filter(o=>o.from!==m.from&&o.piece===m.piece&&o.to===m.to);let d='';
    if(amb.length){const sf=amb.some(o=>(o.from&7)===(m.from&7)),sr=amb.some(o=>(o.from>>3)===(m.from>>3));d=!sf?FILES[m.from&7]:!sr?String(8-(m.from>>3)):sqName(m.from)}
    s=t+d+(m.cap?'x':'')+sqName(m.to)}
  this.make(m);const ch=this.inCheck(),mate=ch&&this.moves().length===0;this.undo();return s+(mate?'#':ch?'+':'')};
Game.prototype.play=function(m){const all=this.moves();const s=this.san(m,all);this.make(m);this.hist[this.hist.length-1].san=s;const k=this.key();this.reps[k]=(this.reps[k]||0)+1;return s};
Game.prototype.takeback=function(){const u=this.hist[this.hist.length-1];if(!u)return null;const k=this.key();this.reps[k]--;return this.undo()};
Game.prototype.status=function(){const n=this.moves().length;
  if(!n)return this.inCheck()?'checkmate':'stalemate';
  if(this.half>=100)return 'fifty';
  if((this.reps[this.key()]||0)>=3)return 'repetition';
  const rest=this.b.filter(p=>p&&p.toLowerCase()!=='k');
  if(!rest.length||(rest.length===1&&'nbNB'.includes(rest[0])))return 'material';
  return null};
/* ---- AI ---- */
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const PST={
 p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
 n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
 b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
 r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
 q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
 k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
Game.prototype.evaluate=function(){let s=0;for(let i=0;i<64;i++){const p=this.b[i];if(!p)continue;const t=p.toLowerCase();if(isW(p))s+=VAL[t]+PST[t][i];else s-=VAL[t]+PST[t][(7-(i>>3))*8+(i&7)]}return this.turn==='w'?s:-s};
function order(ms){return ms.sort((a,b)=>((b.cap?VAL[b.cap.toLowerCase()]*10-VAL[b.piece.toLowerCase()]:0)+(b.promo?800:0))-((a.cap?VAL[a.cap.toLowerCase()]*10-VAL[a.piece.toLowerCase()]:0)+(a.promo?800:0)))}
Game.prototype.qs=function(a,bt,d){this.nodes++;const sp=this.evaluate();if(sp>=bt)return bt;if(sp>a)a=sp;if(d>6)return a;
  const me=this.turn;for(const m of order(this.pseudo().filter(m=>m.cap||m.promo))){this.make(m);if(this.inCheck(me)){this.undo();continue}const v=-this.qs(-bt,-a,d+1);this.undo();if(v>=bt)return bt;if(v>a)a=v}return a};
Game.prototype.search=function(d,a,bt,ply){this.nodes++;if(d===0)return this.qs(a,bt,0);
  const ms=order(this.moves());if(!ms.length)return this.inCheck()?-100000+ply:0;
  if(ply>0&&this.half>=100)return 0;
  for(const m of ms){this.make(m);const v=-this.search(d-1,-bt,-a,ply+1);this.undo();if(v>=bt)return bt;if(v>a)a=v}return a};
Game.prototype.best=function(level){const ms=order(this.moves());if(!ms.length)return null;this.nodes=0;
  const depth=level===1?1:level===2?2:3;const scored=[];
  for(const m of ms){this.make(m);const v=-this.search(depth-1,-1e9,1e9,1);this.undo();scored.push([v,m])}
  scored.sort((x,y)=>y[0]-x[0]);
  if(level===1){/* easy: often a random reasonable move, sometimes a blunder */
    if(Math.random()<.35)return ms[Math.floor(Math.random()*ms.length)];
    const ok=scored.filter(s=>s[0]>=scored[0][0]-150);return ok[Math.floor(Math.random()*ok.length)][1]}
  const top=scored.filter(s=>s[0]>=scored[0][0]-(level===2?25:5));return top[Math.floor(Math.random()*top.length)][1]};
/* squares a piece on i attacks (pawns: diagonals only) */
Game.prototype.attacksFrom=function(i){const b=this.b,p=b[i];if(!p)return[];const t=p.toLowerCase(),r=i>>3,c=i&7,out=[];
  const on=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8;
  if(t==='p'){const dr=isW(p)?-1:1;for(const dc of[-1,1])if(on(r+dr,c+dc))out.push((r+dr)*8+c+dc)}
  else if(t==='n'){for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])if(on(r+dr,c+dc))out.push((r+dr)*8+c+dc)}
  else if(t==='k'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&on(r+dr,c+dc))out.push((r+dr)*8+c+dc)}
  else{const dirs=t==='r'?RD:t==='b'?BD:RD.concat(BD);for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(on(rr,cc)){out.push(rr*8+cc);if(b[rr*8+cc])break;rr+=dr;cc+=dc}}}
  return out};
Game.prototype.attackers=function(sq,by){const out=[];for(let i=0;i<64;i++){const p=this.b[i];if(p&&colorOf(p)===by&&this.attacksFrom(i).includes(sq))out.push(i)}return out};
const PV={p:1,n:3,b:3,r:5,q:9,k:100};
/* pieces of colour col that can be won: attacked and undefended, or attacked by a cheaper piece */
Game.prototype.hanging=function(col){const opp=col==='w'?'b':'w',out=[];
  for(let i=0;i<64;i++){const p=this.b[i];if(!p||colorOf(p)!==col||p.toLowerCase()==='k')continue;
    const att=this.attackers(i,opp);if(!att.length)continue;const def=this.attackers(i,col);
    const cheapest=att.reduce((m,a)=>PV[this.b[a].toLowerCase()]<PV[this.b[m].toLowerCase()]?a:m,att[0]);
    if(!def.length||PV[this.b[cheapest].toLowerCase()]<PV[p.toLowerCase()])out.push({sq:i,piece:p,by:cheapest})}
  return out};
Game.prototype.score=function(depth){/* score for side to move, in centipawns */this.nodes=0;return this.search(depth,-1e9,1e9,0)};
/* mate search for puzzles: returns list of first moves that force mate in n */
Game.prototype.mateIn=function(n){const res=[];const me=this.turn;
  const forced=(k)=>{/* side to move = attacker; can mate within k */
    for(const m of this.moves()){this.make(m);const rep=this.moves();let ok;
      if(!rep.length)ok=this.inCheck();else if(k===1)ok=false;else{ok=true;for(const r of rep){this.make(r);const f=forced(k-1);this.undo();if(!f){ok=false;break}}}
      this.undo();if(ok)return true}return false};
  for(const m of this.moves()){this.make(m);const rep=this.moves();let ok;
    if(!rep.length)ok=this.inCheck();else if(n===1)ok=false;else{ok=true;for(const r of rep){this.make(r);const f=forced(n-1);this.undo();if(!f){ok=false;break}}}
    this.undo();if(ok)res.push(m)}
  return res};
root.Chess={Game,sqName,sqIdx,colorOf,isW,PV};
if(typeof module!=='undefined')module.exports=root.Chess;
})(typeof window!=='undefined'?window:globalThis);

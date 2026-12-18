/* Reagens: spillogik uden tegning og animation.
   Virker i browseren som window.ReagensLogic og i Node via require(). */
(function(root){
'use strict';
const CAP=4;
const copy=ts=>ts.map(t=>t.slice());

const COLOR_COUNT=12, MAX_UNDOS=5;
/* Sværhedsgrad (AK 10–14): antal farver og om prøven har skjulte lag.
   Prøve 1–13: én farve mere hver 2. prøve, skjulte lag på ulige prøver fra 5.
   Prøve 14–21: én farve mere hver 3. prøve, skjulte lag undtagen på prøve 16 og 19.
   Prøve 22 og frem: 12 farver og altid skjulte lag.
   Hver 5. prøve er et pusterum med halvt så mange farver, dog mindst 3 (AK 35, 36). */
function levelConfig(level){
  const normal=level<=13?3+Math.floor((level-1)/2):level<16?9:level<19?10:level<22?11:COLOR_COUNT;
  const mystery=level<5?false:level<=13?level%2===1:level<=21?(level!==16&&level!==19):true;
  const easy=level%5===0;
  return {colors:easy?Math.max(3,Math.ceil(normal/2)):normal,mystery,easy};
}

const isDone=t=>t.length===CAP&&t.every(c=>c===t[0]);
const isSolved=ts=>ts.every(t=>!t.length||isDone(t));

/* Kan stillingen løses, når alt er kendt? Dybde-først med et loft over antal stillinger. */
function solvable(start){
  const seen=new Set(), stack=[copy(start)]; let n=0;
  const key=ts=>ts.map(t=>t.join('')).sort().join('|');
  while(stack.length){
    const ts=stack.pop(), k=key(ts);
    if(seen.has(k))continue; seen.add(k);
    if(isSolved(ts))return true;
    if(++n>30000)return false;
    for(let a=0;a<ts.length;a++){
      const A=ts[a]; if(!A.length||isDone(A))continue;
      const top=A[A.length-1]; let run=1;
      while(run<A.length&&A[A.length-1-run]===top)run++;
      let triedEmpty=false;
      for(let b=0;b<ts.length;b++){
        if(b===a)continue; const B=ts[b];
        if(B.length>=CAP)continue;
        if(B.length){if(B[B.length-1]!==top)continue;}
        else{if(triedEmpty||run===A.length)continue; triedEmpty=true;}
        const m=Math.min(run,CAP-B.length), nx=copy(ts);
        for(let i=0;i<m;i++)nx[b].push(nx[a].pop());
        stack.push(nx);
      }
    }
  }
  return false;
}

/* Bland farverne i glas plus to tomme. Prøver igen, til blandingen kan løses. */
function deal(colors,rng){
  rng=rng||Math.random; let ts;
  for(let tryN=0;tryN<40;tryN++){
    const pool=[];
    for(let c=0;c<colors;c++)for(let i=0;i<CAP;i++)pool.push(c);
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    ts=[];
    for(let i=0;i<colors;i++)ts.push(pool.slice(i*CAP,i*CAP+CAP));
    ts.push([],[]);
    if(ts.some(isDone))continue;
    if(solvable(ts))break;
  }
  return ts;
}

function newState(level,rng){
  const cfg=levelConfig(level), tubes=deal(cfg.colors,rng);
  const hidden=tubes.map(t=>t.map((_,i)=>cfg.mystery&&i<t.length-1));
  return {level,tubes,hidden,moves:0,undosLeft:MAX_UNDOS,history:[],extra:false,sel:null,
    init:{tubes:copy(tubes),hidden:copy(hidden)},mystery:cfg.mystery,easy:cfg.easy};
}

function canPour(tubes,a,b){
  const A=tubes[a],B=tubes[b];
  if(a===b||!A||!B||!A.length||B.length>=CAP)return false;
  return !B.length||B[B.length-1]===A[A.length-1];
}

/* Hæld fra a til b. Gemmer stillingen til fortryd og afslører det nye øverste lag. Giver antal lag. */
function pour(S,a,b){
  if(!canPour(S.tubes,a,b))return 0;
  const A=S.tubes[a],B=S.tubes[b],HA=S.hidden[a],HB=S.hidden[b];
  S.history.push({tubes:copy(S.tubes),hidden:copy(S.hidden),extra:S.extra});
  if(S.history.length>200)S.history.shift();
  const top=A[A.length-1]; let n=0;
  while(A.length&&A[A.length-1]===top&&!HA[A.length-1]&&B.length<CAP){B.push(A.pop());HA.pop();HB.push(false);n++;}
  if(HA.length)HA[HA.length-1]=false;
  S.moves++; return n;
}

/* Hvad et tryk på glas i skal gøre, givet det valgte glas S.sel */
function decideTap(S,i){
  const t=S.tubes[i], selectable=t.length>0&&!isDone(t), prev=S.sel;
  if(prev===null||prev===undefined)return selectable?{type:'select'}:{type:'refuse'};
  if(prev===i)return {type:'deselect'};
  if(canPour(S.tubes,prev,i))return {type:'pour',from:prev,to:i};
  return selectable?{type:'select'}:{type:'refuse'};
}

/* Fortryd sidste træk eller ekstra glas. Koster ét af prøvens 5 fortryd (AK 16, 18). */
function undo(S){
  if(!(S.undosLeft>0)||!S.history.length)return false;
  const h=S.history.pop();
  S.tubes=h.tubes; S.hidden=h.hidden; S.extra=h.extra; S.sel=null;
  S.moves++; S.undosLeft--; return true;
}
/* Ét tomt ekstra glas pr. prøve (AK 18) */
function addExtra(S){
  if(S.extra)return false;
  S.history.push({tubes:copy(S.tubes),hidden:copy(S.hidden),extra:false});
  S.tubes.push([]); S.hidden.push([]); S.extra=true; S.sel=null; return true;
}
/* Forfra: prøven som ved start, 5 fortryd og 0 træk (AK 17) */
function reset(S){
  S.tubes=copy(S.init.tubes); S.hidden=copy(S.init.hidden);
  S.moves=0; S.history=[]; S.extra=false; S.sel=null; S.undosLeft=MAX_UNDOS; return true;
}

function hasMove(S){
  for(let a=0;a<S.tubes.length;a++)for(let b=0;b<S.tubes.length;b++)if(canPour(S.tubes,a,b))return true;
  return false;
}

/* Låst: ingen række træk kan afsløre et skjult lag eller løse prøven. Kun frem-og-tilbage-træk er tilbage.
   Stopper efter 20.000 stillinger og siger så "ikke låst" hellere end at stoppe spillet forkert. */
function isDeadEnd(S){
  if(isSolved(S.tubes))return false;
  const start=S.tubes.map((t,i)=>t.map((c,j)=>S.hidden[i][j]?-1:c));
  const key=ts=>ts.map(t=>t.join(',')).sort().join('|');
  const seen=new Set([key(start)]), stack=[start]; let n=0;
  while(stack.length){
    if(++n>20000)return false;
    const ts=stack.pop();
    for(let a=0;a<ts.length;a++){
      const A=ts[a]; if(!A.length)continue;
      const top=A[A.length-1]; let run=1;
      while(run<A.length&&A[A.length-1-run]===top)run++;
      for(let b=0;b<ts.length;b++){
        const B=ts[b];
        if(b===a||B.length>=CAP||(B.length&&B[B.length-1]!==top))continue;
        const m=Math.min(run,CAP-B.length), nx=copy(ts);
        for(let k=0;k<m;k++)nx[b].push(nx[a].pop());
        const na=nx[a];
        if(na.length&&na[na.length-1]===-1)return false;
        if(nx.every(t=>!t.length||(t.length===CAP&&t.every(c=>c===t[0]&&c!==-1))))return false;
        const k2=key(nx); if(!seen.has(k2)){seen.add(k2);stack.push(nx);}
      }
    }
  }
  return true;
}

/* Læs gemt fremgang (AK 28, 29). Ældre gemte data uden fortryd-tæller får 5. Ugyldige data giver null. */
function migrate(d){
  if(!d||typeof d!=='object'||typeof d.level!=='number'||d.level<1)return null;
  const okTubes=ts=>Array.isArray(ts)&&ts.length>0&&ts.every(t=>Array.isArray(t)&&t.length<=CAP);
  if(!okTubes(d.tubes)||!Array.isArray(d.hidden)||d.hidden.length!==d.tubes.length)return null;
  if(!d.tubes.every((t,i)=>Array.isArray(d.hidden[i])&&d.hidden[i].length===t.length))return null;
  if(!d.init||!okTubes(d.init.tubes))return null;
  return Object.assign(d,{
    sel:null,
    moves:typeof d.moves==='number'?d.moves:0,
    history:Array.isArray(d.history)?d.history:[],
    extra:!!d.extra, mystery:!!d.mystery, easy:!!d.easy,
    undosLeft:typeof d.undosLeft==='number'?Math.max(0,Math.min(MAX_UNDOS,d.undosLeft)):MAX_UNDOS
  });
}

const api={CAP,COLOR_COUNT,MAX_UNDOS,copy,undo,addExtra,reset,migrate,levelConfig,isDone,isSolved,solvable,deal,newState,canPour,pour,decideTap,hasMove,isDeadEnd};
if(typeof module!=='undefined'&&module.exports)module.exports=api; else root.ReagensLogic=api;
})(typeof window!=='undefined'?window:globalThis);

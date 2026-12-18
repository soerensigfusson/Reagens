// Kør med: node --test tests/
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../logic.js');

test('logic.js kan indlæses',()=>{
  assert.equal(L.CAP,4);
  assert.equal(typeof L.newState,'function');
});

// Fast frø, så blandingerne er ens hver gang
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// Lav en tilstand ud fra glas; skjulte lag angives med negative tal (-1 = skjult farve 0 osv. ikke brugt her)
function st(tubes,hidden){
  return {level:1,tubes:tubes.map(t=>t.slice()),hidden:hidden||tubes.map(t=>t.map(()=>false)),
    moves:0,history:[],extra:false,sel:null,mystery:false,init:{tubes:tubes.map(t=>t.slice()),hidden:tubes.map(t=>t.map(()=>false))}};
}
const count=(tubes)=>{const c={};tubes.flat().forEach(x=>c[x]=(c[x]||0)+1);return c;};

/* ---- AK 1, 7: blanding ---- */
test('AK 1, 7: hver prøve 1–13 har hver farve 4 gange, kan løses og intet glas er færdigt',()=>{
  for(let level=1;level<=13;level++)for(let s=1;s<=5;s++){
    const S=L.newState(level,rng(level*100+s));
    const c=count(S.tubes);
    Object.values(c).forEach(n=>assert.equal(n,4,'prøve '+level));
    assert.equal(Object.keys(c).length,L.levelConfig(level).colors);
    assert.equal(S.tubes.filter(t=>!t.length).length,2,'to tomme glas');
    assert.ok(!S.tubes.some(L.isDone),'intet færdigt glas fra start');
    assert.ok(L.solvable(S.tubes),'løsbar');
  }
});

/* ---- AK 2: hældning ---- */
test('AK 2: alle sammenhængende lag af topfarven hældes over, så langt der er plads',()=>{
  const S=st([[0,1,1,1],[1],[]]);
  assert.equal(L.pour(S,0,1),3);
  assert.deepEqual(S.tubes,[[0],[1,1,1,1],[]]);
  assert.equal(S.moves,1);
  const T=st([[0,1,1,1],[2,2,1],[]]);
  assert.equal(L.pour(T,0,1),1,'kun ét lag er der plads til');
  assert.deepEqual(T.tubes,[[0,1,1],[2,2,1,1],[]]);
  const U=st([[0,1,1],[]]);
  assert.equal(L.pour(U,0,1),2,'i tomt glas');
});
test('AK 2: canPour kræver plads og samme topfarve eller tomt glas',()=>{
  const t=[[0,1],[1],[2],[],[3,3,3,3]];
  assert.ok(L.canPour(t,0,1)); assert.ok(L.canPour(t,0,3));
  assert.ok(!L.canPour(t,0,2),'forkert farve'); assert.ok(!L.canPour(t,0,4),'fuldt');
  assert.ok(!L.canPour(t,3,0),'fra tomt'); assert.ok(!L.canPour(t,0,0),'samme glas');
});

/* ---- AK 3, 4: tryk ---- */
test('AK 3, 4: decideTap vælger, fravælger, hælder, skifter valg og afviser',()=>{
  const S=st([[0,1],[1],[2],[],[3,3,3,3]]);
  assert.deepEqual(L.decideTap(S,3),{type:'refuse'},'tomt glas kan ikke vælges');
  assert.deepEqual(L.decideTap(S,4),{type:'refuse'},'færdigt glas kan ikke vælges');
  assert.deepEqual(L.decideTap(S,0),{type:'select'});
  S.sel=0;
  assert.deepEqual(L.decideTap(S,0),{type:'deselect'});
  assert.deepEqual(L.decideTap(S,1),{type:'pour',from:0,to:1});
  assert.deepEqual(L.decideTap(S,2),{type:'select'},'kan ikke hælde, men glasset kan vælges');
  assert.deepEqual(L.decideTap(S,4),{type:'refuse'},'kan hverken hælde eller vælge');
});

/* ---- AK 5, 6 ---- */
test('AK 5, 6: færdigt glas og løst prøve',()=>{
  assert.ok(L.isDone([2,2,2,2])); assert.ok(!L.isDone([2,2,2])); assert.ok(!L.isDone([2,2,1,2]));
  assert.ok(L.isSolved([[1,1,1,1],[],[0,0,0,0]])); assert.ok(!L.isSolved([[1,1,1,1],[0],[0,0,0]]));
});

/* ---- AK 8, 9: skjulte lag ---- */
test('AK 8: på prøver med skjulte lag er kun det øverste lag synligt',()=>{
  const S=L.newState(5,rng(7));
  assert.ok(S.mystery);
  S.tubes.forEach((t,i)=>t.forEach((_,j)=>assert.equal(S.hidden[i][j],j<t.length-1)));
});
test('AK 9: et skjult lag bliver synligt, når det kommer øverst',()=>{
  const S=st([[0,1],[]],[[true,false],[]]);
  L.pour(S,0,1);
  assert.deepEqual(S.hidden,[[false],[false]]);
});

/* ---- AK 10, 12, 13: sværhedsgrad til og med prøve 13 ---- */
test('AK 10, 13: farver og skjulte lag for prøve 1–13',()=>{
  const colors=[3,3,4,4,3,5,6,6,7,4,8,8,9];   // prøve 5 og 10 er pusterum
  const mystery=[0,0,0,0,1,0,1,0,1,0,1,0,1];
  for(let l=1;l<=13;l++){
    assert.equal(L.levelConfig(l).colors,colors[l-1],'farver prøve '+l);
    assert.equal(L.levelConfig(l).mystery,!!mystery[l-1],'skjult prøve '+l);
  }
});
test('AK 12: der er 2 tomme glas ud over farvernes',()=>{
  const S=L.newState(9,rng(3));
  assert.equal(S.tubes.length,L.levelConfig(9).colors+2);
});

/* ---- AK 19: låst stilling ---- */
// Stillingen fra skærmbilledet 14. december (prøve 7): blå 3 + skjult, gul, blå, turkis ...
const SCREEN={tubes:[[6,5,5,5],[0,1,2],[4,3,5],[6,6,6,4],[0,0,2,2],[1,3,3],[1,1],[0]],
  hidden:[[true,false,false,false],[true,true,false],[true,true,false],[true,true,true,false],[true,true,false,false],[true,false,false],[false,false],[false]]};
test('AK 19: stillingen fra skærmbilledet er låst',()=>{
  const S=st(SCREEN.tubes,SCREEN.hidden);
  assert.ok(L.hasMove(S),'der findes frem-og-tilbage-træk');
  assert.ok(L.isDeadEnd(S));
});
test('AK 19: samme stilling med et ekstra tomt glas er ikke låst',()=>{
  const S=st([...SCREEN.tubes,[]],[...SCREEN.hidden,[]]);
  assert.ok(!L.isDeadEnd(S));
});
test('AK 19: en ny prøve og en løst prøve er ikke låst',()=>{
  assert.ok(!L.isDeadEnd(L.newState(7,rng(11))));
  assert.ok(!L.isDeadEnd(st([[1,1,1,1],[]])));
});

/* ---- AK 11, 14: sværhedsgrad efter prøve 13 ---- */
function expectedConfig(l){
  const normal=l<=13?3+Math.floor((l-1)/2):l<16?9:l<19?10:l<22?11:12;
  const mystery=l<5?false:l<=13?l%2===1:l<=21?(l!==16&&l!==19):true;
  const easy=l%5===0;                                   // AK 35: hver 5. prøve er et pusterum
  return {colors:easy?Math.max(3,Math.ceil(normal/2)):normal,mystery,easy};
}
test('AK 10, 11, 13, 14, 35, 36: sværhedsgrad for prøve 1–40 følger spec\'en',()=>{
  for(let l=1;l<=40;l++)assert.deepEqual(L.levelConfig(l),expectedConfig(l),'prøve '+l);
  assert.equal(L.COLOR_COUNT,12);
});
test('AK 1, 7, 11: prøve 14–30 har 4 af hver farve, kan løses og intet færdigt glas',()=>{
  for(let level=14;level<=30;level++)for(let s=1;s<=3;s++){
    const S=L.newState(level,rng(level*100+s)), cfg=L.levelConfig(level);
    const c=count(S.tubes);
    assert.equal(Object.keys(c).length,cfg.colors,'prøve '+level);
    Object.values(c).forEach(n=>assert.equal(n,4));
    assert.equal(S.tubes.length,cfg.colors+2);
    assert.ok(!S.tubes.some(L.isDone)); assert.ok(L.solvable(S.tubes),'løsbar prøve '+level);
    assert.equal(S.mystery,cfg.mystery);
  }
});

/* ---- AK 16–18: fortryd, forfra og ekstra glas ---- */
test('AK 16: ny prøve har 5 fortryd, og det sjette afvises',()=>{
  assert.equal(L.newState(3,rng(5)).undosLeft,5); assert.equal(L.MAX_UNDOS,5);
  // 6 træk frem og tilbage med det øverste lag
  const S=Object.assign(st([[1],[]]),{undosLeft:5});
  for(let k=0;k<6;k++)assert.equal(L.pour(S,k%2?1:0,k%2?0:1),1,'træk '+(k+1));
  for(let k=0;k<5;k++)assert.ok(L.undo(S),'fortryd '+(k+1));
  assert.equal(S.undosLeft,0);
  assert.ok(!L.undo(S),'sjette fortryd afvises');
});
test('AK 16: fortryd uden træk at fortryde afvises og koster intet',()=>{
  const S=L.newState(1,rng(1));
  assert.ok(!L.undo(S)); assert.equal(S.undosLeft,5);
});
test('AK 17: Forfra sætter prøven tilbage, giver 5 fortryd og nulstiller træk',()=>{
  const S=L.newState(4,rng(9)), start=JSON.stringify(S.tubes);
  const a=S.tubes.findIndex(t=>t.length), e=S.tubes.findIndex(t=>!t.length);
  assert.ok(L.pour(S,a,e)); assert.ok(L.undo(S)); assert.ok(L.pour(S,a,e)); assert.ok(L.addExtra(S));
  assert.ok(L.reset(S));
  assert.equal(JSON.stringify(S.tubes),start);
  assert.equal(S.undosLeft,5); assert.equal(S.moves,0); assert.equal(S.extra,false); assert.equal(S.history.length,0);
});
test('AK 18: ét ekstra glas pr. prøve, og at fortryde det bruger ét fortryd',()=>{
  const S=L.newState(2,rng(4)), n=S.tubes.length;
  assert.ok(L.addExtra(S)); assert.equal(S.tubes.length,n+1); assert.ok(S.extra);
  assert.ok(!L.addExtra(S),'kun ét');
  assert.ok(L.undo(S)); assert.equal(S.tubes.length,n); assert.equal(S.extra,false); assert.equal(S.undosLeft,4);
});

/* ---- AK 28, 29: gemt fremgang ---- */
// Gemt tilstand som den så ud i versionen før fortryd blev begrænset (uden undosLeft)
const OLD={level:7,tubes:[[0,1,2,2],[1,0,3,2],[3,3,1,0],[2,0,1,3],[],[]],
  hidden:[[true,true,false,false],[false,false,false,false],[false,false,false,false],[false,false,false,false],[],[]],
  moves:3,history:[{tubes:[[0,1,2,2]],hidden:[[false]],extra:false}],extra:false,sel:2,
  init:{tubes:[[0,1,2,2],[1,0,3,2],[3,3,1,0],[2,0,1,3],[],[]],hidden:[[],[],[],[],[],[]]},mystery:true};
test('AK 29: gemt fremgang fra forrige version får 5 fortryd og beholder prøve og glas',()=>{
  const S=L.migrate(JSON.parse(JSON.stringify(OLD)));
  assert.equal(S.undosLeft,5); assert.equal(S.level,7); assert.equal(S.moves,3);
  assert.deepEqual(S.tubes,OLD.tubes); assert.equal(S.sel,null,'intet valgt glas ved åbning');
});
test('AK 28: en gemt ny tilstand indlæses uændret, også fortryd tilbage',()=>{
  const S=L.newState(9,rng(2)); S.undosLeft=2;
  const T=L.migrate(JSON.parse(JSON.stringify(S)));
  assert.equal(T.undosLeft,2); assert.deepEqual(T.tubes,S.tubes); assert.deepEqual(T.hidden,S.hidden);
});
test('AK 28: ødelagte data giver null',()=>{
  [null,undefined,{},'tekst',{level:'7',tubes:[],hidden:[]},{level:3,tubes:[[1]],hidden:[]},{level:3,tubes:[[1]],hidden:[[false]]}]
    .forEach(d=>assert.equal(L.migrate(d),null,JSON.stringify(d)));
});

/* ---- AK 35, 36: pusterum ---- */
test('AK 35, 36: spec\'ens eksempler på pusterum',()=>{
  assert.deepEqual(L.levelConfig(10),{colors:4,mystery:false,easy:true});
  assert.deepEqual(L.levelConfig(20),{colors:6,mystery:true,easy:true});
  assert.equal(L.levelConfig(11).easy,false);
});
test('AK 1, 7, 35, 36: pusterum 5–40 blandes med rigtigt antal farver og kan løses',()=>{
  for(let level=5;level<=40;level+=5){
    const S=L.newState(level,rng(level)), cfg=L.levelConfig(level), c=count(S.tubes);
    assert.equal(S.easy,true,'prøve '+level);
    assert.equal(Object.keys(c).length,cfg.colors);
    Object.values(c).forEach(n=>assert.equal(n,4));
    assert.equal(S.tubes.filter(t=>!t.length).length,2,'2 tomme glas');
    assert.equal(S.mystery,cfg.mystery);
    assert.ok(L.solvable(S.tubes));
  }
  assert.equal(L.newState(11,rng(1)).easy,false);
});
test('AK 29: gemt prøve fra før pusterum får ikke mærket',()=>{
  const S=L.migrate(JSON.parse(JSON.stringify(Object.assign({},OLD,{level:10}))));
  assert.equal(S.easy,false);
});

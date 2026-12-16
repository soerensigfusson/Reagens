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
  const colors=[3,3,4,4,5,5,6,6,7,7,8,8,9];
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
  const colors=l<=13?3+Math.floor((l-1)/2):l<16?9:l<19?10:l<22?11:12;
  const mystery=l<5?false:l<=13?l%2===1:l<=21?(l!==16&&l!==19):true;
  return {colors,mystery};
}
test('AK 10, 11, 13, 14: sværhedsgrad for prøve 1–40 følger spec\'en',()=>{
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

const G=require('../game');const assert=require('assert');
let games=0,swaps=0,moons=0,bon=0;
for(let g=0;g<300;g++){
  const n=G.newTable('1234','h');G.resetGame(n);
  while(n.round<13){
    G.startRound(n);
    if(n.phase==='swap'){swaps++;assert(G.doSwap(n,G.botSwapPick(n)))}
    let guard=0;
    while(n.phase==='play'){const t=n.turn,c=G.botPick(n,t);assert(G.legal(n,t,c),'legal');assert(G.play(n,t,c));if(++guard>60)throw 'loop'}
    const r=n.history.at(-1);if(r.m>=0)moons++;if(r.b.some(Boolean))bon++;
    if(r.m<0){const raw=r.p.reduce((a,b)=>a+b,0)}
  }
  assert.equal(n.phase,'over');games++;
}
// hidden hands
const n=G.newTable('1','h');G.startRound(n);const v=G.viewFor(n,0);
assert(v.hands[1].every(c=>c==='X')&&v.hands[0][0]!=='X');
// illegal play refused
const n2=G.newTable('1','h');n2.phase='play';n2.round=2;n2.tricks=[1,0,0,0];n2.hands={0:['2H','3C'],1:['5C'],2:[],3:[]};n2.trick=[{s:3,c:'4C'}];n2.turn=0;
assert(!G.play(n2,0,'2H'));assert(G.play(n2,0,'3C'));
console.log('ok games',games,'swaps',swaps,'bigwins',moons,'zero bonuses',bon);

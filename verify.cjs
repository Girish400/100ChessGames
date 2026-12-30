const {Chess}=require('chess.js');
const assert=require('node:assert/strict');
const games=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/games.js','utf8')+'games');
assert.equal(games.length,100);
const seen=new Set(), titles=new Set();
let total=0,max=0;
games.forEach(([name,moves],i)=>{
 const b=new Chess();
 assert(name && !name.includes('�') && moves.length<=98);
 const key=moves.map(m=>m[0]).join(' ');
 assert(!seen.has(key));seen.add(key);
 titles.add(Math.floor(i/50)+name);
 for(const [move,san,action,why,when,lines,warn,fen] of moves){
  assert(!b.isGameOver());
  const m=b.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]});
  assert.equal(m.san,san);
  assert.equal(b.fen().split(' ')[0],fen);
  assert(action&&why&&when&&lines.length&&typeof warn==='boolean');
  for(const l of lines){
   assert(/^[a-h][1-8][a-h][1-8]$/.test(l));
   const p=b.get(l.slice(0,2));
   assert(p && b.attackers(l.slice(2),p.color).includes(l.slice(0,2)),[name,san,l].join(' '));
  }
  total++;
 }
 assert(b.isCheckmate());
 assert.equal(b.turn(),i<50?'b':'w');
 max=Math.max(max,Math.ceil(moves.length/2));
});
assert.equal(titles.size,100);
console.log('Verified 100 distinct games, 50 mates per side,',total,'legal plies, longest',max,'moves.');

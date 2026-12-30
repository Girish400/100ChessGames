const $ = id => document.getElementById(id);
function piece(code) {
 const side=code===code.toUpperCase()?'w':'b';
 return `<img src="pieces/${side}${code.toLowerCase()}.png" alt="" draggable="false">`;
}
$('logo').innerHTML=piece('n');
const initial='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const files='abcdefgh';
const sides=['White','Black'];
const names={p:'pawn',r:'rook',b:'bishop',n:'knight',k:'king',q:'queen'};
let index=0,ply=0,flipped=false,hints=true;
const steps=()=>games[index][1];
const coord=s=>[files.indexOf(s[0]),8-Number(s[1])].map(v=>(flipped?7-v:v)*100+50);
function arrow(line,main){
 const [x,y]=coord(line),[u,v]=coord(line.slice(2));
 const length=Math.hypot(u-x,v-y);
 const tip=length-10, base=tip-31;
 let shaft='';
 for(let end=base;end>12;end-=34){
  const start=main?12:Math.max(12,end-22);
  shaft+=`M${start} -8H${end}V8H${start}Z`;
  if(main)break;
 }
 return `<path transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})" d="${shaft}M${base} -22L${tip} 0 ${base} 22Z"/>`;
}
function render(){
 const list=steps(), last=list[ply-1], upcoming=list[ply], done=!upcoming;
 const [uci,san,action,why,when,lines,warn]=upcoming||last;
 const position=last?.[7]||initial;
 const cells=position.replaceAll('/','').replace(/\d/g,n=>' '.repeat(+n));
 let html='';
 for(let i=0;i<64;i++){
  const id=flipped?63-i:i, f=files[id%8],r=8-Math.floor(id/8),s=f+r,c=cells[id];
  const checked=c===(ply%2?'k':'K') && /[+#]$/.test(last?.[1]);
  const label=c===' '?s:s+' '+sides[+(c===c.toLowerCase())]+' '+names[c.toLowerCase()];
  html+=`<div aria-label="${label}" class="cell ${i%2!==Math.floor(i/8)%2?'dark':''} ${last?.[0].slice(0,4).includes(s)?'last':''} ${checked?'check':''}">${c===' '?'':piece(c)}${i%8?'':'<span>'+r+'</span>'}${i>=56?'<span class="file">'+f+'</span>':''}</div>`;
 }
 $('board').innerHTML=html+`<svg id="texture" aria-hidden="true"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".025 .04" numOctaves="4" seed="8"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#grain)"/></svg><svg id="overlay" aria-hidden="true" viewBox="0 0 800 800">${hints&&!done?lines.map(l=>arrow(l,false)).join('')+arrow(uci,true):''}</svg>`;
 if(done){
  $('board').querySelector('[aria-label$="'+sides[1-ply%2]+' king"]').classList.add('winner');
  $('board').querySelector('.check').classList.add('mated');
 }
 for(const side of [0,1]){
  const player=$((side===+flipped?'bottom':'top')+'Player');
  const active=side===(done?1-ply%2:ply%2);
  player.className='player '+(side?'':'light ')+(active?'active':'');
  let captures='';
  for(let j=side;j<ply;j+=2){
   if(!list[j][1].includes('x'))continue;
   const before=list[j-1]?.[7]||initial;
   const to=list[j][0].slice(2,4);
   const victim=before.replaceAll('/','').replace(/\d/g,n=>' '.repeat(+n))[(8-to[1])*8+files.indexOf(to[0])];
   captures+=piece(victim===' '?(side?'P':'p'):victim);
  }
  player.innerHTML=`<svg class="avatar" viewBox="0 0 60 60" aria-hidden="true"><path fill="currentColor" d="M6 55V46Q6 42 23 37V33C11 16 19 7 30 7S49 16 37 33V37Q54 42 54 46V55Z"/></svg><div><div class="name">${sides[side]} <small>${done&&active?'♛ Winner':''}</small></div><div class="caps">${captures}</div></div><div class="clock"><small>MOVE</small>${String(Math.floor((ply+1-side)/2)).padStart(2,'0')}</div>`;
 }
 $('turn').textContent=done?sides[1-ply%2]+' wins · Checkmate':sides[ply%2]+' to move'+(last?.[1].endsWith('+')?' · In check':'');
 $('action').innerHTML='<strong>'+san+'</strong>'+action;
 $('why').textContent=why;
 $('when').textContent=when;
 $('action').parentElement.scrollTop=0;
 $('timing').textContent=done?'Result':warn?'Watch out':'Why now';
 $('timing').className=warn?'warn':'';
 $('progress').textContent=ply+' / '+list.length+' steps';
 $('hints').setAttribute('aria-pressed',hints);
 $('hints').disabled=done;
 document.querySelector('.key').style.visibility=done||!hints?'hidden':'visible';
 $('prev').disabled=$('start').disabled=!ply;
 $('next').disabled=$('end').disabled=done;
 const history=$('history');
 history.querySelector('.current')?.classList.remove('current');
 const btn=history.querySelectorAll('button')[ply-1];
 btn?.classList.add('current');
 history.scrollTop=btn?btn.parentElement.offsetTop-history.offsetTop-history.clientHeight/2+18:0;
}
function glide([move,san],backward){
 const duration=520;
 const board=$('board');
 function slide(from,to){
  if(backward)[from,to]=[to,from];
  const [x,y]=coord(from),[u,v]=coord(to);
  const img=board.querySelector('[aria-label^="'+to+' "] img');
  img.animate([
   {transform:`translate(${x-u}%,${y-v}%)`,zIndex:2},
   {transform:'translate(0,0)',zIndex:2}
  ],{duration,easing:'cubic-bezier(.32,0,.22,1)'});
 }
 slide(move.slice(0,2),move.slice(2,4));
 if(san.startsWith('O-O')){
  const rank=move[1],long=move[2]==='c';
  slide((long?'a':'h')+rank,(long?'d':'f')+rank);
 }
 // Reveal the next preview only as the moving piece settles.
 $('overlay').animate([{opacity:0},{opacity:0,offset:.78},{opacity:.425}],duration);
}
function go(n){
 const old=ply;
 ply=Math.max(0,Math.min(n,steps().length));
 if(old===ply)return;
 render();
 if(Math.abs(old-ply)===1 && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  glide(steps()[Math.min(old,ply)],ply<old);
 }
}
function choose(n){
 index=n;
 $('count').textContent='Game '+(n+1)+' of 100';
 $('history').replaceChildren();
 steps().forEach(([,san],i)=>{
  if(i%2===0)$('history').insertAdjacentHTML('beforeend','<div class="pair"><span>'+(1+i/2)+'.</span></div>');
  const b=document.createElement('button');
  b.textContent=san;b.onclick=()=>go(i+1);
  $('history').lastChild.append(b);
 });
 ply=0;
 render();
}
function group(black){
 $('white').setAttribute('aria-pressed',!black);
 $('black').setAttribute('aria-pressed',black);
 const offset=black?50:0;
 $('game').replaceChildren(...games.slice(offset,offset+50).map(([name],i)=>new Option(name,i+offset)));
 flipped=black;
 choose(offset);
}
$('game').onchange=e=>{choose(+e.target.value);e.target.blur()};
$('white').onclick=()=>group(false);
$('black').onclick=()=>group(true);
$('flip').onclick=()=>{flipped=!flipped;render()};
$('hints').onclick=()=>{hints=!hints;render()};
$('prev').onclick=()=>go(ply-1);
$('next').onclick=()=>go(ply+1);
$('start').onclick=()=>go(0);
$('end').onclick=()=>go(steps().length);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT')return;
 const key={ArrowLeft:'prev',ArrowRight:'next',Home:'start',End:'end'}[e.key];
 if(key){e.preventDefault();$(key).click()}
});
group(false);

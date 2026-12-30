const $ = id => document.getElementById(id);
const designs = {
 p:'M17 63Q18 54 24 51Q29 45 30 39H24L23 35L30 34A10 10 0 1 1 42 34L49 35L48 39H42Q43 45 48 51Q54 54 55 63Z',
 r:'M17 65Q17 57 21 54L23 29L20 26L17 13L26 12L27 19H32V11H40V19H45L46 12L55 13L52 26L49 29L51 54Q55 57 55 65ZM23 29Q36 27 49 29M21 54Q36 52 51 54',
 b:'M15 65Q14 55 24 53C14 40 19 29 32 17A6 6 0 1 1 40 17L34 36L38 37L44 22Q59 39 48 53Q58 55 57 65ZM24 53Q36 51 48 53',
 n:'M12 65Q12 55 20 53Q26 47 31 38L26 36L19 41Q15 42 9 35L17 23L22 18L21 11L28 13L34 7L37 14Q52 17 57 32Q61 45 56 54Q62 57 62 65ZM20 53Q37 51 56 54M23 25L27 22M31 38L34 33',
 q:'M16 65Q15 55 22 53L12 28C2 27 6 12 16 18Q21 21 17 26L28 36L24 17C13 15 21 2 28 9Q32 13 28 17L36 33L44 17C36 9 52 3 52 13Q52 17 48 17L44 36L55 26C48 15 67 13 65 23Q65 27 60 28L50 53Q57 55 56 65ZM22 53Q36 51 50 53',
 k:'M16 65Q15 56 21 53C-3 36 19 12 32 28V19H26V13H32V7H40V13H46V19H40V28C54 12 74 36 51 53Q57 56 56 65ZM21 53Q36 49 51 53M30 43L25 33Q33 31 33 42ZM42 43L47 33Q39 31 39 42Z'
};
function piece(code) {
 const white=code===code.toUpperCase();
 return `<svg viewBox="0 0 72 72" aria-hidden="true"><path fill="${white?'#faf9f7':'#565350'}" stroke="${white?'#504c49':'#282624'}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd" d="${designs[code.toLowerCase()]}"/></svg>`;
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
function go(n){ply=Math.max(0,Math.min(n,steps().length));render()}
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
 go(0);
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

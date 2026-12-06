// Effects: rarity banners, screen shake, confetti and synthesised sound (no audio files).
let muted=false
try{muted=localStorage.getItem('mute')==='1'}catch{}
let ctx=null
const ac=()=>{
  if(muted)return null
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch{return null}
}
function tone(f,d=.12,type='sine',v=.08,at=0,slide=0){
  const c=ac();if(!c)return
  const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain()
  o.type=type;o.frequency.setValueAtTime(f,t)
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d)
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02)
}
export const sfx={
  isMuted:()=>muted,
  toggle(){muted=!muted;try{localStorage.setItem('mute',muted?'1':'0')}catch{};if(!muted)tone(660,.08);return muted},
  tick(urgent){tone(urgent?980:620,.06,'square',urgent?.05:.03)},
  go(){tone(523,.12,'triangle',.09);tone(784,.22,'triangle',.09,.1);tone(1046,.3,'triangle',.08,.2)},
  lock(){tone(300,.09,'square',.05,0,-120);tone(520,.1,'triangle',.07,.07)},
  deal(){tone(220,.05,'triangle',.05,0,200)},
  flip(tier){
    const base={C:392,F:494,R:659,O:740,L:880}[tier]||392
    tone(base,.1,'triangle',.07)
    if(tier==='F'||tier==='R'||tier==='O'||tier==='L')tone(base*1.5,.14,'triangle',.06,.08)
    if(tier==='R'||tier==='O'||tier==='L')tone(base*2,.2,'sine',.06,.16)
  },
  legendary(){[523,659,784,1046,1319].forEach((f,i)=>tone(f,.4,'triangle',.08,i*.08));tone(130,.8,'sawtooth',.04,0,-40)},
  win(){[392,523,659,784,1046].forEach((f,i)=>tone(f,.35,'triangle',.08,i*.12))},
  rare(){[784,988,1319].forEach((f,i)=>tone(f,.28,'sine',.07,i*.07));tone(2093,.4,'triangle',.03,.2)},
  whoosh(){tone(180,.28,'sawtooth',.03,0,500);tone(900,.2,'sine',.03,.1,-500)},
  join(){tone(523,.08,'triangle',.05);tone(784,.12,'triangle',.05,.07)},
  react(){tone(880,.06,'sine',.05);tone(1175,.09,'sine',.04,.05)},
  pop(){tone(740,.07,'sine',.05)}
}

export function banner(text,rare){
  const b=document.createElement('div');b.id='banner';b.className=rare?'r':'l'
  const s=document.createElement('span');s.textContent=text;b.append(s)
  document.body.append(b);setTimeout(()=>b.remove(),rare?1500:2200)
  if(!rare)sfx.legendary()
}
export function shake(){document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),600)}
export function confetti(n){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const cs=['#ffc23d','#4cc38a','#5aa9ff','#ff6b57','#f6ecd6','#b58cff']
  for(let i=0;i<n;i++){
    const d=document.createElement('div');d.className='cf'
    d.style.left=Math.random()*100+'vw';d.style.background=cs[i%cs.length]
    d.style.width=6+Math.random()*7+'px';d.style.height=8+Math.random()*10+'px'
    if(i%3===0)d.style.borderRadius='50%'
    document.body.append(d)
    d.animate([
      {transform:'translate(0,-20px) rotate(0)',opacity:1},
      {transform:`translate(${(Math.random()-.5)*160}px,${innerHeight+40}px) rotate(${Math.random()*900}deg)`,opacity:.4}
    ],{duration:1600+Math.random()*1800,delay:Math.random()*300,easing:'cubic-bezier(.3,.1,.6,1)'}).onfinish=()=>d.remove()
  }
}

export const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}}

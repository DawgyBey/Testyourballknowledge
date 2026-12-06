import {useEffect,useRef,useState} from 'react'
import {BANK,PT,NM,UB,Q as Q0,R,N as N0,resolve,order} from './game.js'
import {connect} from './net.js'
import {banner,shake,confetti,sfx,buzz} from './fx.js'

const hue=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))%360;return `hsl(${x} 62% 54%)`}
const CODE='abcdefghjkmnpqrstuvwxyz23456789'
const MAX_PLAYERS=8
const RING=2*Math.PI*30

function Icon({name}){
  const paths={
    table:'M4 9h16v8H4z M7 17v3m10-3v3M8 9V6h8v3',
    copy:'M8 8V4h11v12h-4M5 8h10v12H5z',
    users:'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m6-8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m6-6a3 3 0 0 1 0 6m2 3h.5a3.5 3.5 0 0 1 3.5 3.5V20',
    crown:'m3 8 5 4 4-7 4 7 5-4-2 11H5z',
    arrow:'M5 12h14m-6-6 6 6-6 6',
    spark:'m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l1 2.5 2.5 1-2.5 1L19 23l-1-2.5-2.5-1 2.5-1z',
    check:'m5 12 4 4L19 6',
    lock:'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
    out:'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10',
    sound:'M4 10v4h4l5 4V6L8 10zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
    mute:'M4 10v4h4l5 4V6L8 10zM17 9l5 6m0-6-5 6',
    plus:'M12 5v14M5 12h14',
    flame:'M12 3c.8 3 4 4.6 4 8.7a4 4 0 0 1-8 0c0-1.6.6-2.7 1.6-3.7.1 1.2.7 1.9 1.4 2C11 8 10.6 5.4 12 3z',
    share:'M4 12v7h16v-7M12 3v12m-4-8 4-4 4 4',
    x:'M6 6l12 12M18 6 6 18'
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

function Av({name,me,ok,host,size}){
  return <div className={'av'+(me?' me':'')+(ok?' ok':'')} style={{'--c':hue(name||'?'),...(size?{'--s':size+'px'}:{})}}>
    <span>{(name||'?')[0].toUpperCase()}</span>
    {host&&<i className="host-crown"><Icon name="crown"/></i>}
    {ok&&<i className="lock-badge"><Icon name="check"/></i>}
  </div>
}

function MuteBtn(){
  const [m,setM]=useState(sfx.isMuted())
  return <button className="icon-btn" aria-label={m?'Turn sound on':'Turn sound off'} title={m?'Sound off':'Sound on'} onClick={()=>setM(sfx.toggle())}><Icon name={m?'mute':'sound'}/></button>
}

function CountUp({v,className}){
  const [d,setD]=useState(v),ref=useRef(v)
  useEffect(()=>{
    const from=ref.current,to=v;if(from===to)return
    const t0=performance.now();let id
    const step=t=>{const k=Math.min(1,(t-t0)/700),e=1-Math.pow(1-k,3),val=Math.round(from+(to-from)*e);ref.current=val;setD(val);if(k<1)id=requestAnimationFrame(step)}
    id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id)
  },[v])
  return <b className={className}>{d}</b>
}

function Seg({label,opts,v,on}){
  return <div className="seg"><span>{label}</span><div role="radiogroup" aria-label={label}>
    {opts.map(o=><button key={o} type="button" role="radio" aria-checked={v===o} className={v===o?'on':''} disabled={!on} onClick={()=>on&&on(o)}>{o}</button>)}
  </div></div>
}

function Help({onClose}){
  useEffect(()=>{const k=e=>e.key==='Escape'&&onClose();window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[])
  return <div className="modal" role="dialog" aria-modal="true" aria-label="How to play" onClick={onClose}>
    <div className="modal-card" onClick={e=>e.stopPropagation()}>
      <button className="icon-btn modal-x" onClick={onClose} aria-label="Close"><Icon name="x"/></button>
      <h2>How to play</h2>
      <ol className="steps">
        <li><b>Everyone gets the same prompt.</b> “Name a bird.” “Name a Roman emperor.”</li>
        <li><b>Type an answer and lock it in</b> before the timer runs out. Spelling is forgiven.</li>
        <li><b>Cards flip together.</b> The rarer your answer, the more it scores.</li>
      </ol>
      <div className="tiers">
        {['C','F','R','O','L'].map(k=><div key={k} className={'tier t-'+k}><span>{NM[k]}</span><b>{PT[k]}</b></div>)}
      </div>
      <p className="modal-note">Nobody else gave your answer? <b>+{UB} bonus.</b> Matching someone gets you the base points only.</p>
      <p className="modal-note">Play with friends: create a table, send the invite link, and the host starts the game.</p>
    </div>
  </div>
}

const EMOJI=['🔥','😂','👏','😱','🤯']
const getStats=()=>{try{return JSON.parse(localStorage.getItem('stats'))||{}}catch{return {}}}
const CATS=[...new Set(BANK.map(b=>b.c))]
const MOTES=Array.from({length:16},(_,i)=>({l:(i*37+11)%100,d:14+(i*7)%16,s:.6+(i%5)*.25,x:-(i*3)%14}))

const FAN=[['C','Spaghetti'],['F','Farfalle'],['R','Orecchiette'],['O','Fregola'],['L','Lorighittas']]

export default function App(){
  const [nick,setNick]=useState(()=>{try{return localStorage.getItem('nick')||''}catch{return ''}})
  const [screen,setScreen]=useState('home')
  const [net,setNet]=useState('connecting')
  const [codeIn,setCodeIn]=useState(()=>{try{return (new URLSearchParams(location.search).get('t')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4)}catch{return ''}})
  const [ans,setAns]=useState('')
  const [msg,setMsg]=useState({t:'',c:''})
  const [locked,setLocked]=useState(null)
  const [pending,setPending]=useState(null)
  const [res,setRes]=useState(null)
  const [copyStatus,setCopyStatus]=useState('')
  const [linkStatus,setLinkStatus]=useState('')
  const [help,setHelp]=useState(false)
  const [intro,setIntro]=useState(null)
  const [toasts,setToasts]=useState([])
  const [,force]=useState(0)
  const g=useRef({lobby:null,tr:null,practice:false,pgs:0,bots:[],host:false,code:'',mp:{},done:{},cur:'',key:'',locked:null,lkc:0,cfg:{n:N0,q:Q0},hist:[],pn:null,lastRe:0}).current
  const name=()=>(nick.trim()||'Player').slice(0,14)

  const setP=p=>{g.mp={...g.mp,...p};g.tr&&g.tr.presence(p)}
  const plist=()=>{
    let l
    if(g.practice)l=[{id:'0me',me:1,p:g.mp},...g.bots]
    else if(g.tr)l=g.tr.peers().map(x=>({id:x.peer,me:x.sameTab,p:x.sameTab?g.mp:x.presence}))
    else l=[{id:'0me',me:1,p:g.mp}]
    return l.sort((a,b)=>a.id<b.id?-1:1)
  }
  const gstart=l=>g.practice?g.pgs:l.reduce((m,x)=>Math.max(m,x.p.startAt||0),0)

  // connect + re-render ticker + table advert
  useEffect(()=>{
    connect().then(l=>{g.lobby=l;setNet('online')}).catch(()=>setNet('offline'))
    const a=setInterval(()=>force(x=>x+1),200)
    const b=setInterval(()=>{if(g.host&&g.lobby&&g.tr)g.lobby.presence({tbl:{c:g.code,n:plist().length,h:g.mp.n}})},2000)
    return()=>{clearInterval(a);clearInterval(b)}
  },[])

  useEffect(()=>{
    const move=e=>{
      document.documentElement.style.setProperty('--mx',e.clientX+'px')
      document.documentElement.style.setProperty('--my',e.clientY+'px')
      document.documentElement.style.setProperty('--px',(e.clientX/innerWidth*2-1).toFixed(3))
      document.documentElement.style.setProperty('--py',(e.clientY/innerHeight*2-1).toFixed(3))
    }
    window.addEventListener('pointermove',move,{passive:true})
    return()=>window.removeEventListener('pointermove',move)
  },[])

  // derive the shared timeline from the start time
  const l=plist(),gs=gstart(l),now=Date.now()
  const hostP=g.practice?null:l.find(x=>x.p.host)
  const cfg=(g.practice?g.cfg:hostP&&hostP.p.cfg)||{n:N0,q:Q0}
  const Qv=cfg.q,Nv=cfg.n
  let ph='wait',r=0,t=0
  if(screen==='game'&&gs){t=(now-gs)/1000;if(t<0)ph='cd';else{r=Math.floor(t/(Qv+R));ph=r>=Nv?'end':(t-r*(Qv+R))<Qv?'q':'v'}}
  const w=t-r*(Qv+R)
  const cur=screen!=='game'?'':ph==='wait'?'wait':ph==='cd'?'cd'+gs:ph==='end'?'end'+gs:gs+':'+r+ph
  g.key=gs+':'+r
  const okKey=ph==='q'?g.key:''
  const secLeft=ph==='q'?Math.ceil(Qv-w):0
  const cdNum=ph==='cd'?Math.ceil(-t):0
  const lockedCount=okKey?l.filter(x=>x.p.lk===okKey).length:0

  useEffect(()=>{
    g.cur=cur
    if(!cur)return
    const L=plist(),G=gstart(L)
    if(cur.startsWith('cd')){
      g.done={};g.hist=[];g.locked=null;setP({sc:0,lk:null,rv:null,re:null})
      g.bots.forEach(b=>Object.assign(b.p,{sc:0,lk:null,rv:null}))
      setRes(null);setLocked(null);setPending(null);setMsg({t:'Get ready…',c:''})
    }else if(cur.endsWith('q')&&cur.includes(':')){
      const rr=parseInt(cur.split(':')[1]),k=G+':'+rr,pr=BANK[order(G)[rr]]
      g.locked=null;setLocked(null);setPending(null);setRes(null);setAns('');setMsg({t:'',c:''})
      sfx.go();sfx.whoosh()
      setIntro({r:rr,c:pr.c,last:rr===Nv-1});setTimeout(()=>setIntro(null),1600)
      g.bots.forEach(b=>{
        b.p.lk=null
        const x=Math.random(),tier=x<.45?'C':x<.68?'F':x<.84?'R':x<.95?'O':'L'
        let arr=Object.values(pr.ix).filter(e=>e.t===tier)
        if(!arr.length)arr=Object.values(pr.ix)
        b.pick=arr[Math.floor(Math.random()*arr.length)]
        setTimeout(()=>{if(g.cur===cur)b.p.lk=k},2000+Math.random()*Math.max(4000,(Qv-8)*1000))
      })
    }else if(cur.endsWith('v')&&cur.includes(':')){
      const k=G+':'+parseInt(cur.split(':')[1]),lk=g.locked||{n:'',t:''}
      setP({rv:{k,a:lk.n,t:lk.t}})
      g.bots.forEach(b=>{b.p.rv=b.p.lk===k&&b.pick?{k,a:b.pick.n,t:b.pick.t}:{k,a:'',t:''}})
      g.bots.forEach(b=>{if(Math.random()<.55)setTimeout(()=>{if(g.cur===cur)b.p.re={e:EMOJI[Math.floor(Math.random()*EMOJI.length)],t:Date.now()}},1800+Math.random()*3500)})
      setTimeout(()=>showRes(k),950)
    }else if(cur.startsWith('end')){
      const top=[...L].sort((a,b)=>(b.p.sc||0)-(a.p.sc||0))[0]
      sfx.win();buzz([60,40,60,40,120])
      saveStats(L,top)
      if(top&&top.me)confetti(120)
    }
  },[cur])

  useEffect(()=>{if(cdNum)sfx.tick(cdNum===1)},[cdNum])
  useEffect(()=>{if(secLeft>0&&secLeft<=5&&!g.locked)sfx.tick(true)},[secLeft])
  useEffect(()=>{if(lockedCount>g.lkc)sfx.deal();g.lkc=lockedCount},[lockedCount])

  function showRes(k){
    if(g.done[k])return;g.done[k]=1
    const rows=plist().map(x=>({x,rv:x.p.rv&&x.p.rv.k===k?x.p.rv:null})),cnt={}
    rows.forEach(o=>{if(o.rv&&o.rv.a)cnt[o.rv.a]=(cnt[o.rv.a]||0)+1})
    rows.forEach(o=>{const a=o.rv&&o.rv.a;o.pts=a?PT[o.rv.t]+(cnt[a]===1?UB:0):0;o.shared=a&&cnt[a]>1})
    rows.forEach(o=>{if(o.x.me)setP({sc:(g.mp.sc||0)+o.pts});else if(o.x.bot)o.x.p.sc=(o.x.p.sc||0)+o.pts})
    rows.sort((a,b)=>b.pts-a.pts)
    g.hist.push(rows.map(o=>({id:o.x.id,n:o.x.p.n||'?',me:!!o.x.me,a:(o.rv&&o.rv.a)||'',t:(o.rv&&o.rv.t)||'',pts:o.pts,shared:!!o.shared})))
    setRes(rows)
    rows.forEach((o,i)=>setTimeout(()=>{
      const a=o.rv&&o.rv.a,t=a&&NM[o.rv.t]
      if(a)sfx.flip(o.rv.t)
      if(a&&o.x.me&&(t==='Rare'||t==='Obscure'||t==='Legendary'))buzz(t==='Legendary'?[40,30,40,30,90]:t==='Obscure'?[35,25,35]:[30,20,30])
      if(t==='Legendary'){if(o.x.me){banner('Legendary!');shake();confetti(80)}else banner((o.x.p.n||'Someone')+' found a Legendary',1)}
      else if(t==='Obscure'&&o.x.me){banner('Obscure find!',1);sfx.rare()}
      else if(t==='Rare'&&o.x.me){banner('Rare find!',1);sfx.rare()}
    },i*450+250))
  }

  function saveStats(L,top){
    try{
      const s=getStats(),me=L.find(x=>x.me);if(!me)return
      const mine=g.hist.flat().filter(e=>e.me&&e.a)
      s.games=(s.games||0)+1;s.wins=(s.wins||0)+(top&&top.me?1:0)
      s.best=Math.max(s.best||0,me.p.sc||0)
      s.rares=(s.rares||0)+mine.filter(e=>e.t==='R').length
      s.obscure=(s.obscure||0)+mine.filter(e=>e.t==='O').length
      s.legs=(s.legs||0)+mine.filter(e=>e.t==='L').length
      localStorage.setItem('stats',JSON.stringify(s))
    }catch{}
  }
  const streakOf=id=>{let n=0;for(let i=g.hist.length-1;i>=0;i--){const e=g.hist[i].find(x=>x.id===id);if(e&&e.pts>0)n++;else break}return n}
  const setCfg=(k,v)=>{g.cfg={...cfg,[k]:v};if(!g.practice)setP({cfg:g.cfg});force(x=>x+1)}
  const react=e=>{
    const n=Date.now();if(n-g.lastRe<700)return;g.lastRe=n
    setP({re:{e,t:n}});sfx.react()
  }
  const copyResult=async(rank)=>{
    const me=rank.findIndex(x=>x.me),mine=g.hist.flat().filter(e=>e.me&&e.a).sort((a,b)=>PT[b.t]-PT[a.t])[0]
    const txt=`I finished #${me+1} of ${rank.length} on Table Trivia with ${(rank[me]&&rank[me].p.sc)||0} points.`+(mine?` Best card: ${mine.a} (${NM[mine.t]}).`:'')
    try{await navigator.clipboard.writeText(txt);setCopyStatus('Result copied')}catch{setCopyStatus('Copy failed')}
    setTimeout(()=>setCopyStatus(''),1800)
  }

  // join / leave toasts
  const idsKey=l.map(x=>x.id+(x.p.n?'1':'0')).join()
  useEffect(()=>{
    if(screen!=='game')return
    const now2={};l.forEach(x=>{if(x.p.n)now2[x.id]={n:x.p.n,me:x.me}})
    if(g.pn){
      const add=m=>{const k=Math.random();setToasts(t=>[...t,{k,m}]);setTimeout(()=>setToasts(t=>t.filter(y=>y.k!==k)),3200);sfx.join()}
      Object.keys(now2).forEach(id=>{if(!g.pn[id]&&!now2[id].me)add(now2[id].n+' sat down')})
      Object.keys(g.pn).forEach(id=>{if(!now2[id]&&!g.pn[id].me)add(g.pn[id].n+' left the table')})
    }
    g.pn=now2
  },[idsKey,screen])
  useEffect(()=>{document.title=screen==='game'&&ph==='q'?`Round ${r+1} · Table Trivia`:'Table Trivia'},[screen,ph,r])

  // actions
  const lock=e=>{g.locked=e;setLocked(e);setPending(null);setP({lk:g.key});sfx.lock();buzz(22)}
  const submit=()=>{
    if(locked||ph!=='q')return
    const [s,e]=resolve(BANK[order(gs)[r]],ans)
    if(s==='x')lock(e)
    else if(s==='s')setPending(e)
    else setMsg({t:'No close match. Check the spelling, try another answer, or skip.',c:'bad'})
  }
  const enter=()=>{g.pn=null;try{localStorage.setItem('nick',name())}catch{};setScreen('game')}
  const practice=()=>{
    Object.assign(g,{practice:true,host:true,code:'',pgs:0,mp:{n:name(),sc:0},bots:['Mia','Kenji','Zara'].map((n,i)=>({id:'b'+i,bot:1,p:{n,sc:0}}))});enter()
  }
  const joinT=async(c,host)=>{
    c=String(c).toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,4);if(c.length<4||!g.lobby)return
    g.tr=await g.lobby.join('t-'+c);g.code=c.toUpperCase();g.host=!!host;g.practice=false
    g.mp={};setP(host?{n:name(),sc:0,host:1,cfg:g.cfg}:{n:name(),sc:0});enter()
  }
  const create=()=>joinT(Array.from({length:4},()=>CODE[Math.floor(Math.random()*CODE.length)]).join(''),true)
  const leave=async()=>{
    if(g.tr){await g.tr.leave();g.tr=null}
    if(g.host&&g.lobby)g.lobby.presence({tbl:null})
    Object.assign(g,{practice:false,host:false,pgs:0,bots:[],done:{},mp:{},hist:[],pn:null});setScreen('home')
  }
  const start=()=>{const s=Date.now()+4000;if(g.practice)g.pgs=s;else setP({startAt:s})}
  const copyLink=async()=>{
    try{await navigator.clipboard.writeText(location.origin+'/?t='+g.code);setLinkStatus('Link copied')}catch{setLinkStatus('Copy failed')}
    setTimeout(()=>setLinkStatus(''),1800)
  }
  const copyCode=async()=>{
    try{await navigator.clipboard.writeText(g.code);setCopyStatus('Copied')}catch{setCopyStatus('Copy failed')}
    setTimeout(()=>setCopyStatus(''),1800)
  }

  /* ───────────────────────── HOME ───────────────────────── */
  if(screen==='home'){
    const tables=g.lobby?g.lobby.peers().filter(x=>x.presence.tbl&&!x.sameTab):[]
    return <div className="home">
      <div className="lamp" aria-hidden="true"/>
    <div className="motes" aria-hidden="true">{MOTES.map((m,i)=><i key={i} style={{left:m.l+'%',animationDuration:m.d+'s',animationDelay:m.x+'s',scale:String(m.s)}}>✦</i>)}</div>
    {help&&<Help onClose={()=>setHelp(false)}/>}
      <header className="topbar">
        <div className="logo"><span className="logo-chip"><Icon name="table"/></span><strong>Table Trivia</strong></div>
        <div className="topbar-right">
          <span className={'net '+net}><i/>{net==='online'?'Multiplayer online':net==='offline'?'Multiplayer offline':'Connecting…'}</span>
          <button className="icon-btn" aria-label="How to play" title="How to play" onClick={()=>setHelp(true)}><span className="qm">?</span></button><MuteBtn/>
        </div>
      </header>

      <main className="home-grid">
        <section className="hero">
          <h1>The rarer your answer, the bigger your win.</h1>
          <p className="lede">Everyone at the table gets the same prompt. Say what the crowd says and you scrape by. Name something nobody else thought of and you take the bonus.</p>

          <div className="fan-wrap">
            <div className="fan-caption">Prompt: <b>Name a pasta shape</b></div>
            <div className="fan" role="img" aria-label="Five example answer cards: Spaghetti is common for 10 points, Farfalle familiar for 25, Orecchiette rare for 70, Fregola obscure for 80, Lorighittas legendary for 100.">
              {FAN.map(([k,a],i)=><div key={k} className={'rcard t-'+k} style={{'--i':i}}>
                <div className="rc-top"><span>{NM[k]}</span><Icon name={k==='L'?'crown':k==='R'?'spark':'check'}/></div>
                <div className="rc-answer">{a}</div>
                <div className="rc-pts"><b>{PT[k]}</b> pts</div>
                <i className="rc-shine"/>
              </div>)}
            </div>
          </div>
          <div className="cats" aria-label="Prompt categories"><div className="cats-track">{[...CATS,...CATS].map((c,i)=><span key={i}>{c}</span>)}</div></div>
        </section>

        <aside className="deck">
          <div className="panel">
            <h2>Take a seat</h2>
            {codeIn.length===4&&<p className="invite-note">You were invited to table <b>{codeIn}</b>. Add your name and press Join.</p>}
            <label className="field" htmlFor="nickname"><span>Your name</span>
              <input id="nickname" value={nick} maxLength={14} placeholder="What do we call you?" autoComplete="off" onChange={e=>setNick(e.target.value)}/>
            </label>
            <button className="btn gold wide" onClick={create} disabled={!g.lobby}><Icon name="plus"/>Create a table</button>
            <div className="or"><span/>or join with a code<span/></div>
            <div className="join">
              <input aria-label="Four-character table code" value={codeIn} maxLength={4} placeholder="ABCD" autoComplete="off" onChange={e=>setCodeIn(e.target.value.toUpperCase())} onKeyDown={e=>e.key==='Enter'&&joinT(codeIn)}/>
              <button className="btn ghost" disabled={!g.lobby||codeIn.length<4} onClick={()=>joinT(codeIn)}>Join</button>
            </div>
            <button className="btn text wide" onClick={practice}>Practice against bots<Icon name="arrow"/></button>
          </div>

          <div className="panel tables">
            <div className="tables-head"><h2>Open tables</h2><span className="live"><i/>{tables.length} live</span></div>
            {!tables.length
              ?<p className="empty"><b>No open tables yet.</b>Create one and share the code, or practice against bots.</p>
              :tables.map(x=><div className="trow" key={x.peer}>
                <Av name={x.presence.tbl.h||'?'} size={40}/>
                <div className="trow-info"><strong>{String(x.presence.tbl.h||'Host').slice(0,14)}’s table</strong><span><Icon name="users"/>{x.presence.tbl.n} seated, code {x.presence.tbl.c}</span></div>
                <button className="btn ghost sm" onClick={()=>joinT(x.presence.tbl.c)}>Join</button>
              </div>)}
          </div>
          {(()=>{const s=getStats();return s.games?<div className="panel stats">
            <h2>Your record</h2>
            <div className="stat-grid">
              <div><b>{s.games}</b><span>Games</span></div>
              <div><b>{s.wins||0}</b><span>Wins</span></div>
              <div><b>{s.best||0}</b><span>Best score</span></div>
              <div><b>{(s.rares||0)+(s.obscure||0)+(s.legs||0)}</b><span>Rare finds</span></div>
            </div>
          </div>:null})()}
        </aside>
      </main>
    </div>
  }

  /* ───────────────────────── GAME ───────────────────────── */
  const pr=ph==='q'||ph==='v'?BANK[order(gs)[r]]:null
  const mi=Math.max(0,l.findIndex(x=>x.me))
  const rank=[...l].sort((a,b)=>(b.p.sc||0)-(a.p.sc||0))
  const hostName=l.find(x=>x.p.host)?.p.n||'Table host'
  const seatPlayers=Array.from({length:MAX_PLAYERS},(_,i)=>i<Math.min(l.length,MAX_PLAYERS)?l[(mi+i)%l.length]:null)
  const frac=ph==='q'?Math.max(0,(Qv-w)/Qv):0
  const urgent=ph==='q'&&secLeft<=5
  const myRow=res&&res.find(o=>o.x.me)

  return <div className={'game ph-'+ph}>
    <div className="lamp" aria-hidden="true"/>
    <div className="motes" aria-hidden="true">{MOTES.map((m,i)=><i key={i} style={{left:m.l+'%',animationDuration:m.d+'s',animationDelay:m.x+'s',scale:String(m.s)}}>✦</i>)}</div>
    {help&&<Help onClose={()=>setHelp(false)}/>}
    <header className="hud">
      <div className="logo"><span className="logo-chip"><Icon name="table"/></span><strong>Table Trivia</strong></div>
      <div className="pips" role="img" aria-label={pr?`Round ${r+1} of ${Nv}`:'Game not in progress'}>
        {Array.from({length:Nv},(_,i)=><i key={i} className={ph==='end'||(pr&&(i<r||(i===r&&ph==='v')))?'done':pr&&i===r?'now':''}/>)}
        <span className="pips-label">{pr?`Round ${r+1} of ${Nv}`:ph==='end'?'Final':`${Nv} rounds`}</span>
      </div>
      <div className="hud-right">
        {!g.practice&&<button className="code-btn" onClick={copyCode} aria-label={'Copy table code '+g.code}><small>{copyStatus||'Table code'}</small><b>{g.code}</b><Icon name="copy"/></button>}
        <span className="seated"><Icon name="users"/>{l.length}/{MAX_PLAYERS}</span>
        <button className="icon-btn" aria-label="How to play" title="How to play" onClick={()=>setHelp(true)}><span className="qm">?</span></button><MuteBtn/>
        <button className="icon-btn leave" onClick={leave} aria-label="Leave table" title="Leave table"><Icon name="out"/></button>
      </div>
    </header>

    {intro&&ph==='q'&&<div className="intro" key={intro.r} aria-hidden="true"><div className="intro-band"><small>{intro.last?'Final round':'Round '+(intro.r+1)}</small><b>{intro.c}</b></div></div>}
    {toasts.length>0&&<div className="toasts" aria-live="polite">{toasts.map(t=><div key={t.k} className="toast">{t.m}</div>)}</div>}
    {!g.practice&&g.lobby&&!g.lobby.alive()&&<div className="conn" role="alert">Connection lost. Reload the page to rejoin your table.</div>}
    {ph!=='cd'&&ph!=='end'&&<div className="react-bar" role="group" aria-label="Send a reaction">{EMOJI.map(e=><button key={e} onClick={()=>react(e)} aria-label={'React '+e}>{e}</button>)}</div>}
    {ph==='cd'&&<div className="cd-overlay" aria-live="assertive"><div key={cdNum} className="cd-num">{cdNum}</div></div>}

    {ph!=='end'?<main className="arena">
      <div className="stage">
        <div className="prompt">
          {ph==='wait'&&<section className="bigcard wait">
            <span className="cat">{g.practice?'Practice table':hostName+'’s table'}</span>
            {g.practice
              ?<h2 className="q-text">You and three bots.</h2>
              :<>
                <h2 className="q-text">Waiting room</h2>
                <button className="bigcode" onClick={copyCode} aria-label="Copy table code"><b>{g.code}</b><span>{copyStatus==='Copied'?'Code copied':'Tap to copy the code'}</span></button>
                <button className="btn ghost" onClick={copyLink}><Icon name="copy"/>{linkStatus||'Copy invite link'}</button>
                <p className="q-hint">Friends open the link, or enter the code on the home page. {l.length} of {MAX_PLAYERS} seated.</p>
              </>}
            <div className="cfg" role="group" aria-label="Game settings">
              <Seg label="Rounds" opts={[5,7,10]} v={Nv} on={g.host?v=>setCfg('n',v):null}/>
              <Seg label="Seconds" opts={[15,25,40]} v={Qv} on={g.host?v=>setCfg('q',v):null}/>
            </div>
            {g.host
              ?<button className="btn gold lg" disabled={!l.length} onClick={start}><Icon name="spark"/>Start game</button>
              :<p className="q-hint pulse">Waiting for the host to start…</p>}
            <ul className="rules"><li>{Nv} rounds, {Qv} seconds each</li><li>Rarer answers score more</li><li>A unique answer earns +{UB}</li></ul>
          </section>}
          {ph==='cd'&&<section className="bigcard wait"><span className="cat">Here we go</span><h2 className="q-text">Game starting</h2></section>}
          {pr&&<section className={'bigcard'+(ph==='v'?' away':'')}>
            <div className="bc-head">
              <span className="cat">{pr.c}</span>
              {ph==='q'
                ?<div className={'timer'+(urgent?' urgent':'')} role="timer" aria-label={secLeft+' seconds left'}>
                  <svg viewBox="0 0 72 72"><circle className="trk" cx="36" cy="36" r="30"/><circle className="bar" cx="36" cy="36" r="30" style={{strokeDasharray:RING,strokeDashoffset:RING*(1-frac)}}/></svg>
                  <b>{secLeft}</b>
                </div>
                :<div className="timer done"><svg viewBox="0 0 72 72"><circle className="trk" cx="36" cy="36" r="30"/></svg><b><Icon name="check"/></b></div>}
            </div>
            <h2 className="q-text">{pr.p}</h2>
            <p className="q-hint">{ph==='q'?pr.h:'Cards are turning over.'}</p>
            {ph==='q'&&!locked&&!pending&&<form className="bc-form" onSubmit={e=>{e.preventDefault();submit()}}>
              <input ref={el=>el&&el.focus({preventScroll:true})} value={ans} maxLength={40} autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Your answer" placeholder="Type your answer" onChange={e=>setAns(e.target.value)}/>
              <div className="bc-btns">
                <button type="submit" className="btn gold lg"><Icon name="lock"/>Lock in</button>
                <button type="button" className="btn ghost" onClick={()=>lock({n:'',t:''})}>Skip</button>
              </div>
            </form>}
            {ph==='q'&&pending&&<div className="bc-form">
              <p className="bc-msg warn">Did you mean “{pending.n}”?</p>
              <div className="bc-btns">
                <button className="btn gold lg" onClick={()=>lock(pending)}>Yes, lock it in</button>
                <button className="btn ghost" onClick={()=>{setPending(null);setMsg({t:'Try another answer.',c:''})}}>No</button>
              </div>
            </div>}
            {ph==='q'&&locked&&<div className="bc-locked"><Icon name="check"/><div><b>{locked.n?locked.n:'Skipped'}</b><span>{locked.n?'Locked in. Your card is on the table.':'You sat this one out.'}</span></div></div>}
            {ph==='q'&&!locked&&!pending&&msg.t&&<p className={'bc-msg '+msg.c}>{msg.t}</p>}
            {ph==='q'&&<div className="bc-who" aria-live="polite">
              <div className="bc-dots">{l.map(x=><i key={x.id} className={x.p.lk===okKey?'on':''} title={x.p.n}/>)}</div>
              <span>{lockedCount} of {l.length} locked in</span>
            </div>}
            {ph==='v'&&<p className={'bc-msg '+(myRow&&myRow.pts?'ok':'')}>{myRow&&myRow.rv&&myRow.rv.a?`${myRow.rv.a}: +${myRow.pts} points`:'You gave no answer this round.'}</p>}
          </section>}
        </div>

        <div className="table" aria-label="Game table">
          <div className="t-rim"/><div className="t-felt"/><div className="t-ring"/><div className="t-logo" aria-hidden="true">Table<br/>Trivia</div>
          {seatPlayers.map((x,i)=>{
            const a=Math.PI/2+2*Math.PI*i/MAX_PLAYERS,cs=Math.cos(a),sn=Math.sin(a)
            const ok=!!(x&&okKey&&x.p.lk===okKey)
            const rv=x&&ph==='v'&&x.p.rv&&x.p.rv.k===g.key&&x.p.rv.a?x.p.rv:null
            const ri=res&&x?res.findIndex(o=>o.x.id===x.id):-1
            const row=ri>=0?res[ri]:null
            const flipped=!!(rv&&res)
            const tn=rv&&NM[rv.t]
            return <div key={x?x.id:'e'+i}>
              {x&&(ok||rv)&&<div className={'pc'+(flipped?' flipped':'')} data-t={rv?rv.t:''} style={{left:50+30*cs+'%',top:50+29*sn+'%','--d':Math.max(ri,0)*450+'ms','--rot':(i%2?1:-1)*(3+i)+'deg'}}>
                {flipped&&(rv.t==='R'||rv.t==='O'||rv.t==='L')&&<div className="burst" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>}
                <div className="pc-in">
                  <div className="pc-back"><Icon name="spark"/></div>
                  <div className={'pc-face t-'+(rv?rv.t:'C')}><small>{tn}</small><b>{rv?rv.a:''}</b></div>
                </div>
              </div>}
              <div className={'seat'+(x?'':' empty')+(x&&x.me?' mine':'')} style={{left:50+45*cs+'%',top:50+40*sn+'%','--n':i}}>
                {x?<>
                  <Av name={x.p.n} me={x.me} ok={ok} host={x.p.host}/>
                  <span className="nm">{x.p.n||'?'}</span>
                  <CountUp className="sc" v={x.p.sc||0}/>
                  {ph==='q'&&!ok&&<span className="thinking" aria-hidden="true"><i/><i/><i/></span>}
                  {streakOf(x.id)>=2&&<span className="streak" title="Scoring streak"><Icon name="flame"/>{streakOf(x.id)}</span>}
                  {x.p.re&&now-x.p.re.t<2600&&<span className="react" key={x.p.re.t}>{x.p.re.e}</span>}
                  {row&&row.pts>0&&flipped&&<span className={'pop t-'+(row.rv.t)} style={{'--d':ri*450+350+'ms'}}>+{row.pts}</span>}
                </>:<><div className="av ghost"><Icon name="plus"/></div><span className="nm">Open seat</span></>}
              </div>
            </div>
          })}
        </div>
      </div>

      <aside className="rail">
        <section className="board" aria-label="Standings">
          <h3>Standings</h3>
          <ol>
            {rank.map((x,i)=><li key={x.id} className={x.me?'me':''}>
              <span className="rk">{i+1}</span><Av name={x.p.n} size={30}/>
              <span className="bn">{x.p.n||'?'}{x.me?' (you)':''}</span>
              <CountUp className="bs" v={x.p.sc||0}/>
            </li>)}
          </ol>
        </section>
        {ph==='v'&&res&&<section className="reveal" aria-label="Round results">
          <h3>This round</h3>
          {res.map((o,i)=>{
            const a=o.rv&&o.rv.a,t=a&&NM[o.rv.t]
            return <div key={o.x.id} className={'rrow'+(t?' t-'+o.rv.t:' none')} style={{animationDelay:i*.3+'s'}}>
              <div className="rr-who"><b>{(o.x.p.n||'?')+(o.x.me?' (you)':'')}</b><small>{a?(o.shared?'Shared answer':`Unique answer, +${UB} bonus`):'No answer'}</small></div>
              <div className="rr-ans">{a||'—'}{t&&<em>{t}</em>}</div>
              <span className="rr-pts">+{o.pts}</span>
            </div>})}
        </section>}
      </aside>
    </main>
    :<main className="finale">
      <h2 className="fin-title">{rank[0]&&rank[0].me?'You won the table':rank[0]?`${rank[0].p.n||'Someone'} takes the table`:'Game over'}</h2>
      <div className="podium">
        {[1,0,2].map(pos=>{const x=rank[pos];if(!x)return <div key={pos} className="pod-slot none"/>
          return <div key={x.id} className={'pod-slot p'+(pos+1)} style={{'--k':pos}}>
            <div className="pod-who"><Av name={x.p.n} me={x.me} size={pos===0?84:64}/>{pos===0&&<i className="pod-crown"><Icon name="crown"/></i>}<b>{x.p.n||'?'}{x.me?' (you)':''}</b><span>{x.p.sc||0} pts</span></div>
            <div className="pod-block"><span>{pos+1}</span></div>
          </div>})}
      </div>
      {rank.length>3&&<ol className="rest">{rank.slice(3).map((x,i)=><li key={x.id}><span>{i+4}</span><b>{x.p.n||'?'}{x.me?' (you)':''}</b><em>{x.p.sc||0} pts</em></li>)}</ol>}
      {(()=>{
        const all=g.hist.flat().filter(e=>e.a);if(!all.length)return null
        const best=[...all].sort((x,y)=>PT[y.t]-PT[x.t]||y.pts-x.pts)[0]
        const tally=f=>{const m={};all.filter(f).forEach(e=>m[e.n]=(m[e.n]||0)+1);return Object.entries(m).sort((x,y)=>y[1]-x[1])[0]}
        const u=tally(e=>!e.shared),s=tally(e=>e.shared)
        const items=[{k:'Rarest find',who:best.n,what:best.a,t:best.t},u&&{k:'Most original',who:u[0],what:u[1]+(u[1]===1?' unique answer':' unique answers'),t:'R'},s&&{k:'Crowd favorite',who:s[0],what:s[1]+(s[1]===1?' shared answer':' shared answers'),t:'F'}].filter(Boolean)
        return <div className="awards">{items.map((it,i)=><div key={it.k} className={'award t-'+it.t} style={{'--i':i}}><small>{it.k}</small><b>{it.who}</b><span>{it.what}</span></div>)}</div>
      })()}
      <div className="fin-actions">
        {g.host&&<button className="btn gold lg" onClick={start}><Icon name="spark"/>Play again</button>}
        {!g.host&&<p className="p-hint pulse">Waiting for the host to start another game…</p>}
        <button className="btn ghost" onClick={()=>copyResult(rank)}><Icon name="share"/>{copyStatus==='Result copied'?'Result copied':'Share result'}</button>
        <button className="btn ghost" onClick={leave}>Leave table</button>
      </div>
    </main>}

  </div>
}

import {useEffect,useRef,useState} from 'react'
import {BANK,PT,NM,UB,Q,R,N,resolve,order} from './game.js'
import {connect} from './net.js'
import {banner,shake,confetti} from './fx.js'

const hue=s=>{let x=0;for(const c of s)x=(x*31+c.charCodeAt(0))%360;return `hsl(${x} 55% 48%)`}
const CODE='abcdefghjkmnpqrstuvwxyz23456789'
const MAX_PLAYERS=8

function Icon({name}){
  const paths={
    table:'M4 9h16v8H4z M7 17v3m10-3v3M8 9V6h8v3',
    copy:'M8 8V4h11v12h-4M5 8h10v12H5z',
    users:'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m6-8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m6-6a3 3 0 0 1 0 6m2 3h.5a3.5 3.5 0 0 1 3.5 3.5V20',
    crown:'m3 8 5 4 4-7 4 7 5-4-2 11H5z',
    arrow:'M5 12h14m-6-6 6 6-6 6',
    plus:'M12 5v14M5 12h14',
    trophy:'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 4H4a3 3 0 0 0 3 5M17 4h3a3 3 0 0 1-3 5',
    play:'M8 5v14l11-7z',
    lock:'M8 11V8a4 4 0 0 1 8 0v3M7 11h10v10H7z',
    check:'m5 13 4 4L19 7',
    clock:'M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'
  }
  if(name==='dot')return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} fill={name==='play'?'currentColor':'none'}/></svg>
}

export default function App(){
  const [nick,setNick]=useState(()=>{try{return localStorage.getItem('nick')||''}catch{return ''}})
  const [screen,setScreen]=useState('home')
  const [net,setNet]=useState('Connecting to multiplayer…')
  const [codeIn,setCodeIn]=useState('')
  const [ans,setAns]=useState('')
  const [msg,setMsg]=useState({t:'',c:''})
  const [locked,setLocked]=useState(null)
  const [pending,setPending]=useState(null)
  const [res,setRes]=useState(null)
  const [copyStatus,setCopyStatus]=useState('')
  const [,force]=useState(0)
  const g=useRef({lobby:null,tr:null,practice:false,pgs:0,bots:[],host:false,code:'',mp:{},done:{},cur:'',key:'',locked:null}).current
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
    connect().then(l=>{g.lobby=l;setNet('Multiplayer ready. Anyone with the link can join your table.')}).catch(()=>setNet('Multiplayer unavailable. Practice mode works fine.'))
    const a=setInterval(()=>force(x=>x+1),200)
    const b=setInterval(()=>{if(g.host&&g.lobby&&g.tr)g.lobby.presence({tbl:{c:g.code,n:plist().length,h:g.mp.n}})},2000)
    return()=>{clearInterval(a);clearInterval(b)}
  },[])

  useEffect(()=>{
    const move=e=>{
      document.documentElement.style.setProperty('--mx',e.clientX+'px')
      document.documentElement.style.setProperty('--my',e.clientY+'px')
    }
    window.addEventListener('pointermove',move,{passive:true})
    return()=>window.removeEventListener('pointermove',move)
  },[])

  // derive the shared timeline from the start time
  const l=plist(),gs=gstart(l),now=Date.now()
  let ph='wait',r=0,t=0
  if(screen==='game'&&gs){t=(now-gs)/1000;if(t<0)ph='cd';else{r=Math.floor(t/(Q+R));ph=r>=N?'end':(t-r*(Q+R))<Q?'q':'v'}}
  const w=t-r*(Q+R)
  const cur=screen!=='game'?'':ph==='wait'?'wait':ph==='cd'?'cd'+gs:ph==='end'?'end'+gs:gs+':'+r+ph
  g.key=gs+':'+r

  useEffect(()=>{
    g.cur=cur
    if(!cur)return
    const L=plist(),G=gstart(L)
    if(cur.startsWith('cd')){
      g.done={};g.locked=null;setP({sc:0,lk:null,rv:null})
      g.bots.forEach(b=>Object.assign(b.p,{sc:0,lk:null,rv:null}))
      setRes(null);setLocked(null);setPending(null);setMsg({t:'Get ready…',c:''})
    }else if(cur.endsWith('q')&&cur.includes(':')){
      const rr=parseInt(cur.split(':')[1]),k=G+':'+rr,pr=BANK[order(G)[rr]]
      g.locked=null;setLocked(null);setPending(null);setRes(null);setAns('');setMsg({t:'Type your answer',c:''})
      g.bots.forEach(b=>{
        b.p.lk=null
        const x=Math.random(),tier=x<.5?'C':x<.75?'F':x<.92?'R':'L',arr=Object.values(pr.ix).filter(e=>e.t===tier)
        b.pick=arr[Math.floor(Math.random()*arr.length)]
        setTimeout(()=>{if(g.cur===cur)b.p.lk=k},2000+Math.random()*16000)
      })
    }else if(cur.endsWith('v')&&cur.includes(':')){
      const k=G+':'+parseInt(cur.split(':')[1]),lk=g.locked||{n:'',t:''}
      setP({rv:{k,a:lk.n,t:lk.t}})
      g.bots.forEach(b=>{b.p.rv=b.p.lk===k&&b.pick?{k,a:b.pick.n,t:b.pick.t}:{k,a:'',t:''}})
      setTimeout(()=>showRes(k),950)
    }else if(cur.startsWith('end')){
      const top=[...L].sort((a,b)=>(b.p.sc||0)-(a.p.sc||0))[0]
      if(top&&top.me)confetti(90)
    }
  },[cur])

  function showRes(k){
    if(g.done[k])return;g.done[k]=1
    const rows=plist().map(x=>({x,rv:x.p.rv&&x.p.rv.k===k?x.p.rv:null})),cnt={}
    rows.forEach(o=>{if(o.rv&&o.rv.a)cnt[o.rv.a]=(cnt[o.rv.a]||0)+1})
    rows.forEach(o=>{const a=o.rv&&o.rv.a;o.pts=a?PT[o.rv.t]+(cnt[a]===1?UB:0):0;o.shared=a&&cnt[a]>1})
    rows.forEach(o=>{if(o.x.me)setP({sc:(g.mp.sc||0)+o.pts});else if(o.x.bot)o.x.p.sc=(o.x.p.sc||0)+o.pts})
    rows.sort((a,b)=>b.pts-a.pts);setRes(rows)
    rows.forEach((o,i)=>setTimeout(()=>{
      const t=o.rv&&o.rv.a&&NM[o.rv.t]
      if(t==='Legendary'){if(o.x.me){banner('LEGENDARY');shake();confetti(70)}else banner((o.x.p.n||'Someone')+' got Legendary',1)}
      else if(t==='Rare'&&o.x.me)banner('RARE!',1)
    },i*450))
  }

  // actions
  const lock=e=>{g.locked=e;setLocked(e);setPending(null);setP({lk:g.key})}
  const submit=()=>{
    if(locked||ph!=='q')return
    const [s,e]=resolve(BANK[order(gs)[r]],ans)
    if(s==='x')lock(e)
    else if(s==='s')setPending(e)
    else setMsg({t:'No close match. Try the exact answer or skip.',c:'var(--dn)'})
  }
  const enter=()=>{try{localStorage.setItem('nick',name())}catch{};setScreen('game')}
  const practice=()=>{
    Object.assign(g,{practice:true,host:true,code:'',pgs:0,mp:{n:name(),sc:0},bots:['Mia','Kenji','Zara'].map((n,i)=>({id:'b'+i,bot:1,p:{n,sc:0}}))});enter()
  }
  const joinT=async(c,host)=>{
    c=String(c).toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,4);if(c.length<4||!g.lobby)return
    g.tr=await g.lobby.join('t-'+c);g.code=c.toUpperCase();g.host=!!host;g.practice=false
    g.mp={};setP(host?{n:name(),sc:0,host:1}:{n:name(),sc:0});enter()
  }
  const create=()=>joinT(Array.from({length:4},()=>CODE[Math.floor(Math.random()*CODE.length)]).join(''),true)
  const leave=async()=>{
    if(g.tr){await g.tr.leave();g.tr=null}
    if(g.host&&g.lobby)g.lobby.presence({tbl:null})
    Object.assign(g,{practice:false,host:false,pgs:0,bots:[],done:{},mp:{}});setScreen('home')
  }
  const start=()=>{const s=Date.now()+4000;if(g.practice)g.pgs=s;else setP({startAt:s})}
  const copyCode=async()=>{
    try{
      await navigator.clipboard.writeText(g.code)
      setCopyStatus('Copied')
    }catch{
      setCopyStatus('Copy unavailable')
    }
    setTimeout(()=>setCopyStatus(''),1800)
  }

  if(screen==='home'){
    const tables=g.lobby?g.lobby.peers().filter(x=>x.presence.tbl&&!x.sameTab):[]
    return <div className="wrap">
      <header className="brandbar"><div className="brandmark"><Icon name="play"/></div><div><span className="eyebrow">LIVE TRIVIA</span><strong>Table <em>Trivia</em></strong></div><div className="connection"><span className={'live-dot'+(g.lobby?' on':'')}><Icon name="dot"/></span>{net}</div></header>
      <main className="home-layout">
        <section className="home-hero">
          <div className="eyebrow"><Icon name="play"/> MATCH READY</div>
          <h1>Gather round.<br/><em>Let the game begin.</em></h1>
          <p>Make a little room at the table. Think fast, find the unexpected, and claim your place among the greats.</p>
          <div className="hero-rule"><span/><small>7 ROUNDS  /  ONE TABLE  /  ENDLESS ANSWERS</small></div>
        </section>
        <section className="lobby-panel">
          <div className="panel-heading"><div><span className="eyebrow">PLAYER SETUP</span><h2>Enter the room</h2></div><div className="panel-emblem"><Icon name="crown"/></div></div>
          <label className="field-label" htmlFor="nickname">YOUR NAME</label>
          <input id="nickname" value={nick} maxLength={14} placeholder="Choose a name" onChange={e=>setNick(e.target.value)}/>
          <button className="primary-action wide" onClick={create} disabled={!g.lobby}><Icon name="table"/>Create a table<Icon name="arrow"/></button>
          <div className="or-divider"><span/> OR JOIN A TABLE <span/></div>
          <div className="join-field"><input aria-label="Four-character table code" value={codeIn} maxLength={4} placeholder="ENTER CODE" onChange={e=>setCodeIn(e.target.value.toUpperCase())} onKeyDown={e=>e.key==='Enter'&&joinT(codeIn)}/><button className="secondary-action" disabled={!g.lobby||codeIn.length<4} onClick={()=>joinT(codeIn)}>Join <Icon name="arrow"/></button></div>
          <button className="practice-link" onClick={practice}>Play a practice round <Icon name="arrow"/></button>
        </section>
        <section className="open-tables">
          <div className="section-title"><div><span className="eyebrow">LIVE NOW</span><h2>Open tables</h2></div><span className="live-count"><span className="live-dot on"><Icon name="dot"/></span>{tables.length} {tables.length===1?'table':'tables'}</span></div>
          {!tables.length?<div className="empty-tables"><span className="empty-orbit"><Icon name="table"/></span><strong>No live tables</strong><span>Start a table and invite your friends to join.</span></div>:tables.map(x=><div className="open-table-row" key={x.peer}><div className="mini-avatar" style={{background:hue(x.presence.tbl.h||'?')}}>{(x.presence.tbl.h||'?')[0].toUpperCase()}</div><div className="open-table-info"><strong>{String(x.presence.tbl.h||'Host').slice(0,14)}’s table</strong><span><Icon name="users"/>{x.presence.tbl.n} seated  CODE {x.presence.tbl.c}</span></div><button className="icon-join" aria-label="Join table" onClick={()=>joinT(x.presence.tbl.c)}><Icon name="arrow"/></button></div>)}
        </section>
      </main>
      <footer className="home-footer"><span>TABLE TRIVIA</span><span>GOOD ANSWERS. BETTER COMPANY.</span></footer>
    </div>
  }

  const pr=ph==='q'||ph==='v'?BANK[order(gs)[r]]:null
  const mi=Math.max(0,l.findIndex(x=>x.me)),okKey=ph==='q'?g.key:''
  const rank=[...l].sort((a,b)=>(b.p.sc||0)-(a.p.sc||0))
  const status=locked?{t:'Answer locked: '+(locked.n||'Skipped'),c:'var(--ac)'}:pending?{t:'Did you mean '+pending.n+'?',c:'var(--gd)'}:ph==='wait'?{t:g.host?'Press Start when everyone is seated.':'Waiting for the host to start…',c:''}:msg
  const hostName=l.find(x=>x.p.host)?.p.n||'Table host'
  const lobbyStatus=ph==='wait'?(l.length>1?'Ready to play':'Waiting for players'):ph==='cd'?'Game starting':ph==='end'?'Game complete':'In progress'
  const seatPlayers=Array.from({length:MAX_PLAYERS},(_,i)=>i<Math.min(l.length,MAX_PLAYERS)?l[(mi+i)%l.length]:null)

  return <div className={'wrap game-wrap phase-'+ph}>
    <header className="game-header">
      <div className="brandbar game-brand"><div className="brandmark"><Icon name="play"/></div><div><span className="eyebrow">LIVE TRIVIA</span><strong>Table <em>Trivia</em></strong></div></div>
      <div className="room-heading"><span className="eyebrow">{g.practice?'SOLO PRACTICE':'MULTIPLAYER ROOM'}</span><h1>{g.practice?'Practice table':`${hostName}’s table`}</h1></div>
      <div className="room-meta">
        {!g.practice&&<><div className="room-code"><span className="eyebrow">ROOM CODE</span><button onClick={copyCode} aria-label="Copy room code"><strong>{g.code||'----'}</strong><Icon name="copy"/><small>{copyStatus||'COPY'}</small></button></div><div className="meta-divider"/></>}
        <div className="room-count"><span className="eyebrow">PLAYERS</span><strong><Icon name="users"/>{l.length}<small> / {MAX_PLAYERS}</small></strong></div>
        <div className={'status-pill'+(lobbyStatus==='Ready to play'?' ready':'')}><span className={'live-dot'+(lobbyStatus==='Ready to play'||ph==='q'?' on':'')}><Icon name="dot"/></span><span>{lobbyStatus}</span></div>
      </div>
    </header>
    {pr&&<div className="card hud" id="top"><div className="meta"><span>ROUND {r+1}/{N}</span><span>{pr.c}</span></div>
      <div className="row" style={{justifyContent:'space-between',flexWrap:'nowrap'}}><div id="prompt">{pr.p}</div><div id="timer" className={ph==='q'&&(Q-w)<6?'low':''}>{ph==='q'?Math.ceil(Q-w):<Icon name="clock"/>}</div></div>
      <div className="sub">{pr.h}</div><div id="bar"><div id="fill" style={{width:ph==='q'?(Q-w)/Q*100+'%':0}}/></div></div>}
    <div className="table-stage">
      <div id="table"><div className="table-shadow"/><div className="table-rim"/><div id="felt"/>
        <div className="table-mark"><span className="table-mark-icon"><Icon name="play"/></span><span className="table-mark-title">TABLE TRIVIA</span><span className="table-mark-sub">{ph==='cd'?'GET READY':ph==='q'?'ROUND '+(r+1)+'  LOCK IN':ph==='v'?'REVEAL':g.practice?'PRACTICE':'WAITING'}</span></div>
        {seatPlayers.map((x,i)=>{
          const a=Math.PI/2+2*Math.PI*i/MAX_PLAYERS,ok=x&&okKey&&x.p.lk===okKey
          return <div className={'seat'+(x?' occupied':' open-seat')+(x&&x.me?' current-seat':'')} key={x?x.id:'empty-'+i} style={{left:50+39*Math.cos(a)+'%',top:50+32*Math.sin(a)+'%',animationDelay:i*55+'ms'}}>
            {x?<><div className={'avatar'+(x.me?' me':'')+(ok?' ok':'')} style={{'--avatar-color':hue(x.p.n||'?')}}><span>{(x.p.n||'?')[0].toUpperCase()}</span>{x.p.host&&<span className="host-crown"><Icon name="crown"/></span>}<span className={'seat-status'+(ok?' ok':'')}><Icon name={ok?'check':'dot'}/></span></div><b className="seat-name">{x.p.n||'?'}</b><span className="seat-score">{x.me?'YOU  ':''}{x.p.sc||0} PTS</span></>:<><div className="empty-seat"><Icon name="plus"/></div><b className="seat-name">Open seat</b><span className="seat-score">Join</span></>}
          </div>
        })}
      </div>
    </div>
    {ph!=='end'&&<div className="card hud answer-card"><div className="sub status-line" style={{color:status.c}}>{locked?<Icon name="lock"/>:pending?<Icon name="check"/>:ph==='q'?<Icon name="play"/>:<Icon name="clock"/>}{status.t}</div>
      {ph==='q'&&!locked&&!pending&&<div className="row" style={{marginTop:8}}>
        <input autoFocus value={ans} maxLength={40} autoComplete="off" placeholder="Your answer" onChange={e=>setAns(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()}/>
        <button onClick={submit}><Icon name="lock"/> Lock in</button><button className="alt" onClick={()=>lock({n:'',t:''})}>Skip</button></div>}
      {pending&&<div className="row" style={{marginTop:8}}><button onClick={()=>lock(pending)}>Yes, lock it</button><button className="dn" onClick={()=>{setPending(null);setMsg({t:'Try again',c:''})}}>No</button></div>}
    </div>}
    {ph==='v'&&res&&res.map((o,i)=>{
      const a=o.rv&&o.rv.a,t=a&&NM[o.rv.t]
      return <div key={o.x.id} className={'res '+(t||'')} style={{animationDelay:i*.45+'s'}}>
        <div className="a"><b>{(o.x.p.n||'?')+(o.x.me?' (you)':'')}</b><small>{a?(o.shared?'Same answer':'Unique answer +'+UB):'No answer'}</small></div>
        <b>{a||'-'}</b>{t&&<span className={'chip '+t}>{t}</span>}<span className="pts">+{o.pts}</span></div>})}
    {ph==='end'&&<div className="card hud"><h2 className="end-title">{rank[0]&&rank[0].me?<><Icon name="trophy"/> You win</>:'Match over'}</h2>
      {rank.map((x,i)=><div className="tbl-item" key={x.id}><b>#{i+1}  {x.p.n||'?'}{x.me?' (you)':''}</b><span className="pts">{x.p.sc||0} pts</span></div>)}</div>}
    <div className="game-actions">{g.host&&(ph==='wait'||ph==='end')&&<button className="primary-action start-action" disabled={!g.host||!l.length} onClick={start}><Icon name="play"/>{ph==='end'?'Play again':'Start game'}<Icon name="arrow"/></button>}<button className="leave-action" onClick={leave}>Leave table</button></div>
    <footer className="game-footer"><span>TABLE TRIVIA</span><span>{l.length} SEATED  {lobbyStatus.toUpperCase()}</span></footer>
  </div>
}

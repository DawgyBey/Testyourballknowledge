// WebSocket adapter for the table relay server.
export function connect(){return new Promise((res,rej)=>{
 const ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/ws');let id='',rooms={};
 const send=o=>{if(ws.readyState==1)ws.send(JSON.stringify(o))};
 const mk=n=>{let peers=[],hs=[];return{name:n,alive:()=>ws.readyState==1,peers:()=>peers.map(p=>({...p,sameTab:p.peer==id})),
  presence:async patch=>send({t:'pres',room:n,patch}),
  onPeers:f=>{hs.push(f);return()=>{hs=hs.filter(x=>x!=f)}},
  leave:async()=>{send({t:'leave',room:n});delete rooms[n]},
  _set:p=>{peers=p;hs.forEach(f=>f())},
  join:async nm=>{if(rooms[nm])return rooms[nm];const r=mk(nm);rooms[nm]=r;send({t:'join',room:nm});return r}}};
 const lobby=mk('lobby');rooms.lobby=lobby;
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.t=='hello'){id=m.id;send({t:'join',room:'lobby'});res(lobby)}else if(m.t=='peers'&&rooms[m.room])rooms[m.room]._set(m.peers)};
 ws.onerror=()=>rej();ws.onclose=()=>{const n=document.getElementById('net');if(n)n.textContent='Disconnected. Reload to reconnect.'}})}

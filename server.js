// Table Trivia relay server: serves the page and syncs per-room presence over WebSocket.
const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const dist=path.join(__dirname,'dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff'};
const srv=http.createServer((q,s)=>{let u=q.url.split('?')[0].replace(/\.\./g,'');let f=path.join(dist,u==='/'?'index.html':u);
  if(!fs.existsSync(f)||!fs.statSync(f).isFile())f=path.join(dist,'index.html');
  if(!fs.existsSync(f)){s.writeHead(404);return s.end('Run "npm run build" first.')}
  s.writeHead(200,{'Content-Type':(types[path.extname(f)]||'application/octet-stream')+'; charset=utf-8'});s.end(fs.readFileSync(f))});
const wss=new WebSocketServer({server:srv,maxPayload:4096});
const rooms=new Map(),dirty=new Set();let nid=0;
const NAME=/^[a-z0-9][a-z0-9_.-]{0,47}$/;
wss.on('connection',ws=>{
  const c={id:'p'+(++nid),ws,pres:{},rooms:new Set(),msgs:0};
  ws.send(JSON.stringify({t:'hello',id:c.id}));
  const rl=setInterval(()=>c.msgs=0,1000);
  ws.on('message',raw=>{
    if(++c.msgs>60)return;
    let m;try{m=JSON.parse(raw)}catch{return}
    if(typeof m.room!=='string'||!NAME.test(m.room))return;
    if(m.t==='join'){
      if(c.rooms.size>=4&&!c.rooms.has(m.room))return;
      if(!rooms.has(m.room))rooms.set(m.room,new Set());
      rooms.get(m.room).add(c);c.rooms.add(m.room);c.pres[m.room]=c.pres[m.room]||{};dirty.add(m.room);
    }else if(m.t==='pres'&&c.rooms.has(m.room)&&m.patch&&typeof m.patch==='object'){
      const p=Object.assign(c.pres[m.room],m.patch);
      for(const k in p)if(p[k]===null)delete p[k];
      if(JSON.stringify(p).length>2048){c.pres[m.room]={};return}
      dirty.add(m.room);
    }else if(m.t==='leave')drop(c,m.room);
  });
  ws.on('close',()=>{clearInterval(rl);[...c.rooms].forEach(r=>drop(c,r))});
});
function drop(c,r){const s=rooms.get(r);if(!s)return;s.delete(c);c.rooms.delete(r);delete c.pres[r];if(!s.size)rooms.delete(r);else dirty.add(r)}
setInterval(()=>{for(const r of dirty){const s=rooms.get(r);if(!s)continue;
  const m=JSON.stringify({t:'peers',room:r,peers:[...s].map(c=>({peer:c.id,presence:c.pres[r]||{}}))});
  for(const c of s)if(c.ws.readyState===1)c.ws.send(m)}dirty.clear()},100);
srv.listen(process.env.PORT||3000,()=>console.log('Table Trivia on port '+(process.env.PORT||3000)));

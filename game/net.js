// Rooms. The host's device connects to one other racer and to anyone watching. Devices talk straight to each other (WebRTC). A small public service introduces them,
// using a room code, and carries none of the race.
import*as C from'../config.js';import{Desk,knock}from'./line.js';
const PEER=C.PEER,RELAYS=C.RELAYS||[];
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='side-by-side-v5-';
export const RACERS=20;const MAX=26; // people racing, host included, and everyone who can join the host
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
export class Net{
 constructor(on){this.on=on;this.offset=0;this.best=1e9;this.rtt=0;this.state='off';this.seq=0;this.links=[];this.seat=null;this.role=null}
 static ok(){return !/claude/.test(location.hostname)&&!!(window.Peer&&window.RTCPeerConnection)}
 now(){return performance.now()+this.offset} // the host's clock, in ms
 // Move towards the best estimate of the host's clock a little each frame, so nothing on screen jumps
 slew(dt){if(this.set0&&!this.isHost){const e=this.goal-this.offset;this.offset+=Math.max(-dt*8,Math.min(dt*8,e))}}
 get watchers(){return this.links.filter(l=>l.in&&!l.id).length}
 host(){this.isHost=true;this.role='host';const go=n=>{const u=new Uint32Array(5);crypto.getRandomValues(u);this.code=[...u].map(x=>ABC[x%ABC.length]).join('');this.desk?.close();this.desk=RELAYS.length?new Desk(RELAYS,this.code,l=>this.link(l)):null;if(this.desk)this.desk.ready=()=>setTimeout(()=>{if(this.state==='starting')this.set('waiting')},3000);
  this.open(PRE+this.code,p=>{if(this.state==='starting')this.set('waiting');p.on('connection',c=>this.link(c))},e=>{if(e.type==='unavailable-id'&&this.state==='starting'&&n<4){this.peer.destroy();go(n+1);return true}if(this.state!=='starting')return true;if(!this.desk)return false;setTimeout(()=>{if(this.state!=='starting')return;this.desk?.up?this.set('waiting'):this.fail("Can't reach the matching service. Check your internet connection.")},6000);return true})};go(0)}
 // Two ways in. First straight to the host's device; if that isn't open within a few seconds, through the public service as well
 join(code,role='race'){this.isHost=false;this.code=cleanCode(code);const t0=performance.now();let nobody=0;
  const ask=()=>{const p=this.peer;if(this.state!=='joining'||!p?.open)return;clearTimeout(this.timer);for(const l of this.links.filter(l=>!l.c.slow)){this.links=this.links.filter(x=>x!==l);try{l.c.close()}catch(e){}}try{this.link(p.connect(PRE+this.code,{reliable:false,serialization:'json',metadata:{role}}))}catch(e){}this.timer=setTimeout(ask,8000)};this.ask=ask;
  this.open(undefined,ask,e=>{if(this.state!=='joining')return true;if(e.type==='peer-unavailable'){nobody++;clearTimeout(this.timer);this.timer=setTimeout(ask,2000)}return true});if(this.state==='starting')this.set('joining');
  this.watchdog=setInterval(()=>{if(this.state!=='joining'){clearInterval(this.watchdog);return}const t=performance.now()-t0;if(t>(nobody?1500:4000)&&!this.unknock&&RELAYS.length){this.unknock=knock(RELAYS,this.code,role,l=>this.link(l));this.on.status?.('joining')}if(t>(nobody>2?18000:38000)||!RELAYS.length&&nobody>4)this.fail(nobody>2?'No room with that code. Check the code, and that the host still has the room open.':"Couldn't reach the host. Ask them to keep the game open on screen, then try again.")},500)}
 open(id,ready,err){this.set('starting');let p;try{p=this.peer=new window.Peer(id,PEER)}catch(e){this.fail("This browser can't connect to another device.");return}let was=false;p.on('open',()=>{this.up=true;this.fresh=performance.now();if(was){if(!this.isHost)ready(p);return}was=true;ready(p)});p.on('error',e=>{if(err&&err(e))return;if(this.state==='linked'||this.isHost&&was)return;this.fail({'peer-unavailable':'No room with that code. Check the code, and that your friend still has the room open.','network':"Can't reach the matching service. Check your internet connection.",'server-error':"Can't reach the matching service. Check your internet connection.",'socket-error':"Can't reach the matching service. Check your internet connection."}[e.type]||'The connection failed. Try again.')});p.on('disconnected',()=>{const quick=this.now1;this.now1=false;if(!p.destroyed&&this.state!=='off')setTimeout(()=>{try{!p.destroyed&&p.disconnected&&p.reconnect()}catch(e){}},quick?0:1500)})}
 link(c){const l={c,in:false,got:-1,last:performance.now()};this.links.push(l);const gone=()=>this.gone(l);
  c.on('open',()=>{l.last=performance.now();if(this.isHost){if(this.links.length>MAX){c.send({k:'full'});setTimeout(()=>{try{c.close()}catch(e){}},500);return}
    l.in=true;let id=0;if(c.metadata?.role!=='watch')for(let k=1;k<RACERS;k++)if(!this.links.some(x=>x.id===k)){id=k;break}l.id=id;this.to(l,{k:'role',role:id?'race':'watch',id,asked:c.metadata?.role!=='watch'});this.on.join?.(l)}
   for(let i=0;i<6;i++)setTimeout(()=>this.ping(l),i*150)});
  c.on('data',d=>this.take(l,d));c.on('close',gone);c.on('error',gone);
  if(!this.beat)this.tend()}
 tend(){this.beat=setInterval(()=>{const t=performance.now();if(this.isHost&&t-(this.fresh||t)>40000)this.renew();for(const x of[...this.links]){if(x.in)this.ping(x);if(t-x.last>(x.in?15000:20000))this.gone(x)}},1000)}
 gone(l){if(!this.links.includes(l))return;this.links=this.links.filter(x=>x!==l);try{l.c.close()}catch(e){}
  if(this.isHost){if(l.in)this.on.part?.(l)}
  else if(this.state==='linked'){if(l!==this.seat)return;this.on.lost?.();this.stop();this.set('off')}else if(this.state==='joining'&&this.ask){clearTimeout(this.timer);this.timer=setTimeout(this.ask,1500)}}
 // The line to the matching service can die silently while a phone sleeps or shows another app. Open it again, so others can still get in
 renew(back){if(back)this.desk?.check();const p=this.peer;if(!p||p.destroyed||!this.isHost||!this.up)return;this.fresh=performance.now();try{if(!p.disconnected){this.now1=true;p.disconnect()}else p.reconnect()}catch(e){}}
 ping(l){this.to(l,{k:'ping',t:performance.now()})}
 take(l,d){if(!d||typeof d!=='object')return;l.last=performance.now();const main=!this.isHost||l.id>0;
  if(d.k==='ping'){if(Number.isFinite(d.t))this.to(l,{k:'pong',t:d.t,h:performance.now()})}
  else if(d.k==='pong'){const r=performance.now()-d.t;if(main&&r>=0&&Number.isFinite(d.h)){this.rtt=this.rtt?this.rtt*.8+r*.2:r;if(!this.isHost){const S=this.samples=this.samples||[];S.push([r,d.h+r/2-performance.now()]);if(S.length>12)S.shift();this.goal=S.reduce((a,b)=>b[0]<a[0]?b:a)[1];if(!this.set0||Math.abs(this.goal-this.offset)>250){this.offset=this.goal;if(S.length>5)this.set0=true}}}}
  else if(d.k==='role'&&!this.isHost){if(this.state==='linked'){try{l.c.close()}catch(e){}return}clearTimeout(this.timer);l.in=true;this.seat=l;for(const x of[...this.links])if(x!==l){this.links=this.links.filter(y=>y!==x);try{x.c.close()}catch(e){}}this.unknock?.();this.role=d.role==='watch'?'watch':'race';this.id=d.id|0;this.set('linked');this.on.open?.(!!d.asked)}
  else if(d.k==='bye')this.gone(l)
  else if(!main)return; // people watching have no say in the race
  else if(d.k==='s'){if(!(d.n>l.got))return;l.got=d.n;this.on.state?.(d.d,l.id)}
  else if(d.k==='w'&&!this.isHost){if(Array.isArray(d.s))for(let i=0;i<d.s.length;i+=2)this.on.state?.(d.s[i+1],d.s[i]|0)}
  else this.on.msg?.(d,l.id)}
 to(l,o){try{if(l?.c.open)l.c.send(o)}catch(e){}}
 send(o){this.to(this.seat,o)} // from a guest to the host
 all(o,but){if(this.isHost)for(const l of this.links)if(l.in&&l!==but&&!(but>0&&l.id===but))this.to(l,o)} // from the host to everyone
 sendState(d){this.to2(this.seat,{k:'s',n:++this.seq,d})}
 // The host passes on every car's newest state in one message, so a full field stays light
 relay(list){for(const l of this.links)if(l.in){const m=l.pend||(l.pend=new Map());for(const[id,d]of list)if(id!==l.id||!l.id)m.set(id,d);if(m.size&&this.to2(l,{k:'w',s:[...m].flat()}))m.clear()}}
 to2(l,o){if(l?.c.slow){const t=performance.now();if(t-(l.sent||0)<95)return false;l.sent=t}if(l?.c.open&&(l.c.dataChannel?.bufferedAmount||0)<=30000){this.to(l,o);return true}return false}
 set(s,m){this.state=s;if(s==='waiting'&&this.isHost&&!this.beat)this.tend();this.on.status?.(s,m)}
 stop(){clearTimeout(this.timer);clearInterval(this.watchdog);clearInterval(this.beat);this.unknock?.();this.unknock=null;for(const l of this.links)if(l.c.slow)try{l.c.close()}catch(e){}const k=this.desk;this.desk=null;setTimeout(()=>k?.close(),300);this.beat=null;const p=this.peer;this.peer=null;this.links=[];this.seat=null;setTimeout(()=>p?.destroy(),200)}
 fail(m){this.stop();this.set('failed',m)}
 leave(){this.state='off';for(const l of this.links)this.to(l,{k:'bye'});this.stop();this.offset=0}
}
// A car's state in 64 bytes: clock, place, attitude, speeds, wheels, slip, engine. Sent as text
export const rate=n=>n<=4?30:n<=8?20:n<=12?15:12; // messages a second for a field of n
const I16=(v,k)=>Math.max(-32767,Math.min(32767,Math.round(v*k)))||0,I8=(v,k)=>Math.max(-127,Math.min(127,Math.round(v*k)))||0,U8=(v,k)=>Math.max(0,Math.min(255,Math.round(v*k)))||0;
export function pack(t,c){const b=new Uint8Array(64),d=new DataView(b.buffer);let o=0;const f=v=>{d.setFloat32(o,v);o+=4},s=(v,k)=>{d.setInt16(o,I16(v,k));o+=2},i=(v,k)=>d.setInt8(o++,I8(v,k)),u=(v,k)=>d.setUint8(o++,U8(v,k));d.setFloat64(0,t);o=8;c.pos.forEach(f);c.q.forEach(x=>s(x,32000));c.vel.forEach(x=>s(x,150));s(c.yaw,1500);c.corners.forEach(k=>i(k.q,600));i(c.wheels?.[0].toe||0,140);i(c.wheels?.[1].toe||0,140);c.w.forEach(x=>s(x,20));c.tyres.forEach(y=>u(y.out.slide||0,8));c.tyres.forEach(y=>u(y.out.heat||0,1/800));d.setUint16(o,Math.min(65535,Math.max(0,c.engine.rpm))|0);o+=2;u(c.engine.load||0,250);u(c.input.brake||0,250);i(c.box.gear,1);u((c.hit>0?1:0)|(c.nos?2:0)|(c.turbo>0?4:0)|(c.guard?8:0)|(c.popping?16:0),1);return btoa(String.fromCharCode(...b))}
export function unpack(x){if(typeof x!=='string'||x.length!==88)return null;let z;try{z=atob(x)}catch(e){return null}if(z.length!==64)return null;const b=new Uint8Array(64);for(let i=0;i<64;i++)b[i]=z.charCodeAt(i);const d=new DataView(b.buffer),a=[d.getFloat64(0)];let o=8;const s=k=>{a.push(d.getInt16(o)/k);o+=2},i=k=>a.push(d.getInt8(o++)/k),u=k=>a.push(d.getUint8(o++)/k);for(let k=0;k<3;k++){a.push(d.getFloat32(o));o+=4}for(let k=0;k<4;k++)s(32000);for(let k=0;k<3;k++)s(150);s(1500);for(let k=0;k<4;k++)i(600);i(140);i(140);for(let k=0;k<4;k++)s(20);for(let k=0;k<4;k++)u(8);for(let k=0;k<4;k++)u(1/800);a.push(d.getUint16(o));o+=2;u(250);u(250);i(1);u(1);return a.every(Number.isFinite)&&Math.abs(a[1])<5e4&&Math.abs(a[2])<5e3&&Math.abs(a[3])<5e4?a:null}
// Another car, drawn a moment behind so it moves smoothly. The delay follows how unevenly the messages arrive
const lerp=(a,b,f)=>a+(b-a)*f;
export class Rival{
 constructor(){this.b=[];this.delay=130;this.late=[];this.shown=null;this.last=0}
 push(d,now){const b=this.b,n=b.length;if(n&&d[0]<=b[n-1][0])return;b.push(d);if(n>40)b.shift();if(now!==undefined){const L=this.late;L.push(now-d[0]+(n?Math.min(250,d[0]-b[b.length-2][0]):60));if(L.length>45)L.shift();const S=[...L].sort((x,y)=>x-y),w=Math.max(50,Math.min(700,S[Math.floor((S.length-1)*.96)]+10));this.want=w;if(L.length<6)this.delay=Math.max(w,90)}}
 // The state at time t, from the two messages on either side of it, or carried on from the last one
 at(t){const b=this.b;if(!b.length)return null;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],c=b[i+1];if(!c||t<a[0]){const dt=Math.min(.35,Math.max(0,(t-a[0])/1000)),o=a.slice();o[1]+=a[8]*dt;o[2]+=a[9]*dt*(dt<.12?1:0);o[3]+=a[10]*dt;const h=a[11]*dt/2,[x,y,z,w]=[a[4],a[5],a[6],a[7]],s=Math.sin(h),k=Math.cos(h);o[4]=x*k+z*s;o[5]=y*k+w*s;o[6]=z*k-x*s;o[7]=w*k-y*s;return o}
  const T=(c[0]-a[0])/1000,f=Math.max(0,Math.min(1,(t-a[0])/(c[0]-a[0]))),dot=a[4]*c[4]+a[5]*c[5]+a[6]*c[6]+a[7]*c[7],sg=dot<0?-1:1,o=a.map((x,j)=>lerp(x,c[j],f));
  if(T<.5){const f2=f*f,f3=f2*f;for(let j=1;j<4;j++)o[j]=(2*f3-3*f2+1)*a[j]+(f3-2*f2+f)*T*a[j+7]+(3*f2-2*f3)*c[j]+(f3-f2)*T*c[j+7]} // follow the speeds as well as the places
  for(let j=4;j<8;j++)o[j]=a[j]*(1-f)+c[j]*f*sg;const m=Math.hypot(o[4],o[5],o[6],o[7])||1;for(let j=4;j<8;j++)o[j]/=m;return o}
 // What to draw at the shared time t. Any correction is eased in over a few frames instead of jumping
 view(t){const dt=Math.max(0,Math.min(.25,(t-this.last)/1000));this.last=t;if(this.want)this.delay+=Math.max(-dt*25,Math.min(dt*80,this.want-this.delay));const o=this.at(t-this.delay);if(!o)return null;const p=this.shown;if(p&&dt>0){const k=Math.exp(-dt*9);let e=[0,1,2].map(j=>p[j+1]+o[j+8]*dt-o[j+1]);if(Math.hypot(...e)<12)for(let j=0;j<3;j++)o[j+1]+=e[j]*k;const s=o[4]*p[4]+o[5]*p[5]+o[6]*p[6]+o[7]*p[7]<0?-1:1,r=Math.exp(-dt*22);let m=0;for(let j=4;j<8;j++){o[j]=lerp(o[j],p[j]*s,r);m+=o[j]*o[j]}m=Math.sqrt(m)||1;for(let j=4;j<8;j++)o[j]/=m}else if(p)return p;return this.shown=o}
 fresh(t){return this.b.length>0&&t-this.b[this.b.length-1][0]<8000}
}

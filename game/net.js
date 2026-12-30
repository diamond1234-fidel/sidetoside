// Rooms. The host's device connects to one other racer and to anyone watching. Devices talk straight to each other (WebRTC). A small public service introduces them,
// using a room code, and carries none of the race.
import{PEER}from'../config.js';
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='side-by-side-v2-';
const MAX=8; // people in a room besides the host
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
export class Net{
 constructor(on){this.on=on;this.offset=0;this.best=1e9;this.rtt=0;this.state='off';this.seq=0;this.links=[];this.seat=null;this.role=null}
 static ok(){return !/claude/.test(location.hostname)&&!!(window.Peer&&window.RTCPeerConnection)}
 now(){return performance.now()+this.offset} // the host's clock, in ms
 get watchers(){return this.links.filter(l=>l!==this.seat&&l.in).length}
 host(){this.isHost=true;this.role='host';const go=n=>{const u=new Uint32Array(5);crypto.getRandomValues(u);this.code=[...u].map(x=>ABC[x%ABC.length]).join('');this.open(PRE+this.code,p=>{this.set('waiting');p.on('connection',c=>this.link(c))},e=>{if(e.type==='unavailable-id'&&this.state==='starting'&&n<4){this.peer.destroy();go(n+1);return true}})};go(0)}
 join(code,role='race'){this.isHost=false;this.code=cleanCode(code);this.open(undefined,p=>{this.set('joining');this.n=0;
  // A phone that was asleep or in another app can take a few seconds to answer, so keep asking
  const ask=()=>{if(this.state!=='joining'||this.peer!==p)return;clearTimeout(this.timer);const old=this.links;this.links=[];for(const l of old)try{l.c.close()}catch(e){}if(this.n++>=5){this.fail(this.nobody?'No room with that code. Check the code, and that your friend still has the room open.':"Couldn't reach the host's phone. Ask them to keep the game open on screen, then try again. If it still fails, get on the same Wi-Fi.");return}
   if(p.disconnected&&!p.destroyed)try{p.reconnect()}catch(e){}
   try{this.link(p.connect(PRE+this.code,{reliable:false,serialization:'json',metadata:{role}}))}catch(e){}this.timer=setTimeout(ask,this.n>2?9000:6000)};this.ask=ask;ask()},e=>{if(e.type==='peer-unavailable'&&this.state==='joining'){this.nobody=true;clearTimeout(this.timer);this.timer=setTimeout(this.ask,1500);return true}return this.state==='joining'&&/network|server-error|socket/.test(e.type)})}
 open(id,ready,err){this.set('starting');let p;try{p=this.peer=new window.Peer(id,PEER)}catch(e){this.fail("This browser can't connect to another device.");return}let was=false;p.on('open',()=>{this.up=true;this.fresh=performance.now();if(was)return;was=true;ready(p)});p.on('error',e=>{if(err&&err(e))return;if(this.state==='linked'||this.isHost&&was)return;this.fail({'peer-unavailable':'No room with that code. Check the code, and that your friend still has the room open.','network':"Can't reach the matching service. Check your internet connection.",'server-error':"Can't reach the matching service. Check your internet connection.",'socket-error':"Can't reach the matching service. Check your internet connection."}[e.type]||'The connection failed. Try again.')});p.on('disconnected',()=>{const quick=this.now1;this.now1=false;if(!p.destroyed&&this.state!=='off')setTimeout(()=>{try{!p.destroyed&&p.disconnected&&p.reconnect()}catch(e){}},quick?0:1500)})}
 link(c){const l={c,in:false,got:-1,last:performance.now()};this.links.push(l);const gone=()=>this.gone(l);
  c.on('open',()=>{l.last=performance.now();if(this.isHost){if(this.links.length>MAX){c.send({k:'full'});setTimeout(()=>{try{c.close()}catch(e){}},500);return}
    l.in=true;const race=c.metadata?.role!=='watch'&&!this.seat;if(race)this.seat=l;this.to(l,{k:'role',role:race?'race':'watch',asked:c.metadata?.role!=='watch'});if(race){this.set('linked');this.on.open?.()}else this.on.watcher?.(l)}
   for(let i=0;i<6;i++)setTimeout(()=>this.ping(l),i*150)});
  c.on('data',d=>this.take(l,d));c.on('close',gone);c.on('error',gone);
  if(!this.beat)this.tend()}
 tend(){this.beat=setInterval(()=>{const t=performance.now();if(this.isHost&&t-(this.fresh||t)>40000)this.renew();for(const x of[...this.links]){if(x.in)this.ping(x);if(t-x.last>(x.in?6000:20000))this.gone(x)}},1000)}
 gone(l){if(!this.links.includes(l))return;this.links=this.links.filter(x=>x!==l);try{l.c.close()}catch(e){}
  if(this.isHost){if(this.seat===l){this.seat=null;this.on.lost?.();this.set('waiting')}else if(l.in)this.on.unwatch?.(l)}
  else if(this.state==='linked'){this.on.lost?.();this.stop();this.set('off')}else if(this.state==='joining'&&this.ask){clearTimeout(this.timer);this.timer=setTimeout(this.ask,1200)}}
 // The line to the matching service can die silently while a phone sleeps or shows another app. Open it again, so others can still get in
 renew(){const p=this.peer;if(!p||p.destroyed||!this.isHost||!this.up)return;this.fresh=performance.now();try{if(!p.disconnected){this.now1=true;p.disconnect()}else p.reconnect()}catch(e){}}
 ping(l){this.to(l,{k:'ping',t:performance.now()})}
 take(l,d){if(!d||typeof d!=='object')return;l.last=performance.now();const main=!this.isHost||l===this.seat;
  if(d.k==='ping'){if(Number.isFinite(d.t))this.to(l,{k:'pong',t:d.t,h:performance.now()})}
  else if(d.k==='pong'){const r=performance.now()-d.t;if(main&&r>=0&&Number.isFinite(d.h)){this.rtt=this.rtt?this.rtt*.8+r*.2:r;if(!this.isHost&&r<this.best+2){this.best=Math.min(this.best,r);this.offset=d.h+r/2-performance.now()}this.best+=.5}}
  else if(d.k==='role'&&!this.isHost){clearTimeout(this.timer);l.in=true;this.seat=l;this.role=d.role==='watch'?'watch':'race';this.set('linked');this.on.open?.(!!d.asked)}
  else if(d.k==='bye')this.gone(l)
  else if(!main)return; // people watching have no say in the race
  else if(d.k==='s'){if(!(d.n>l.got))return;l.got=d.n;if(okState(d.d))this.on.state?.(d.d)}
  else this.on.msg?.(d)}
 to(l,o){try{if(l?.c.open)l.c.send(o)}catch(e){}}
 send(o){this.to(this.seat,o)} // to the other racer, or from a guest to the host
 cast(o,light){if(!this.isHost)return;for(const l of this.links)if(l.in&&l!==this.seat&&!(light&&(l.c.dataChannel?.bufferedAmount||0)>20000))this.to(l,o)} // to everyone watching
 sendState(a){const l=this.seat;if(l?.c.open&&(l.c.dataChannel?.bufferedAmount||0)<=20000)this.to(l,{k:'s',n:++this.seq,d:a});this.cast({k:'w',i:0,d:a},true)}
 set(s,m){this.state=s;if(s==='waiting'&&this.isHost&&!this.beat)this.tend();this.on.status?.(s,m)}
 stop(){clearTimeout(this.timer);clearInterval(this.beat);this.beat=null;const p=this.peer;this.peer=null;this.links=[];this.seat=null;setTimeout(()=>p?.destroy(),200)}
 fail(m){this.stop();this.set('failed',m)}
 leave(){this.state='off';for(const l of this.links)this.to(l,{k:'bye'});this.stop();this.offset=0}
}
export const okState=d=>Array.isArray(d)&&d.length===35&&d.every(Number.isFinite);
// Your friend's car, drawn a moment behind so it moves smoothly
const r3=x=>Math.round(x*1000)/1000,r4=x=>Math.round(x*1e4)/1e4;
export const pack=(t,c)=>[Math.round(t*10)/10,...c.pos.map(r3),...c.q.map(r4),...c.vel.map(r3),r4(c.yaw),...c.corners.map(k=>r3(k.q)),r4(c.wheels?.[0].toe||0),r4(c.wheels?.[1].toe||0),...c.w.map(x=>Math.round(x*10)/10),...c.tyres.map(y=>r3(Math.min(30,y.out.slide||0))),...c.tyres.map(y=>Math.round(Math.min(2e5,y.out.heat||0))),Math.round(c.engine.rpm),r3(c.engine.load||0),r3(c.input.brake),c.box.gear,c.hit>0?1:0];
export class Rival{
 constructor(){this.b=[];this.spin=[0,0,0,0];this.delay=110}
 push(d){const b=this.b;if(b.length&&d[0]<=b[b.length-1][0])return;b.push(d);if(b.length>40)b.shift()}
 at(t){const b=this.b;if(!b.length)return null;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],c=b[i+1];if(!c){const dt=Math.min(.25,Math.max(0,(t-a[0])/1000)),o=a.slice();o[1]+=a[8]*dt;o[2]+=a[9]*dt*(dt<.12?1:0);o[3]+=a[10]*dt;const h=a[11]*dt/2,[x,y,z,w]=[a[4],a[5],a[6],a[7]],s=Math.sin(h),k=Math.cos(h);o[4]=x*k+z*s;o[5]=y*k+w*s;o[6]=z*k-x*s;o[7]=w*k-y*s;return o}
  const f=Math.max(0,Math.min(1,(t-a[0])/(c[0]-a[0]))),dot=a[4]*c[4]+a[5]*c[5]+a[6]*c[6]+a[7]*c[7],sg=dot<0?-1:1,o=a.map((x,j)=>x+(c[j]-x)*f);for(let j=4;j<8;j++)o[j]=a[j]*(1-f)+c[j]*f*sg;const m=Math.hypot(o[4],o[5],o[6],o[7])||1;for(let j=4;j<8;j++)o[j]/=m;return o}
 fresh(t){return this.b.length>0&&t-this.b[this.b.length-1][0]<2500}
}

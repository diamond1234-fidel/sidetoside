// Racing a friend. The two devices talk straight to each other (WebRTC). A small public service introduces them,
// using a room code, and carries none of the race.
import{PEER}from'../config.js';
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='two-lane-duel-v1-';
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
export class Net{
 constructor(on){this.on=on;this.offset=0;this.best=1e9;this.rtt=0;this.state='off';this.last=0;this.seq=0;this.got=-1}
 static ok(){return !/claude/.test(location.hostname)&&!!(window.Peer&&window.RTCPeerConnection)}
 now(){return performance.now()+this.offset} // the host's clock, in ms
 host(){this.isHost=true;const go=n=>{const u=new Uint32Array(5);crypto.getRandomValues(u);this.code=[...u].map(x=>ABC[x%ABC.length]).join('');this.open(PRE+this.code,p=>{this.set('waiting');p.on('connection',c=>{if(this.conn&&this.conn.open){c.on('open',()=>{c.send({k:'full'});setTimeout(()=>c.close(),500)});return}this.link(c)})},e=>{if(e.type==='unavailable-id'&&n<4){this.peer.destroy();go(n+1);return true}})};go(0)}
 join(code){this.isHost=false;this.code=cleanCode(code);this.open(undefined,p=>{this.set('joining');this.link(p.connect(PRE+this.code,{reliable:false,serialization:'json'}));this.timer=setTimeout(()=>{if(this.state==='joining')this.fail("Couldn't reach your friend's phone. Put both phones on the same Wi-Fi and try again.")},15000)})}
 open(id,ready,err){this.set('starting');let p;try{p=this.peer=new window.Peer(id,PEER)}catch(e){this.fail("This browser can't connect to another device.");return}p.on('open',()=>ready(p));p.on('error',e=>{if(err&&err(e))return;if(this.conn?.open)return;this.fail({'peer-unavailable':'No room with that code. Check the code, and that your friend still has the room open.','network':"Can't reach the matching service. Check your internet connection.",'server-error':"Can't reach the matching service. Check your internet connection.",'socket-error':"Can't reach the matching service. Check your internet connection."}[e.type]||'The connection failed. Try again.')});p.on('disconnected',()=>{if(!p.destroyed&&this.state!=='off')setTimeout(()=>{try{!p.destroyed&&p.disconnected&&p.reconnect()}catch(e){}},1500)})}
 link(c){this.conn=c;c.on('open',()=>{clearTimeout(this.timer);this.last=performance.now();this.got=-1;this.best=1e9;this.set('linked');for(let i=0;i<6;i++)setTimeout(()=>this.ping(),i*150);clearInterval(this.beat);this.beat=setInterval(()=>{this.ping();if(performance.now()-this.last>6000)this.drop()},1000);this.on.open?.()});c.on('data',d=>this.take(d));c.on('close',()=>{if(this.conn===c)this.drop()});c.on('error',()=>{if(this.conn===c)this.drop()})}
 drop(){if(this.state!=='linked')return;clearInterval(this.beat);const c=this.conn;this.conn=null;try{c.close()}catch(e){}this.on.lost?.();if(this.isHost)this.set('waiting');else{this.set('off');this.peer?.destroy()}}
 ping(){this.send({k:'ping',t:performance.now()})}
 take(d){if(!d||typeof d!=='object')return;this.last=performance.now();if(d.k==='ping'){if(Number.isFinite(d.t))this.send({k:'pong',t:d.t,h:performance.now()})}
  else if(d.k==='pong'){const r=performance.now()-d.t;if(r>=0&&Number.isFinite(d.h)){this.rtt=this.rtt?this.rtt*.8+r*.2:r;if(!this.isHost&&r<this.best+2){this.best=Math.min(this.best,r);this.offset=d.h+r/2-performance.now()}this.best+=.5}}
  else if(d.k==='s'){if(!(d.n>this.got))return;this.got=d.n;if(Array.isArray(d.d)&&d.d.length===35&&d.d.every(Number.isFinite))this.on.state?.(d.d)}
  else this.on.msg?.(d)}
 send(o){try{if(this.conn?.open)this.conn.send(o)}catch(e){}}
 sendState(a){const c=this.conn;if(!c?.open)return;if((c.dataChannel?.bufferedAmount||0)>20000)return;this.send({k:'s',n:++this.seq,d:a})}
 set(s,m){this.state=s;this.on.status?.(s,m)}
 fail(m){clearTimeout(this.timer);clearInterval(this.beat);this.peer?.destroy();this.conn=null;this.set('failed',m)}
 leave(){clearTimeout(this.timer);clearInterval(this.beat);this.send({k:'bye'});const p=this.peer;this.peer=null;this.conn=null;this.state='off';setTimeout(()=>p?.destroy(),200);this.offset=0;this.set('off')}
}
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

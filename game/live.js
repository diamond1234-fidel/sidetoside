// The connection to the race server. If it drops, it comes back by itself to the same seat, and the race carries on.
// Vercel closes every line after five minutes, so well before that the game opens a second line and moves over to it without a gap.
// Vercel can also run several copies of the server, and only one has your room. A line that reaches the wrong copy is dropped and tried again.
const MOVE=200000,LOOKS=10;
import*as C from'../config.js';import{VERSION}from'./version.js';import{cleanCode}from'./net.js';
const base=()=>String(C.SERVER||'').trim().replace(/\/+$/,'');
export const hasServer=()=>/^(https?|wss?):\/\/./.test(base())&&!/claude/.test(location.hostname);
const ws=()=>base().replace(/^http/,'ws'),web=()=>base().replace(/^ws/,'http');
export async function openRooms(){try{const r=await fetch(web()+'/rooms',{signal:AbortSignal.timeout?.(9000)});const l=await r.json();return Array.isArray(l)?l.slice(0,50):[]}catch(e){return null}}
let token='';try{token=sessionStorage.getItem('sbs-seat')||''}catch(e){}if(!token){token=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');try{sessionStorage.setItem('sbs-seat',token)}catch(e){}}
// The room this phone was last in, so it can go back to the same seat after a reload or a crash
const last=()=>{try{const l=JSON.parse(localStorage.getItem('sbs-last'));return l&&Date.now()-l.t<20*60000?l:null}catch(e){return null}},keepLast=(code)=>{try{localStorage.setItem('sbs-last',JSON.stringify({code,token,t:Date.now()}));sessionStorage.setItem('sbs-in',code)}catch(e){}},dropLast=()=>{try{localStorage.removeItem('sbs-last');sessionStorage.removeItem('sbs-in')}catch(e){}};
export const cameFrom=()=>{const l=last();let here='';try{here=sessionStorage.getItem('sbs-in')||''}catch(e){}return l?{code:l.code,reload:here===l.code}:null};
export class Live{
 constructor(on){this.on=on;this.live=true;this.isHost=false;this.state='off';this.role=null;this.id=-1;this.boss=false;this.bossId=-1;this.offset=0;this.rtt=0;this.samples=[];this.tries=0}
 now(){return performance.now()+this.offset}
 slew(dt){if(this.set0){const e=this.goal-this.offset;this.offset+=Math.max(-dt*8,Math.min(dt*8,e))}}
 host(){this.make=true;this.want='race';this.set('starting');this.open()}
 join(code,role='race'){this.make=false;this.code=cleanCode(code);const l=last();if(l&&l.code===this.code&&Date.now()-l.t>2500&&!this.on.token){token=l.token;try{sessionStorage.setItem('sbs-seat',token)}catch(e){}}this.want=role;this.set('joining');this.open()}
 open(){clearTimeout(this.again);if(this.state==='off')return;const w=this.w=new WebSocket(ws());this.heard=performance.now();this.since=this.since||this.heard;
  w.onopen=()=>{if(w!==this.w)return;this.heard=performance.now();this.put(this.hi(this.was&&this.miss>=LOOKS))};
  this.hook(w);
  if(!this.beat)this.beat=setInterval(()=>{const t=performance.now();if(this.w?.readyState===1){if(this.state==='linked'){if(!this.on.token&&this.role==='race')keepLast(this.code);this.put({k:'ping',t});if(t-this.born>MOVE&&t-(this.tried||0)>4000){this.tried=t;this.move()}}if(t-this.heard>2200&&this.state==='linked'&&t-(this.tried||0)>3000){this.tried=t;this.move()}/* a second line beside the silent one: whichever answers first is used */if(t-this.heard>7000)this.kick()}else if(this.w?.readyState===0&&t-this.heard>(this.was?8000:70000))this.kick();if(this.state!=='linked'&&t-this.since>6000)this.on.status?.(this.state)},1000)}
 hook(w){w.onmessage=e=>{if(w!==this.w)return;this.heard=performance.now();let d;try{d=JSON.parse(e.data)}catch(_){return}this.take(d)};w.onclose=e=>{if(w!==this.w)return;if(this.next){this.w=null;return}if(e.code===4001){this.end('You opened this game in another tab, so this one left the room.');return}if(e.code===4002){dropLast();this.end('The host removed you from the room.');return}this.retry()};w.onerror=()=>{}}
 hi(revive){const i=this.on.hello?.()||{};return{k:'hi',make:this.make&&!this.was,code:this.code,revive,role:this.role==='watch'?'watch':this.want,token:this.on.token||token,uid:this.on.token?undefined:i.uid,cap:5,ver:VERSION,id:this.id,prog:i.prog,lap:i.lap,gen:this.gen,v:this.bv,boss:this.boss,own:this.own,me:i.me,cfg:i.cfg,board:i.board,run:revive?i.run:null,seats:revive?i.seats:null}}
 // Move to a fresh line while the old one still works
 move(){if(this.next||this.state!=='linked')return;const w=this.next=new WebSocket(ws()),stop=()=>{if(this.next===w)this.next=null;w.onopen=w.onmessage=w.onclose=null;try{w.close()}catch(e){}if(!this.w)this.retry()},late=setTimeout(stop,9000);
  w.onopen=()=>w.send(JSON.stringify(this.hi(false)));w.onclose=()=>{clearTimeout(late);stop()};
  w.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(_){return}if(d.k!=='role'){clearTimeout(late);stop();return}clearTimeout(late);clearTimeout(this.again);if(this.state==='off'){stop();return}const old=this.w;this.next=null;this.w=w;this.hook(w);if(old){old.onclose=old.onmessage=old.onopen=null;try{old.close()}catch(_){}}this.heard=this.born=performance.now();this.moved=true;this.take(d)}}
 // Give up on a silent line and dial again
 kick(){const w=this.w;this.w=null;const x=this.next;this.next=null;if(x){x.onopen=x.onmessage=x.onclose=null;try{x.close()}catch(e){}}if(w){w.onclose=w.onmessage=w.onopen=null;try{w.close()}catch(e){}}this.retry()}
 retry(){if(this.state==='off')return;if(this.was&&!this.gap){this.gap=performance.now();this.on.gap?.(true)}const t=performance.now();if(this.was?t-this.gap>90000:t-this.since>100000){this.end(this.was?'The connection was lost. Join again with the same code.':"Can't reach the race server. Check your internet connection, and that the server is running.");return}clearTimeout(this.again);this.again=setTimeout(()=>this.open(),Math.min(4000,250*2**Math.min(5,this.tries++)))}
 renew(){if(this.state==='off')return;if(this.gap)this.gap=performance.now();if(this.w?.readyState===0&&performance.now()-this.heard<4000)return;if(this.w?.readyState!==1){this.tries=0;this.kick();return}const h=this.heard;this.put({k:'ping',t:performance.now()});setTimeout(()=>{if(this.heard===h&&this.w?.readyState===1)this.kick()},2500)}
 get slowStart(){return this.state!=='linked'&&performance.now()-this.since>5000}
 take(d){if(!d||typeof d!=='object')return;
  if(d.k==='pong'){const r=performance.now()-d.t;if(r>=0&&Number.isFinite(d.h)){this.rtt=this.rtt?this.rtt*.8+r*.2:r;const S=this.samples,o=d.h+r/2-performance.now();/* the phone slept and its clock stood still: what was measured before is worthless */if(S.length&&Math.abs(o-S[S.length-1][1])>r/2+S[S.length-1][0]/2+400)S.length=0;S.push([r,o]);if(S.length>12)S.shift();this.goal=S.reduce((a,b)=>b[0]<a[0]?b:a)[1];if(!this.set0||Math.abs(this.goal-this.offset)>250){this.offset=this.goal;if(S.length>4)this.set0=true}}}
  else if(d.k==='w'){if(Array.isArray(d.s))for(let i=0;i<d.s.length;i+=2)this.on.state?.(d.s[i+1],d.s[i]|0)}
  else if(d.k==='role'){const back=this.was,moved=this.moved;this.moved=false;if(!moved)this.born=performance.now();this.miss=0;this.role=d.role==='watch'?'watch':'race';this.id=d.id|0;this.code=d.code;this.gen=d.gen;this.own=!!d.own;this.can=d.can|0;this.seat={prog:d.prog||0,lap:d.lap||0};this.was=true;this.tries=0;if(!back||!this.set0){this.offset=d.h-performance.now();this.samples=[]}else if(Math.abs(d.h-performance.now()-this.offset)>3000){this.offset=d.h-performance.now();this.samples=[];this.set0=false}this.setBoss(d.boss);const gap=this.gap;this.gap=0;for(let i=0;i<6;i++)setTimeout(()=>this.put({k:'ping',t:performance.now()}),i*150);this.set('linked');if(moved&&!gap);else if(back)this.on.gap?.(false);else this.on.open?.(!!d.asked)}
  else if(d.k==='none'){this.miss=(this.miss||0)+1;if(!this.was&&this.miss>=6){this.end('No room with that code. Check the code, and that the room is still open.');return}const w=this.w;this.w=null;if(w){w.onclose=w.onmessage=w.onopen=null;try{w.close()}catch(e){}}if(this.was&&!this.gap)this.gap=performance.now();clearTimeout(this.again);this.again=setTimeout(()=>this.open(),200)}
  else{if(d.k==='board')this.bv=d.v;if(d.k==='people')this.setBoss(d.boss);this.on.msg?.(d)}}
 setBoss(id){if(!Number.isInteger(id)||id===this.bossId)return;const was=this.boss,first=this.bossId<0;this.bossId=id;this.boss=this.role==='race'&&id===this.id;if(this.boss!==was||!first)this.on.boss?.(this.boss,first)}
 put(o){try{if(this.w?.readyState===1)this.w.send(JSON.stringify(o))}catch(e){}}
 send(o){this.put(o)}all(){}to(){}relay(){}
 // A slow line skips a few, but never falls silent: talking must not hide the car
 sendState(d,p){const t=performance.now(),q=this.w?.bufferedAmount||0;if(this.w?.readyState===1&&(q<9000||q<60000&&t-(this.sentT||0)>240)){this.sentT=t;this.put({k:'s',d,p})}}
 // Read the shared clock afresh
 tune(){this.samples=[];for(let i=0;i<5;i++)setTimeout(()=>this.put({k:'ping',t:performance.now()}),i*120)}
 set(s,m){this.state=s;this.on.status?.(s,m)}
 stop(){clearInterval(this.beat);this.beat=null;clearTimeout(this.again);const x=this.next;this.next=null;if(x){x.onopen=x.onmessage=x.onclose=null;try{x.close()}catch(e){}}const w=this.w;this.w=null;if(w){w.onclose=w.onmessage=w.onopen=null;setTimeout(()=>{try{w.close()}catch(e){}},200)}}
 end(m){const was=this.was;this.stop();this.state='off';if(was)this.on.lost?.(m);else this.set('failed',m)}
 leave(){this.put({k:'bye'});if(!this.on.token)dropLast();this.state='off';this.stop()}
}

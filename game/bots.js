// Computer drivers. The host's phone drives them and tells the others where they are a few times a second. Every phone runs the
// same drivers in between, so they move smoothly everywhere and carry on if the host changes.
// Each one plans its speed for the corners ahead, saves and spends nitro, sees the cars around it (yours too), and makes mistakes:
// a poor one misjudges corners and slides wide, a good one corrects itself. Boss drivers also remember each corner between races.
import{REAL,ORDER,specOf}from'../physics/realcars.js';import{MARKS,SPEEDS}from'./race.js';import{clamp}from'../physics/math.js';
export const LEVELS={mixed:'Mixed',easy:'Easy',medium:'Medium',hard:'Hard',boss:'Boss'};
export const NAMES=['Ace','Blaze','Cruz','Dash','Echo','Flint','Gecko','Hawk','Indy','Jett','Kilo','Lux','Mango','Nova','Onyx','Pepper','Quill','Rocket','Sable'];
// z: how good a driver is, 0 to 1. aim: how much of the grip it plans to use, err: how badly it misjudges a corner
const range=(a,b,z)=>a+(b-a)*z,skill=(z,boss)=>boss?{aim:1,err:.008,brk:20,go:1,use:.92,rt:.13}:{aim:range(.62,.96,z),err:.2*(1-z)**1.2+.012,brk:range(8,17,z),go:range(.66,.98,z),use:range(.35,.9,z),rt:range(.95,.22,z)};
const GRIP={arcade:{bend:38,ten:38,city:62,circuit:43,drag:40},real:{bend:11,ten:11,city:11.5,circuit:11.5,drag:11}},SEG=24;
// What a Boss knows about a track before its first race there. It starts careful and finds the limit
export const blank=()=>({m:Array(SEG).fill(.94),n:0}),readMemory=x=>x&&Array.isArray(x.m)&&x.m.length===SEG&&x.m.every(v=>v>.5&&v<1.2)?{m:x.m.slice(),n:Math.max(0,x.n|0)}:blank();
const perf=(car,real)=>{const q=Object.hasOwn(REAL,real||'')?REAL[real]:null;if(q)return{t:q.t100,v:q.top/3.6};const s=specOf(car,''),hp=Math.max(...s.engine.curve.map(([r,t])=>t*r*Math.PI/30))/745.7;return{t:s.mass/hp*.55+1,v:41*Math.cbrt(hp)/3.6}};
// Cars about as fast as this one, for a close race
export function similar(car,real){const a=perf(car,real),L=ORDER.map(id=>{const b=perf('',id);return[Math.abs(Math.log(a.t/b.t))+3*Math.abs(Math.log(a.v/b.v)),id]}).sort((x,y)=>x[0]-y[0]).slice(0,14);const id=L[Math.random()*L.length|0][1];return{car:REAL[id].body,real:id}}
const lines=new WeakMap();
// The path they follow: how far from the middle, and how sharp it is, every few metres
function line(t){let o=lines.get(t);if(o)return o;if(t.kind==='circuit'){const N=t.N,lim=t.half-3.2,off=new Float64Array(N),P=i=>{const j=(i%N+N)%N;return[t.pts[j][0]+t.nor[j][0]*off[j],t.pts[j][1]+t.nor[j][1]*off[j]]};for(const G of[24,10])for(let k=0;k<260;k++)for(let i=0;i<N;i++){const a=P(i-G),b=P(i+G),c=P(i),n=t.nor[i];off[i]=clamp(off[i]+(((a[0]+b[0])/2-c[0])*n[0]+((a[1]+b[1])/2-c[1])*n[1])*.5,-lim,lim)}
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),k=[...Array(N)].map((_,i)=>{const a=P(i-10),p=P(i),b=P(i+10);return Math.abs(wrap(Math.atan2(b[0]-p[0],b[1]-p[1])-Math.atan2(p[0]-a[0],p[1]-a[1])))/(Math.hypot(b[0]-a[0],b[1]-a[1])/2)});o={n:N,ds:t.step,off,k:k.map((_,i)=>{let m=0;for(let q=-4;q<=4;q++)m=Math.max(m,k[(i+q+N)%N]);return m}),loop:true}}
 else{const ds=t.bends?10:5,n=Math.ceil((t.end+90)/ds)+1,off=new Float64Array(n),k=new Array(n).fill(0);if(t.bends)for(const b of t.bends){const mid=b.s+b.len/2;for(let i=Math.max(0,Math.floor((b.s-420)/ds));i<Math.min(n,(b.s+b.len+420)/ds);i++){const s=i*ds,e=Math.abs(s-mid)-b.len/2-10,w=Math.max(0,1-Math.abs(s-mid)/(b.len/2+10));off[i]+=-b.d*(t.half-3)*.75*Math.cos(Math.PI*w)*Math.max(0,1-Math.max(0,e)/400);if(s>b.s-15&&s<b.s+b.len+15)k[i]=1/(b.R*1.3)}}else if(t.R){const mid=t.A+t.arc/2;for(let i=0;i<n;i++){const s=i*ds,e=Math.abs(s-mid)-t.arc/2-10,w=Math.max(0,1-Math.abs(s-mid)/(t.arc/2+10));off[i]=(t.half-3)*.75*Math.cos(Math.PI*w)*Math.max(0,1-Math.max(0,e)/400);if(s>t.A-15&&s<t.A+t.arc+15)k[i]=1/(t.R*1.3)}}o={n,ds,off,k,loop:false}}
 lines.set(t,o);return o}
// How the push fades with speed, as measured from the players' own cars: a hard launch, then steady, then thinning out
const pull=v=>v<28?1:v<34?1-(v-28)/6*.46:.54*Math.min(1,72/v),H=1/20;
export class BotField{
 // seats: [{id,slot,car,real}]. on: {split(id,k,x), lap(id,n), done(id,r)}
 constructor(track,seats,{laps=1,level='mixed',arcade=true,seed=1,mem=null}={},on={}){this.track=track;this.laps=laps;this.on=on;this.T=0;this.arcade=arcade;this.boss=level==='boss';this.mem=readMemory(mem);this.slips=new Float64Array(SEG);const L=this.L=line(track);let r=(Math.abs(Math.floor(seed))%2147483000)+11;const rnd=this.rnd=()=>(r=(r*16807)%2147483647)/2147483647,bell=()=>(rnd()+rnd()+rnd()-1.5)/.75;for(let i=0;i<5;i++)rnd();
  this.grip=GRIP[arcade?'arcade':'real'][track.id]||38;
  // Every corner has a little more or less grip than it looks. Nobody is told: it has to be found out
  let q=track.id.length*977+(track.deg||0)*31+7;const g=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)g();this.hold=Array.from({length:SEG},()=>.93+g()*.14);
  const band={easy:[0,.25],medium:[.35,.65],hard:[.78,1]}[level],deck=seats.map((_,i)=>(i+.5)/seats.length);for(let i=deck.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  this.bots=seats.map((s,n)=>{const p=track.spawn(s.slot),f=perf(s.car,s.real),a=this.where(p.x,p.z,true),z=band?range(...band,rnd()):clamp(deck.length>2?deck[n]+(rnd()-.5)*.12:rnd(),0,1),k=skill(z,this.boss),t=Math.max(1.8,f.t)*(arcade?.58:1),b={id:s.id,z,k,s0:a.s,s:a.s,off:a.off,v:0,a:0,vo:0,lane:track.id==='drag'?(rnd()-.5)*.3:(rnd()-.5)*range(5,2,z),home:a.off,rt:k.rt*(.75+rnd()*.5),acc:27.8/t*.92*k.go,top:Math.max(20,f.v*(.985+rnd()*.03)*Math.min(1,.925+k.go*.075)),wob:rnd()*6,brake:0,mi:0,vi:0,lap:0,lapT:0,best:null,t100:null,cross:null,mx:0,r:null,tank:.06,nos:0,slide:0,fix:0,fixo:0,place:n+1,fac:Array.from({length:SEG},(_,i)=>(this.boss?this.mem.m[i]:k.aim)*(1+bell()*k.err))};this.plan(b);return b});this.keep()}
 where(x,z,start){const t=this.track;if(t.kind==='circuit'){const n=t.near(x,z);return n?{s:(n.i-(start&&n.i>this.L.n/2?this.L.n:0))*this.L.ds,off:n.off}:null}if(t.along){const n=t.along(x,z);return{s:n.s,off:n.off}}return{s:z,off:x}}
 seg(s){const L=this.L,len=L.n*L.ds;return Math.min(SEG-1,Math.floor(((s/len)%1+1)%1*SEG))}
 // The fastest speed it believes it can carry everywhere, braking in time for each corner
 plan(b){const L=this.L,m=b.lim||(b.lim=new Float64Array(L.n));for(let i=0;i<L.n;i++)m[i]=Math.min(200,Math.sqrt(this.grip*b.fac[Math.min(SEG-1,Math.floor(i/L.n*SEG))]/Math.max(L.k[i],1e-5)));for(let n=0;n<(L.loop?2:1);n++)for(let i=L.n-1;i>=0;i--){const j=L.loop?(i+1)%L.n:Math.min(L.n-1,i+1);m[i]=Math.min(m[i],Math.sqrt(m[j]**2+2*b.k.brk*L.ds))}}
 keep(){for(const b of this.bots)b.p={s:b.s,off:b.off,v:b.v,vo:b.vo,brake:b.brake,slide:b.slide}}
 at(a,s){const L=this.L,x=s/L.ds;let i=Math.floor(x),f=x-i;if(L.loop){i=((i%L.n)+L.n)%L.n;return a[i]+(a[(i+1)%L.n]-a[i])*f}i=clamp(i,0,L.n-1);return a[i]+(a[Math.min(L.n-1,i+1)]-a[i])*f}
 // people: the players' cars, [{s,off,v}], with s counted from the start line over all laps
 step(people=[]){const L=this.L,t=this.track,drag=t.kind!=='circuit',half=t.half-1.6,wall=Math.min(t.wall-1.2,t.half+6),len=drag?t.length:t.len*this.laps,Z=[...this.bots].sort((a,b)=>b.s-a.s),all=[...Z,...people].sort((a,b)=>b.s-a.s);this.keep();const T0=this.T;this.T+=H;const T=this.T;
  for(const b of Z){if(T<b.rt)continue;const k=b.k,sg=this.seg(b.s+b.v*1.5);if(sg!==b.sg){b.sg=sg;b.wild=!this.boss&&this.rnd()<.13*(1-b.z)**1.4?1.32:1}const lim=this.at(b.lim,b.s+b.v*.05)*b.wild,ahead=Math.min(this.at(b.lim,b.s+b.v),this.at(b.lim,b.s+b.v*2));let vt=Math.min(b.top,lim),want=t.id==='drag'?b.home:this.at(L.off,b.s+b.v*.5)*k.use/.9+b.lane*(this.boss?.3:1)+Math.sin(T*.35+b.wob)*(1-b.z)*1.5;want=b.home+(want-b.home)*clamp((b.s-b.s0-40)/160,0,1);
   // Where am I in the race, and who is near?
   const i=all.indexOf(b),front=all[i-1],back=all[i+1];b.place=i+1;const chase=front&&front.s-b.s<160,hunted=back&&b.s-back.s<60;
   if(b.r){if(drag){const left=t.end-40-b.s;vt=Math.min(vt,left<5?0:Math.sqrt(16*Math.max(0,left)),Math.max(0,b.v-8*H))}else{vt=Math.min(vt,Math.max(0,b.v-7*H));want=(b.id%2?1:-1)*(half-.6)}}
   let boxed=false;for(const o of all){if(o===b)continue;const d=drag?o.s-b.s:((o.s-b.s+t.len/2)%t.len+t.len)%t.len-t.len/2,x=o.off-b.off,see=6+b.v*range(.15,.55,b.z);if(d>-5&&d<see&&Math.abs(x)<2.7){const side=x>0||x===0&&(o.id??0)>b.id?-1:1;want=o.off+side*3.2;if(Math.abs(want)>half)want=o.off-side*3.2;if(d>0&&d<6.5+b.v*.04&&Math.abs(x)<2){vt=Math.min(vt,Math.max(0,o.v-1));boxed=true}}}
   // Nitro: a good driver spends it leaving a corner, to pass, to hold a place or on the last stretch. A poor one just presses it
   const left=len-(b.s-(drag?b.s0:0)),clear=ahead>b.v+6&&!boxed,smart=clear&&b.tank>.12&&(b.v<b.top*.86||chase||hunted&&b.tank>.4||left<b.v*b.tank/.3||b.tank>.9),dull=b.tank>.3&&(Math.sin(T*.9+b.wob)>.75);b.nos=this.arcade&&t.id!=='drag'&&!b.r&&b.v>45&&b.v<vt-1&&(b.nos?b.tank>.02&&clear:(b.z>.45||this.boss)?smart:dull)?1:0;b.tank=clamp(b.tank+H*(b.nos?-.3:.03*(i>0&&all[0].s-b.s>80?2.6:1)+(b.slide?.13:0)),0,1);if(b.nos)vt=Math.min(b.top*1.07,lim);
   want=clamp(want,-half,half);const go=(b.acc*pull(b.v)*Math.max(0,1-(b.v/(b.top*(b.nos?1.08:1)))**4)+(b.nos?8.5*clamp(1.5-b.v/150,.25,1):0)),dv=vt-b.v;b.a=dv>0?Math.min(go,dv/H):Math.max(-k.brk*1.25,dv/H);
   // Too fast for this corner? It slides wide and loses speed, and a good driver takes note
   const kk=this.at(L.k,b.s),g=this.seg(b.s),has=this.grip*this.hold[g]*1.03,over=b.v*b.v*kk/has;if(over>1.015&&kk>5e-4&&!b.r){b.slide=1;b.a=Math.min(b.a,-(4+30*(over-1)));if(!b.slip){b.slip=g+1;b.slips=(b.slips||0)+1;this.slips[g]++;const learn=this.boss?.05:.06*b.z;if(learn>.015){b.fac[g]*=1-learn-(over-1)*.3*(this.boss?1:b.z);this.plan(b)}}}else if(over<.985){b.slide=0;b.slip=0}
   b.brake=b.a<-2&&!b.slide?1:0;const v0=b.v,s0=b.s;b.v=Math.max(0,b.v+b.a*H);const fx=clamp(b.fix*.18,-b.v*H*.5-1,b.v*H*.5+1);b.fix-=fx;b.s+=(v0+b.v)/2*H+fx;const most=Math.min(6,b.v*.16),out=b.slide?-Math.sign(this.turn(b.s))*Math.min(7,20*(over-1)+2.5):0,vw=clamp((want-b.off)*1.5,-most,most)*(b.slide?.3:1)+out;b.vo+=clamp(vw-b.vo,-14*H,14*H);const fo=b.fixo*.18;b.fixo-=fo;b.off+=b.vo*H+fo;if(Math.abs(b.off)>wall){b.off=Math.sign(b.off)*wall;b.vo=0;b.v*=.985}b.mx=Math.max(b.mx,b.v);if(!b.r)this.times(b,T0,s0,v0)}
  // Two cars can't be in the same place
  for(let i=0;i<Z.length;i++)for(let j=i+1;j<Z.length;j++){const a=Z[i],b=Z[j];if(Math.abs(a.s-b.s)<4.4&&Math.abs(a.off-b.off)<1.95){const d=(1.95-Math.abs(a.off-b.off))*.3*(a.off>b.off||a.off===b.off&&a.id>b.id?1:-1);a.off+=d;b.off-=d}}}
 // Which way the road turns: 1 left, -1 right
 turn(s){const t=this.track;if(t.kind==='circuit')return t.bend[((Math.round(s/t.step))%t.N+t.N)%t.N];if(t.bends)return t.curve(s);return t.R?-1:0}
 // The host's word on where they are, sent as [id, metres, offset, speed, nitro left, ...] for the moment T
 tell(){return this.bots.flatMap(b=>[b.id,+b.s.toFixed(1),+b.off.toFixed(1),+b.v.toFixed(1),+b.tank.toFixed(2)])}
 hear(T,l){for(let i=0;i+4<l.length;i+=5){const b=this.bots.find(x=>x.id===l[i]);if(!b)continue;const s=l[i+1]+l[i+3]*(this.T-T),e=s-b.s,o=l[i+2]-b.off;b.tank=l[i+4];if(Math.abs(e)>60){b.s=s;b.off=l[i+2];b.v=l[i+3];b.fix=b.fixo=0}else{b.fix=e;b.fixo=o;b.v+=(l[i+3]-b.v)*.35}}}
 // What the Boss takes away from a race: a little braver where it was clean, more careful where it slid
 learned(){const m=this.mem.m.map((v,i)=>{const L=this.L;let bend=false;for(let j=Math.floor(i/SEG*L.n);j<Math.floor((i+1)/SEG*L.n);j++)if(L.k[j]>8e-4)bend=true;if(!bend)return v;return clamp(this.slips[i]?v*(1-.03*Math.min(2,this.slips[i]/this.bots.length+.3)):v*1.022,.7,1.12)});return{m:m.map(x=>+x.toFixed(3)),n:this.mem.n+1}}
 // When it passes the line, the timing points and the finish, to a fraction of a step
 times(b,T0,s0,v0){const t=this.track,drag=t.kind!=='circuit',when=(x,a,c)=>T0+H*clamp((x-a)/Math.max(1e-6,c-a),0,1),put=(k,T,v)=>this.on.split?.(b.id,k,{t:drag?T-b.cross:T,g:T,v:v*3.6});
  if(b.cross===null){if(b.s-b.s0<=.3)return;b.cross=drag?when(b.s0+.3,s0,b.s):0}
  while(this.fast=SPEEDS[b.vi],this.fast&&b.v*3.6>=this.fast){const T=when(this.fast/3.6,v0,b.v);if(!b.vi)b.t100=T-b.cross;put('v'+this.fast,T,this.fast/3.6);b.vi++}
  if(drag){const go=b.s-b.s0-.3;while(b.mi<MARKS.length&&MARKS[b.mi][0]<t.length-1&&go>=MARKS[b.mi][0]){put('d'+MARKS[b.mi][0],when(MARKS[b.mi][0]+b.s0+.3,s0,b.s),b.v);b.mi++}if(go>=t.length){const T=when(t.length+b.s0+.3,s0,b.s);put('end',T,b.v);b.r={total:T,et:T-b.cross,rt:b.cross,speed:b.v*3.6,t100:b.t100,best:null,pen:0}}}
  else if(b.s>=(b.lap+1)*t.len){const T=when((b.lap+1)*t.len,s0,b.s),l=T-b.lapT;b.lap++;b.lapT=T;b.best=Math.min(b.best??1e9,l);this.on.split?.(b.id,'l'+b.lap,{t:l,g:T,v:b.v*3.6});this.on.lap?.(b.id,b.lap);if(b.lap>=this.laps)b.r={total:T,et:T,rt:null,speed:b.mx*3.6,t100:b.t100,best:b.best,pen:0}}
  if(b.r)this.on.done?.(b.id,b.r)}
 // Bring everyone to this moment, in seconds since green
 run(T,people){let n=0;while(this.T<T&&n++<20*3600)this.step(people)}
 progress(b){return this.track.kind==='circuit'?b.s:Math.max(0,b.s-b.s0)}
 // The car's state in the same form as another player's
 state(id,T,cg=.45){const b=this.bots.find(x=>x.id===id);if(!b)return null;const f=T<=0?0:clamp((T-(this.T-H))/H,0,1),m=(a,c)=>a+(c-a)*f,s=m(b.p.s,b.s),off=m(b.p.off,b.off),v=m(b.p.v,b.v),vo=m(b.p.vo,b.vo),t=this.track,pt=s=>{if(t.kind==='circuit'){const N=t.N,u=((s/t.step)%N+N)%N,i=Math.floor(u),j=(i+1)%N,g=u-i,A=t.pts[i],B=t.pts[j],n=t.nor[i],w=t.nor[j];let da=t.ang[j]-t.ang[i];da=Math.atan2(Math.sin(da),Math.cos(da));return[A[0]+(B[0]-A[0])*g+(n[0]+(w[0]-n[0])*g)*off,A[1]+(B[1]-A[1])*g+(n[1]+(w[1]-n[1])*g)*off,t.ang[i]+da*g]}return t.point?t.point(s,off):[off,s,0]},p=pt(s),q=pt(s+Math.max(1,v*.1)),y=t.world.shape,h=y(p[0],p[1]),h2=y(p[0]+Math.sin(p[2])*2,p[1]+Math.cos(p[2])*2),turn=Math.atan2(Math.sin(q[2]-p[2]),Math.cos(q[2]-p[2]))/Math.max(1,v*.1)*v,a=p[2]+(v>1?Math.atan2(vo,v):0)+(b.slide?Math.sign(this.turn(s))*.12:0),pitch=-Math.atan2(h2-h,2)+clamp(-b.a*.0025,-.03,.03),roll=clamp(-turn*v*.0012,-.04,.04),[sa,ca,sp,cp,sr,cr]=[Math.sin(a/2),Math.cos(a/2),Math.sin(pitch/2),Math.cos(pitch/2),Math.sin(roll/2),Math.cos(roll/2)];
  // yaw, then pitch, then roll
  const x1=ca*sp,y1=sa*cp,z1=-sa*sp,w1=ca*cp,Q=[x1*cr+y1*sr,y1*cr-x1*sr,z1*cr+w1*sr,w1*cr-z1*sr],vx=Math.sin(p[2])*v+Math.cos(p[2])*vo,vz=Math.cos(p[2])*v-Math.sin(p[2])*vo,gear=v<1?1:clamp(1+Math.floor((v/b.top)**.75*7),1,7),lo=((gear-1)/7)**(4/3)*b.top,hi=(gear/7)**(4/3)*b.top,w=v/.34,toe=clamp(turn*2.7/Math.max(6,v),-.5,.5);
  return[0,p[0],h+cg,p[1],...Q,vx,0,vz,turn,0,0,0,0,toe,toe,w,w,w,w,...Array(4).fill(b.slide?5:0),...Array(4).fill(b.slide?30000:0),2800+4200*clamp((v-lo)/Math.max(1,hi-lo),0,1),b.a>0?.9:.2,b.p.brake,gear,0]}
}

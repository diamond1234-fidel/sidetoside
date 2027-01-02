// The chase camera. It hangs behind the car on springs, so what the car does to its driver it also does to the picture: pushed back by
// the gas, thrown forward by the brakes, swung out in a slide, floating in a jump and slammed down by a landing.
// It only ever reads the car. Nothing here changes how it drives.
import{clamp,smooth}from'../physics/math.js';
// A weight on a spring: hz how quickly it answers, z how much it swings past (1 not at all)
class Spring{constructor(hz,z=.7){this.hz=hz;this.z=z;this.x=this.v=0}to(t,dt){const w=this.hz*6.283,n=Math.max(1,Math.ceil(dt*w/.5)),h=dt/n;for(let i=0;i<n;i++){this.v+=((t-this.x)*w*w-2*this.z*w*this.v)*h;this.x+=this.v*h}return this.x}kick(v){this.v+=v}reset(){this.x=this.v=0}}
// Smooth shaking: a few slow waves, never random jumps
const wave=(t,s)=>Math.sin(t*23.1+s)*.5+Math.sin(t*37.7+s*2.3)*.33+Math.sin(t*61.3+s*4.1)*.17;
// Nitro in four parts: kick the first moment, hold while it lasts, peak when it has been on a while, and the tail as it lets go
export class Boost{constructor(){this.hold=this.kick=this.peak=0;this.t=0;this.on=false;this.ev=null}
 step(dt,on,full){this.ev=null;if(on&&!this.on){this.ev='on';this.kick=1;this.t=0}else if(!on&&this.on)this.ev='off';this.on=on;if(on)this.t+=dt;this.hold+=((on?full:0)-this.hold)*(1-Math.exp(-dt*(on?7:2.6)));this.kick*=Math.exp(-dt*3.4);const p=on&&full>.9?smooth(.9,2.2,this.t):0;this.peak+=(p-this.peak)*(1-Math.exp(-dt*(on?3:2.2)));return this}
 get all(){return clamp(this.hold*.72+this.kick*.3+this.peak*.28,0,1.25)}}
export class Rig{
 constructor(){this.pull=new Spring(1.05,.62);this.lift=new Spring(1.5,.6);this.nod=new Spring(1.7,.48);this.side=new Spring(1.05,.66);this.tip=new Spring(1.25,.58);this.zoom=new Spring(1.7,.85);this.jx=new Spring(3.1,.38);this.jy=new Spring(2.7,.36);this.jz=new Spring(3.1,.38);this.all=[this.pull,this.lift,this.nod,this.side,this.tip,this.zoom,this.jx,this.jy,this.jz];this.boost=new Boost();this.reset()}
 reset(){for(const s of this.all)s.reset();this.p=null;this.t=0;this.rough=0;this.acc=0;this.air=0;this.v0=undefined;this.q0=0;this.boost.hold=this.boost.kick=this.boost.peak=0}
 // n: the way the car was thrown, k: 0 to 1
 crash(n,k){this.jx.kick(-n[0]*13*k);this.jz.kick(-n[2]*13*k);this.jy.kick(3.4*k);this.nod.kick(-1.3*k);const c=Math.cos(this.h||0),s=Math.sin(this.h||0);this.tip.kick(clamp(n[0]*c-n[2]*s||.3,-1,1)*1.5*k);this.pull.kick(-6*k*Math.abs(n[0]*s+n[2]*c));this.rough=Math.min(1.2,this.rough+.9*k)}
 // L: {v: speed down at the touch, nose: -1 tail first to 1 nose first, side: -1 to 1}
 land(L){const k=clamp((L.v-1)/11,0,1);if(k<=0)return;this.jy.kick(-13*k-1.2);this.pull.kick(-9*k);this.lift.kick(-4*k);this.nod.kick(-(.8+1.1*L.nose)*k);this.tip.kick(L.side*1.1*k);this.rough=Math.min(1.2,this.rough+.75*k)}
 // o: {shake 0 to 1, motion 0 or 1, near, phone portrait wide<1, ground(x,z), slow}
 step(dt,c,o){const A=c.A,P=c.pos,M=o.motion,h=Math.atan2(A[2][0],A[2][2]),sp=c.speed,gy=o.ground(P[0],P[2]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));this.t+=dt;
  const B=this.boost.step(dt,c.nos||c.turbo>0,c.nos||c.turbo>0?1:0),f=clamp(sp/85,0,1),air=c.airT>.12||c.flying?1:0;this.air+=(air-this.air)*(1-Math.exp(-dt*(air?2.6:5)));
  // How hard it is being pushed: from the change of speed itself, so every cause counts
  const v=c.local[2],raw=this.v0===undefined||dt<=0?0:clamp((v-this.v0)/dt,-34,30);this.v0=v;this.acc+=(raw-this.acc)*(1-Math.exp(-dt*9));const g=this.acc/9.81;
  // Which way to look from. Flying, it follows the way the car is going, so a spinning car turns in front of it
  const vd=sp>4?Math.atan2(c.vel[0],c.vel[2]):h,back=v<-1&&!air,slide=back?0:wrap(vd-h),mix=back?0:air?1:clamp((sp-4)/10,0,1)*.45,a0=h+slide*mix;if(this.h===undefined||!this.p)this.h=a0;this.h+=wrap(a0-this.h)*(1-Math.exp(-dt*(air?3.5:M?9.5-4*f:14)));const a=this.h;
  const fwd=[Math.sin(a),Math.cos(a)],rt=[-Math.cos(a),Math.sin(a)];
  const q=c.corners?(c.corners[0].q+c.corners[1].q+c.corners[2].q+c.corners[3].q)/4:0,bump=dt>0?clamp((q-this.q0)/Math.max(dt,.008),-1.5,1.5):0;this.q0=q;
  const pull=this.pull.to(M*(clamp(g>0?g*1.45:g*.95,-1.15,1.9)+B.hold*1.1+B.peak*.55)+this.air*(o.near?1.4:2.6),dt),lift=this.lift.to(this.air*1.05-M*clamp(-g,0,1.4)*.2+M*clamp(g,0,1)*.1,dt),
   nod=this.nod.to(M*(clamp(g,-1.6,1)*.05)-this.air*.05-clamp(c.pitch||0,-.6,.6)*this.air*.05,dt),side=this.side.to(M*clamp(c.lat,-2.6,2.6)*-.34*(.6+.6*f)+M*clamp(slide,-.8,.8)*(c.sliding?1.5:.5),dt),tip=this.tip.to(M*(clamp(c.lat*.052,-.11,.11)*(.55+.6*f)+clamp(slide,-.8,.8)*.07)+this.air*clamp(-(c.roll||0),-1,1)*.16,dt);
  if(B.ev==='on'&&M){this.pull.kick(c.nos?5.5:5);this.zoom.kick(95);this.rough=Math.min(1,this.rough+.3)}
  this.jy.kick(-bump*dt*44*o.shake);const jx=this.jx.to(0,dt),jy=this.jy.to(0,dt),jz=this.jz.to(0,dt);this.rough*=Math.exp(-dt*3.6);
  const R=(o.near?4.7:6)-f*.4+pull,H=(o.near?1.55:2.05)+lift,Y=air||this.air>.05?P[1]-c.cg[1]:gy,base=gy+(Y-gy)*clamp(this.air*1.5,0,1);
  const t=[P[0]-fwd[0]*R+rt[0]*side,base+H,P[2]-fwd[1]*R+rt[1]*side],l=[P[0]+Math.sin(a)*4.5*(1-this.air*.7),base+.95+(P[1]-gy-c.cg[1])*.4*(1-this.air),P[2]+Math.cos(a)*4.5*(1-this.air*.7)],low=o.ground(t[0],t[2])+.55;if(t[1]<low)t[1]=low;
  if(!this.p)this.p={p:t.slice(),l:l.slice()};const p=this.p,mv=dt*o.slow,quick=c.fly?1+Math.abs(c.yaw)*5+sp/120:1,kp=1-Math.exp(-dt*6.5*quick),kl=1-Math.exp(-dt*9*quick);
  for(const j of[0,2]){p.p[j]+=c.vel[j]*mv;p.l[j]+=c.vel[j]*mv}if(this.air>.3){p.p[1]+=c.vel[1]*mv*this.air;p.l[1]+=c.vel[1]*mv*this.air}for(let j=0;j<3;j++){p.p[j]+=(t[j]-p.p[j])*kp;p.l[j]+=(l[j]-p.l[j])*kl}
  // Shaking grows with speed, boost, rough ground and hits, and always smoothly
  const hum=M*(smooth(38,95,sp)*.017+B.hold*.016+B.peak*.014)+this.rough*this.rough*.17,s=o.shake*hum,T=this.t;
  const pos=[p.p[0]+(jx+wave(T,1)*s*rt[0])*o.shake,p.p[1]+(jy*.85)*o.shake+wave(T,5)*s,p.p[2]+(jz+wave(T,1)*s*rt[1])*o.shake],look=[p.l[0]+wave(T,9)*s*2.2,p.l[1]+nod*R*1.5*(o.shake?1:.5)+wave(T,3)*s*2+jy*.22*o.shake,p.l[2]+wave(T,11)*s*2.2];if(pos[1]<low-.1)pos[1]=low-.1;
  // Looking around: turned about the car on top of everything above, so the chase goes on underneath
  const G=o.look;if(G&&(Math.abs(G.y)>.002||Math.abs(G.p)>.002)){const F0=[P[0],P[1]+.45,P[2]],w=Math.min(1,(Math.abs(G.y)+Math.abs(G.p))*1.6),d=[pos[0]-F0[0],pos[1]-F0[1],pos[2]-F0[2]],c1=Math.cos(G.y),s1=Math.sin(G.y),x=d[0]*c1+d[2]*s1,z=d[2]*c1-d[0]*s1,r=Math.hypot(x,z)||1,e=clamp(Math.atan2(d[1],r)+G.p,-.02,1.25),D=Math.hypot(r,d[1]);pos[0]=F0[0]+x/r*Math.cos(e)*D;pos[2]=F0[2]+z/r*Math.cos(e)*D;pos[1]=Math.max(F0[1]+Math.sin(e)*D,o.ground(pos[0],pos[2])+.4);const q=[look[0]-P[0],look[2]-P[2]],L2=[F0[0]+(q[0]*c1+q[1]*s1)*.25,F0[1]+.2,F0[2]+(q[1]*c1-q[0]*s1)*.25];for(let j=0;j<3;j++)look[j]+=(L2[j]-look[j])*w;this.turned=w*Math.min(1,Math.abs(G.y)/1.2)}else this.turned=0;
  const fov=M*(Math.pow(f,1.25)*(o.fast?25:18)+this.zoom.to(B.hold*13+B.peak*8+B.kick*4,dt)-clamp(-g,0,1.5)*1.6)+this.air*3;
  return{pos,look,roll:tip*(o.shake?1:.4)+wave(T,7)*s*.25,fov,h:a+(G?.y||0),boost:B,turned:this.turned}}
}

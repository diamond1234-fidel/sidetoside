// Other players' cars, smoothly. Each car has its own short list of messages, kept in the order they were sent. It is drawn a moment behind the
// newest one, between two known places. When messages stop it is guessed forward for a short while, more and more carefully, then held still and
// marked stale. Nothing here touches the race, the crashes or the player's own car.
export const TUNE={
 full:.25,   // s: a guess is trusted completely for this long
 limit:1,    // s: by now the guess has faded to standing still
 stale:1.2,  // s without news: nobody can say where this car is
 roadFull:2.2,roadLimit:4.5, // s: the same two for a car that is driving along the road, because there the guess follows the bends and the hills
 small:2.5,big:14,far:160, // m: corrections under small ease out quickly, under big slowly. Above it the car slides into place along the road, and only from far on is it moved in one go
 low:50,high:700,  // ms: the least and most it may be drawn behind
 up:90,down:12};   // ms a second: the delay grows at once when messages come late, and shrinks slowly so it never wobbles
const clamp=(x,a,b)=>x<a?a:x>b?b:x,hyp=Math.hypot;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// A road as distance along it and metres from its middle. loc: where a place is. at: the place, and the way the road points there
export function roadOf(t){if(!t||t.id==='ground')return null;const h=()=>t.half||8;
 if(t.kind==='circuit'&&t.pts){const N=t.N,st=t.step,L=t.len;return{len:L,half:h,loc(x,z){const q=t.near(x,z);if(!q)return null;const p=t.pts[q.i],a=t.ang[q.i],d=Math.max(-st*1.5,Math.min(st*1.5,(x-p[0])*Math.sin(a)+(z-p[1])*Math.cos(a)));return{s:q.i*st+d,off:q.off,a}},at(s,off){let f=s/st;f=((f%N)+N)%N;const i=Math.floor(f)%N,j=(i+1)%N,k=f-Math.floor(f),p=t.pts[i],q=t.pts[j],n=t.nor[i],m=t.nor[j];return[p[0]+(q[0]-p[0])*k+(n[0]+(m[0]-n[0])*k)*off,p[1]+(q[1]-p[1])*k+(n[1]+(m[1]-n[1])*k)*off,t.ang[i]+wrap(t.ang[j]-t.ang[i])*k]}}}
 if(t.along&&t.point)return{len:0,half:h,loc(x,z){const q=t.along(x,z);return q&&{s:q.s,off:q.off,a:t.point(q.s,q.off)[2]}},at:(s,off)=>t.point(s,off)};
 return{len:0,half:h,loc:(x,z)=>({s:z,off:x,a:0}),at:(s,off)=>[off,s,0]}}
export class Rival{
 // The road and the height of the ground, so that a guess never leaves them
 on(track){if(this.track===track)return;this.track=track;this.road=roadOf(track);const W=track?.world;this.ground=W?.shape?(x,z)=>W.shape(x,z):null}
 // Put o at the right height: as far above the ground here as it was above the ground there
 level(o,x0,y0,z0,vy=0,dt=0){const g=this.ground;if(!g)return;let h=y0-g(x0,z0);if(!Number.isFinite(h))return;const k=o[34]|0;if(k&64&&k&32){if(h<1.3)h=clamp(h,this.stand-.16,this.stand+.14)}else if(h>1.1&&dt)h=Math.max(.45,h+vy*dt-4.9*dt*dt);const y=g(o[1],o[3]);if(Number.isFinite(y))o[2]=y+Math.min(h,30)}
 constructor(stand=.5){this.stand=stand;this.b=[];this.delay=130;this.late=[];this.shown=null;this.last=0;this.state='good';this.age=this.ex=this.err=this.trust=0;this.back=0;this.fade=1;this.bang=null;
  // For the test display: counts since the start, and the gaps between messages
  this.got=this.old=this.lost=0;this.every=40;this.peak=0}
 // d: a message, d[0] its time. now: this device's reading of the shared clock
 push(d,now){const b=this.b,n=b.length,top=n?b[n-1]:null;
  if(top&&d[0]<=top[0]){this.old++;
   // Much older, again and again: the other device started a new clock. Begin again with it
   if(d[0]<top[0]-4000&&++this.back>4){this.b=[d];this.late.length=0;this.back=0;return true}
   // Arrived in the wrong order, but still of use: put it in its place. The same one twice is dropped
   if(n>1&&d[0]>b[0][0]&&d[0]>this.last-this.delay){let i=n-1;while(i>0&&b[i-1][0]>=d[0])i--;if(b[i][0]!==d[0])b.splice(i,0,d)}return false}
  this.back=0;this.got++;if(top){const g=d[0]-top[0];if(g<2000){if(this.got<8)this.every+=(g-this.every)*.5;else if(g<this.every*1.6)this.every+=(g-this.every)*.08;else this.lost+=Math.round(g/this.every)-1}
   // A sudden loss of speed between two messages is a crash, seen once
   if(g<320){const dv=hyp(top[8],top[10])-hyp(d[8],d[10]);if(dv>13&&dv>g*.06)this.bang={k:(dv-13)/25,dv}}}
  b.push(d);if(n>40)b.shift();
  if(now!==undefined){const L=this.late;L.push(now-d[0]+(top?Math.min(250,d[0]-top[0]):60));if(L.length>45)L.shift();const S=this.S||(this.S=[]);S.length=0;for(const x of L)S.push(x);S.sort((x,y)=>x-y);this.want=clamp(S[Math.floor((S.length-1)*.96)]+10,TUNE.low,TUNE.high);if(L.length<6)this.delay=Math.max(this.want,90)}return true}
 // The state at time t: between the two messages on either side, or guessed on from the newest
 at(t){const b=this.b;if(!b.length)return null;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],c=b[i+1],o=this.o||(this.o=[]);o.length=a.length;this.ex=0;this.trust=1;
  if(!c||t<a[0]){for(let j=0;j<a.length;j++)o[j]=a[j];if(t>a[0])this.guess(o,b,i,(t-a[0])/1000);return o}
  const T=(c[0]-a[0])/1000,f=clamp((t-a[0])/(c[0]-a[0]),0,1),sg=a[4]*c[4]+a[5]*c[5]+a[6]*c[6]+a[7]*c[7]<0?-1:1;for(let j=0;j<a.length;j++)o[j]=a[j]+(c[j]-a[j])*f;
  if(a.length>34){const n=f<.5?a:c;o[33]=n[33];o[34]=n[34]}
  if(T<.5){const f2=f*f,f3=f2*f;for(let j=1;j<4;j++)o[j]=(2*f3-3*f2+1)*a[j]+(f3-2*f2+f)*T*a[j+7]+(3*f2-2*f3)*c[j]+(f3-f2)*T*c[j+7]} // follow the speeds as well as the places
  for(let j=4;j<8;j++)o[j]=a[j]*(1-f)+c[j]*f*sg;const m=hyp(o[4],o[5],o[6],o[7])||1;for(let j=4;j<8;j++)o[j]/=m;return o}
 // Carry a car on from its last message: its speed, how it was turning, and whether it was speeding up or braking. The turn and the
 // pedals are believed for a moment only, and the whole guess fades to a stop
 guess(o,b,i,dt){const a=b[i];this.ex=dt;let p=null;for(let k=i-1;k>=0&&k>i-6;k--)if(a[0]-b[k][0]>=90){p=b[k];break}
  let ax=0;if(p){const g=(a[0]-p[0])/1000;if(g<.6)ax=clamp((hyp(a[8],a[10])-hyp(p[8],p[10]))/g,-15,9)}if(a[32]>.5&&ax>-4)ax=-7;
  const R=this.road,sp=hyp(a[8],a[10]);if(R&&sp>7){const L=R.loc(a[1],a[3]),da=L&&wrap(Math.atan2(a[8],a[10])-L.a);if(L&&Math.abs(L.off)<R.half()+3&&Math.abs(da)<.75){
   const end=Math.min(dt,TUNE.roadLimit),N=Math.max(1,Math.ceil(end/.05)),h=end/N;let v=sp,far=0,c=1;for(let k=0;k<N;k++){const t=(k+.5)*h;c=t<TUNE.roadFull?1:1-(t-TUNE.roadFull)/(TUNE.roadLimit-TUNE.roadFull);v=Math.max(0,v+ax*Math.exp(-t*2.2)*h);far+=v*c*h*(t<.3?Math.cos(da):1)}if(dt>=TUNE.roadLimit)c=0;
   const side=Math.sin(da)*sp*(1-Math.exp(-dt*3))/3,e=Math.max(R.half()-1.3,Math.abs(L.off)),p=R.at(L.s+far,clamp(L.off+side,-e,e)),left=da*Math.exp(-dt*3),turn=wrap(p[2]+left-L.a-da),s=Math.sin(turn/2),q=Math.cos(turn/2),X=a[4],Y=a[5],Z=a[6],W=a[7],H=p[2]+left;
   this.trust=c;o[1]=p[0];o[3]=p[1];o[2]=a[2];this.level(o,a[1],a[2],a[3],a[9],dt);o[8]=Math.sin(H)*v*c;o[9]=0;o[10]=Math.cos(H)*v*c;o[11]=a[11]*Math.exp(-dt*3);o[4]=X*q+Z*s;o[5]=Y*q+W*s;o[6]=Z*q-X*s;o[7]=W*q-Y*s;if(c<1)for(let j=18;j<26;j++)o[j]*=c;return}}
  const v0=hyp(a[8],a[10]),w=clamp(a[11],-1.6,1.6),end=Math.min(dt,TUNE.limit),N=Math.max(1,Math.ceil(end/.05)),h=end/N;let v=v0,d=Math.atan2(a[8],a[10]),turn=0,c=1,x=a[1],z=a[3],y=a[2];
  for(let k=0;k<N;k++){const s=(k+.5)*h;c=s<TUNE.full?1:1-(s-TUNE.full)/(TUNE.limit-TUNE.full);const q=Math.exp(-s*2.2);v=Math.max(0,v+ax*q*h);const r=w*q*h;d+=r;turn+=r*c;x+=Math.sin(d)*v*c*h;z+=Math.cos(d)*v*c*h;if(s<.12)y+=a[9]*h}
  if(dt>=TUNE.limit)c=0;this.trust=c;o[1]=x;o[2]=y;o[3]=z;o[8]=Math.sin(d)*v*c;o[9]=dt<.12?a[9]:0;o[10]=Math.cos(d)*v*c;o[11]=w*Math.exp(-dt*2.2)*c;const s=Math.sin(turn/2),k=Math.cos(turn/2),X=a[4],Y=a[5],Z=a[6],W=a[7];o[4]=X*k+Z*s;o[5]=Y*k+W*s;o[6]=Z*k-X*s;o[7]=W*k-Y*s;if(c<1)for(let j=18;j<26;j++)o[j]*=c;this.level(o,a[1],a[2],a[3],a[9],Math.min(dt,1.5))}
 // What to draw at the shared time t
 view(t){const dt=clamp((t-this.last)/1000,0,.25);this.last=t;if(this.want){const g=this.want-this.delay;if(g>0)this.delay+=Math.min(dt*TUNE.up,g);else if(g<-12)this.delay+=Math.max(-dt*TUNE.down,g+12)}
  const b=this.b,o=this.at(t-this.delay);if(!o)return null;this.age=(t-b[b.length-1][0])/1000;const quiet=this.age-this.delay/1000;this.state=quiet>TUNE.stale?'stale':this.ex>.02?'guess':'good';
  // A car whose wheels are on the road is drawn on the road: as high as its springs say, never floating from an old upward speed
  if((o[34]|0)&64&&(o[34]|0)&32){o[9]=clamp(o[9],-6,6);this.level(o,o[1],o[2],o[3])}
  this.fade+=clamp((quiet>TUNE.roadLimit?.7:1)-this.fade,-dt*2,dt*3);const p=this.shown;
  if(p&&dt>0){ // The step between where it was drawn and where it belongs is taken out bit by bit. Old guesses can never win: they only shrink
   const ex=p[1]+o[8]*dt-o[1],ey=p[2]+o[9]*dt-o[2],ez=p[3]+o[10]*dt-o[3],e=hyp(ex,ey,ez);this.err=e;if(e>this.peak)this.peak=e;
   if(e<TUNE.big&&(e<TUNE.small||!this.road||!this.slide(o,ex,ez,dt))){const k=Math.exp(-dt*(e<TUNE.small?9:5));o[1]+=ex*k;o[2]+=ey*Math.exp(-dt*9);o[3]+=ez*k;const s=o[4]*p[4]+o[5]*p[5]+o[6]*p[6]+o[7]*p[7]<0?-1:1,r=Math.exp(-dt*(e<TUNE.small?22:8));let m=0;for(let j=4;j<8;j++){o[j]+=(p[j]*s-o[j])*r;m+=o[j]*o[j]}m=Math.sqrt(m)||1;for(let j=4;j<8;j++)o[j]/=m}
   else if(e<TUNE.big){}
   else if(e<TUNE.far&&this.slide(o,ex,ez,dt)){this.slid=(this.slid||0)+1}
   else{this.fade=.35;this.jumped=(this.jumped||0)+1}}
  else if(p)return p;
  const q=this.shown=p&&p.length===o.length?p:[];for(let j=0;j<o.length;j++)q[j]=o[j];return q}
 // A long way off: bring it back along the road, not through the air. A car drawn too far ahead slows down until the truth catches up, and never rolls back
 slide(o,ex,ez,dt){const R=this.road;if(!R)return false;const A=R.loc(o[1]+ex,o[3]+ez),B=R.loc(o[1],o[3]);if(!A||!B||Math.abs(A.off)>R.half()+6||Math.abs(B.off)>R.half()+6)return false;let d=A.s-B.s;if(R.len){d=((d%R.len)+R.len)%R.len;if(d>R.len/2)d-=R.len}if(Math.abs(d)>TUNE.far*1.2)return false;
  const v=hyp(o[8],o[10]);let n=d*Math.exp(-dt*3.2);/* not for ever: a car put back on the road behind, or standing still, is brought there */if(d>3)this.over=(this.over||0)+dt;else this.over=0;if(d>0&&this.over<1.2)n=Math.max(n,d-v*.75*dt);const y0=o[2],x0=o[1],z0=o[3],p=R.at(B.s+n,B.off+(A.off-B.off)*Math.exp(-dt*4)),t=wrap(p[2]-B.a),s=Math.sin(t/2),c=Math.cos(t/2),[X,Y,Z,W]=[o[4],o[5],o[6],o[7]];o[1]=p[0];o[3]=p[1];this.level(o,x0,y0,z0);o[4]=X*c+Z*s;o[5]=Y*c+W*s;o[6]=Z*c-X*s;o[7]=W*c-Y*s;
  const q=this.shown;if(q){const g=o[4]*q[4]+o[5]*q[5]+o[6]*q[6]+o[7]*q[7]<0?-1:1,r=Math.exp(-dt*9);let m=0;for(let j=4;j<8;j++){o[j]+=(q[j]*g-o[j])*r;m+=o[j]*o[j]}m=Math.sqrt(m)||1;for(let j=4;j<8;j++)o[j]/=m}return true}
 // Somebody whose phone has gone quiet stays on the road where they were, until the room says they have left
 fresh(t){return this.b.length>0&&t-this.b[this.b.length-1][0]<60000}
 // For the test display
 stats(){return{state:this.state,got:this.got,late:this.old,loss:this.lost/Math.max(1,this.got+this.lost),rate:1000/Math.max(1,this.every),buffer:this.b.length?this.b.filter(x=>x[0]>this.last-this.delay).length:0,delay:this.delay,age:this.age*1000,guess:this.ex*1000,fix:this.err}}
}
// How far apart two cars are, both at the same moment. world: straight through the air. road: along the track, from the front car's point of view
export const apart=(a,b)=>hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// Takes the flicker out of a distance shown on screen, without making it late
export class Steady{constructor(){this.v=null;this.r=0}next(x,dt){if(this.v===null||Math.abs(x-this.v)>25||dt<=0)return this.v=x;const e=x-this.v;this.r+=(e/Math.max(dt,.016)*.15-this.r)*Math.min(1,dt*4);return this.v+=e*Math.min(1,dt*(3.5+Math.abs(e)*.8))}}

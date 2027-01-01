// Other players' cars, smoothly. Each car has its own short list of messages, kept in the order they were sent. It is drawn a moment behind the
// newest one, between two known places. When messages stop it is guessed forward for a short while, more and more carefully, then held still and
// marked stale. Nothing here touches the race, the crashes or the player's own car.
export const TUNE={
 full:.25,   // s: a guess is trusted completely for this long
 limit:1,    // s: by now the guess has faded to standing still
 stale:1.2,  // s without news: nobody can say where this car is
 small:2.5,big:14, // m: corrections under small ease out quickly, under big slowly, and above it the car is moved in one go and fades in
 low:50,high:700,  // ms: the least and most it may be drawn behind
 up:90,down:12};   // ms a second: the delay grows at once when messages come late, and shrinks slowly so it never wobbles
const clamp=(x,a,b)=>x<a?a:x>b?b:x,hyp=Math.hypot;
export class Rival{
 constructor(){this.b=[];this.delay=130;this.late=[];this.shown=null;this.last=0;this.state='good';this.age=this.ex=this.err=this.trust=0;this.back=0;this.fade=1;this.bang=null;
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
  if(T<.5){const f2=f*f,f3=f2*f;for(let j=1;j<4;j++)o[j]=(2*f3-3*f2+1)*a[j]+(f3-2*f2+f)*T*a[j+7]+(3*f2-2*f3)*c[j]+(f3-f2)*T*c[j+7]} // follow the speeds as well as the places
  for(let j=4;j<8;j++)o[j]=a[j]*(1-f)+c[j]*f*sg;const m=hyp(o[4],o[5],o[6],o[7])||1;for(let j=4;j<8;j++)o[j]/=m;return o}
 // Carry a car on from its last message: its speed, how it was turning, and whether it was speeding up or braking. The turn and the
 // pedals are believed for a moment only, and the whole guess fades to a stop
 guess(o,b,i,dt){const a=b[i];this.ex=dt;let p=null;for(let k=i-1;k>=0&&k>i-6;k--)if(a[0]-b[k][0]>=90){p=b[k];break}
  let ax=0;if(p){const g=(a[0]-p[0])/1000;if(g<.6)ax=clamp((hyp(a[8],a[10])-hyp(p[8],p[10]))/g,-15,9)}if(a[32]>.5&&ax>-4)ax=-7;
  const v0=hyp(a[8],a[10]),w=clamp(a[11],-1.6,1.6),end=Math.min(dt,TUNE.limit),N=Math.max(1,Math.ceil(end/.05)),h=end/N;let v=v0,d=Math.atan2(a[8],a[10]),turn=0,c=1,x=a[1],z=a[3],y=a[2];
  for(let k=0;k<N;k++){const s=(k+.5)*h;c=s<TUNE.full?1:1-(s-TUNE.full)/(TUNE.limit-TUNE.full);const q=Math.exp(-s*2.2);v=Math.max(0,v+ax*q*h);const r=w*q*h;d+=r;turn+=r*c;x+=Math.sin(d)*v*c*h;z+=Math.cos(d)*v*c*h;if(s<.12)y+=a[9]*h}
  if(dt>=TUNE.limit)c=0;this.trust=c;o[1]=x;o[2]=y;o[3]=z;o[8]=Math.sin(d)*v*c;o[9]=dt<.12?a[9]:0;o[10]=Math.cos(d)*v*c;o[11]=w*Math.exp(-dt*2.2)*c;const s=Math.sin(turn/2),k=Math.cos(turn/2),X=a[4],Y=a[5],Z=a[6],W=a[7];o[4]=X*k+Z*s;o[5]=Y*k+W*s;o[6]=Z*k-X*s;o[7]=W*k-Y*s;if(c<1)for(let j=18;j<26;j++)o[j]*=c}
 // What to draw at the shared time t
 view(t){const dt=clamp((t-this.last)/1000,0,.25);this.last=t;if(this.want){const g=this.want-this.delay;if(g>0)this.delay+=Math.min(dt*TUNE.up,g);else if(g<-12)this.delay+=Math.max(-dt*TUNE.down,g+12)}
  const b=this.b,o=this.at(t-this.delay);if(!o)return null;this.age=(t-b[b.length-1][0])/1000;const quiet=this.age-this.delay/1000;this.state=quiet>TUNE.stale?'stale':this.ex>.02?'guess':'good';
  this.fade+=clamp((this.state==='stale'?.3:1)-this.fade,-dt*2,dt*3);const p=this.shown;
  if(p&&dt>0){ // The step between where it was drawn and where it belongs is taken out bit by bit. Old guesses can never win: they only shrink
   const ex=p[1]+o[8]*dt-o[1],ey=p[2]+o[9]*dt-o[2],ez=p[3]+o[10]*dt-o[3],e=hyp(ex,ey,ez);this.err=e;if(e>this.peak)this.peak=e;
   if(e<TUNE.big){const k=Math.exp(-dt*(e<TUNE.small?9:5));o[1]+=ex*k;o[2]+=ey*Math.exp(-dt*9);o[3]+=ez*k;const s=o[4]*p[4]+o[5]*p[5]+o[6]*p[6]+o[7]*p[7]<0?-1:1,r=Math.exp(-dt*(e<TUNE.small?22:8));let m=0;for(let j=4;j<8;j++){o[j]+=(p[j]*s-o[j])*r;m+=o[j]*o[j]}m=Math.sqrt(m)||1;for(let j=4;j<8;j++)o[j]/=m}
   else{this.fade=.15;this.jumped=(this.jumped||0)+1}}
  else if(p)return p;
  const q=this.shown=p&&p.length===o.length?p:[];for(let j=0;j<o.length;j++)q[j]=o[j];return q}
 fresh(t){return this.b.length>0&&t-this.b[this.b.length-1][0]<8000}
 // For the test display
 stats(){return{state:this.state,got:this.got,late:this.old,loss:this.lost/Math.max(1,this.got+this.lost),rate:1000/Math.max(1,this.every),buffer:this.b.length?this.b.filter(x=>x[0]>this.last-this.delay).length:0,delay:this.delay,age:this.age*1000,guess:this.ex*1000,fix:this.err}}
}
// How far apart two cars are, both at the same moment. world: straight through the air. road: along the track, from the front car's point of view
export const apart=(a,b)=>hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// Takes the flicker out of a distance shown on screen, without making it late
export class Steady{constructor(){this.v=null;this.r=0}next(x,dt){if(this.v===null||Math.abs(x-this.v)>25||dt<=0)return this.v=x;const e=x-this.v;this.r+=(e/Math.max(dt,.016)*.15-this.r)*Math.min(1,dt*4);return this.v+=e*Math.min(1,dt*(3.5+Math.abs(e)*.8))}}

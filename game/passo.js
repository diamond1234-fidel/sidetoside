// The road of Strada: Passo Sera, 24 km from the lake over the mountains to the coast, exactly as it is there (MIT licence, see
// real/STRADA-LICENSE.txt). One table, used by the physics here and by the picture in real/passo.js. Each of its six parts is a race of its own.
import{World}from'../physics/surface.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
export const LENGTH=24000,STAGE=4000,PAVE=4.25;
// Metres of road added on each side of Strada's: two lanes became six, so twenty cars have room. The picture (render/strada/route-passo.js) and the physics below both read it here
export const EXTRA=8.063;
const sections=6,stageAt=d=>clamp(Math.floor(d/STAGE),0,sections-1);
export function random(seed){
  let x=seed|0
  return ()=>{
    x=x+0x6d2b79f5|0
    let t=Math.imul(x^x>>>15,1|x)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
// All world queries share the same arc length table. Positive offset is the uphill shoulder.
export const pad=1600;const size=LENGTH+pad*2+10
const X=new Float64Array(size), Z=new Float64Array(size), Y=new Float64Array(size),
      A=new Float64Array(size), K=new Float64Array(size), S=new Float64Array(size), B=new Float64Array(size)
const elevation=[
  [-1700,48],[-200,68],[0,62],[181,55],[530,61],[1130,85],[1600,67],[2270,34],[2690,25],[2970,39],[3500,20],[4040,38],
  [4700,71],[4960,68],[5540,95],[5910,121],[6400,99],[6760,103],[7350,57],[7800,26],[8400,11],[8750,24],[9170,29],[9610,18],[10106,36],[10740,62],[11060,65],[11450,88],[11720,79],[12410,117],
  [13190,174],[13600,185],[14180,217],[14600,198],[15500,267],[15940,289],[16380,322],[16700,338],[17440,354],[18000,326],[18300,301],[18880,278],[19400,242],[19770,214],[20100,222],[20600,184],[21030,163],[21440,135],[22040,119],[22540,83],[23010,75],[23400,47],[23870,58],[24180,65],[25700,72]
]
function sampleSpline(points,d,i){
  const [a,y]=points[i], [b,t]=points[i+1], [c,r]=points[Math.max(0,i-1)], [e,q]=points[Math.min(i+2,points.length-1)]
  const f=(d-a)/(b-a)
  const m0=(t-r)*(b-a)/(b-c),m1=(q-y)*(b-a)/(e-a)
  return mix(y,t,f*f*(3-2*f))+f*(1-f)*((1-f)*m0-f*m1)
}
const initHeading=[[-1700,0],[-440,-.16],[-189,.31],[-76,-.028],[-12,-.009],[5,.007],[73,.395],[105,.48],[190,-.281],[235,-.336],[317,.385],[376,.416],[468,-.174],[552,-.465],[661,.199],[721,.192],[851,-.354],[999,-.196]]
function buildPath(){
  const nodes=initHeading.slice()
  const rng=random(0xd66e21)
  let d=999,a=-.196
  while(d<LENGTH+pad+20){
    const sec=stageAt(d)
    const twist=[.9,.93,.84,1.04,1.16,.90][sec]
    const b=rng()>.73?a*.48+(rng()-.5)*.51:-Math.sign(a||1)*(.15+rng()*.57)*twist
    const span=Math.max(Math.abs(a-b)*[118,107,132,100,86,111][sec],(74+rng()**2*125)/twist)
    d+=span
    nodes.push([d,b]);a=b
    if(rng()<.21){
      d+=28+26*rng()
      a*=.945; nodes.push([d,a])
    }
  }
  let gi=0,hi=0
  for(let i=0;i<size;i++){
    const d=i-pad
    while(d>nodes[gi+1][0])gi++
    while(d>elevation[hi+1][0])hi++
    A[i]=sampleSpline(nodes,d,gi)
    Y[i]=sampleSpline(elevation,d,hi)+1.55*Math.sin(.019*d+.16)+.8*Math.sin(.0083*d+.51)+.117*Math.sin(d*.047)
    if(i>0){
      const theta=(A[i-1]+A[i])*.5
      const len=Math.sqrt(1-(Y[i]-Y[i-1])**2)
      X[i]=X[i-1]+Math.sin(theta)*len;Z[i]=Z[i-1]-Math.cos(theta)*len
    }
  }
  for(let i=1;i<size-1;i++){
    S[i]=(Y[i+1]-Y[i-1])*.5
    K[i]=(A[i+1]-A[i-1])*.5
    B[i]=clamp((A[Math.min(size-1,i+15)]-A[Math.max(0,i-15)])*-.114,-.065,.065)
  }
  const ox=X[pad],oz=Z[pad]
  for(let i=0;i<size;i++){X[i]-=ox;Z[i]-=oz}
}
buildPath();
export const PATH={X,Z,Y,A,K,S,B,size};
const get=(t,d)=>{const a=clamp(d+pad,1,size-3),i=Math.floor(a);return t[i]+(t[i+1]-t[i])*(a-i)};
// id: [name, where it starts, how long the race is]
export const PARTS={lago:['Lago di Sera',60,3900],bosco:['Bosco Verde',4000,3900],sanluca:['San Luca',8000,3900],valle:['Val di Rocca',12000,3900],aquile:['Passo delle Aquile',16000,3900],costa:['Costa d’Oro',20000,3700],sera:['Passo Sera, full road',60,23600]};
export const isPasso=k=>Object.hasOwn(PARTS,k);
// The game turns Strada's world half round: x and z change sign, and left becomes positive
const CELL=64,grid=new Map();for(let i=0;i<size;i+=16){const k=Math.floor(-X[i]/CELL)*65536+Math.floor(-Z[i]/CELL);for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){const q=k+m*65536+n,l=grid.get(q);l?l.push(i):grid.set(q,[i])}}
let last=pad;
// Where on the road is this? d along it, off to the left of the middle
export function spot(x,z){const X0=-x,Z0=-z;let i=clamp(Math.round(last),1,size-3),b=(X[i]-X0)**2+(Z[i]-Z0)**2;if(b>400){let bi=-1,bd=1e18;for(const k of grid.get(Math.floor(x/CELL)*65536+Math.floor(z/CELL))||[]){const e=(X[k]-X0)**2+(Z[k]-Z0)**2;if(e<bd){bd=e;bi=k}}if(bi<0){for(let k=0;k<size;k+=32){const e=(X[k]-X0)**2+(Z[k]-Z0)**2;if(e<bd){bd=e;bi=k}}}i=clamp(bi,1,size-3)}
 let d=i,a=0,u=0,v=0;for(let n=0;n<4;n++){const q=clamp(d,1,size-3),j=Math.floor(q),f=q-j;a=A[j]+(A[j+1]-A[j])*f;u=X0-(X[j]+(X[j+1]-X[j])*f);v=Z0-(Z[j]+(Z[j+1]-Z[j])*f);const e=u*Math.sin(a)-v*Math.cos(a);d=q+e;if(Math.abs(e)<.002)break}last=d;return{d:d-pad,off:-(u*Math.cos(a)+v*Math.sin(a)),a:-a}}
const LANES6=[2,-2,6,-6,10,-10];
// How high a ramp is at a place. It bends up gently out of the road over its first half and is straight after that, so the car rolls on
// without a knock and leaves at a steady angle. The sides slope too, so touching the edge of a ramp lifts a wheel instead of hitting a wall
const BENDS_IN=.46,rise=t=>t<BENDS_IN?1.3*t*t/(2*BENDS_IN):1.3*(t-BENDS_IN/2);
export const liftOf=ramps=>(x,z)=>{for(const r of ramps){const u=x-r.x,v=z-r.z;if(u*u+v*v>1500)continue;const d=u*r.sa+v*r.ca,c=u*r.ca-v*r.sa;if(d<=0||d>=r.L+.3||Math.abs(c)>r.w/2)continue;const t=d/r.L,e=Math.min(1,(r.w/2-Math.abs(c))/.5);return(d<r.L?r.h*rise(t)*(1+r.tw*t*c/(r.w/2)):r.h*(1+r.tw*c/(r.w/2))*(1-(d-r.L)/.3))*e*e*(3-2*e)}return 0};
const TUNNELS=[[1472,1648],[5352,5512],[7112,7352],[10400,10560],[12912,13128],[14800,14944],[16312,16720],[19040,19144],[21136,21336],[22960,23152]],TOWNS=[[2096,2392],[3248,3520],[7792,8544],[9632,9920],[10720,11112],[12128,12400],[15304,15648],[18640,18840],[21456,21920],[23232,23472]];
// Ramps stand where the road is straight before and after them, away from tunnels and villages, left and right in turn
function findRamps(d0,length,bendy=.0042){const out=[];let side=1;const clear=(a,b)=>![...TUNNELS,...TOWNS].some(q=>b>q[0]-25&&a<q[1]+25);for(let d=d0+430;d<d0+length-260;d+=10){let ok=clear(d-20,d+190);for(let u=-20;ok&&u<150;u+=10)ok=Math.abs(get(K,d+u))<bendy&&Math.abs(get(S,d+u+15)-get(S,d+u))<.02;if(!ok)continue;const tw=out.length%3===2?.5:0;out.push([d-d0,side*7.9,5.8,tw?1.35:out.length%2?1.5:1.1,24,tw]);side=-side;d+=850}return out.length||bendy>.009?out:findRamps(d0,length,bendy*1.35)}
export function passo(id,long=false){const[name,D0,len0]=PARTS[id],d0=long?Math.min(D0,24000-9600):D0,length=long?Math.max(len0,9300):len0,half=PAVE+EXTRA,wall=4.72+EXTRA,end=length+Math.min(700,Math.max(200,24000+500-d0-length)),back=-46,w=new World({surface:(x,z)=>{const q=spot(x,z),o=Math.abs(q.off);return o<half+.12?'asphalt':o<half+.55?'gravel':'grass'},shape:(x,z)=>{const q=spot(x,z),l=clamp(-q.off,-6.5-EXTRA,6.5+EXTRA),u=Math.abs(l)<=3.4+EXTRA?l*3.4/(3.4+EXTRA):Math.abs(l)-EXTRA;return get(Y,q.d)+l*get(B,q.d)-.00117*u*u}}),land=w.shape.bind(w);
 const along=(x,z)=>{const q=spot(x,z);return{s:q.d-d0,off:q.off,a:q.a}},point=(s,o=0)=>{const d=s+d0,a=get(A,d);return[-(get(X,d)-o*Math.cos(a)),-(get(Z,d)-o*Math.sin(a)),-a]},curve=s=>-get(K,s+d0);
 w.edge=(p,m)=>{const q=along(p[0],p[2]);return Math.abs(q.off)>wall-m||q.s>end-m-3||q.s<back+m+3};
 w.barrier=(P,r)=>{const q=along(P[0],P[2]);if(P[1]-get(Y,q.s+d0)>2)return null;const g=-Math.sign(q.off),n=[Math.cos(q.a)*g,0,-Math.sin(q.a)*g],t=[Math.sin(q.a),0,Math.cos(q.a)];let h=[Math.abs(q.off)+r-wall,n];const f=q.s+r-end,b=back-(q.s-r);if(f>h[0])h=[f,[-t[0],0,-t[2]]];if(b>h[0])h=[b,t];return h[0]>0?h:null};
 const ramps=findRamps(d0,length).map(([s,o,wd,h,L,tw])=>{const[x,z,a]=point(s,o);return{i:0,s,lip:s+L,o,w:wd,a,x,z,sa:Math.sin(a),ca:Math.cos(a),h,L,tw,k:h*1.3/L}}),lift=liftOf(ramps);if(ramps.length){w.shape=(x,z)=>land(x,z)+lift(x,z);w.jumps=true}
 return{kind:'drag',id,name,long,ramps,land,passo:true,grid:true,grip:30,world:w,length,end,half,wall,d0,count:6,lanes:LANES6,z0:0,along,point,curve,height:s=>get(Y,s+d0),guide:(x,z)=>{const q=along(x,z);return{a:q.a,off:q.off,half,k:d=>curve(q.s+d)}},spawn:i=>{const p=point(-5-Math.floor(i/6)*9-(i%6)*1.3,LANES6[i%6]);return{x:p[0],z:p[1],a:p[2]}}}}

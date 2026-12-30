// The three places to drive. This file is only shapes and surfaces, so the physics tests can use it too.
import{World}from'../physics/surface.js';import{clamp,smooth}from'../physics/math.js';
export const TENS=[20000,50000,100000]; // m, how long the ten-turn road can be
export const MAXLEN=10000; // m, the longest drag strip
export const TRACKS={city:'Neon Harbour',bend:'One-turn road',ten:'Ten-turn road',drag:'Drag strip',circuit:'Copper Bay circuit',ground:'Test ground'};
export const strip=k=>k==='drag'||k==='bend'||k==='ten'; // from a start line to a finish line, not laps
export const BENDS=[30,60,90];
const spline=(c,n)=>{const out=[],m=c.length;for(let i=0;i<m;i++){const[a,b,d,e]=[c[(i+m-1)%m],c[i],c[(i+1)%m],c[(i+2)%m]];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t2+(3*b[j]-a[j]-3*d[j]+e[j])*t3);out.push([f(0),f(1)])}}return out};
export const LANE=4.4,strips=[6,10,15,20]; // m a lane, and the lane counts a strip can have
export const lanesFor=n=>strips.find(k=>k>=n)||20;
export function dragStrip(length,cars=2){
 const L=clamp(+length||402,50,MAXLEN),stop=Math.max(450,Math.min(L>3000?2200:1100,L*.9+300)),end=L+stop,count=lanesFor(cars),half=count*LANE/2+1.5,lanes=[...Array(count)].map((_,i)=>(i%2?-1:1)*(Math.floor(i/2)+.5)*LANE-(count%2?LANE/2:0));
 const w=new World({surface:(x,z)=>Math.abs(x)<=half+.6?(z>-12&&z<18&&Math.abs(x)<half-1.5?'prep':z<end&&z>-70?'asphalt':z<end+90?'gravel':'grass'):'grass'});
 w.edge=(p,m)=>Math.abs(p[0])>half-m||p[2]>end+90-m-3||p[2]<-70+m+3;
 w.barrier=(P,r)=>{if(P[1]>1.2)return null;let h=[Math.abs(P[0])+r-half,[-Math.sign(P[0]),0,0]];const f=P[2]+r-end-90,b=-70-(P[2]-r);if(f>h[0])h=[f,[0,0,-1]];if(b>h[0])h=[b,[0,0,1]];return h[0]>0?h:null};
 return{kind:'drag',id:'drag',guide:(x,z)=>({a:0,off:x,half,k:()=>0}),world:w,length:L,end,half,count,lanes,z0:-1.7,spawn:(i,c)=>({x:lanes[i]??0,z:-(c?c.zf-c.cg[2]+c.tyres[0].R*.25:1.6)-.12,a:0})}}
// A straight, one wide smooth turn, and another straight. Distances run along the middle of the road
export const bendLength=(L,deg)=>Math.max(800,L);
// Ten turns of different sharpness, left and right, with long straights between
export function tenRoad(length,cars=2){const L=TENS.includes(+length)?+length:TENS[2],count=lanesFor(cars),half=count*LANE/2+1.5,wall=half+9,lanes=[...Array(count)].map((_,i)=>(i%2?-1:1)*(Math.floor(i/2)+.5)*LANE-(count%2?LANE/2:0)),stop=2200,end=L+stop,turns=[[60,-1],[90,1],[45,-1],[30,1],[90,-1],[60,1],[30,-1],[75,1],[60,-1],[30,1]],rad={30:460,45:380,60:320,75:280,90:240},arcs=turns.map(([d,g])=>rad[d]*d*Math.PI/180),W=[1,.8,1.3,.6,1.2,.9,1.4,.7,1.1,.8,1.2],free=L-arcs.reduce((a,b)=>a+b),sum=W.reduce((a,b)=>a+b),P=[];
 // Straights and turns one after the other: where each starts, which way it points, and how long it is
 let s=-200,x=0,z=-200,a=0;const add=(len,R,d)=>{const p={s,x,z,a,len,R,d};P.push(p);if(R){const cx=x+Math.cos(a)*d*R,cz=z-Math.sin(a)*d*R;p.cx=cx;p.cz=cz;a+=d*len/R;x=cx-Math.cos(a)*d*R;z=cz+Math.sin(a)*d*R}else{x+=Math.sin(a)*len;z+=Math.cos(a)*len}s+=len};
 W.forEach((w,i)=>{add(free*w/sum+(i?0:200)+(i===W.length-1?stop+300:0));if(i<turns.length)add(arcs[i],rad[turns[i][0]],turns[i][1])});const bends=P.filter(p=>p.R).map((p,i)=>({s:p.s,len:p.len,R:p.R,d:p.d,deg:turns[i][0]}));
 const point=(q,o=0)=>{let p=P[0];for(const e of P)if(q>=e.s)p=e;const f=q-p.s;if(!p.R)return[p.x+Math.sin(p.a)*f+Math.cos(p.a)*o,p.z+Math.cos(p.a)*f-Math.sin(p.a)*o,p.a];const b=p.a+p.d*f/p.R;return[p.cx+Math.cos(b)*(o-p.d*p.R),p.cz-Math.sin(b)*(o-p.d*p.R),b]};
 const on=(p,x,z)=>{if(!p.R){const u=x-p.x,v=z-p.z,S=Math.sin(p.a),C=Math.cos(p.a);return[u*S+v*C,u*C-v*S,p.a]}const u=x-p.cx,v=z-p.cz,r=Math.hypot(u,v)||1,b=Math.atan2(p.d*v/r,-p.d*u/r),f=Math.atan2(Math.sin(b-p.a),Math.cos(b-p.a))*p.d;return[f*p.R,p.d*(p.R-r),b]};
 // Only a few pieces are near any one place, so look them up by square
 const cell=400,grid=new Map();P.forEach((p,i)=>{for(let f=-cell;f<=p.len+cell;f+=150){const q=point(clamp(p.s+f,p.s,p.s+p.len-1e-6));const a=Math.floor(q[0]/cell),b=Math.floor(q[1]/cell);for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){const k=(a+m)*8192+b+n,l=grid.get(k);if(!l)grid.set(k,[i]);else if(!l.includes(i))l.push(i)}}});
 const along=(x,z)=>{const l=grid.get(Math.floor(x/cell)*8192+Math.floor(z/cell));let best=null,bd=1e9;for(const i of l||P.keys()){const p=P[i],[f,o,a]=on(p,x,z),d=Math.max(0,-f,f-p.len)*4+Math.abs(o);if(d<bd){bd=d;best=[p.s+f,o,a]}}return{s:best[0],off:best[1],a:best[2]}};
 const curve=s=>{let k=0;for(const b of bends)if(s>b.s-31&&s<b.s+b.len+31)k+=b.d*smooth(b.s-30,b.s+30,s)*(1-smooth(b.s+b.len-30,b.s+b.len+30,s))/b.R;return k},kerb=s=>bends.some(b=>s>b.s-40&&s<b.s+b.len+40);
 const w=new World({surface:(x,z)=>{const q=along(x,z),o=Math.abs(q.off);if(q.s<-70)return'grass';if(q.s>end)return o<half?'gravel':'grass';if(o<half)return q.s>-12&&q.s<18&&o<half-1.5?'prep':'asphalt';return o<half+1.4&&kerb(q.s)?'kerb':'grass'}});
 w.edge=(p,m)=>{const q=along(p[0],p[2]);return Math.abs(q.off)>wall-m||q.s>end+90-m-3||q.s<-70+m+3};
 w.barrier=(B,r)=>{if(B[1]>1.2)return null;const q=along(B[0],B[2]),n=[Math.cos(q.a),0,-Math.sin(q.a)],t=[Math.sin(q.a),0,Math.cos(q.a)],g=-Math.sign(q.off);let h=[Math.abs(q.off)+r-wall,[n[0]*g,0,n[2]*g]];const f=q.s+r-end-90,b=-70-(q.s-r);if(f>h[0])h=[f,[-t[0],0,-t[2]]];if(b>h[0])h=[b,t];return h[0]>0?h:null};
 return{kind:'drag',id:'ten',world:w,length:L,end,half,wall,count,lanes,z0:-1.7,bends,along,point,curve,guide:(x,z)=>{const q=along(x,z);return{a:q.a,off:q.off,half,k:d=>curve(q.s+d)}},spawn:(i,c)=>({x:lanes[i]??0,z:-(c?c.zf-c.cg[2]+c.tyres[0].R*.25:1.6)-.12,a:0})}}
export function bendRoad(length,deg=90,cars=2){
 const T=(BENDS.includes(+deg)?+deg:90)*Math.PI/180,R={30:460,60:320,90:240}[Math.round(T*180/Math.PI)],arc=R*T,L=clamp(bendLength(+length||1000),800,MAXLEN),A=(L-arc)*.5,stop=Math.max(500,Math.min(L>3000?2200:1200,L*.9+300)),end=L+stop,count=lanesFor(cars),half=count*LANE/2+1.5,wall=half+9,lanes=[...Array(count)].map((_,i)=>(i%2?-1:1)*(Math.floor(i/2)+.5)*LANE-(count%2?LANE/2:0));
 const cT=Math.cos(T),sT=Math.sin(T),E=[-R+R*cT,A+R*sT];
 const along=(x,z)=>{if(z<=A)return{s:z,off:x,a:0};const u=x+R,v=z-A,f=Math.atan2(v,u);if(f<=T&&f>=0)return{s:A+R*f,off:Math.hypot(u,v)-R,a:-f};const p=x-E[0],q=z-E[1];return{s:A+arc-p*sT+q*cT,off:p*cT+q*sT,a:-T}};
 const point=(s,o=0)=>{if(s<=A)return[o,s,0];if(s<A+arc){const f=(s-A)/R;return[-R+(R+o)*Math.cos(f),A+(R+o)*Math.sin(f),-f]}const d=s-A-arc;return[E[0]-d*sT+o*cT,E[1]+d*cT+o*sT,-T]};
 // The turn eases in and out, so the steering help and the speed limits do too
 const curve=s=>-smooth(A-30,A+30,s)*(1-smooth(A+arc-30,A+arc+30,s))/R;
 const w=new World({surface:(x,z)=>{const q=along(x,z),o=Math.abs(q.off);if(q.s<-70)return'grass';if(q.s>end)return o<half?'gravel':'grass';if(o<half)return q.s>-12&&q.s<18&&o<half-1.5?'prep':'asphalt';return o<half+1.4&&q.s>A-40&&q.s<A+arc+40?'kerb':'grass'}});
 w.edge=(p,m)=>{const q=along(p[0],p[2]);return Math.abs(q.off)>wall-m||q.s>end+90-m-3||q.s<-70+m+3};
 w.barrier=(P,r)=>{if(P[1]>1.2)return null;const q=along(P[0],P[2]),n=[Math.cos(q.a),0,-Math.sin(q.a)],t=[Math.sin(q.a),0,Math.cos(q.a)],g=-Math.sign(q.off);let h=[Math.abs(q.off)+r-wall,[n[0]*g,0,n[2]*g]];const f=q.s+r-end-90,b=-70-(q.s-r);if(f>h[0])h=[f,[-t[0],0,-t[2]]];if(b>h[0])h=[b,t];return h[0]>0?h:null};
 return{kind:'drag',id:'bend',deg:Math.round(T*180/Math.PI),world:w,length:L,end,half,wall,count,lanes,z0:-1.7,A,arc,R,along,point,guide:(x,z)=>{const q=along(x,z);return{a:q.a,off:q.off,half,k:d=>curve(q.s+d)}},spawn:(i,c)=>({x:lanes[i]??0,z:-(c?c.zf-c.cg[2]+c.tyres[0].R*.25:1.6)-.12,a:0})}}
// Two closed tracks. The city is wider, faster and has no sharp corners
const BAY={id:'circuit',half:11,wall:27,N:1000,shape:(x,z)=>{const e=smooth(-95,30,x);return e*(3.4*Math.sin(x/105+.6)*Math.cos(z/120)+2.2*Math.sin(z/88+1.1))-e*2.0},ctl:[[0,0],[0,170],[25,320],[130,400],[260,360],[290,240],[205,160],[225,55],[340,20],[425,110],[500,255],[620,260],[680,110],[590,-60],[430,-140],[270,-100],[160,-215],[40,-160]]};
const CITY={id:'city',half:14,wall:17.5,N:1700,shape:()=>0,ctl:[[0,0],[0,260],[20,520],[130,760],[370,860],[640,800],[820,620],[900,380],[1080,220],[1320,200],[1500,40],[1520,-230],[1370,-440],[1110,-500],[860,-430],[640,-470],[420,-610],[180,-560],[40,-340]]};
export const circuit=()=>loop(BAY),city=()=>loop(CITY);
function loop({id,ctl,half,wall,N,shape:hill}){
 const raw=spline(ctl,120),cum=[0];
 for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];cum.push(cum[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const len=cum[raw.length],step=len/N,pts=[];let k=0;for(let i=0;i<N;i++){const s=i*step;while(cum[k+1]<s)k++;const t=(s-cum[k])/(cum[k+1]-cum[k]),a=raw[k],b=raw[(k+1)%raw.length];pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
 const at=i=>pts[(i%N+N)%N],ang=pts.map((p,i)=>Math.atan2(at(i+1)[0]-at(i-1)[0],at(i+1)[1]-at(i-1)[1])),nor=ang.map(a=>[Math.cos(a),-Math.sin(a)]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),bend=pts.map((p,i)=>wrap(ang[(i+6)%N]-ang[(i-6+N)%N])/(12*step));
 const kerb=pts.map((p,i)=>{for(let q=-12;q<=12;q+=4)if(Math.abs(bend[(i+q+N)%N])>.0085)return true;return false}),cell=8,grid=new Map();
 pts.forEach((p,i)=>{const a=Math.floor(p[0]/cell),b=Math.floor(p[1]/cell);for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){const key=(a+x)*4096+b+z,o=grid.get(key),d=((a+x+.5)*cell-p[0])**2+((b+z+.5)*cell-p[1])**2;if(!o||d<o[1])grid.set(key,[i,d])}});
 const near=(x,z)=>{const g=grid.get(Math.floor(x/cell)*4096+Math.floor(z/cell));if(!g)return null;let b=g[0],bd=1e9;for(let q=-6;q<=6;q++){const j=(g[0]+q+N)%N,p=pts[j],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;b=j}}const p=pts[b],n=nor[b];return{i:b,off:(x-p[0])*n[0]+(z-p[1])*n[1]}};
 const w=new World({shape:hill,surface:(x,z)=>{const q=near(x,z);if(!q)return'grass';const o=Math.abs(q.off);return o<half?'asphalt':o<half+1.3&&kerb[q.i]?'kerb':id==='city'?'concrete':o<half+6&&kerb[q.i]?'gravel':'grass'}});
 w.edge=(p,m)=>{const q=near(p[0],p[2]);return!q||Math.abs(q.off)>wall-m};
 w.barrier=(P,r)=>{const q=near(P[0],P[2]);if(!q||P[1]>hill(P[0],P[2])+1.3)return null;const n=nor[q.i],s=Math.sign(q.off),d=Math.abs(q.off)+r-wall;return d>0?[d,[-n[0]*s,0,-n[1]*s]]:null};
 const soft=bend.map((_,i)=>{let s=0;for(let q=-4;q<=4;q++)s+=bend[(i+q+N)%N];return s/9}),guide=(x,z)=>{const q=near(x,z);if(!q)return null;return{a:ang[q.i],off:q.off,half,k:d=>soft[((q.i+Math.round(d/step))%N+N)%N]}};
 return{kind:'circuit',id,guide,world:w,pts,ang,nor,bend,kerb,near,N,step,len,half,wall,spawn:i=>{const c=i%3,j=N-Math.round((9+Math.floor(i/3)*9+c*3)/step),p=pts[j],o=[6,0,-6][c];return{x:p[0]+nor[j][0]*o,z:p[1]+nor[j][1]*o,a:ang[j]}}}}
export const LANES=['concrete','wet','gravel','dirt','sand','grass','snow','ice'];
export function testGround(){
 const pad=(x,z,a,b,c,d)=>x>=a&&x<b&&z>=c&&z<d;
 const surface=(x,z)=>{if(pad(x,z,24,25.6,40,200))return'kerb';if(pad(x,z,60,252,0,240))return LANES[Math.floor((x-60)/24)];if(pad(x,z,-30,30,-60,1000)||pad(x,z,-300,-50,0,240)||pad(x,z,-300,270,-60,0)||pad(x,z,-300,270,240,300)||pad(x,z,-50,60,0,240)&&false)return'asphalt';return'grass'};
 const shape=(x,z)=>{let h=0;if(x>-29&&x<-17){const e=smooth(-29,-28.4,x)*(1-smooth(-17.6,-17,x));if(z>40&&z<120){const q=(z-40)%16;if(q<.6)h+=.06*Math.sin(q/.6*Math.PI)**2*e}else if(z>=130&&z<=220)h+=.045*(1-Math.cos((z-130)/6*2*Math.PI))/2*smooth(130,136,z)*(1-smooth(214,220,z))*e;}
  if(x>-55&&x<0&&z>380&&z<520)h+=4.2*smooth(380,425,z)*(1-smooth(465,510,z))*smooth(-55,-29,x)*(1-smooth(-17,0,x));
  if(x>24&&x<25.6&&z>40&&z<200)h+=.055*Math.min(1,(x-24)/.35)*(.72+.28*Math.cos(z*2*Math.PI/.75));return h};
 const walls=[{x:20,z:440,hx:5,hz:1,h:1.7},{x:18,z:540,hx:5,hz:1,h:1.7,a:Math.PI/4},{x:20,z:350,r:.3,h:3.4}],w=new World({surface,shape,walls});
 const cones=[];for(let i=0;i<9;i++)cones.push([-2,150+i*18]);for(const[r,x,z]of[[14,-120,120],[14,-215,120]])for(let i=0;i<10;i++){const a=i/10*2*Math.PI;cones.push([x+r*Math.cos(a),z+r*Math.sin(a)])}
 return{kind:'ground',world:w,walls,cones,spawn:i=>({x:i?4:0,z:-20,a:0}),places:{'Main straight':[0,-20,0],'Drift pad':[-168,20,0],'Road surfaces':[72,-30,0],'Rough road':[-23,10,0],'Hill':[-23,330,0],'Cones':[-.6,90,0],'Crash wall':[20,390,0]}}}
export const makeTrack=(k,o={})=>k==='drag'?dragStrip(o.length,o.cars):k==='bend'?bendRoad(o.length,o.deg,o.cars):k==='ten'?tenRoad(o.length,o.cars):k==='circuit'?circuit():k==='city'?city():testGround();

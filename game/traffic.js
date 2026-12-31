// Ordinary cars on the road. Each keeps one lane and one speed, so where they are follows from the clock alone and every phone sees
// the same traffic without sending anything. Hit one and it is thrown aside, on every screen.
import{T,phone,col}from'./kit.js';import{trafficShapes}from'./cars3d.js';import{clamp}from'../physics/math.js';
export const TRAFFIC={off:'No traffic',one:'One way',two:'Two way'};
const PAINT=['#c9ccd0','#2a2d33','#7b8188','#8e1c20','#1d3f73','#e8e5dc','#4a5a48','#b98a2c'],KINDS=['saloon','hatch','suv','mini','pickup'],MANY=phone?22:40;
export class Traffic{
 constructor(scene,track,{mode='one',seed=1}={}){this.scene=scene;this.track=track;this.hit=new Map();this.loop=track.kind==='circuit';const P=this.P=this.loop?track.len:track.end+60,half=track.half-2;let r=(Math.abs(Math.floor(seed))%2147483000)+77;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)rnd();
  const n=clamp(Math.floor(2*half/4.2),2,mode==='two'?6:5),use=n%2&&mode==='two'?n-1:n;this.lanes=[];let id=0;
  for(let i=0;i<use;i++){const off=-half+(i+.5)*2*half/use,back=mode==='two'&&off>0,v=(back?-1:1)*(24+rnd()*9+(back?0:(1-Math.abs(off)/half)*5)),cars=[];let s=rnd()*150;while(s<P-60){const k=KINDS[Math.floor(rnd()*KINDS.length)];
    // Nobody in the way of the start
    const near=x=>this.loop?((x+P/2)%P+P)%P-P/2:x,a=near(s);if(!(a>-140&&a<(back?620:260)))cars.push({id,s,k,c:PAINT[Math.floor(rnd()*PAINT.length)],l:k==='mini'?3.5:k==='pickup'?5.4:4.7});id++;s+=(P>20000?190:120)+rnd()*(P>20000?330:210)}this.lanes.push({off,v,cars})}
  this.count=id;const G=trafficShapes();this.mesh={};for(const k of KINDS){const mk=(g,m)=>{const q=new T.InstancedMesh(g,m,MANY);q.frustumCulled=false;q.castShadow=!phone;q.count=0;scene.add(q);return q};this.mesh[k]={paint:mk(G[k].paint,new T.MeshStandardMaterial({color:'#fff',metalness:.35,roughness:.45,side:T.DoubleSide})),rest:mk(G[k].rest,G.mats.rest),glass:mk(G[k].glass,G.mats.glass),lamp:mk(G[k].lamp,G.mats.lamp)};this.mesh[k].paint.setColorAt(0,new T.Color());for(const x of['rest','glass','lamp'])this.mesh[k][x].instanceMatrix=this.mesh[k].paint.instanceMatrix}this.d=new T.Object3D()}
 // The cars between a metres behind and b metres ahead of s, at T seconds after green
 near(s,a,b,T){const P=this.P,out=[],t=Math.max(0,T);for(const L of this.lanes){const C=L.cars;if(!C.length)continue;const shift=L.v*t,base=s-shift;for(const k of[0]){let lo=(((base-a)%P)+P)%P,left=a+b;
    // first car at or after lo
    let i=0,j=C.length;while(i<j){const m=(i+j)>>1;C[m].s<lo?i=m+1:j=m}for(let c=0;c<C.length;c++){const q=C[(i+c)%C.length],d=((q.s-lo)%P+P)%P;if(d>left)break;const h=this.hit.get(q.id);if(h&&t-h.T<9&&t>=h.T)continue;const at=s-a+d;if(!this.loop&&(at<0||at>P-60))continue;out.push({id:'t'+q.id,n:q.id,s:at,off:L.off,v:L.v,q,L})}}}return out}
 knock(n,T,v){this.hit.set(n,{T,v})}
 pose(s,off){const t=this.track;if(this.loop){const N=t.N,u=((s/t.step)%N+N)%N,i=Math.floor(u),j=(i+1)%N,g=u-i,A=t.pts[i],B=t.pts[j],n=t.nor[i],w=t.nor[j];let da=t.ang[j]-t.ang[i];da=Math.atan2(Math.sin(da),Math.cos(da));return[A[0]+(B[0]-A[0])*g+(n[0]+(w[0]-n[0])*g)*off,A[1]+(B[1]-A[1])*g+(n[1]+(w[1]-n[1])*g)*off,t.ang[i]+da*g]}return t.point?t.point(s,off):[off,s,0]}
 draw(s,T){const t=this.track,H=t.world.shape,n={},d=this.d,put=(k,c)=>{d.updateMatrix();const m=this.mesh[k],i=n[k]=(n[k]??-1)+1;if(i>=MANY)return;m.paint.setMatrixAt(i,d.matrix);m.paint.setColorAt(i,(this.cc||(this.cc=new window.THREE.Color())).set(c).convertSRGBToLinear())};d.scale.setScalar(1);d.rotation.order='YXZ';
  for(const c of this.near(s,phone?120:200,phone?750:1100,T)){const p=this.pose(c.s,c.off);d.position.set(p[0],H(p[0],p[1]),p[1]);d.rotation.set(0,p[2]+(c.v<0?Math.PI:0),0);put(c.q.k,c.q.c)}
  // The ones that were hit: thrown, tumbling, then gone
  for(const[id,h]of this.hit){const a=Math.max(0,T)-h.T;if(a>5||a<0)continue;const L=this.lanes.find(l=>l.cars.some(q=>q.id===id)),q=L.cars.find(q=>q.id===id);if(!h.p){const w=((q.s+L.v*h.T)%this.P+this.P)%this.P,p=this.pose(w,L.off);h.p=[p[0],0,p[1],p[2]+(L.v<0?Math.PI:0)];h.side=id%2?1:-1}const u=Math.min(a,1.5),air=Math.max(0,6.2*Math.min(a,1.27)-4.9*Math.min(a,1.27)**2),fade=a>4?Math.max(.01,5-a):1;const x=h.p[0]+h.v[0]*(1-Math.exp(-a*1.1))/1.1,z=h.p[2]+h.v[2]*(1-Math.exp(-a*1.1))/1.1;d.position.set(x,H(x,z)+air+(a>1.27?.55*0:0),z);d.rotation.set(0,h.p[3]+h.side*u*3.1,h.side*Math.min(a,1.27)/1.27*Math.PI*2);d.scale.setScalar(fade);put(q.k,q.c)}d.scale.setScalar(1);
  for(const k in this.mesh)for(const x in this.mesh[k]){const m=this.mesh[k][x];m.count=Math.min(MANY,(n[k]??-1)+1);m.visible=m.count>0;if(!m.count)continue;if(x==='paint')m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 remove(){for(const k in this.mesh)for(const x in this.mesh[k]){const m=this.mesh[k][x];this.scene.remove(m);m.dispose?.();if(x==='paint')m.material.dispose()}}
}

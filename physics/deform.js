// Crash structure: a cage of points round the body. Each carries force until it yields, then crushes for good.
// The energy it soaks up is force times crush. It's a hybrid: a rigid car with crushable structure, not a full soft body.
import{clamp,add,cross,dot,scale,len,toWorld,toBody}from'./math.js';
export class Cage{
 constructor(o){this.o=o;const{L,W,H,z0,y0}=o;this.nodes=[];this.links=[];const id={},nx=5,ny=3,nz=11;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(i>0&&i<nx-1&&j===1&&k>0&&k<nz-1)continue;const u=i/(nx-1)*2-1,v=j/(ny-1),t=k/(nz-1)*2-1,roof=j===2,cab=Math.abs(t)<.45;
   const p=[u*W/2*(roof?(cab?.62:.86):1)*(Math.abs(t)>.95?.86:1),y0+(roof?(cab?H:H*.62):v*H*.95)-(roof?0:0),z0+t*L/2];
   // Soft ends, stiff cabin. Yield force per point (N)
   const cabin=Math.abs(t)<.5,n={p,d:[0,0,0],f:0,crush:0,yield:(cabin?60000:Math.abs(t)>.75?10500:15000)*(roof?.6:1)*(o.rigid||1),hard:cabin?300000:46000,part:t>.95?'Front bumper':t<-.95?'Rear bumper':roof?(cab?'Roof':t>0?'Hood':'Rear deck'):cabin?'Door':t>0?'Front fender':'Rear fender'};id[[i,j,k]]=this.nodes.length;this.nodes.push(n)}
  for(const key in id){const[i,j,k]=key.split(',').map(Number);for(const q of[[1,0,0],[0,1,0],[0,0,1],[1,0,1],[0,1,1]]){const b=id[[i+q[0],j+q[1],k+q[2]]];if(b!==undefined){const a=id[key];this.links.push([a,b,len(add(this.nodes[a].p,this.nodes[b].p,-1))])}}}
  this.energy=0;this.peak=0;this.changed=0;this.hits=0;this.last=null}
 reset(){for(const n of this.nodes){n.d=[0,0,0];n.crush=0}this.energy=this.peak=0;this.changed++;this.last=null}
 static probe(w,p,r){ // penetration into a wall (box) or post, and the way out
  const x=p[0]-w.x,z=p[2]-w.z;if(p[1]>w.h+r)return null;if(w.r){const d=Math.hypot(x,z),q=w.r+r-d;return q>0?[q,[x/(d||1),0,z/(d||1)]]:null}
  const c=Math.cos(w.a||0),s=Math.sin(w.a||0),a=x*c-z*s,b=x*s+z*c,pa=w.hx+r-Math.abs(a),pb=w.hz+r-Math.abs(b);if(pa<=0||pb<=0)return null;
  if(pa<pb){const g=Math.sign(a)||1;return[pa,[g*c,0,-g*s]]}const g=Math.sign(b)||1;return[pb,[g*s,0,g*c]]}
 // Adds contact forces on the body through push(force, arm). b: {pos,A,vel,wW,cg}
 step(dt,b,world,push){this.solid=0;this.peak*=Math.exp(-dt*2);const K=2.6e6,R=.07,reach=6;const near=[];for(const w of world.walls){const r=(w.r||Math.hypot(w.hx,w.hz))+reach;if((w.x-b.pos[0])**2+(w.z-b.pos[2])**2<r*r)near.push(w)}
  if(world.other)for(const w of world.other){const r=Math.hypot(w.hx,w.hz)+3.4;if((w.x-b.pos[0])**2+(w.z-b.pos[2])**2<r*r)near.push(w)}const edge=world.edge&&!b.soft?world.edge(b.pos,4):false;const low=b.A[1][1]<.86||b.pos[1]-world.shape(b.pos[0],b.pos[2])<b.cg[1]-.05;if(!near.length&&!low&&!edge)return 0;let total=0,moved=false;this.solid=0;const forces=[];
  for(const n of this.nodes){n.f=0;const r=toWorld(b.A,[n.p[0]+n.d[0]-b.cg[0],n.p[1]+n.d[1]-b.cg[1],n.p[2]+n.d[2]-b.cg[2]]),P=add(b.pos,r);let hit=null,mu=.38,wv=null,who=null;
   for(const w of near){const h=Cage.probe(w,P,R);if(h&&(!hit||h[0]>hit[0])){hit=h;wv=w.v||null;who=w}}
   if(edge){const h=world.barrier(P,R);if(h&&(!hit||h[0]>hit[0])){hit=h;wv=who=null;mu=.3}}
   if(!hit&&low){const g=world.shape(P[0],P[2])-P[1];if(g>0){hit=[g,[0,1,0]];mu=.5}}
   if(!hit)continue;const[pen,nn]=hit,v0=add(b.vel,cross(b.wW,r)),v=wv?add(v0,wv,-1):v0,vn=dot(v,nn);
   let F=K*pen;const Y=(wv?.6:1)*n.yield*(1-.3*Math.min(1,n.crush/.5))+n.hard*n.crush+clamp((n.crush-.75)*1.2e6,0,120000);     // softened by damage, then packing solid
   if(F>Y){const go=Math.min(pen-Y/K,.05),m=toBody(b.A,scale(nn,go));n.d=add(n.d,m);const D=len(n.d);if(D>.85)n.d=scale(n.d,.85/D);n.crush=Math.min(1.5,n.crush+go);this.energy+=Y*go;F=Y;moved=true}if(vn>0)F*=.55*clamp(1-vn/2.5,0,1); // crushed metal barely springs back, so a hit can never throw a car out faster than it came in
   
   const vt=add(v,nn,-vn),s=len(vt),Ff=mu*F*Math.min(1,s/.25),f=add(scale(nn,F),vt,s>1e-6?-Ff/s:0);n.f=F;total+=F;if(nn[1]<.6)this.solid+=F;forces.push([f,r,who])}
  // Structure can't pass on more than about 90 g, however deep two bodies meet
  const top=90*9.81*(b.M||1300),k=total>top?top/total:1;total*=k;for(const[f,r,w]of forces){push(k<1?scale(f,k):f,r);if(w?.J){const jx=f[0]*k*dt,jz=f[2]*k*dt;w.J[0]-=jx;w.J[1]-=jz;if(w.J0){w.J0[0]-=jx;w.J0[1]-=jz}if(w.m){w.v[0]-=f[0]*k*dt/w.m;w.v[2]-=f[2]*k*dt/w.m}}} // the other car is pushed just as hard
  if(moved){ // neighbours are dragged along once a link stretches or folds past its limit
   for(let it=0;it<2;it++)for(const[a,c,l]of this.links){const A=this.nodes[a],C=this.nodes[c],e=add(add(C.p,C.d),add(A.p,A.d),-1),d=len(e)||1e-6,lim=d>l?1.08:.66,x=d/l;if((d>l&&x>lim)||(d<l&&x<lim)){const cor=(d-l*lim)/d,p=A.f>0?0:C.crush>A.crush?1:.25,q=C.f>0?0:A.crush>C.crush?1:.25;if(!(p+q))continue;const wa=p/(p+q),wc=q/(p+q);A.d=add(A.d,e,cor*wa);C.d=add(C.d,e,-cor*wc);const m=Math.abs(cor)*d;A.crush=Math.min(1.5,A.crush+m*wa*.5);C.crush=Math.min(1.5,C.crush+m*wc*.5)}}
   for(const n of this.nodes){const D=len(n.d);if(D>.85)n.d=scale(n.d,.85/D)}
   this.changed++}
  if(total>this.peak)this.peak=total;return total}
 near(p,r=.75){let s=0,d=[0,0,0];for(const n of this.nodes){const w=Math.max(0,1-len(add(n.p,p,-1))/r);if(w){s+=w;d=add(d,n.d,w)}}return s?scale(d,1/s):[0,0,0]}
 worst(){const m={};for(const n of this.nodes){const c=len(n.d);if(c>.004&&c>(m[n.part]||0))m[n.part]=c}return m}
}

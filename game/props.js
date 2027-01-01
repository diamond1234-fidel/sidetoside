// Things by the road that fall over when a car hits them: cones, plastic barriers and little signs. They are light, so they never slow a
// car or decide a race, and each screen moves its own. They stand up again a while later.
import{T,phone,col}from'./kit.js';
const G=9.81;
const box=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
function join(parts){const P=[],N=[],C=[];for(const[g0,c]of parts){const g=g0.index?g0.toNonIndexed():g0,k=col(c),n=g.attributes.position.count;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<n;i++)C.push(k.r,k.g,k.b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const KIND={cone:{r:.3,h:.75,g:()=>join([[new T.CylinderGeometry(.035,.2,.7,10).translate(0,.39,0),'#e8541a'],[new T.CylinderGeometry(.092,.135,.16,10).translate(0,.42,0),'#f1efe8'],[box(.46,.05,.46,0,.025),'#20201f']])},
 barrier:{r:.8,h:.9,g:()=>join([[box(1.5,.36,.34,0,.18),'#b8321f'],[box(1.5,.42,.2,0,.57),'#eceae2'],[box(1.5,.1,.14,0,.83),'#b8321f']])},
 sign:{r:.35,h:1.5,g:()=>join([[new T.CylinderGeometry(.03,.03,1.1,6).translate(0,.55,0),'#6b6f72'],[box(.62,.62,.03,0,1.25),'#f2b51d'],[box(.34,.1,.035,0,1.3),'#1b1b1b'],[box(.1,.28,.035,0,1.18),'#1b1b1b'],[box(.5,.06,.3,0,.03),'#2a2a2a']])}};
export class Props{
 constructor(scene,track){this.scene=scene;this.L=[];this.m={};const t=track,N=t.N,put=(k,s,off,turn=0)=>{const i=((Math.round(s/t.step)%N)+N)%N,x=t.pts[i][0]+t.nor[i][0]*off,z=t.pts[i][1]+t.nor[i][1]*off,y=t.world.shape(x,z);this.L.push({k,s:i*t.step,x0:x,y0:y,z0:z,a0:t.ang[i]+turn,p:[x,y,z],up:true})};
  if(t.kind!=='circuit')return;this.t=track;
  for(const r of t.ramps||[]){if(r.i<0)continue;const e=r.w/2+.75;for(let k=0;k<4;k++)for(const q of[-1,1])put('cone',r.s-2-k*5,r.o+q*(e+k*.12));for(const q of[-1,1])put('sign',r.s-26,r.o+q*(e+.8))}
  // Barriers and cones on the outside of the sharper bends, off the racing line
  let last=-1e9;for(let i=0;i<N;i+=6){const b=t.bend[i];if(Math.abs(b)<.0045||i*t.step-last<150)continue;last=i*t.step;const sd=-Math.sign(b),o=sd*(t.half-.9);for(let k=0;k<(phone?3:5);k++)put(k%2?'cone':'barrier',last+k*3.4,o,0)}
  for(const k in KIND){const L=this.L.filter(p=>p.k===k);if(!L.length)continue;const m=this.m[k]=new T.InstancedMesh(KIND[k].g(),new T.MeshStandardMaterial({vertexColors:true,roughness:.65}),L.length);L.forEach((p,i)=>p.i=i);m.frustumCulled=false;m.castShadow=!phone;scene.add(m)}this.d=new T.Object3D();for(const p of this.L)this.set(p);this.flush()}
 set(p){const d=this.d;d.position.set(p.p[0],p.p[1],p.p[2]);if(p.q)d.quaternion.copy(p.q);else d.rotation.set(0,p.a0,0);d.scale.setScalar(p.hide?.001:1);d.updateMatrix();this.m[p.k].setMatrixAt(p.i,d.matrix);this.dirty=true}
 flush(){if(this.dirty)for(const k in this.m)this.m[k].instanceMatrix.needsUpdate=true;this.dirty=false}
 // cars: {x,y,z,a,v:[x,y,z],mine}. hit(p,k,mine) is told about each knock
 step(dt,cars,hit){if(!this.L.length||!(dt>0))return;const W=this.t.world;
  for(const p of this.L){if(p.up){for(const c of cars){const dx=p.x0-c.x,dz=p.z0-c.z;if(dx*dx+dz*dz>14)continue;const s=Math.sin(c.a),k=Math.cos(c.a),f=dx*s+dz*k,l=dx*k-dz*s,r=KIND[p.k].r;if(Math.abs(f)>2.3+r||Math.abs(l)>.95+r||c.y>p.y0+KIND[p.k].h+.3)continue;const v=Math.hypot(c.v[0],c.v[2]);if(v<1)continue;
     const j=.55+Math.random()*.5;p.up=false;p.t=0;p.v=[c.v[0]*j+(dx||.1)*v*.12,1.5+Math.min(7,v*.13)*(.6+Math.random()*.7),c.v[2]*j+(dz||.1)*v*.12];p.w=new T.Vector3((Math.random()-.5),(Math.random()-.5),(Math.random()-.5)).normalize();p.sp=3+Math.min(16,v*.25);p.q=new T.Quaternion().setFromEuler(new T.Euler(0,p.a0,0));p.p=[p.x0,p.y0+.1,p.z0];hit?.(p,Math.min(1,v/45),!!c.mine);break}continue}
   p.t+=dt;if(p.t>16){const near=cars.some(c=>Math.hypot(c.x-p.x0,c.z-p.z0)<110);if(!near){p.up=true;p.q=null;p.p=[p.x0,p.y0,p.z0];this.set(p)}continue}if(p.rest)continue;
   p.v[1]-=G*dt;for(let j=0;j<3;j++)p.p[j]+=p.v[j]*dt;const y=W.shape(p.p[0],p.p[2])+.12;if(p.p[1]<y){p.p[1]=y;p.v[1]=Math.abs(p.v[1])*.32;p.v[0]*=.72;p.v[2]*=.72;p.sp*=.6}const Q=this.Q||(this.Q=new T.Quaternion());p.q.premultiply(Q.setFromAxisAngle(p.w,p.sp*dt));p.rest=p.t>1&&Math.hypot(...p.v)<.5;if(p.up)p.rest=false;this.set(p);if(p.rest)p.rest=p.t<16}
  for(const p of this.L)if(p.t>15.9)p.rest=false;this.flush()}
 remove(){for(const k in this.m){this.scene.remove(this.m[k]);this.m[k].geometry.dispose();this.m[k].material.dispose();this.m[k].dispose?.()}this.L=[]}
}

// Looks back at the finish and at your biggest crash, and can turn them into a video to share.
import{T}from'./kit.js';import{clamp}from'../physics/math.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),mix=(a,b,k)=>typeof a==='number'&&typeof b==='number'?a+(b-a)*k:Array.isArray(a)&&Array.isArray(b)?a.map((x,i)=>mix(x,b[i],k)):a;
const flipQ=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)<0?b.map(x=>-x):b;
export class Replay{
 constructor(){this.clear()}
 clear(){this.ring=[];this.clips={};this.top=0;this.crash=null;this.on=null;this.t=0}
 // Remember this moment. Twenty a second, the last ten seconds
 note(t,pose,rv,car){const R=this.ring;if(R.length&&t-R[R.length-1].t<48)return;R.push({t,p:[...pose.p],q:[...pose.q],w:pose.w,brake:pose.brake,hot:0,v:Math.hypot(car.vel[0],car.vel[2]),o:rv.filter(p=>p.rv&&Math.hypot(p.rv[1]-pose.p[0],p.rv[3]-pose.p[2])<130).map(p=>[p.id,p.rv])});while(R.length>200)R.shift();if(this.crash&&t>this.crash+1900){this.clips.crash=R.filter(f=>f.t>this.crash-2600);this.crash=null}}
 bang(t,k){if(k>.12&&k>this.top){this.top=k;this.crash=t}}
 finish(t){this.end=t;const c=this.crash;if(c)this.clips.crash=this.ring.filter(f=>f.t>c-2600)}
 // A little after the line, so the car is seen crossing it
 close(){if(!this.clips.finish&&this.end)this.clips.finish=this.ring.filter(f=>f.t>this.end-4500&&f.t<this.end+1500)}
 has(k){return(this.clips[k]?.length||0)>20}
 play(k){if(!this.has(k))return false;this.on=k;this.t=0;return true}
 stop(){this.on=null}
 // Draw the moment. Returns false when the clip is over
 show(dt,{view,cg,peers,cam,ground,fx,world,follow}){const C=this.clips[this.on],slow=this.on==='crash'?.55:1;this.t+=dt*1000*slow;const t=C[0].t+this.t,last=C[C.length-1];let i=C.findIndex(f=>f.t>t);const over=i<0;if(over)i=C.length-1;i=Math.max(1,i);const a=C[i-1],b=C[i],k=clamp((t-a.t)/(b.t-a.t||1),0,1),p=mix(a.p,b.p,k),q=mix(a.q,flipQ(a.q,b.q),k);
  view.group.visible=true;view.set({p,q,w:mix(a.w,b.w,k),brake:b.brake,hot:0},cg);const cp=cam.position;for(const P of peers.values()){if(!P.rem)continue;const x=a.o.find(o=>o[0]===P.id),y=b.o.find(o=>o[0]===P.id);let r=null;if(x&&y){r=mix([...x[1]],[...y[1]],k);const Q=flipQ(x[1].slice(4,8),y[1].slice(4,8));for(let j=0;j<4;j++)r[4+j]=x[1][4+j]+(Q[j]-x[1][4+j])*k}P.rem.draw(r,0,fx,'',world,true,cp)}
  const h=Math.atan2(2*(q[0]*q[2]+q[1]*q[3]),1-2*(q[0]**2+q[1]**2)),s=this.t/((last.t-C[0].t)||1),g=ground(p[0],p[2]);if(this.on==='finish'){const ang=h+2.6-s*1.9,R=8.5-s*2;cp.set(p[0]+Math.sin(ang)*R,g+1.5+s*.8,p[2]+Math.cos(ang)*R)}else{const ang=(this.a0??(this.a0=h))+2.2+s*1.7;cp.set(p[0]+Math.sin(ang)*7.5,g+2.2,p[2]+Math.cos(ang)*7.5)}if(over)this.a0=undefined;const y=ground(cp.x,cp.z)+.7;if(cp.y<y)cp.y=y;cam.up.set(0,1,0);cam.lookAt(p[0],p[1]+.1,p[2]);cam.fov=innerWidth<innerHeight?68:50;cam.updateProjectionMatrix();follow(p[0],g,p[2]);return!over}
}
// Record the canvas while a clip plays
export const canFilm=c=>typeof MediaRecorder==='function'&&!!c.captureStream;
export function film(c){const type=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!type)return null;const s=c.captureStream(30),parts=[];let r;try{r=new MediaRecorder(s,{mimeType:type,videoBitsPerSecond:5e6})}catch(e){return null}r.ondataavailable=e=>e.data?.size&&parts.push(e.data);r.start(500);return{stop:()=>new Promise(ok=>{r.onstop=()=>{for(const t of s.getTracks())t.stop();const k=type.split(';')[0],b=new Blob(parts,{type:k});ok(b.size>2000?new File([b],'side-by-side.'+(k.includes('mp4')?'mp4':'webm'),{type:k}):null)};try{r.stop()}catch(e){ok(null)}})}}

// Spectating: both cars live, with the gap, times and speeds. A watcher sends nothing into the race.
import{T,calm}from'./kit.js';import{Remote}from'./remote.js';import{fmt,metres,verdict}from'./race.js';import{clamp}from'../physics/math.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z);
export class Watch{
 constructor(stage){this.stage=stage;this.cars=[null,null];this.info=[null,null];this.follow='lead';this.view=0;this.cam=null;this.at=0;this.res=[null,null];this.laps=[0,0];this.away=[false,false]}
 people(p,world){p.forEach((x,i)=>{const o=this.info[i];this.info[i]=x;if(!x){this.cars[i]?.remove();this.cars[i]=null}else if(!this.cars[i]||o.car!==x.car||o.real!==x.real||o.color!==x.color){this.cars[i]?.remove();this.cars[i]=new Remote(this.stage.scene,world,x)}else this.cars[i].info=x})}
 start(at,world){this.at=at;this.res=[null,null];this.laps=[0,0];this.away=[false,false];this.cam=null;this.cars.forEach((c,i)=>{if(c&&this.info[i]){c.remove();this.cars[i]=new Remote(this.stage.scene,world,this.info[i])}})}
 clear(){this.cars.forEach(c=>c?.remove());this.cars=[null,null];this.info=[null,null]}
 name(i){return this.info[i]?.name||'Player '+(i+1)}
 progress(track,i,s){if(track.kind==='drag')return Math.max(0,s[3]+1.4);const q=track.near(s[1],s[3]);if(!q)return 0;if(q.i>track.N*.1&&q.i<track.N*.5)this.away[i]=true;return(this.laps[i]*track.len)+(q.i>track.N*.9&&!this.laps[i]&&!this.away[i]?q.i-track.N:q.i)*track.step}
 tick(dt,now,track,fx){const W=track.world,s=this.s=this.cars.map((c,i)=>{const r=c?c.at(now):null;c?.draw(r,dt,fx,'w'+i,W,true);return r}),p=this.p=s.map((r,i)=>r?this.progress(track,i,r):null);
  let who=this.follow==='lead'?(p[1]!=null&&(p[0]==null||p[1]>p[0])?1:0):this.follow;if(!s[who])who=s[1-who]?1-who:who;this.who=who;const r=s[who],cam=this.stage.cam;
  if(r){const a=Math.atan2(2*(r[4]*r[6]+r[5]*r[7]),1-2*(r[4]**2+r[5]**2)),P=[r[1],r[2],r[3]],o=s[1-who],near=o&&Math.hypot(o[1]-P[0],o[3]-P[2]);let t,l,f=52;
   if(this.view===0){const R=8,H=3;t=V(P[0]-Math.sin(a)*R,P[1]+H-.5,P[2]-Math.cos(a)*R);l=V(P[0]+Math.sin(a)*4,P[1]+.5,P[2]+Math.cos(a)*4);f=60}
   else if(this.view===1){t=V(P[0]+Math.cos(a)*9+Math.sin(a)*4,P[1]+1.7,P[2]-Math.sin(a)*9+Math.cos(a)*4);l=V(P[0],P[1]+.2,P[2]);f=50}
   else{const m=near&&near<160?[(P[0]+o[1])/2,(P[2]+o[3])/2]:[P[0],P[2]],h=26+clamp((near&&near<160?near:0)*.9,0,130);t=V(m[0]-Math.sin(a)*h*.35,P[1]+h,m[1]-Math.cos(a)*h*.35);l=V(m[0],P[1],m[1]);f=52}
   const g=W.shape(t.x,t.z)+.8;if(t.y<g)t.y=g;if(!this.cam||this.cw!==who||this.cv!==this.view)this.cam={p:t.clone(),l:l.clone()};this.cw=who;this.cv=this.view;for(const k of['p','l']){this.cam[k].x+=r[8]*dt;this.cam[k].z+=r[10]*dt}this.cam.p.lerp(t,1-Math.exp(-dt*5));this.cam.l.lerp(l,1-Math.exp(-dt*8));cam.position.copy(this.cam.p);cam.up.set(0,1,0);cam.lookAt(this.cam.l);cam.fov=innerWidth<innerHeight?f+16:f;this.stage.follow(P[0],W.shape(P[0],P[2]),P[2])}
  else{const z=track.spawn(0);cam.position.set(z.x+7,W.shape(z.x,z.z)+3,z.z+11);cam.up.set(0,1,0);cam.lookAt(z.x-2,W.shape(z.x,z.z)+.5,z.z);cam.fov=54;this.stage.follow(z.x,W.shape(z.x,z.z),z.z)}
  cam.updateProjectionMatrix()}
 hud(now,track){const T0=(now-this.at)/1000,on=this.at>0,drag=track.kind==='drag';for(const i of[0,1]){const r=this.s?.[i],x=this.res[i];$('wn'+i).textContent=this.name(i);$('wv'+i).textContent=r?Math.round(Math.hypot(r[8],r[10])*3.6)+' km/h':this.info[i]?'waiting':'empty seat';$('wt'+i).textContent=x?(x.dnf?'left':x.foul?'false start':drag?x.et.toFixed(3)+' s':fmt(x.total)):on&&T0>0&&r?(drag?`${Math.min(track.length,Math.round(this.p[i]))} m`:`lap ${this.laps[i]+1}`):'';$('wr'+i).classList.toggle('lead',this.who===i)}
  const[a,b]=this.p||[],[x,y]=this.res;let t='';if(x&&y){const v=x.dnf?-1:y.dnf?1:verdict(track.kind,x,y);t=v===0?'A dead heat':`${this.name(v>0?0:1)} wins`+(x.dnf||y.dnf||x.foul||y.foul?'':` by ${Math.abs(x.total-y.total).toFixed(3)} s`)}else if(on&&T0<0)t='Starting…';else if(on&&a!=null&&b!=null){const d=a-b;t=Math.abs(d)<1?'Level':`${this.name(d>0?0:1)} leads by ${Math.abs(d).toFixed(0)} m`}else if(!on)t='Waiting for the next race';$('wgap').textContent=t;$('wtime').textContent=on&&T0>0&&!(x&&y)?(drag?T0.toFixed(1):fmt(T0)):''}
}

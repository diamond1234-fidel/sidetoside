// The realistic roads. Their scenery, light and cars are drawn by real/engine.js, which is only fetched when such a road is chosen.
// This file carries the game's own positions over to it. It reads the race and never changes it.
import{T,phone}from'./kit.js';import{grab}from'./store.js';import{PARTS,isPasso}from'./passo.js';
const PI2=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),Q=new T.Quaternion(),R=new T.Quaternion(),V=new T.Vector3(),E=new T.Euler(),HALF=new T.Quaternion(0,1,0,0);
// Until every car has its own new model, each of the game's cars is shown as one of these six bodies
const BODY={track:1,wedge:1,coupe:0,rally:2,muscle:2,saloon:3,hatch:3,mini:3,suv:4,pickup:5};
// Ordinary traffic: an estate car, a tall family car and a van
const ROADCAR={saloon:3,hatch:3,mini:3,suv:4,pickup:5};
export const ROADS=new Set(['forest',...Object.keys(PARTS)]);
const NAME='sbs-real-level';
export class Real{
 constructor(stage){this.stage=stage;this.state='off';this.seen=new Map();this.time=0;this.near=phone?6:12}
 get on(){return this.state==='on'}
 // Low, Medium or High, from the picture setting and what this device managed last time
 level(){const g=this.stage.gfx,top=g==='low'?0:g==='medium'?1:g==='high'?2:phone?0:2;let n=top;if(g==='auto')try{const o=JSON.parse(localStorage.getItem(NAME));if(o&&Date.now()-o.t<864e5*3)n=Math.min(top,o.n|0)}catch(e){}return['Low','Medium','High'][n]}
 // Fetch everything. tell(0 to 1) as it goes. Resolves true when the road can be shown
 want(tell){const k=this.level(),tr=this.stage.on,own=isPasso(tr?.id);if(this.job&&this.k===k&&this.tr===(tr?.id)){if(tell)this.tell=tell;return this.job}this.close();this.k=k;this.tr=tr?.id;this.state='load';this.tell=tell;this.part=0;const no=this.turn=(this.turn||0)+1;
  return this.job=(async()=>{let e=null,c=null;try{const M=await(own?import('../real/passo.js'):import('../real/engine.js'));if(no!==this.turn)return false;M.setBase('./real/');M.setGet(grab);c=document.createElement('canvas');c.id='real';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;visibility:hidden';this.stage.R.domElement.parentNode.append(c);e=new M.Engine(c,k);e.M=M;if(own)e.range=[tr.d0-60,tr.d0+tr.end];c.addEventListener('webglcontextlost',v=>{v.preventDefault();if(this.E===e)this.fail('lost')});
   await e.prepare({hero:this.hero??this.model(this.stage.cast().me.view),rivals:[0,1,2,3,4,5]},f=>{if(no===this.turn){this.part=f*.94;this.tell?.(this.part)}});if(no!==this.turn)throw 0;e.setSky(this.stage.skyScene());this.E=e;this.C=c;this.M=M;this.scale=e.scale;this.state='ready';await new Promise(r=>setTimeout(r,20));if(no!==this.turn)return false;this.tell?.(1);return true}
   catch(x){if(x)console.warn('realistic road off',x.message);try{e?.dispose()}catch(_){}c?.remove();if(no===this.turn){this.state='failed';this.job=null;this.tell?.(1)}return false}})()}
 fail(){this.close();this.state='failed';this.stage.plain()}
 close(){this.turn=(this.turn||0)+1;const was=this.state==='on';this.job=null;if(this.E){this.E.extra.clear();this.stage.scene.updateMatrixWorld(true);this.E.dispose();this.C.remove();this.E=null}this.state='off';for(const m of this.seen.values())if(m.view)m.view.newPipes=m.view.newLamps=null;this.seen.clear();this.d=undefined;if(was){this.stage.size();const t=this.stage.cast?.().traffic;if(t){t.many=0;t.shown=[]}}}
 // Put it in front of the plain picture
 open(){if(this.state!=='ready')return false;this.state='on';this.E.extra.add(this.stage.scene);this.C.style.visibility='';this.last=null;this.cut=true;this.judge=null;this.lean(0);this.win={n:0,t:0,l:[]};this.size();return true}
 size(){if(this.E)this.E.resize()}
 // Distance along the road, which goes on growing lap after lap
 along(x,z){if(this.M.spot){const q=this.M.spot(x,z);return{d:q.d,off:-q.off}}const t=this.M.track,q=t.near(x,z);if(!q)return null;const a=t.ang[q.i],p=t.pts[q.i],s=q.i*t.step+(x-p[0])*Math.sin(a)+(z-p[1])*Math.cos(a),L=this.M.LENGTH;const o=this.d===undefined?s-L:s+L*Math.round((this.d-s)/L);return{d:o,off:-q.off}}
 // One of the game's cars, as the engine wants it
 pose(id,view,dt){const o=view.now,g=view.group;if(!o)return null;let m=this.seen.get(id);if(!m)this.seen.set(id,m={p:g.position.clone(),v:0,spin:[0,0]});const w=o.w,B=view.spec,r=B.R,y=i=>w[i][1]-r[i<2?0:1],f=(y(0)+y(1))/2,b=(y(2)+y(3))/2,base=Math.abs((w[0][2]+w[1][2]-w[2][2]-w[3][2])/2)||2.6,wide=Math.abs(w[0][0]-w[1][0])||1.6;
  const pitch=clamp(Math.atan((b-f)/base),-.11,.11),roll=clamp(Math.atan(((y(0)+y(2))-(y(1)+y(3)))/2/wide),-.11,.11),drop=(f+b)/2,q=g.quaternion;
  Q.set(-q.x,q.y,-q.z,q.w).multiply(R.setFromEuler(E.set(pitch,0,roll)).invert()); // the ground under the car
  const D=this.E.full.get(this.model(view))||this.E.lite.get(this.model(view)),mid=(w[0][2]+w[1][2]+w[2][2]+w[3][2])/4+(D.rear+D.front)/2;V.set(0,drop,mid).applyQuaternion(q).add(g.position);const P=[-V.x,V.y+.009,-V.z];
  if(dt>0){const k=Math.hypot(g.position.x-m.p.x,g.position.z-m.p.z)/dt;if(k<400){const n=Math.sin(Math.atan2(2*(q.x*q.z+q.y*q.w),1-2*(q.x*q.x+q.y*q.y)))*(g.position.x-m.p.x)+Math.cos(Math.atan2(2*(q.x*q.z+q.y*q.w),1-2*(q.x*q.x+q.y*q.y)))*(g.position.z-m.p.z);m.v+=((n<0?-k:k)-m.v)*Math.min(1,dt*12)}m.p.copy(g.position)}
  m.spin[0]=(w[0][5]+w[1][5])/2;m.spin[1]=(w[2][5]+w[3][5])/2;const c=view.paint.color,fin=view.mod?.fin||0,rim=(view.mod?.rim||0)%4,rgb=m.c||(m.c=[0,0,0]);if(m.r!==c.r||m.g!==c.g||m.b!==c.b){m.r=c.r;m.g=c.g;m.b=c.b;const s=x=>x<=.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055;const y=[s(c.r),s(c.g),s(c.b)],g0=(y[0]+y[1]+y[2])/3,hot=Math.max(0,y[0]-y[2]);m.c=y.map((v,i)=>clamp(g0+(v-g0)*1.18-(i===2?hot*.06:0),0,1));m.look=0}
  if(!m.pipes||m.pm!==D||!isFinite(m.lamps.r[0][2])){m.pm=D;const B=D.body.boundingBox||(D.body.computeBoundingBox(),D.body.boundingBox),z=-B.max.z+(D.rear+D.front)/2+(w[0][2]+w[1][2]+w[2][2]+w[3][2])/4+.06;m.pipes=(D.variant===1?[[.5,.4],[-.5,.4]]:D.variant===0?[[.5,.3],[-.5,.3]]:D.variant===2?[[.42,.3],[-.42,.3]]:[[-.45,.28]]).map(([x,y])=>[x,y,z])}view.newPipes=view.own?null:m.pipes;if(!m.lamps||m.lm!==D){m.lm=D;const B=D.body.boundingBox,c=(D.rear+D.front)/2+(w[0][2]+w[1][2]+w[2][2]+w[3][2])/4,x=B.max.x*.72;m.lamps={r:[[x,.74,-B.max.z+c-.02],[-x,.74,-B.max.z+c-.02]],f:[[x,.62,-B.min.z+c-.12],[-x,.62,-B.min.z+c-.12]]}}view.newLamps=view.own?null:m.lamps;m.view=view;const look=[m.c.map(x=>x.toFixed(3)),fin,rim].join();return{id,model:this.model(view),p:P,q:[Q.x,Q.y,Q.z,Q.w],h:-Math.atan2(2*(q.x*q.z+q.y*q.w),1-2*(q.x*q.x+q.y*q.y)),v:m.v,pitch:pitch*1.35,roll:roll*1.35,heave:clamp(-drop,-.09,.13),steer:-(w[0][3]+w[1][3])/2,spin:m.spin,brake:o.brake>.05?1:0,rgb:m.c,hurt:view.hurt,hurtN:view.hurtN,cage:view.cage&&(view.cage.rest0||(view.cage.rest0=view.cage.nodes.map(n=>n.p))),fade:view.fade??1,finish:fin===2||fin===3?1:fin===4?2:0,rim,look}}
 model(view){return BODY[view.spec.model]??1}
 // cast: {me:{id,view,show}, others:[{id,view,keep}]}. keep: something worn on top, such as a crown or blue lights, which stays
 draw(ms,cast,rain,water=0){const S=this.stage,e=this.E,dt=Math.min(.1,Math.max(0,ms/1000)),cam=S.cam;this.time+=dt;if(!cast.me?.view?.now)return;
  const me=this.pose('me'+cast.me.id,cast.me.view,dt),want=this.model(cast.me.view);this.hero=want;if(e.hero!==want){e.setHero(want).catch(()=>{});me.model=e.hero}
  const at=this.along(-me.p[0],-me.p[2]);if(at){if(this.d!==undefined&&Math.abs(at.d-this.d)>90){this.cut=true;e.index=undefined}this.d=at.d;this.off=at.off}me.d=this.d??0;me.off=this.off||0;const h0=this.M.heading(me.d);me.h+=Math.round((h0-me.h)/PI2)*PI2;
  // The nearest cars get the new bodies. The rest are far away and keep their simple ones
  const near=[],hide=[],cp=cam.position;for(const o of cast.others){const g=o.view.group;if(!g.visible||!o.view.now)continue;near.push([Math.hypot(g.position.x-cp.x,g.position.z-cp.z),o])}near.sort((a,b)=>a[0]-b[0]);const list=[],skip=(v,keep)=>{for(const c of v.group.children)if(c!==keep&&c!==v.drv?.g&&c.visible){c.visible=false;hide.push(c)}};
  for(let i=0;i<near.length&&i<this.near&&near[i][0]<e.level.carRange;i++){const o=near[i][1];if(o.view.own)continue;list.push(this.pose(o.id,o.view,dt));skip(o.view,o.keep)}
  // The nearest ordinary cars on the road too. Their lights are on, and brighter when they come towards you
  const tr=cast.traffic;if(tr){tr.many=this.cars??(phone?4:10);const n={};for(const c of tr.shown){const k=ROADCAR[c.k],i=n[k]=(n[k]||0)+1;E.set(c.r[0],c.r[1],c.r[2],'YXZ');Q.setFromEuler(E);E.order='XYZ';const D=e.lite.get(k),f=c.r[1];V.set(c.p[0],c.p[1],c.p[2]);const H=tr.track.world.shape,fx=Math.sin(f),fz=Math.cos(f),up=c.loose?0:Math.atan((H(V.x+fx*1.4,V.z+fz*1.4)-H(V.x-fx*1.4,V.z-fz*1.4))/2.8);R.setFromEuler(E.set(-up,0,0));Q.multiply(R);const s=c.s/D.radius;list.push({id:'T'+k+'.'+i,model:k,p:[-V.x,V.y+.01,-V.z],q:[-Q.x,Q.y,-Q.z,Q.w],h:-f,v:c.v,pitch:0,roll:0,heave:0,steer:0,spin:[s,s],brake:0,lamps:.7,rgb:c.rgb,finish:0,rim:0,look:c.c})}}
  if(!cast.me.view.own)skip(cast.me.view,cast.me.keep);const L=S.look||(S.look=[]);for(const o of[S.sky,S.far,S.rain,S.place,S.beam])if(o?.visible){o.visible=false;hide.push(o)}
  cam.updateMatrixWorld();V.copy(cp);Q.copy(HALF).multiply(cam.quaternion);const c={p:[-V.x,V.y,-V.z],q:[Q.x,Q.y,Q.z,Q.w],fov:cam.fov,cut:this.cut||!this.last||Math.hypot(V.x-this.last[0],V.z-this.last[2])>25+ms*.3};this.last=[V.x,V.y,V.z];
  {const w=this.wx||(this.wx={rain:rain?1:0,damp:rain||water>.05?1:0,cover:rain?.974:0}),to=(k,v,s)=>w[k]+=(v-w[k])*(1-Math.exp(-dt/s));to('rain',rain?1:0,1.6);to('damp',Math.min(1,water/.35),rain?3:5);to('cover',rain?.974:0,3);e.rig.weather=w;e.noShade=S.noShade;e.noMirror=S.noMirror||w.damp<.04}const U=e.optics.u,van=S.vanish(),hz=S.haze();U.stream.value.set(van.x,van.y,Math.min(1.5,S.rush),S.nitro||0);U.amber.value=S.amber||0;hz?U.heat.value.copy(hz):U.heat.value.set(0,0,0,1);try{e.draw(this.time,me,list,c,cast.me.show&&!cast.me.view.own)}finally{for(const o of hide)o.visible=true}this.cut=false;this.measure(ms)}
 lean(n){this.leanN=n;this.E.lean=n;this.near=Math.max(3,(phone?6:12)-2*n);this.cars=n>1?2:undefined}
 // Keep it smooth: less sharp when the device can't keep up, sharper again when it can
 measure(ms){const W=this.win;if(ms>200)return;W.n++;W.t+=ms;W.l.push(ms);if(W.t<900)return;const fps=W.n/W.t*1000,L=W.l.sort((a,b)=>a-b),p95=L[Math.floor(L.length*.95)];this.fps=fps;this.win={n:0,t:0,l:[]};if(this.wait>0){this.wait--;return}const top=this.E.level.scale,low=this.k==='High'?.5:.42,goal=this.stage.half>0?30:57;let s=this.scale;
  // Less sharpness only helps when the graphics chip is the slow part. If two cuts in a row changed nothing, the sharpness goes back and the
  // work nobody sees is cut instead: how often reflections are redrawn, and how many far cars get the full body
  const J=this.judge||(this.judge={f:0,s:0,n:0,idle:0});if(J.n){if(fps>J.f*1.05){J.n=0}else if(J.n>=2){J.n=0;s=this.scale=J.s;this.E.setScale(s);J.idle=40;this.lean(Math.min(3,(this.leanN||0)+1));this.wait=2;return}}
  if(J.idle>0)J.idle--;
  if(fps<goal*.9&&J.idle<=0){if(!J.n){J.f=fps;J.s=s}J.n++;s*=fps<goal*.6?.84:.92}else if(fps<goal*.82&&J.idle>0&&(this.leanN||0)<3&&J.idle%5===0)this.lean(this.leanN+1);
  else if(fps>goal*.97&&p95<21&&this.stage.half<=0)s*=1.03;s=clamp(s,low,top);
  if(Math.abs(s-this.scale)>.015){this.scale=s;this.E.setScale(s)}
  // As soft as it goes and still not smooth: an even 30 feels better than a jumpy 40, and next time it starts one level lower
  if(s<=low+.01&&fps<48){if(++this.bad>4){this.bad=0;if(phone)this.stage.half=45000;if(this.stage.gfx==='auto')try{const n=['Low','Medium','High'].indexOf(this.k);if(n>0)localStorage.setItem(NAME,JSON.stringify({n:n-1,t:Date.now()}))}catch(e){}}}else this.bad=0}
}

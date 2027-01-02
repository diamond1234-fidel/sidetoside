// Power-ups. They float over the road in rows; drive through one to carry it, up to three at a time.
// Whoever uses one tells the room once. Each player's own phone then works out what it does to their own car.
import{T,phone}from'./kit.js';import{glowTex}from'./fire.js';import{clamp}from'../physics/math.js';import{ROADS}from'./real.js';import{PowerFX}from'./powerfx.js';import{roadOf}from'./sync.js';
export const POWERS={
 hunter:{name:'Shunt',c:'#ff3b4e',say:'Chases the car ahead'},
 bolt:{name:'Bolt',c:'#ffd23f',say:'Three quick shots'},
 storm:{name:'Shock',c:'#4aa8ff',say:'Electric domes in front of the leader'},
 wave:{name:'Barge',c:'#b46bff',say:'Throws back everyone near you'},
 trap:{name:'Mine',c:'#ff7a1a',say:'Leave it behind you'},
 surge:{name:'Nitro rush',c:'#ffb020',say:'A burst of speed'},
 shield:{name:'Shield',c:'#3fe0b8',say:'Blocks power-ups and crashes for a few seconds'},
 mend:{name:'Repair',c:'#7dff6a',say:'Fixes the car and gives health back'}};
// Everything that decides how strong they are. Metres, seconds, metres a second; health goes from 0 to 100.
// hurt: health it takes. slow: what is left of the car's speed. chance: how often it lies on the road, against the others
export const CONF={
 health:{max:100,after:60,down:1.6,guard:3.5},      // after: health when back from a wreck. guard: seconds nothing can hit you then
 wait:.45,                                          // between two uses
 hunter:{hurt:34,slow:.5,push:5,spin:2.4,chance:3,range:220,faster:38,least:85,turn:7.5,life:6.5,back:75,wide:1.9,safe:1.3},
 bolt:{hurt:12,slow:.86,push:2.5,spin:.9,chance:3,shots:3,wait:.2,speed:95,back:125,life:1.7,aim:5.5,lead:170,wide:1.75,safe:.12},
 storm:{hurt:17,slow:.62,push:0,spin:1.3,chance:2,domes:3,apart:46,ahead:60,radius:5.2,wake:.6,life:6,jam:1.5,safe:1},
 wave:{hurt:20,slow:.9,push:13,spin:1.5,chance:2,radius:17,clears:22,safe:.9},
 trap:{hurt:30,slow:.5,push:4,spin:2.4,chance:3,life:45,near:2.5,blast:6.5,arm:.5,mine:2.5,ahead:42,safe:1.3},
 surge:{time:2.4,chance:3},shield:{time:5.5,chance:2},mend:{gives:50,chance:2}};
const bag=L=>L.flatMap(k=>Array(CONF[k].chance).fill(k)),KEYS=bag(Object.keys(POWERS)),ALONE=['surge','surge','shield','mend'];
// Simple pictures of our own for each one
const DRAW={bolt(x){for(const[a,b]of[[-20,10],[0,-6],[20,10]]){x.beginPath();x.moveTo(a,b+18);x.lineTo(a,b-12);x.moveTo(a-9,b-4);x.lineTo(a,b-14);x.lineTo(a+9,b-4);x.stroke()}},surge(x){x.beginPath();for(const k of[-16,2,20]){x.moveTo(k-10,-20);x.lineTo(k+8,0);x.lineTo(k-10,20)}x.stroke()},hunter(x){x.beginPath();x.arc(0,0,20,0,7);x.moveTo(0,-32);x.lineTo(0,-10);x.moveTo(0,10);x.lineTo(0,32);x.moveTo(-32,0);x.lineTo(-10,0);x.moveTo(10,0);x.lineTo(32,0);x.stroke()},wave(x){for(const r of[8,20,31]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}},storm(x){x.beginPath();x.moveTo(8,-32);x.lineTo(-14,4);x.lineTo(2,4);x.lineTo(-8,32);x.lineTo(16,-6);x.lineTo(0,-6);x.closePath();x.fill()},trap(x){x.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?14:32;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()},shield(x){x.beginPath();x.moveTo(0,-30);x.quadraticCurveTo(14,-20,26,-20);x.quadraticCurveTo(28,14,0,32);x.quadraticCurveTo(-28,14,-26,-20);x.quadraticCurveTo(-14,-20,0,-30);x.stroke()},mend(x){x.beginPath();x.moveTo(0,-26);x.lineTo(0,26);x.moveTo(-26,0);x.lineTo(26,0);x.stroke()}};
export function icon(k,s=96){const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');x.translate(s/2,s/2);x.scale(s/96,s/96);x.strokeStyle=x.fillStyle='#fff';x.lineWidth=8;x.lineCap=x.lineJoin='round';DRAW[k](x);return c}
const pic={};const tex=k=>pic[k]||(pic[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=POWERS[k].c;x.globalAlpha=.9;x.beginPath();x.arc(64,64,58,0,7);x.fill();x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=5;x.stroke();x.drawImage(icon(k),16,16);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})());
// On the realistic roads each one is a solid metal shape in its own colour, turning slowly in a bright ring
const shape=(f,d=.16)=>{const s=new T.Shape();f(s);return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.035,bevelThickness:.045,bevelSegments:2,curveSegments:10}).translate(0,0,-d/2)},poly=P=>s=>P.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));
const FORM={bolt:()=>[-.36,0,.36].flatMap((k,i)=>[new T.CylinderGeometry(.075,.075,.62,10).translate(k,(i===1?.16:-.06)-.08,0),new T.ConeGeometry(.17,.3,10).translate(k,(i===1?.16:-.06)+.36,0)]),surge:()=>[-.42,0,.42].map(k=>shape(poly([[k-.3,.45],[k-.08,.45],[k+.2,0],[k-.08,-.45],[k-.3,-.45],[k-.02,0]]))),hunter:()=>[new T.TorusGeometry(.44,.07,10,28),new T.SphereGeometry(.17,16,12),...[0,1,2,3].map(i=>new T.BoxGeometry(.09,.3,.09).translate(0,.48,0).rotateZ(i*Math.PI/2))],wave:()=>[new T.SphereGeometry(.16,16,12),new T.TorusGeometry(.33,.055,10,28),new T.TorusGeometry(.56,.05,10,32)],storm:()=>[shape(poly([[.18,.66],[-.34,-.08],[-.02,-.08],[-.18,-.66],[.38,.14],[.04,.14]]),.2)],trap:()=>[shape(s=>{for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?.34:.62;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const h=new T.Path();h.absarc(0,0,.16,0,6.3,true);s.holes.push(h)},.14)],shield:()=>[shape(s=>{s.moveTo(0,.62);s.quadraticCurveTo(.28,.42,.54,.42);s.quadraticCurveTo(.58,-.3,0,-.66);s.quadraticCurveTo(-.58,-.3,-.54,.42);s.quadraticCurveTo(-.28,.42,0,.62)},.18)],mend:()=>[shape(poly([[-.17,.55],[.17,.55],[.17,.17],[.55,.17],[.55,-.17],[.17,-.17],[.17,-.55],[-.17,-.55],[-.17,-.17],[-.55,-.17],[-.55,.17],[-.17,.17]]),.18)]};
const made={};function form(k){if(made[k])return made[k];const P=[],N=[];for(const g0 of FORM[k]()){const g=g0.index?g0.toNonIndexed():g0;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.userData.keep=true;return made[k]=g}
const BACK=9;
export class Powers{
 // api: {me(), others(), T(), use(event), hit(kind,from), pick(kind), boost(sec), mend(), sound(name)}
 constructor(scene,track,fire,{seed=1,alone=false}={},api){Object.assign(this,{scene,track,fire,alone,api});this.loop=track.kind==='circuit';this.held=[];this.taken=new Map();this.shieldT=0;this.safe=0;this.traps=[];this.storms=[];const L=this.loop?track.len:track.length,gap=this.gap=this.loop?L/Math.round(L/340):L>20000?900:L>3000?620:Math.max(160,L/4);this.rows=[];for(let s=this.loop?gap*.6:Math.max(150,gap*.7);s<L-(this.loop?20:120);s+=gap)this.rows.push(s);this.seed=Math.abs(Math.floor(seed))%99991;this.per=track.half>22?5:track.half>12?4:3;
  this.orbs=Array.from({length:phone?12:20},()=>{const g=new T.Group(),a=new T.Sprite(new T.SpriteMaterial({map:tex('surge'),transparent:true,depthWrite:false,fog:false,toneMapped:false})),b=new T.Sprite(new T.SpriteMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false})),r=new T.Mesh(new T.TorusGeometry(1.05,.035,6,40),new T.MeshBasicMaterial({toneMapped:false,fog:false}));a.scale.setScalar(1.25);b.scale.setScalar(3.4);const solid=ROADS.has(track.id);let m=null;if(solid){m=new T.Mesh(form('surge'),new T.MeshStandardMaterial({metalness:.75,roughness:.24,envMapIntensity:1.4}));g.add(b,r,m);b.scale.setScalar(2.5);b.material.opacity=.5}else if(phone)g.add(b,a);else g.add(b,r,a);g.visible=false;scene.add(g);return{g,a,b,r,m}});
  this.fx=new PowerFX(scene,track,fire);this.shots=[];this.am=[];this.done=new Set();this.next=0;this.hp=CONF.health.max;this.down=0;this.flash={}}
 kind(row,i,T){const era=Math.floor(Math.max(0,T)/BACK/4),L=this.alone?ALONE:KEYS;let h=(this.seed+row*7919+i*104729+era*1299709)%2147483647;h=(h*16807)%2147483647;h=(h*16807)%2147483647;return L[h%L.length]}
 slot(row,i){const h=this.track.half-2.6,w=h*2/this.per;return-h+(i+.5)*w+(row%2?w*.22:-w*.22)}
 at(s,off){return(this.rd||(this.rd=roadOf(this.track))).at(s,off)}
 // Is there one here to pick up? For the player and the computer drivers alike
 grab(s,off,v,T,mine){if(T<=0)return null;const L=this.loop?this.track.len:0,q=this.loop?((s%L)+L)%L:s,row=Math.round((q-this.rows[0])/this.gap);for(const r of[row]){if(r<0||r>=this.rows.length||Math.abs(this.rows[r]-q)>2.4+Math.abs(v)*.03)continue;for(let i=0;i<this.per;i++){const k=r*8+i;if(Math.abs(this.slot(r,i)-off)>2.0||(this.taken.get(k)??-99)>T-BACK)continue;this.taken.set(k,T);return{k,kind:this.kind(r,i,T),r,i}}}return null}
// i: which of the three. Any of them can be used, or thrown away, in any order. The first one is the chosen one
 drop(i=0){this.am.splice(i,1);return this.held.splice(i,1)[0]||null}
 // Another one becomes the chosen one
 turn(d=1){if(this.held.length<2)return false;for(const L of[this.held,this.am]){while(L.length<this.held.length)L.push(0);d>0?L.push(L.shift()):L.unshift(L.pop())}return true}
 // Shots left of the one in place i
 left(i=0){return this.held[i]==='bolt'?this.am[i]||CONF.bolt.shots:1}
 // Shots that chase somebody, for the computer drivers to look at
 get bolts(){return this.shots.filter(b=>b.kind==='hunter'&&!b.gone)}
 // From a to b along the road, the short way round
 span(a,b){let d=b-a;if(this.loop){const L=this.track.len;d=((d%L)+L)%L;if(d>L/2)d-=L}return d}
 // back: to the rear. For a mine the other way round: it normally stays behind, and back=false with front=true throws it ahead
 use(i=0,back=false,front=false){const k=this.held[i],me=this.api.me(),T=this.api.T();if(!k||!me||this.down||T<this.next)return null;const e=this.aim(k,me,T,back,front);if(typeof e==='string'){this.api.note(e);return null}
  if(k==='bolt'&&this.left(i)>1)this.am[i]=this.left(i)-1;else this.drop(i);this.next=T+(k==='bolt'?CONF.bolt.wait:CONF.wait);this.nextOf=this.next-T;this.api.use(e);this.play({...e,id:me.id});return e}
 // What is sent to everyone when somebody uses one: enough to draw the same thing on every screen
 aim(k,me,T,back,front){const e={t:k,T:+T.toFixed(3),s:+me.s.toFixed(1),o:+me.off.toFixed(2),v:+me.v.toFixed(1),i:Math.floor(Math.random()*1e6)},C=CONF[k];
  if(k==='hunter'){if(back)e.d=-1;else{const a=this.ahead(me,C.range);if(!a)return'Nobody close enough ahead';e.g=a.id}}
  else if(k==='bolt'){const d=back?-1:1,V=back?C.back-me.v:C.speed;if(back)e.d=-1;let b=null;for(const o of this.api.all()){if(o.id===me.id)continue;const g=this.span(me.s,o.s)*d,w=Math.abs(o.off-me.off);if(g>3&&g<C.lead&&w<2+g*.07&&(!b||g+w*8<b.q))b={o,g,q:g+w*8}}if(b){const close=back?Math.max(30,V+b.o.v+0):Math.max(20,me.v+V-b.o.v),t=b.g/close;e.w=+clamp((b.o.off-me.off)/t,-C.aim,C.aim).toFixed(2);e.g=b.o.id;e.u=+Math.min(t,C.life).toFixed(2)}}
  else if(k==='storm'){const l=this.leader(me);if(!l)return this.alone?'Nobody to use it on':'You are leading: save it';e.g=l.id;e.s=+(l.s+Math.max(C.ahead,l.v*1.5)).toFixed(1)}
  else if(k==='trap'){if(front){e.d=1;e.s=+(me.s+C.ahead+me.v*.7).toFixed(1)}else e.s=+(me.s-5).toFixed(1)}return e}
 ahead(me,far){let b=null,q=far;for(const o of this.api.all()){if(o.id===me.id)continue;const d=this.span(me.s,o.s);if(d>2&&d<q){q=d;b=o}}return b}
 leader(me){let b=null;for(const o of this.api.all())if(o.id!==me.id&&(!b||o.s>b.s))b=o;return b&&b.s>me.s?b:null}
 who(id){const me=this.api.me();return me&&me.id===id?me:this.api.others().find(o=>o.id===id)||null}
 // The cars this device decides about: the player's own, and the computer drivers if it runs them
 mine(){const me=this.api.me(),L=this.api.bots();return me?[me,...L]:L}
 rules(id){return this.api.me()?.id===id||this.api.bots().some(b=>b.id===id)}
 sound(k,v,p){this.api.sound(k,v,p)}
 // Someone used one. e.id is whose
 play(e){const from=this.who(e.id),c=POWERS[e.t]?.c;if(!c)return;const T=this.api.T(),F=this.fire,p=from?[from.x,from.y,from.z]:null,me=this.api.me(),mine=me&&e.id===me.id;if(mine)this.sound(e.t,1);else if(p)this.sound(e.t,.8,p);
  if(e.t==='surge'){if(mine)this.api.boost(CONF.surge.time);else from?.surge?.(CONF.surge.time);if(p){F.burst(p,c,5,.35);this.fx.blast(p[0],this.fx.y(p[0],p[2]),p[2],4.5,c,.35)}}
  else if(e.t==='mend'){if(mine){this.hp=Math.min(CONF.health.max,this.hp+CONF.mend.gives);this.api.mend()}else from?.heal?.(CONF.mend.gives);if(p){F.ring(p,c,3.4,.6);F.burst(p,c,4,.4);this.fx.heal(()=>{const w=this.who(e.id);return w&&[w.x,w.y,w.z]})}}
  else if(e.t==='shield'){if(mine)this.shieldT=T+CONF.shield.time;else from?.shield?.(CONF.shield.time);if(p){F.burst(p,c,4,.3);F.ring(p,c,4,.45)}}
  else if(e.t==='wave'){const C=CONF.wave;if(!p)return;const y=this.fx.y(p[0],p[2]);this.fx.blast(p[0],y,p[2],C.radius);F.burst(p,c,5,.22);this.fx.dust(p[0],y,p[2],C.radius,this.api.smoke);if(!mine&&me)this.api.feel?.(Math.hypot(me.x-p[0],me.z-p[2]));
   for(const o of this.mine())if(o.id!==e.id){const dx=o.x-p[0],dz=o.z-p[2],d=Math.hypot(dx,dz);if(d<C.radius)this.strike(o,'wave',e,[dx,dz],1-.65*d/C.radius)}
   if(this.rules(e.id)){for(const b of this.shots)if(!b.gone&&b.e.id!==e.id&&b.p&&Math.hypot(b.p[0]-p[0],b.p[2]-p[2])<C.clears)this.end(b,3);for(const t of this.traps)if(!t.gone&&t.p&&Math.hypot(t.p[0]-p[0],t.p[1]-p[2])<C.clears)this.end(t,3)}}
  else if(e.t==='hunter'||e.t==='bolt'){const n=e.d===-1;this.shots.push({e,kind:e.t,key:e.i,s:e.s+(n?-2.6:2.6),off:e.o,t:e.T,T0:e.T,back:n,v:e.t==='bolt'?(n?-(CONF.bolt.back-(e.v||0)):(e.v||0)+CONF.bolt.speed):n?-(CONF.hunter.back-(e.v||0)*.4):(e.v||0)+30,vo:e.w||0});if(this.shots.length>40)this.shots.shift()}
  else if(e.t==='trap')this.traps.push({e,key:e.i,T:e.T+(e.d===1?.7:0),a:e.d===1&&p?p:null});
  else if(e.t==='storm'){const C=CONF.storm;for(let i=0;i<C.domes;i++)this.storms.push({e,n:i,T:e.T+C.wake+i*.15,s:e.s+i*C.apart,off:((e.i>>(i*3))%5-2)/2*(this.track.half-4)*.8,hit:0})}}
 // Something is used up. how: 0 it hit, 1 a shield took it, 2 it wrecked the car, 3 it was shot down or blown away. Said once to everyone, by whoever decides
 end(x,how,at){if(x.gone)return;x.gone=true;const p=at||(x.kind?x.p:x.p&&[x.p[0],this.fx.y(x.p[0],x.p[1])+.5,x.p[1]]);this.show(x.kind||'trap',how,p);this.api.tell({k:'x',i:x.e.i,r:how,...(p?{p:p.map(v=>+v.toFixed(1))}:{})})}
 show(kind,how,p){if(!p)return;if(kind==='bolt'){this.fire.spark([p[0],p[1],p[2],p[1]-.5],[0,3,0],phone?8:18,[1,.8,.3],6,.5);this.fire.burst(p,POWERS.bolt.c,2.6,.18);this.sound(how===1?'block':'tick',.9,p)}else{this.fx.boom(p,how===1?POWERS.shield.c:kind==='trap'?'#ff8a2a':'#ff5a3c',kind==='trap'?.9:.75);this.sound('boom',1,p)}}
 // News of it from another device
 hear(id,m){const key=`${m.i}:${m.r}:${m.h||''}:${id}:${m.n??''}`;if(this.done.has(key))return;this.done.add(key);if(this.done.size>300)this.done.clear();const p=Array.isArray(m.p)&&m.p.length===3?m.p:null;
  if(m.h==='storm'){const q=this.storms.find(q=>q.e.i===m.i&&q.n===m.n);if(q)q.hit=1;this.sound('zap',.9,p)}else{let x=this.shots.find(b=>b.e.i===m.i&&!b.gone);if(!x)x=this.traps.find(t=>t.e.i===m.i&&!t.gone);if(x){x.gone=true;this.show(x.kind||'trap',m.r,p||(x.kind?x.p:null))}}
  if(m.h&&p){const o=this.who(id),at=()=>{const w=this.who(id);return w&&[w.x,w.y,w.z]};if(o&&Number.isFinite(m.q))o.health?.(m.q);if(m.r===1){this.fire.ripple?.('p'+id,p);this.sound('block',.8,p)}else{if(m.h==='storm')this.fx.zap(at,1.3);if(m.r===2){this.fx.boom(p,'#ff7a2a',1.2);this.sound('boom',1,p)}}
   const me=this.api.me();if(me&&m.g===me.id&&id!==me.id)this.api.got?.(m.h,id,m.r)}}
 // It reaches car o, which this device decides about. Returns false if it could not touch it
 strike(o,kind,e,dir,k=1,n){const T=this.api.T(),key=`${e.i}:${n??''}>${o.id}`;if(this.done.has(key))return false;const C=CONF[kind],me=this.api.me(),own=me&&o.id===me.id,st=own?this:o.bot;if(!st||T<(st.safe||0)&&(kind!=='bolt'||st.firm))return false;this.done.add(key);if(this.done.size>300)this.done.clear();
  const guard=own?T<this.shieldT:st.guard>T,at=[o.x,o.y,o.z];let r=0;if(guard){r=1;if(own){this.fire.ripple?.('me',dir?[o.x-dir[0],o.y,o.z-dir[1]]:at);this.api.note('Shield blocked it')}else this.fire.ripple?.('p'+o.id,at);this.sound('block',1,own?null:at)}
  else{st.hp=Math.max(0,(st.hp??CONF.health.max)-C.hurt*k);st.safe=T+C.safe;st.firm=false;if(st.hp<=0){r=2;st.hp=CONF.health.after;st.safe=T+CONF.health.down+CONF.health.guard;st.firm=true;this.fx.boom(at,'#ff7a2a',1.2);this.sound('boom',1,own?null:at)}if(kind==='storm'){this.fx.zap(()=>{const w=this.who(o.id);return w&&[w.x,w.y,w.z]},1.3);this.sound('zap',1,own?null:at)}
   if(own){if(r===2)this.down=T+CONF.health.down;this.api.hit(kind,e.id,dir,{...C,k,wreck:r===2})}else this.api.botHit(o.id,kind,dir,{...C,k,wreck:r===2})}
  this.api.tell({k:'x',i:e.i,h:kind,r,g:e.id,q:Math.round(st.hp??100),p:at.map(v=>+v.toFixed(1)),...(n!==undefined?{n}:{})},o.id);if(me&&e.id===me.id&&!own)this.api.got?.(kind,o.id,r);return true}
 update(dt,time){const T=this.api.T(),me=this.api.me(),view=me||this.api.eye?.(),X=this.fx,F=this.fire;X.begin(dt,this.api.cam());if(me&&!this.down){const g=this.held.length<3?this.grab(me.s,me.off,me.v,T,1):null;if(g){this.held.push(g.kind);this.am[this.held.length-1]=0;this.api.pick(g.kind);F.burst([me.x,me.y,me.z],POWERS[g.kind].c,5,.3);F.ring([me.x,me.y,me.z],POWERS[g.kind].c,3.2,.4)}}
  if(this.down&&T>this.down){this.down=0;if(me)this.api.revive()}
  // Show the nearest ones
  let n=0;if(view){const L=this.loop?this.track.len:0,q=this.loop?((view.s%L)+L)%L:view.s,r0=Math.floor((q-this.rows[0])/this.gap);for(let k=0;k<(phone?2:4)&&n<this.orbs.length;k++){let r=r0+k;if(this.loop)r=((r%this.rows.length)+this.rows.length)%this.rows.length;if(r<0||r>=this.rows.length)continue;for(let i=0;i<this.per&&n<this.orbs.length;i++){if((this.taken.get(r*8+i)??-99)>T-BACK)continue;const o=this.orbs[n++],p=this.at(this.rows[r],this.slot(r,i)),kd=this.kind(r,i,T),y=this.track.world.shape(p[0],p[1]);o.g.visible=true;o.g.position.set(p[0],y+1.15+Math.sin(time*2.4+i+r)*.14,p[1]);o.r.rotation.set(time*1.3+i,time*1.9,0);if(o.m)o.m.rotation.y=p[2]+Math.PI+Math.sin(time*1.7+i*2)*.8;if(o.k!==kd){o.k=kd;if(o.m){o.m.geometry=form(kd);o.m.material.color.set(POWERS[kd].c).convertSRGBToLinear();o.m.material.emissive.copy(o.m.material.color).multiplyScalar(.35)}o.a.material.map=tex(kd);o.b.material.color.set(POWERS[kd].c);o.r.material.color.set(POWERS[kd].c)}}}}for(;n<this.orbs.length;n++)this.orbs[n].g.visible=false;
  const cars=this.mine();
  // Shots. Each device moves them from the moment they were fired, in small steps, so that they are in the same place everywhere and nothing is jumped over
  for(const b of this.shots){if(b.gone)continue;const C=CONF[b.kind];let n=0;while(b.t<T&&n++<60&&!b.gone){const h=Math.min(.02,T-b.t);b.t+=h;const age=b.t-b.T0;if(age>C.life){b.gone=true;break}const s0=b.s;
    if(b.kind==='hunter'&&!b.back){const g=this.who(b.e.g);if(g){const d=this.span(b.s,g.s),want=Math.max(C.least,g.v+C.faster);b.v+=(want-b.v)*Math.min(1,h*3);const lead=d>0?clamp((g.off-b.off)*(d<25?4.5:2),-C.turn,C.turn):0;b.vo+=(lead-b.vo)*Math.min(1,h*9);if(d<-14){b.gone=true;break}}}
    b.s+=b.v*h;b.off+=(b.kind==='bolt'&&b.e.u&&age>b.e.u?0:b.vo)*h;const edge=this.track.half+.6;if(Math.abs(b.off)>edge){if(b.kind==='bolt'||b.back){b.gone=true;break}b.off=clamp(b.off,-edge,edge)}
    for(const o of cars){if(o.id===b.e.id)continue;const a=this.span(s0,o.s),c=this.span(b.s,o.s),r=2.3;if(Math.abs(a)>60||(a>0)===(c>0)&&Math.min(Math.abs(a),Math.abs(c))>r)continue;if(Math.abs(o.off-b.off)>C.wide||o.high>2.2)continue;const y=this.at(b.s,b.off);if(this.strike(o,b.kind,b.e,[Math.sin(y[2])*Math.sign(b.v),Math.cos(y[2])*Math.sign(b.v)])){this.end(b,0,[o.x,o.y+.3,o.z]);break}}
    if(b.gone||!this.rules(b.e.id))continue;
    // Shots and mines meet in the air and on the road
    for(const t of this.traps){if(t.gone||T<t.T||t.e.id===b.e.id&&T-t.T<.6)continue;const c=this.span(b.s,t.e.s);if(Math.abs(c)<2.2&&Math.abs(t.e.o-b.off)<1.5){this.end(t,3);this.end(b,3);break}}
    if(b.kind==='bolt'&&!b.gone)for(const q of this.shots)if(!q.gone&&q!==b&&q.e.id!==b.e.id&&q.kind==='hunter'){const a=this.span(s0,q.s),c=this.span(b.s,q.s);if((Math.abs(c)<4||(a>0)!==(c>0)&&Math.abs(a)<30)&&Math.abs(q.off-b.off)<2.4){this.end(q,3);this.end(b,3);break}}}
   if(b.gone)continue;const p=this.at(b.s,b.off),y=X.y(p[0],p[1])+.75;b.p=[p[0],y,p[1]];if(!view||Math.hypot(p[0]-view.x,p[1]-view.z)<420)X.shot(b.kind,b.key,p[0],y,p[1],p[2])}
  if(this.shots.length)this.shots=this.shots.filter(b=>!b.gone);
  // Mines
  const M=CONF.trap;this.traps=this.traps.filter(t=>T-t.T<M.life&&!t.gone).slice(-24);for(const t of this.traps){const p=t.p||(t.p=this.at(t.e.s,t.e.o)),y=X.y(p[0],p[1]);if(T<t.T){const k=clamp(1-(t.T-T)/.7,0,1);if(t.a){X.mine(t.a[0]+(p[0]-t.a[0])*k,t.a[1]+(y-t.a[1])*k+Math.sin(k*3.14)*4,t.a[2]+(p[1]-t.a[2])*k,0,false)}continue}
   let near=0;for(const o of cars){const d=Math.hypot(p[0]-o.x,p[1]-o.z);near=Math.max(near,1-d/30);if(T-t.T<M.arm||o.id===t.e.id&&T-t.T<M.mine||o.high>1.6)continue;const g=this.span(o.s,t.e.s);if(d<M.near+o.v*.012||Math.abs(t.e.o-o.off)<1.7&&g<0&&g>-o.v*dt*1.5){for(const q of cars){const w=Math.hypot(p[0]-q.x,p[1]-q.z);if(q===o||w<M.blast)this.strike(q,'trap',t.e,[q.x-p[0],q.z-p[1]],q===o?1:1-.6*w/M.blast)}this.end(t,0,[p[0],y+.6,p[1]]);break}}
   if(!t.gone&&(!view||Math.hypot(p[0]-view.x,p[1]-view.z)<260)){X.mine(p[0],y,p[1],near,T-t.T>M.arm);if(me&&near>.45&&Math.sin(X.t*(6+near*26))>.9&&!t.b){t.b=1;this.sound('blip',.5,[p[0],y,p[1]])}else if(t.b&&Math.sin(X.t*(6+near*26))<0)t.b=0}}
  // Electric domes
  const S=CONF.storm;this.storms=this.storms.filter(q=>T-q.T<S.life);for(const q of this.storms){if(T<q.T)continue;const p=q.p||(q.p=this.at(q.s,q.off)),y=X.y(p[0],p[1]);q.hit=Math.max(0,q.hit-dt*2.5);if(!view||Math.hypot(p[0]-view.x,p[1]-view.z)<420)X.dome(p[0],y,p[1],S.radius,{in:T-q.T,out:q.T+S.life-T},q.hit);
   for(const o of cars){const g=this.span(o.s,q.s);if(o.high<4&&(Math.hypot(p[0]-o.x,p[1]-o.z)<S.radius||Math.abs(q.off-o.off)<S.radius*.8&&g<0&&g>-o.v*dt*1.5))if(this.strike(o,'storm',q.e,null,1,q.n))q.hit=1}}
  X.end();
  if(me){const l=this.shieldT-T;F.shield('me',[me.x,me.y,me.z,me.a,...(this.api.shape?.()||[])],l>0&&T>0,l);if(this.was>0&&l<=0)this.sound('unshield',.8);this.was=l}}
 // What is coming for this player: {kind, d metres, back}
 threat(){const me=this.api.me();if(!me)return null;const T=this.api.T();let w=null;for(const b of this.shots)if(!b.gone&&b.e.id!==me.id&&(b.e.g===me.id||b.back&&Math.abs(b.off-me.off)<3)){const d=this.span(b.s,me.s)*Math.sign(b.v);if(d>0&&d<260&&(!w||d<w.d))w={kind:b.kind,d,back:b.v>0}}
  if(!w)for(const q of this.storms){const d=this.span(me.s,q.s);if(T-q.T<CONF.storm.life-.3&&d>0&&d<Math.max(90,me.v*2.4)&&(!w||d<w.d))w={kind:'storm',d,back:false}}
  if(!w)for(const t of this.traps){const d=this.span(me.s,t.e.s);if(!t.gone&&d>0&&d<Math.max(50,me.v*1.5)&&Math.abs(t.e.o-me.off)<3.2&&(!w||d<w.d))w={kind:'trap',d,back:false}}return w}
 remove(){const off=m=>{this.scene.remove(m);m.traverse(o=>{if(!o.geometry?.userData.keep)o.geometry?.dispose()})};for(const o of this.orbs)off(o.g);this.fx.remove();this.fire.shield('me',null,false)}
}

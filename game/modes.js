// Other ways to race: Knockout, Drift battle and Police chase, plus teams and championships.
// The host decides who is out and speaks for the computer drivers. Every player's own phone decides what happens to their own car.
import{clamp,RAD}from'../physics/math.js';
export const KINDS={race:['🏁','Race','First to the finish'],cup:['🏆','Championship','4 races, most points wins'],ko:['💥','Knockout','Last car goes out, again and again'],drift:['🌀','Drift battle','Slide for points, 2 minutes'],cops:['🚓','Police chase','Escape, or catch them']};
export const special=k=>k==='ko'||k==='drift'||k==='cops',POINTS=[10,8,6,5,4,3,2,1],CUP=4,TEAMS=['Blue','Orange'],TCOL=['#3d9bff','#ff9a2f'];
// Results are kept as one number, lower is better, so every part of the game can sort them. These say what the number means
const OUT=80000,DRIFT=70000,CAUGHT=90000,COP=60000;
export const points=i=>POINTS[i]||0;
export const mmss=t=>`${t/60|0}:${String(Math.floor(t%60)).padStart(2,'0')}`;
// What to show next to a name in the results
export function say(kind,r,fmt){if(!r)return'still going';if(r.dnf)return'left';const t=r.total;if(kind==='ko')return t>=OUT?`out, ${t-OUT|0}${['th','st','nd','rd'][(t-OUT)%100>10&&(t-OUT)%100<14?0:(t-OUT)%10]||'th'}`:'Last one standing';if(kind==='drift')return`${Math.max(0,DRIFT-t|0).toLocaleString('en')} points`;if(kind==='cops')return t>=CAUGHT-2000&&t<=CAUGHT?`caught at ${mmss(CAUGHT-t)}`:t>=COP-100&&t<COP+1?`police, ${COP-Math.round(t)} caught`:t>=400&&t<=500?`police, ${500-Math.round(t)} caught`:'Escaped!';return fmt(t)}
export const cupAfter=(run,L)=>{const p={...(run.x?.cup?.p||{})};L.forEach((x,i)=>p[x.name]=(p[x.name]||0)+(x.r?.dnf?0:points(i)));return p};
export class Contest{
 // api: {boss(), me(), T(), order(), list(), send(as,e), done(as,r), finish(r), say(t,s), car(), bots(), pos(id), beep(f)}
 constructor(run,api){this.run=run;this.api=api;this.kind=run.x?.md||'race';this.ids=run.ids;const n=this.ids.length;this.cops=new Set(this.kind==='cops'?this.ids.slice(-Math.max(1,Math.round(n/4))):[]);this.limit=120;this.gone=new Set();this.score={};this.bank=0;this.chain=0;this.idle=0;this.mult=1;this.best=0;this.sent=0;this.near=0;this.catches={};this.over=false;this.step0=n>1?clamp(160/(n-1),10,25):30;this.next=this.step0+8;this.warned=0;this.rest={}}
 get on(){return special(this.kind)}
 team(id){return this.kind==='cops'?this.cops.has(id)?1:0:this.run.x?.tm?this.ids.indexOf(id)%2:-1}
 isCop(id){return this.cops.has(id)}
 left(){return this.ids.filter(i=>!this.run.r[i]&&!this.gone.has(i))}
 // Four times a second, on every phone
 tick(){if(!this.on||this.over)return;const T=this.api.T(),me=this.api.me(),boss=this.api.boss();if(T<0)return;
  if(this.kind==='ko'){const L=this.left();if(boss&&L.length>1&&T>=this.next){const o=this.api.order().filter(i=>L.includes(i)),last=o[o.length-1]??L[L.length-1];this.next=T+this.step0;this.api.send(me,{k:'o',g:last,p:L.length,n:+this.next.toFixed(1)});this.out(last,L.length);if(L.length===2){const w=L.find(i=>i!==last);this.api.send(me,{k:'o',g:w,p:1});this.out(w,1)}}else if(boss&&L.length===1&&this.ids.length>1){this.api.send(me,{k:'o',g:L[0],p:1});this.out(L[0],1)}
   const r=Math.ceil(this.next-T);if(r<=5&&r>0&&r!==this.warned&&!this.run.r[me]){this.warned=r;const o=this.api.order().filter(i=>L.includes(i));if(o[o.length-1]===me)this.api.beep(440)}}
  else if(this.kind==='drift'){if(T-this.sent>2&&!this.run.r[me]&&this.ids.includes(me)){this.sent=T;this.score[me]=Math.round(this.bank+this.chain*this.mult);this.api.send(me,{k:'d',s:this.score[me]});if(boss)for(const b of this.api.bots())this.api.send(b.id,{k:'d',s:Math.round(this.score[b.id]||0)})}
   if(T>=this.limit){this.over=true;if(this.ids.includes(me)&&!this.run.r[me]){this.bankIt();this.score[me]=Math.round(this.bank);this.api.finish({total:DRIFT-Math.min(DRIFT-1,this.score[me]),speed:0})}if(boss)for(const b of this.api.bots())this.api.done(b.id,{total:DRIFT-Math.min(DRIFT-1,Math.round(this.score[b.id]||0))})}}
  else if(this.kind==='cops'){const free=this.left().filter(i=>!this.cops.has(i)),all=!free.length;if(T>=this.limit||all){this.over=true;const end=id=>{if(!this.cops.has(id))return{total:1+1000/(1+Math.max(0,this.api.prog(id)))};const n=this.catches[id]||0;return{total:all?500-n:COP-n}};if(this.ids.includes(me)&&!this.run.r[me])this.api.finish({...end(me),speed:0});if(boss)for(const b of this.api.bots())if(!this.run.r[b.id])this.api.done(b.id,end(b.id))}}}
 // Every picture, for my own car and, on the host's phone, the computer drivers
 frame(dt){if(!this.on||this.over||dt<=0)return;const T=this.api.T(),me=this.api.me(),c=this.api.car();if(T<=0)return;
  if(this.kind==='drift'){if(!this.run.r[me]&&this.ids.includes(me)){const a=Math.abs(c.drift.angle||0)/RAD,on=(c.sliding||c.drift.on)&&a>9&&c.speed>11&&c.speed<130;if(c.crashT>0){if(this.chain>0){this.chain=0;this.mult=1;this.api.say('Crashed! Drift lost',1.4)}}else if(on){this.idle=0;this.hold=(this.hold||0)+dt;this.mult=1+Math.min(4,Math.floor(this.hold/2.5));this.chain+=Math.min(50,a)*c.speed*dt*.09}else if(this.chain>0&&(this.idle+=dt)>1.1)this.bankIt()}
   if(this.api.boss())for(const b of this.api.bots())if(!b.r&&b.dr>0)this.score[b.id]=(this.score[b.id]||0)+(20+16*b.z)*b.v*dt*.09*(1+Math.min(3,Math.floor(b.dr/2.5)))}
  else if(this.kind==='cops'&&T>4){const near=(id,x,z,v)=>{let m=null;for(const q of this.cops){if(q===id||this.run.r[q]?.dnf||(this.rest[q]||0)>T)continue;const p=this.api.pos(q);if(!p)continue;const d=Math.hypot(p[0]-x,p[1]-z);if(d<9&&Math.abs(p[2]-v)<20&&(!m||d<m.d))m={d,q}}return m};
   if(this.ids.includes(me)&&!this.cops.has(me)&&!this.run.r[me]){const m=near(me,c.pos[0],c.pos[2],c.speed);this.near=clamp(this.near+(m?dt/2.2:-dt/2.5),0,1);if(this.near>=1&&m){this.api.send(me,{k:'b',g:m.q});this.caught(me,m.q);this.api.finish({total:CAUGHT-Math.min(1999,T),speed:0})}}
   if(this.api.boss())for(const b of this.api.bots())if(!this.cops.has(b.id)&&!this.run.r[b.id]){const p=this.api.pos(b.id),m=p&&near(b.id,p[0],p[1],p[2]);b.bust=clamp((b.bust||0)+(m?dt/2.6:-dt/1.6),0,1);if(b.bust>=1&&m){this.api.send(b.id,{k:'b',g:m.q});this.caught(b.id,m.q);this.api.done(b.id,{total:CAUGHT-Math.min(1999,T)})}}}}
 bankIt(){const n=Math.round(this.chain*this.mult);if(n>0){this.bank+=n;this.best=Math.max(this.best,n);if(n>150)this.api.say(`+${n.toLocaleString('en')}${n>4000?' Amazing!':n>1800?' Great drift!':''}`,1.3)}this.chain=0;this.mult=1;this.hold=0}
 caught(id,by){this.rest[by]=this.api.T()+9;this.catches[by]=(this.catches[by]||0)+1;this.gone.add(id);const me=this.api.me(),n=i=>i===me?'you':this.run.names[i];this.api.say(id===me?`Caught by ${n(by)}!`:by===me?`You caught ${n(id)}!`:`${n(by)} caught ${n(id)}`,2);this.api.beep(by===me?990:300)}
 out(id,place){if(this.gone.has(id))return;this.gone.add(id);const me=this.api.me(),T=this.api.T(),r={total:place===1?Math.min(OUT-1,T):OUT+place,speed:0};if(id===me)this.api.finish(r);else{if(this.api.boss()&&this.api.bots().some(b=>b.id===id))this.api.done(id,r);if(place>1)this.api.say(`${this.run.names[id]} is out!`,1.8)}this.api.beep(id===me&&place>1?220:520)}
 hear(id,e){if(e.k==='o'&&Number.isInteger(e.g)){if(Number.isFinite(e.n))this.next=e.n;this.out(e.g,e.p|0)}else if(e.k==='d'&&Number.isFinite(e.s))this.score[id]=clamp(e.s,0,69999);else if(e.k==='b'&&Number.isInteger(e.g)&&!this.gone.has(id))this.caught(id,e.g)}
 // Who is ahead, when it isn't simply the road
 value(id){return this.kind==='drift'?this.score[id]||0:0}
 bar(){const T=Math.max(0,this.api.T()),me=this.api.me();if(this.kind==='ko'){const L=this.left(),o=this.api.order().filter(i=>L.includes(i)),last=o[o.length-1]===me&&L.length>1;return[`${last?'You are last! ':''}Next out in ${Math.max(0,Math.ceil(this.next-T))}   ${L.length} left`,last?'bad':'']}
  if(this.kind==='drift'){const c=Math.round(this.chain);return[`${mmss(Math.max(0,this.limit-T))}   ${Math.round(this.bank).toLocaleString('en')}${c>0?`  +${c.toLocaleString('en')}${this.mult>1?' x'+this.mult:''}`:''}`,c>0?'good':'']}
  const free=this.left().filter(i=>!this.cops.has(i)).length,cop=this.cops.has(me);return[cop?`Catch them! ${mmss(Math.max(0,this.limit-T))}   ${free} still free`:this.near>.05?'Police! Get away!':`Escape the police! ${mmss(Math.max(0,this.limit-T))}`,cop?'cop':this.near>.05?'bad':'']}
}

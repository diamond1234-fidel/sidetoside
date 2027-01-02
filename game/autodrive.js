// Autodrive: your own car drives itself, with the same decisions as the computer drivers (brain.js) but through the real pedals and steering of
// your car. It sees the road, the other cars, the traffic and the power-ups, and it can be switched on and off at any moment.
import{clamp,RAD}from'../physics/math.js';import{course}from'./bots.js';import{decide,roadside,moment}from'./brain.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const TUNE={thin:1,edge:2.3,grip:.82,brk:13,drift:0,gain:2.6,look:.8,k:.1,end:.03,need:.5,calm:3,long:1.2,safe:1.02};
const x0=l=>l.some(x=>x.v<0&&x.d>0&&x.d<200);
export class Autodrive{
 constructor(){this.on=false;this.track=null}
 set(on){this.on=on;this.want=undefined;this.t=0;this.dr=0;this.cap=1e3;this.wait=0;this.free=true}
 // Works on every track with a road to follow
 can(t){return!!t?.guide}
 // o: {T, others, traffic, powers, arcade, held, use, top, finish}
 step(dt,c,t,o){const g=t.guide(c.pos[0],c.pos[2]);if(!g||c.local[2]<-1){this.out={k:0,gas:1,brake:0,nitro:false,v:20};return this.out}
  if(this.track!==t||this.kind!==(o.arcade?2:0)+!!o.road){this.track=t;this.kind=(o.arcade?2:0)+!!o.road;this.C=course(t,o.arcade,o.arcade&&o.road?{...TUNE,grip:(TUNE.grip??.86)*.72,brk:(TUNE.brk??11)*.85}:t.passo?{...TUNE,grip:TUNE.grip*TUNE.thin}:TUNE)}const L=this.C,loop=L.loop,v=Math.max(1,c.speed),s=loop?t.near(c.pos[0],c.pos[2]).i*t.step:t.along?t.along(c.pos[0],c.pos[2]).s:c.pos[2],half=t.half-Math.min(TUNE.edge,t.half*.36),off=g.off;
  // Too fast for what's ahead?
  const mu=(c.wheels?.[0]?.gr.s.mu||1)*((c.wheels?.[0]?.gr.water||0)>.3?.85:1)*(o.arcade?1:clamp((c.tyres[0].out.mu||1)/1.05,.5,1.25)),q=Math.sqrt(mu),q0=q,glide=o.cap>0,lim=glide?o.cap:Math.min(L.limit(s+v*.06),L.limit(s+v*.2))*q,ahead=glide?1e3:Math.min(L.limit(s+v),L.limit(s+v*2))*q;
  const drag=t.straight;if(this.home===undefined||o.T<.5)this.home=off;
  const line=drag?this.home:off+(L.off(s+v*.45)*(half/(t.half-1.6))-off)*clamp(o.T<0?0:(o.gone??1e3)/200,0,1);
  // Real driving with cars coming the other way: stay on your own side of the road
  const mine=!o.arcade&&!drag&&o.traffic&&(this.two=this.two===o.traffic||o.traffic.near(s,0,400,o.T).some(p=>p.v<0)?o.traffic:this.two),own=mine?clamp(line,-half*.84,-half*.22):line;
  if((this.t-=dt)<=0&&!drag){this.t=.05;const far=30+v*(o.arcade?3.4:5),cars=[],me=o.me;if(me)for(const p of o.others){let d=p.s-me.s;if(loop)d=((d+t.len/2)%t.len+t.len)%t.len-t.len/2;if(d>-50&&d<far)cars.push({d,off:p.off,v:p.v,vo:p.vo||0,racer:true,id:p.id})}
   this.cars=cars.filter(x=>x.racer);if(o.traffic)for(const p of o.traffic.near(s,8,far,o.T)){let d=p.s-s;if(loop)d=((d+t.len/2)%t.len+t.len)%t.len-t.len/2;cars.push({d,off:p.off,v:p.v,vo:0})}
   const R=roadside(o.powers,s,v,o.T,o.powers?3-o.powers.held.length:0,3.4),h=Math.atan2(c.vel[0],c.vel[2]),vo=v*Math.sin(wrap(h-g.a)),first=!this.cars.some(x=>x.d>0);
   const D=decide({off,v,vo,want:this.want,z:1,lat:Math.min(o.arcade?7:3.2,v*.15),half,brk:o.arcade?15:26,bold:.7,guard:first?.9:.6,greed:1,drift:1,nerve:1,fine:true},{line:own,ahead:mine?null:x=>L.off(s+v*(x+.45)),sharp:clamp(Math.max(L.k(s+v*.4),L.k(s+v*1.1))*260,0,1),cars,...R});this.want=D.want;this.free=D.free;this.cap=o.arcade?D.cap:Math.max(D.cap,x0(cars)?24:0);if(!o.arcade)for(const x of cars)if(x.d>0&&Math.abs(x.off-off)<2.5&&(Math.abs(D.want-x.off)<2.5||(x.d-7)/Math.max(.5,v-x.v)<1+Math.sqrt(Math.max(0,2.5-Math.abs(x.off-off)))*1.15))this.cap=Math.min(this.cap,x.v<0?Math.max(24,v*.9):Math.sqrt(x.v**2+2*5.8*Math.max(0,x.d-9-v*.12)))}
  let want=drag?this.home:this.free||this.want===undefined?own:this.want;
  // It goes round the ramps: jumping is for you
  if(t.ramps?.length)for(const r of t.ramps){if(r.i<0)continue;const RL=t.len||1e7,d=((r.lip-s)%RL+RL)%RL;if(d<60+v*3&&Math.abs(want-r.o)<r.w/2+2){want=r.o-Math.sign(r.o)*(r.w/2+2.2);break}}
  // Steering: as sharp as the road turns, plus a smooth move to where we want to be
  const look=o.arcade?TUNE.look:.9,slope=drag||mine?0:this.free?(L.off(s+v*.5)-L.off(s+v*.2))/(v*.3):0,go=clamp(slope+(clamp(want,-half,half)-off)/(look*Math.max(9,v)),-.24,.24),dir=v>3?Math.atan2(c.vel[0],c.vel[2]):Math.atan2(c.A[2][0],c.A[2][2]),nose0=v>8?wrap(Math.atan2(c.A[2][0],c.A[2][2])-dir):0,k0=g.k(v*(o.arcade?TUNE.k:.2)),k=k0/(1+k0*off)+wrap(g.a+go-dir)*(o.arcade?TUNE.gain:1.5)/Math.max(8,v)*(c.sliding?.35:1)-(o.arcade&&!c.sliding&&Math.abs(nose0)>.12?(nose0-Math.sign(nose0)*.08)*TUNE.calm/Math.max(8,v):0);
  let vt=Math.min(lim,this.cap),over=v-vt,gas=1,brake=0;if(over>0){gas=over>1?0:.35;if(over>1.2)brake=clamp(over*(o.arcade?.2:.34),.15,1)}
  // The real modes: feel for the grip, feed the gas in, and lift if the tail starts to go
  if(!o.arcade){const rho=Math.max(c.tyres[2].out.rho||0,c.tyres[3].out.rho||0),b=Math.abs(c.drift.angle||0)/RAD;this.ease=clamp((this.ease??1)+(rho>.95||b>5?-6:1.2)*dt*(rho>1.4||b>9?1.6:1),.12,1);gas=Math.min(gas,this.ease);if(b>14)gas=0;if(brake&&b>6)brake*=.5}
  const clear=ahead>v+5&&this.cap>v+4&&Math.abs(want-off)<4,near=this.cars||[],chase=near.some(x=>x.d>0&&x.d<160),hunted=near.some(x=>x.d<0&&x.d>-60);
  const nitro=(o.arcade||o.road)&&!drag&&clear&&v>14&&(this.nos?c.tank>.03:c.tank>.3&&(v<o.top*.86||chase||hunted)||c.tank>.6);this.nos=nitro;
  // A drift: only where the turn is tight and long enough to earn the push at the end of it
  let hand=0,turn=null;if(o.arcade&&!drag&&!glide&&(TUNE.drift||c.sliding)){const need=k*v,side=Math.sign(need);if(c.sliding){this.dr+=dt;const S=c.sliding,b=clamp((need*S)/1.8/RAD,0,50),nose=S*wrap(Math.atan2(c.A[2][0],c.A[2][2])-g.a),reach=Math.max(8,Math.max(0,nose)*v*v/34);let rem=0;for(let q=2;q<reach;q+=4)rem+=S*g.k(q)*4;const end=nose>rem+TUNE.end||L.k(s+v*.25)<.0025||this.cap<v*.8;turn=end?-S*.6:S*clamp((b-28)/17,-.55,1);if(brake>.35)brake=.3}
    else{this.dr=0;if((this.wait-=dt)<=0&&v>19&&v<60&&Math.abs(need)>TUNE.need&&this.cap>v+3&&over<1){let far=0;while(far<240&&L.k(s+far)>.003)far+=10;let low=1e3;for(let q=0;q<v*2.2;q+=8)low=Math.min(low,L.limit(s+q)*q0);if(far/v>TUNE.long&&low>v*TUNE.safe){hand=1;turn=side*.6;this.tap=(this.tap||0)+dt;if(this.tap>.12){this.tap=0;this.wait=1.5}}else this.wait=.3}else this.tap=0}}
  // Power-ups, when they do the most good
  if(o.powers&&o.powers.held.length&&o.T>1&&(this.pt=(this.pt||0)-dt)<=0){this.pt=.25;const P=o.powers,all=near.map(x=>({...x,guard:false})),th=P.threat(),aimed=th&&['hunter','bolt','rocket','gun'].includes(th.kind)&&!(!th.back&&th.kind==='storm')?th.d<30?2:1:0,me={s,off,v,nos:nitro,tank:c.tank,clear,held:P.held.length,hp:P.hp},how=moment(P.held[0],me,all,aimed)||P.held.length>2&&!['hunter','storm','mend','shield','bolt','rocket','gun','hook'].includes(P.held[0]);if(how){o.use(how==='back',how==='front');this.pt=.35}else if(P.held.length>1){P.turn();this.pt=.3}}
  return this.out={k,k0:k0/(1+k0*off)+wrap(g.a-dir)*.6/Math.max(8,v),gas,brake,nitro,hand,turn,v:vt}}
}

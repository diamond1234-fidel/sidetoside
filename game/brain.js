// How a computer driver decides where on the road to go. Used by every computer driver, and by Autodrive in your own car.
// There is no fixed path. A few times a second each driver looks at several places across the road, works out for each one who it would
// meet there and when, and picks the best: the fast line, a gap to pass through, a power-up worth having, or the place that keeps someone behind.
import{clamp}from'../physics/math.js';
// Each driver's own character, 0 to 1. bold: squeezes through small gaps. guard: defends its place. greed: goes out of its way for power-ups.
// drift: likes to slide for nitro. nerve: how it copes under pressure
export const nature=(rnd,z,boss)=>boss?{bold:.85,guard:1,greed:1,drift:1,nerve:1}:{bold:clamp(rnd()*.7+z*.3,0,1),guard:clamp(rnd()*.8+z*.2,0,1),greed:rnd(),drift:clamp(rnd()*.7+z*.4,0,1),nerve:clamp(rnd()*.6+z*.4,0,1)};
// me: {off,v,vo,want,z,lat,half,brk,...nature}. V: {line, sharp, cars:[{d,off,v,vo,racer}], bad:[{d,off,r}], good:[{d,off}], noise()}
// d is metres ahead, negative behind. Answers {want, cap, pass, block}: where to be across the road, and the most speed that is safe
const DT=.1,X=new Float64Array(80);const close0=(v,o)=>v-o.v;
export function decide(me,V){const{off,v,half,z}=me,look=1.1+2.3*z,n=me.fine?11:9,C=[clamp(V.line,-half,half),clamp(me.want??off,-half,half)],wide=2.2+.35*(1-me.bold);for(let i=0;i<n;i++)C.push(-half+2*half*i/(n-1));
 for(const o of V.cars)if(o.d>0&&o.d<v*look)for(const e of[-1,1]){const c=o.off+e*(wide+.25);if(Math.abs(c)<=half)C.push(c)}
 let best=null;for(const c of C){let cost=Math.abs(c-V.line)*(.03+.55*V.sharp)+Math.abs(c-off)*.022+Math.min(.5,Math.abs(c-(me.want??off))*.12),cap=1e3,pass=0;
  // Where the car would really be, moment by moment, if it went for this place
  const free=c===C[0]&&V.ahead,n=Math.ceil(look*13)+2;{let y=off,u=me.vo||0;for(let k=0;k<n;k++){X[k]=y;const w=clamp(((free?clamp(V.ahead(k*DT),-half,half):c)-y)*1.5,-me.lat,me.lat);u+=clamp(w-u,-14*DT,14*DT);y+=u*DT}}const x=t=>{const f=Math.max(0,t/DT),i=Math.min(n-1,f|0);return X[i]+(X[Math.min(n-1,i+1)]-X[i])*Math.min(1,f-i)};
  for(const o of V.cars){const d=o.d;
   if(Math.abs(d)<5.4){ // side by side: never turn in on them
    const oo=o.off+clamp((o.vo||0)*.35,-1.6,1.6),g=oo-off,left=(5.2+Math.sign(close0(v,o)||1)*d)/Math.max(.5,Math.abs(v-o.v)),to=left<1.2?x(left):c,lo=Math.min(off,to),hi=Math.max(off,to);if(oo>lo-wide&&oo<hi+wide)cost+=Math.abs(g)<wide?Math.max(0,wide+.3-(to-oo)*Math.sign(off-oo||1))*6:12;if(d>1.5&&Math.abs(g)<2.3)cap=Math.min(cap,Math.max(3,o.v-1));continue}
   const close=v-o.v;
   if(d>0){if(close<=.4&&d>9)continue;const t=Math.max(0,(d-5)/Math.max(close,.5));if(t>look*1.15)continue;const ox=o.off+clamp((o.vo||0)*Math.min(t,1)*.7,-3,3),a=x(t-.03)-ox,b=x(t+10.4/Math.max(close,2)+.03)-ox,gap=a*b<0?0:Math.min(Math.abs(a),Math.abs(b)),w=o.v<0?wide+.35:wide;
    if(gap<w){const u=1-t/(look*1.15);cost+=2.2*u*(2.4+Math.min(30,close)*.32)*(w-gap)/w*(o.v<0?2:1)+(t<.55?4:0);if(gap<2.05){const room=Math.max(0,d-7.2-v*.03);if(o.v<0)cost+=2;cap=Math.min(cap,o.v<0?v*.86:o.v+Math.sqrt(2*me.brk*.6*room)*.55+room*.12)}}else if(o.racer&&d<60)pass++}
   else if(o.racer&&d>-48&&close<2.5){ // someone is coming up behind: be where they want to go, but only once, and never into them
    if(d<-7)cost-=me.guard*(.55+z)*(1+d/48)*Math.max(0,1-Math.abs(c-o.off)/3.2)}
   else if(d>-13&&close<-6&&Math.abs(c-o.off)<wide)cost+=1.5*z}
  for(const h of V.bad){const t=h.d/Math.max(v,5);if(h.d<-2||t>look*1.4)continue;const gap=Math.abs(x(t)-h.off);if(gap<h.r+1)cost+=(2+7*z)*(1-(gap/(h.r+1))**2)}
  for(const h of V.good){const t=h.d/Math.max(v,5);if(h.d<2||t>look*1.4)continue;const gap=Math.abs(x(t)-h.off);if(gap<1.7)cost-=(h.w||1)*me.greed*1.5*(1-gap/3)}
  if(V.noise)cost+=V.noise()*(1-z)*.9;
  if(!best||cost<best.cost)best={cost,want:c,cap,pass,free:c===C[0]}}
 return best}
// The next row of power-ups and the dangers on the road, as seen from s
const CONF_OIL=24;export function roadside(P,s,v,T,room,look=3.4){const bad=[],good=[];if(!P||T<=0)return{bad,good};const L=P.loop?P.track.len:0,q=P.loop?((s%L)+L)%L:s,far=60+v*look,rel=x=>{let d=x-q;if(L){d=((d%L)+L)%L;if(d>L-20)d-=L}return d};
 for(const t of P.traps)if(!t.gone){const d=rel(P.loop?((t.e.s%L)+L)%L:t.e.s);if(d>-3&&d<far)bad.push({d,off:t.e.o,r:2.3})}
 for(const t of P.slicks)if(T<t.T+CONF_OIL){const d=rel(P.loop?((t.e.s%L)+L)%L:t.e.s);if(d>-3&&d<far)bad.push({d,off:t.e.o,r:3.9})}
 for(const t of P.storms)if(T<t.T+6){const d=rel(P.loop?((t.s%L)+L)%L:t.s);if(d>-3&&d<far&&d/Math.max(v,5)<t.T+6-T)bad.push({d,off:t.off,r:5.4})}
 if(room>0){let r=Math.ceil((q-P.rows[0])/P.gap);if(L)r=((r%P.rows.length)+P.rows.length)%P.rows.length;if(r>=0&&r<P.rows.length){const d=rel(P.rows[r]);if(d>0&&d<far)for(let i=0;i<P.per;i++)if((P.taken.get(r*8+i)??-99)<=T-9)good.push({d,off:P.slot(r,i)})}}
 return{bad,good}}
// When to use a power-up. me: {s,off,v,top,nos,tank,clear,place,z}, all: the other racers as {id,d,off,v,guard}. aimed: something is chasing us
export function moment(k,me,all,aimed){const ahead=all.filter(x=>x.d>4&&x.d<210).sort((a,b)=>a.d-b.d)[0],near=all.filter(x=>Math.abs(x.d)<22),lead=all.reduce((m,x)=>!m||x.d>m.d?x:m,null),tail=all.filter(x=>x.d<-4&&x.d>-15-me.v*.9).sort((a,b)=>b.d-a.d)[0];
 // true: use it. 'back': to the rear. 'front': throw the mine ahead
 const line=x=>Math.abs(x.off-me.off),back=all.filter(x=>x.d<-4&&x.d>-55&&line(x)<3.2&&!x.guard).sort((a,b)=>b.d-a.d)[0],shot=all.filter(x=>x.d>5&&x.d<115&&line(x)<2.5+x.d*.05&&!x.guard).sort((a,b)=>a.d-b.d)[0],weak=(me.hp??100)<60;
 return{surge:()=>me.clear&&!me.nos&&me.v>18&&(aimed||!!ahead&&ahead.d<70||!!tail||me.held>1||!all.length),hunter:()=>!!ahead&&!ahead.guard&&(ahead.d<150||me.held>1)||(!ahead&&back&&me.held>1?'back':false),bolt:()=>aimed&&!shot?'back':shot?true:back&&back.v>me.v-6?'back':false,wave:()=>aimed===2||near.filter(x=>x.d>-9).length>1||near.some(x=>Math.hypot(x.d,x.off-me.off)<11),storm:()=>!!lead&&lead.d>35,trap:()=>!!tail&&Math.abs(tail.off-me.off)<2.6&&tail.v>me.v-4||aimed===1||(shot&&shot.d>35&&shot.d<80&&me.held>2?'front':false),shield:()=>!!aimed||me.held>2&&weak,mend:()=>weak||me.tank<.2&&me.clear&&!all.some(x=>Math.abs(x.d)<20),emp:()=>near.filter(x=>!x.guard).length>1||!!aimed,blink:()=>!!aimed||!!tail||me.clear&&!!ahead&&ahead.d<60,beast:()=>near.length>0,freeze:()=>all.filter(x=>Math.abs(x.d)<70).length>1,gun:()=>shot&&shot.d<95?true:back&&line(back)<1.6?'back':false,rocket:()=>!!ahead&&!ahead.guard&&ahead.d>12,oil:()=>!!tail&&Math.abs(tail.off-me.off)<3.6||aimed===1,smoke:()=>!!aimed||!!tail&&tail.d>-25,hook:()=>!!ahead&&ahead.d<85&&ahead.d>10&&me.clear}[k]?.()||false}

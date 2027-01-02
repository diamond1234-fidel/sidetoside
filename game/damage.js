// How bad a crash is. Everything follows from one measured number: how much the hit changed this car's own speed, in metres a second.
// Two cars at 201 and 204 km/h that touch change each other's speed by about half a metre a second: a scratch. Meeting head-on at the same
// speeds changes it by fifty: nobody drives on from that. Weight, angle and both speeds are in that number already, as it comes from the
// forces between the two bodies. Nothing here is decided by chance.
import{clamp}from'../physics/math.js';
export const RULES={
 levels:[1.1,4.5,10.5,17.5],  // from here on: a knock, a crash, a heavy crash, a very heavy crash
 side:1.3,rear:.85,rail:.72,  // a door is weaker than a nose, a rear takes more, a guard rail gives way
 blow:27,                     // one hit this hard and the car explodes
 worn:10.5,                   // or at least this hard, when the body had nothing left
 down:2.3,guard:3,            // seconds until back in the race, and how long nothing can hurt the car then
 heal:2.5,healTo:55,rest:7};  // a damaged car slowly gets better, up to half
export const loss=s=>s<2?0:Math.min(100,.62*Math.pow(s-2,1.48));
// dv: change of speed. n: the way the car was pushed, in the car's own directions [right, up, ahead]
export function grade(dv,n,by,body=100,before=0){const f=by==='wall'?RULES.rail:1;let s=dv*f,b=before*f;const where=Math.abs(n[0])>.72?'side':n[2]>.45?'rear':'front';const w=where==='side'?RULES.side:where==='rear'?RULES.rear:1;s*=w;b*=w;
 let level=0;while(level<4&&s>=RULES.levels[level])level++;const lost=loss(s)-loss(Math.min(b,s)),left=Math.max(0,body-lost),blow=s>=RULES.blow||left<=0&&s>=RULES.worn;return{s,level,lost,left:blow?0:Math.max(left,1),blow,where,k:clamp(s/RULES.blow,0,1)}}
// Adds up the pushes of one contact, which lasts a few hundredths of a second, and says what it came to. It speaks up early, so that the sound
// comes with the touch, and again only if the same contact turns out to be much worse
export class Contacts{
 constructor(){this.m=new Map()}
 add(key,x,z,dt,info){let c=this.m.get(key);const h=Math.hypot(x,z);if(!c){if(h<.02)return;this.m.set(key,c={x:0,z:0,t:0,q:0,said:0})}c.x+=x;c.z+=z;c.info=info;if(h>.02)c.hot=true}
 read(dt,say){for(const[k,c]of this.m){c.t+=dt;c.q=c.hot?0:c.q+dt;c.hot=false;const d=Math.hypot(c.x,c.z),end=c.q>.12||c.t>1;if(d>.35&&(c.said?d>c.said*1.25&&d>c.said+(end?1:2.5):c.t>.045||end)){say(d,[c.x/d,0,c.z/d],c.info,c.said);c.said=d}if(end)this.m.delete(k)}}
 clear(){this.m.clear()}
}

// Traction and stability control, as fitted to real cars. They can only close the throttle or press a brake pad.
import{clamp,RAD,G}from'./math.js';
export class Aids{
 constructor(o={}){this.tc=o.tc??false;this.esc=o.esc??false;this.cut=1;this.was=0;this.trend=0;this.pads=[0,0,0,0];this.lit=false}
 step(dt,c){const v=c.speed,d=c.set.drive,on=d==='fwd'?[0,1]:d==='rwd'?[2,3]:[0,1,2,3];this.lit=false;this.pads[0]=this.pads[1]=this.pads[2]=this.pads[3]=0;
  if(this.tc){let s=0;for(const i of on){const o=c.tyres[i].out;if(o.kappa>0)s=Math.max(s,Math.min(3,o.rho*(o.kappa>.02?1:.6)))}s*=clamp(v/5,.6,1);
   this.trend+=((s-this.was)/dt-this.trend)*Math.min(1,dt/.006);this.was=s;this.cut=clamp(this.cut+dt*clamp((.94-s)*5-this.trend*.3,-14,5),.14,1);if(this.cut<.97&&c.input.throttle>.1)this.lit=true}else this.cut=1;
  if(this.esc&&v>5&&c.local[2]>0){const k=c.steer.angle/c.steer.ratio,mu=(c.tyres[0].out.mu+c.tyres[1].out.mu)/2||.9,ref=clamp(v*k/(c.set.wb+.0022*v*v*c.set.wb/2.6),-mu*G/v,mu*G/v),e=c.yaw-ref,b=c.drift.angle,turn=Math.sign(c.yaw)||1;
   const over=Math.max(0,(e*turn-.14)*1.6)+Math.max(0,(b*turn-6*RAD)*4),under=Math.max(0,(-e*turn-.22)*.7);
   if(over>0){this.pads[turn>0?1:0]=clamp(over,0,.55);this.cut=Math.min(this.cut,1-clamp(over*1.6,0,.95));this.lit=true}else if(under>0&&Math.abs(k)>.02){this.pads[turn>0?2:3]=clamp(under,0,.3);this.cut=Math.min(this.cut,1-clamp(under,0,.5));this.lit=true}}
  return this.pads}
}

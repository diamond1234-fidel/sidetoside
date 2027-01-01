// Traction and stability control, as fitted to real cars. They can only close the throttle or press a brake pad.
import{clamp,RAD,G}from'./math.js';
export class Aids{
 constructor(o={}){this.tc=o.tc??false;this.esc=o.esc??false;this.cut=1;this.was=0;this.trend=0;this.pads=[0,0,0,0];this.lit=false}
 step(dt,c){const v=c.speed,d=c.set.drive,on=d==='fwd'?[0,1]:d==='rwd'?[2,3]:[0,1,2,3];this.lit=false;this.pads[0]=this.pads[1]=this.pads[2]=this.pads[3]=0;
  if(this.tc&&!(this.hold&&d!=='fwd')){let s=0;for(const i of on){const o=c.tyres[i].out;if(o.kappa>0)s=Math.max(s,Math.min(3,o.rho*(o.kappa>.02?1:.6)))}s*=clamp(v/5,.6,1);
   this.trend+=((s-this.was)/dt-this.trend)*Math.min(1,dt/.006);this.was=s;this.cut=clamp(this.cut+dt*clamp((Math.min(2.45,.94+(c.set.loose||0)*1.5*(1-clamp((v-12)/22,0,1))+(this.tc==='late'?.7:0))-s)*5-this.trend*.3,-14,5),.14,1);if(this.cut<.97&&c.input.throttle>.1)this.lit=true;if(c.set.road&&v<45)for(const i of on){const o=c.tyres[i].out;if(o.kappa>0&&o.rho>2.2)this.pads[i]=clamp((o.rho-2.2)*.12,0,.5)}}else this.cut=1;
  if(this.esc&&v>4&&c.local[2]>0){const late=this.esc==='late'||this.hold,k=c.steer.angle/c.steer.ratio,mu=(c.tyres[0].out.mu+c.tyres[1].out.mu)/2||.9,cap=mu*G/v,ref=clamp(v*k/(c.set.wb+.0022*v*v*c.set.wb/2.6),-cap,cap),e=c.yaw-ref,b=c.drift.angle,turn=Math.sign(Math.abs(b)>3*RAD?b:c.yaw)||1,B=b*turn;
   // Watch the slide angle and how fast it is growing, and act before it gets away
   const grow=(B-(this.b0||0))/dt;this.b0=B;this.bd=(this.bd||0)+(clamp(grow,-6,6)-(this.bd||0))*Math.min(1,dt/.03);const lim=(this.hold?34:late?26:3.5)*RAD,over=Math.max(0,(e*turn-(late?.75:.1))*(late?1.2:2.4))+Math.max(0,(B-lim)*(late?5:9))+(late?0:Math.max(0,this.bd)*clamp(B/(4*RAD),0,1)*.7),under=late?0:Math.max(0,(-e*Math.sign(c.yaw||1)-.2)*.8);
   if(over>.02){const o=turn>0?1:0;this.pads[o]=clamp(over,0,late?.7:1);if(!late)this.pads[1-o]=clamp(over-.8,0,.5);this.cut=Math.min(this.cut,1-clamp(over*(late?1.2:3),0,.98));this.lit=true}else if(under>0&&Math.abs(k)>.02){const t=Math.sign(c.yaw)||1;this.pads[t>0?2:3]=clamp(under,0,.3);this.cut=Math.min(this.cut,1-clamp(under*1.4,0,.7));this.lit=true}}
  return this.pads}
}

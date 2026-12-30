// Engine torque from its measured-style curve, with throttle lag, friction and forced induction.
import{clamp,curve}from'./math.js';
export class Engine{
 constructor(o){Object.assign(this,{inertia:.16,idle:900,air:'na'},o);this.w=this.idle*Math.PI/30;this.th=0;this.boost=0;this.torque=0;this.on=true;this.cut=0}
 get rpm(){return this.w*30/Math.PI}
 full(rpm,boost){const T=curve(this.curve,rpm);if(this.air==='turbo')return T*(this.off+(1-this.off)*boost);return T}
 step(dt,pedal){const rpm=this.rpm,fr=this.drag[0]+this.drag[1]*this.w;
  this.th+=(pedal-this.th)*Math.min(1,dt/(this.lag||.045));
  if(this.air==='turbo'){const flow=clamp(this.th*(rpm-this.spool[0])/(this.spool[1]-this.spool[0]),0,1);const tau=flow>this.boost?.16+.75*(1-clamp(rpm/this.redline,0,1)):.18;this.boost+=(flow-this.boost)*dt/tau}
  else this.boost=this.air==='super'?this.th*clamp(rpm/3000,.2,1):0;
  if(rpm>this.redline)this.cut=.035;this.cut=Math.max(0,this.cut-dt);
  let th=this.cut>0?0:this.th;if(!this.on)th=0;else th=Math.max(th,clamp((this.idle-rpm)/260+fr/(this.full(this.idle,0)+fr),0,.5));    // idle control
  const T=th*(this.full(rpm,this.boost)+fr)-fr-(this.air==='super'?.00009*this.w*this.w*.6:0);this.load=th;return this.torque=T}
}

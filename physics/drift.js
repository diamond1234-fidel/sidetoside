// Drift measurement only. Nothing here pushes, steers or helps the car.
import{RAD}from'./math.js';
export class DriftMeter{
 constructor(){this.reset()}
 reset(){this.angle=0;this.on=false;this.time=0;this.best=0;this.changes=0;this.side=0;this.from=''}
 step(dt,c){const v=c.speed;this.angle=v>3?Math.atan2(-c.local[0],Math.abs(c.local[2])):0;const a=Math.abs(this.angle),rear=Math.max(c.tyres[2].out.rho,c.tyres[3].out.rho);
  const now=v>5&&a>(this.on?8:12)*RAD&&a<100*RAD&&rear>.9;
  if(now&&!this.on){this.time=0;const i=c.input,L=c.input.clutchKick;this.from=i.hand>.3?'Handbrake':L?'Clutch kick':Math.sign(this.side)&&Math.sign(this.side)!==Math.sign(this.angle)&&c.clock-this.end<1.6?'Flick':i.throttle>.6?'Power':i.brake>.2?'Braking':'Weight transfer'}
  if(now){this.time+=dt;const s=Math.sign(this.angle);if(this.side&&s!==this.side&&this.time>.1)this.changes++;this.side=s;this.best=Math.max(this.best,this.time);this.end=c.clock}else if(c.clock-(this.end||0)>2)this.side=0;this.on=now}
}

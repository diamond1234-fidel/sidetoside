// Steering wheel, rack and front-wheel angles. The driver's hands hold the wheel; let go, and the tyres turn it.
import{clamp,RAD}from'./math.js';
export class Steering{
 constructor(o){Object.assign(this,{ratio:14,lock:34*RAD,ackermann:.6,inertia:.055,assist:.62},o);this.angle=0;this.rate=0;this.feel=0;this.bent=0}
 // want: steering input from -1 to 1 (left +), or null for hands off. Mz: summed torque about the kingpins (Nm)
 step(dt,want,Mz,v){const max=this.lock*this.ratio,help=1-this.assist/(1+v/28);
  const rack=Mz/this.ratio*help;this.feel+=(rack-this.feel)*Math.min(1,dt*60);
  let T=clamp(rack,-18,18)-this.rate*((want===null?.38:.9)+clamp((v-18)*.045,0,want===null?2.6:.6))-Math.sign(this.rate)*Math.min(.35,Math.abs(this.rate));
  if(want!==null)T+=clamp((want*max-this.angle)*34-this.rate*2.6,-38,38);          // a firm pair of arms: 38 Nm at most
  this.rate=clamp(this.rate+T/this.inertia*dt,-17,17);this.angle+=this.rate*dt;           // about 970 degrees a second at most
  if(Math.abs(this.angle)>max){this.angle=clamp(this.angle,-max,max);this.rate=0}}
 // Left and right road-wheel angles. Ackermann turns the inner wheel further
 angles(base,track){const d=this.angle/this.ratio;if(Math.abs(d)<1e-4)return[d,d];const cot=1/Math.tan(d),h=track/2/base*this.ackermann;return[Math.atan(1/(cot-h)),Math.atan(1/(cot+h))]}
}

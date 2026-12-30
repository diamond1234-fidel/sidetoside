// Drag and downforce, at each axle, from speed, ride height, yaw, wing angle and damage.
import{clamp}from'./math.js';
export class Aero{
 constructor(o){Object.assign(this,{rho:1.2,cd:.32,area:2.1,clf:-.05,clr:-.05,h0:.12,ground:0,wing:0,height:.5},o);this.loss=[0,0];this.out={drag:0,front:0,rear:0}}
 // vf, vl: air speed ahead and to the left. rh: front and rear ride heights (m)
 step(vf,vl,rh){const V=Math.hypot(vf,vl),q=.5*this.rho*V*V,yaw=V>1?Math.abs(vl)/V:0,face=Math.max(0,1-1.4*yaw*yaw),back=vf<0?.3:1;
  const near=h=>this.ground?1+this.ground*clamp((this.h0-h)/this.h0,-.8,.55)-(h<this.h0*.35?(1-h/(this.h0*.35))*.9:0):1;
  const w=this.wing;
  this.out.front=q*this.area*(this.clf-w*.12)*face*back*near(rh[0])*(1-this.loss[0]);this.out.rear=q*this.area*(this.clr+w*.5)*face*back*near(rh[1])*(1-this.loss[1]);
  this.out.drag=q*this.area*(this.cd+w*.09+yaw*.55+(this.loss[0]+this.loss[1])*.1);this.out.V=V;return this.out}
}

// One tyre. A Magic Formula curve on combined slip, fed by a flexing contact patch.
import{clamp,smooth,RAD}from'./math.js';
export const COMPOUNDS={
 economy:{name:'Economy road',mu:.94,best:60,span:75,stiff:.85,tread:7.5,wear:.6,wet:1,cold:.75},
 sport:{name:'Sport road',mu:1.08,best:72,span:68,stiff:1,tread:6.5,wear:1,wet:.95,cold:.6},
 semi:{name:'Semi-slick',mu:1.26,best:84,span:60,stiff:1.12,tread:3,wear:1.7,wet:.72,cold:.45},
 slick:{name:'Racing slick',mu:1.52,best:95,span:55,stiff:1.28,tread:0,wear:2.4,wet:.5,cold:.4},
 rain:{name:'Rain',mu:1.0,best:48,span:42,stiff:.8,tread:9,wear:2,wet:1.16,cold:.8},
 winter:{name:'Winter',mu:.86,best:32,span:55,stiff:.72,tread:9,wear:1.2,wet:.98,cold:1.35}};
export class Tyre{
 // o: {R radius m, W width m, Fz0 rated load N, kz radial stiffness N/m, press kPa}
 constructor(o){Object.assign(this,o);this.comp=COMPOUNDS[o.compound||'sport'];this.ux=this.uy=0;this.temp=62;this.core=58;this.wear=0;this.out={Fx:0,Fy:0,Fz:0,Mz:0,kappa:0,alpha:0,rho:0,mu:0,heat:0,slide:0,patch:0,hydro:0,Vsx:0,Vsy:0,defl:0,trr:0}}
 get pressure(){return this.press*(this.core+273)/(this.comp.best+257)} // hot pressure, set at working temperature
 radial(){return this.kz*(.35+.65*this.pressure/this.p0)}
 // Vx, Vy: velocity of the wheel over the ground, ahead and to the left. w: spin (rad/s). lean: tilt of the top to the left (rad)
 step(dt,Fz,defl,Vx,Vy,w,lean,g,world){
  const o=this.out,c=this.comp,s=g.s,V=Math.abs(Vx),Re=this.R-defl/3,p=this.pressure;o.defl=defl;
  if(Fz<=0){this.ux*=1-20*dt;this.uy*=1-20*dt;this.cool(dt,Math.hypot(Vx,Vy),0,0,g,world);Object.assign(o,{Fx:0,Fy:0,Fz:0,Mz:0,kappa:0,alpha:0,rho:0,mu:0,heat:0,slide:0,patch:0,hydro:0,Vsx:0,Vsy:0,trr:0});return o}
  // Contact patch: the load, shared between air pressure and the carcass, over the tyre's width
  const area=Fz/(p*1000*1.12+30000),L=clamp(area/this.W,.03,.34),L0=this.Fz0/(this.p0*1000*1.12+30000)/this.W;
  const df=Fz/this.Fz0-1,press=p/this.p0-1;
  // Water: the tread and the pressure clear it until speed builds a wedge underneath
  const tread=c.tread*(1-this.wear),film=Math.max(0,g.water-tread*.22),vh=6.35*Math.sqrt(p)/3.6*(.84+.02*Math.min(8,tread)); // Horne's aquaplaning speed, m/s
  const hydro=film>0?clamp(smooth(.62,1.18,V/vh)*smooth(0,2.2,film),0,.96):0;
  const damp=smooth(0,.4,g.water),wet=1-damp*(1-.82*c.wet*(1-.0022*V));
  // Peak grip, from the rubber's state, the load and the ground
  const dT=(this.temp-c.best)/c.span,heat=dT<0?1-.24*Math.min(1.6,dT*dT*1.1):1-.34*Math.min(1.8,dT*dT);
  const worn=1-.07*this.wear-.38*smooth(.82,1,this.wear);
  let ground=s.mu;if(s.cold)ground*=c.cold/.6*(s.id==='ice'?.85+.15*c.cold:1);if(s.loose)ground*=1+.12*g.rut;if(s.loose&&g.water>.2)ground*=s.id==='sand'?1.1:.82;
  const camber=1-1.6*lean*lean-.12*Math.abs(lean),sens=clamp(1-.13*df,.62,1.12);
  const launch=this.hook!==1&&this.ux>0?1+((this.hook??1)-1)*(1-smooth(24,42,V))*clamp(this.ux*this.ux/(this.ux*this.ux+this.uy*this.uy+1e-9),0,1):1,mu=c.mu*(this.grip??1)*launch*ground*heat*worn*sens*camber*(1-.55*press*press)*wet*(1-hydro);
  // Slip at the peak. A softer sidewall or a looser surface needs more
  const soft=s.slip/(c.stiff*(1+.35*press)),kp=.098*soft*(1+.1*df),ap=Math.tan(7.4*RAD)*soft*(1+.16*df)*(1+.3*this.wear*0);
  // The patch deflects like bristles, so force builds over distance and holds the car at rest
  const sx=.09+.35*L,sy=(.24+1.4*L)/(1+.3*press),Vsx=w*Re-Vx;
  this.ux=(this.ux+Vsx*dt)/(1+V*dt/sx);this.uy=(this.uy-Vy*dt)/(1+V*dt/sy);
  const cap=3+42*smooth(1,6,Math.hypot(Vx,Vy,w*Re*.4));this.ux=clamp(this.ux,-cap*kp*sx,cap*kp*sx);this.uy=clamp(this.uy,-cap*ap*sy,cap*ap*sy);
  const k=this.ux/sx,a=this.uy/sy+lean*.11,nx=k/kp,ny=a/ap,rho=Math.hypot(nx,ny);
  // Magic Formula: C sets the sliding grip, B puts the peak at rho = 1
  const E=-.35,C=2-2/Math.PI*Math.asin(s.tail),t=Math.tan(Math.PI/2/C);let B=this._t===t?this._B:0;
  if(!B){B=t;for(let i=0;i<20;i++)B=t+E*(B-Math.atan(B));this._t=t;this._B=B}
  const q=B*rho,F=mu*Fz*Math.sin(C*Math.atan(q-E*(q-Math.atan(q))));
  let fx=0,fy=0;if(rho>1e-9){fx=nx/rho;fy=ny/rho;const b=smooth(1,4,rho);if(b){const m=Math.hypot(k,a)||1;fx+=(k/m-fx)*b;fy+=(a/m-fy)*b;const n=Math.hypot(fx,fy)||1;fx/=n;fy/=n}}
  let Fx=F*fx,Fy=F*fy;
  const still=(1-smooth(0,4,V))*clamp(1-rho,0,1);if(still){Fx+=Vsx*still*Fz*.35;Fy-=Vy*still*Fz*.5}
  const lim=mu*Fz,m=Math.hypot(Fx,Fy);if(m>lim){Fx*=lim/m;Fy*=lim/m}
  // Pneumatic trail shrinks to nothing as the patch slides
  const trail=L*.24*Math.max(0,1-Math.abs(ny)*.92)/(1+rho*rho*.3);
  const Vs=Math.hypot(Vsx,Vy),slide=smooth(.75,1.6,rho)*Vs,heatIn=Math.abs(Fx*Vsx)+Math.abs(Fy*Vy),crr=(s.crr*(1-.5*g.rut*(s.loose?1:0))+hydro*.03+(g.water>1?.004*g.water:0))*(1-.45*press)*(1+V*V*1.1e-4);
  this.cool(dt,V,heatIn,crr*Fz*V*(s.loose?.2:1),g,world);
  this.wear=clamp(this.wear+heatIn*(s.loose||s.cold?.25:1)*c.wear*1.1e-8*(1+Math.max(0,this.temp-c.best-30)*.03)*dt*(this.wearRate??1),0,1);
  o.Fx=Fx;o.Fy=Fy;o.Fz=Fz;o.Mz=-Fy*trail;o.kappa=k;o.alpha=Math.atan(a);o.rho=rho;o.mu=mu;o.heat=heatIn;o.slide=slide;o.patch=L;o.hydro=hydro;o.Vsx=Vsx;o.Vsy=Vy;o.trr=crr*Fz*Re;return o}
 // Two layers: tread surface and carcass. Sliding heats the first, flexing the second
 cool(dt,V,slideP,flexP,g,world){const fast=1-(1-(this.rated??1))*smooth(55,85,V);slideP*=fast;flexP*=fast; // tyres rated for very high speed run cooler there
  const road=world.temp(g.s,g.water),air=world.air,load=this.out.Fz>0?1:0,wet=Math.min(1,g.water);
  const qa=(5+3.4*Math.sqrt(V))*(this.temp-air),qr=load*(26+190*wet+(g.s.cold?60:0))*(this.temp-road),qc=95*(this.temp-this.core);
  this.temp+=dt*(slideP*.55+flexP*.3-qa-qr-qc)/3300;this.core+=dt*(qc+flexP*.7-(3+.9*Math.sqrt(V))*(this.core-air))/15000}
}

// Clutch and gearbox.
import{clamp,smooth}from'./math.js';
export class Transmission{
 constructor(o){Object.assign(this,{mode:'auto',shift:.12,capacity:600},o);this.gear=1;this.next=null;this.t=0;this.eng=0;this.since=9;this.wait=0;this.slip=0}
 get ratio(){return this.gear===0?0:this.gear<0?-this.reverse*this.final:this.gears[this.gear-1]*this.final}
 go(g){if(g===this.gear||g>this.gears.length||g<-1||this.next!==null)return;if(g>this.gear)this.since=0;this.next=g;this.t=this.shift*(this.sport&&this.soft?.65:1);this.wait=.35}
 // Pedal position that makes the clutch carry this share of its torque
 bite(x){x=clamp(x,0,1);let a=0,b=1;for(let i=0;i<9;i++){const m=(a+b)/2;smooth(0,1,m)<x?a=m:b=m}return a}
 up(){this.go(this.gear+1)}down(){this.go(this.gear-1)}
 // How far the clutch is engaged (0 to 1). pedal: the driver's clutch foot
 step(dt,e,v,pedal,throttle,brake){this.soft=throttle<.9;this.wait=Math.max(0,this.wait-dt);this.since+=dt;
  if(this.next!==null){this.t-=dt;if(this.t<=this.shift*.4)this.gear=this.next;if(this.t<=0)this.next=null}
  if(this.mode==='auto'&&this.gear>0&&this.next===null&&this.wait<=0){const w=this.wheel*30/Math.PI,at=g=>Math.abs(w)*this.gears[g-1]*this.final,n=this.gears.length,g=this.gear;
   const sp=this.sport,up=e.redline*(sp?.78+.19*throttle:.55+.42*throttle);if(g<n&&at(g)>up&&this.slipOk!==false)this.go(g+1);else if(g>1&&this.since>.9&&at(g-1)<e.redline*(sp?.56+.28*throttle:.38+.46*throttle))this.go(g-1)}
  let want=this.next!==null?0:1;
  if(this.mode!=='clutch'){const launch=e.idle+(e.redline-e.idle)*(this.launch??.38)*throttle,syn=Math.abs(v/this.Rw*this.ratio)*30/Math.PI;if(this.next===null&&syn<launch)want=e.rpm<e.idle*1.02?0:throttle<.02?clamp((syn-e.idle*.75)/300,0,1):this.bite(clamp((e.rpm-e.idle)/(launch-e.idle),0,1.4)*1.15*e.full(e.rpm,e.boost)*Math.max(.12,e.th)/this.capacity)}
  if(this.mode!=='clutch'&&brake>.4&&Math.abs(v)<1.2)want=0; // brake held at a standstill: rev up, then release to launch
  want=Math.min(want,1-pedal);this.eng+=clamp(want-this.eng,-dt*28,dt*(this.mode==='clutch'?28:9));return this.gear===0?0:this.capacity*smooth(0,1,this.eng)}
}

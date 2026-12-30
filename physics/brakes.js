// Brakes: pressure, bias, disc temperature, fade and ABS, wheel by wheel.
import{clamp,curve}from'./math.js';
const PAD=[[0,.86],[120,1],[420,1],[600,.8],[750,.55],[950,.38]]; // friction against disc temperature (°C)
const CARBON=[[0,.72],[120,.95],[250,1],[800,1],[1000,.85],[1300,.6]]; // carbon-ceramic discs bite less when cold and fade much later
export class Brakes{
 constructor(o){Object.assign(this,{bias:.62,abs:true,hand:2400,torque:7600,disc:[8,6.5]},o);this.temp=[60,60,60,60];this.press=[0,0,0,0];this.rel=[1,1,1,1];this.T=[0,0,0,0];this.was=[0,0,0,0];this.trend=[0,0,0,0];this.active=false}
 step(dt,pedal,hand,tyres,wheels,v,pads){this.active=false;for(let i=0;i<4;i++){const f=i<2,line=Math.max(pedal*(f?this.bias:1-this.bias),pads?pads[i]:0);
   if(this.abs&&line>.03&&v>2.2){// The controller watches slip and how fast it is growing, and meters pressure through the valve
     const s=Math.min(3,tyres[i].out.rho),rise=(s-this.was[i])/dt;this.was[i]=s;this.trend[i]+=(rise-this.trend[i])*Math.min(1,dt/.004);this.rel[i]=clamp(this.rel[i]+dt*clamp((.92-s)*7-this.trend[i]*.32,-14,7),.04,1);if(this.rel[i]<.97)this.active=true}else this.rel[i]=1;
   this.press[i]+=(line*this.rel[i]-this.press[i])*Math.min(1,dt/.022);
   const T=this.temp[i],mu=curve(this.carbon?CARBON:PAD,T);this.T[i]=this.press[i]*this.torque*.5*mu+(f?0:hand*this.hand*curve(PAD,T));
   const m=this.disc[f?0:1]*480,P=this.used?this.used[i]:0;this.temp[i]+=dt*(P*.92-(9+2.3*v)*(T-22)*.9-5.67e-8*.12*((T+273)**4-295**4))/m}
  return this.T}
}

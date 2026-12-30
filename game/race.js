// Start lights, timing and results, for one car or two.
import{G}from'../physics/math.js';
export const fmt=t=>t==null||!isFinite(t)?'–':t>=60?`${t/60|0}:${(t%60).toFixed(2).padStart(5,'0')}`:t.toFixed(3);
export const metres=m=>m>=1000&&m%1000===0?m/1000+' km':m+' m';
export class Race{
 constructor(track,laps){this.track=track;this.laps=laps||3;this.phase='free';this.at=0;this.reset()}
 reset(){this.lap=0;this.gate=0;this.idx=null;this.t=0;this.times=[];this.lapAt=0;this.cross=null;this.t100=null;this.half=null;this.foul=false;this.result=null;this.top=0;this.prog=0}
 grid(at,car){this.reset();this.at=at;this.phase='grid';this.z0=car.pos[2];this.idx=null}
 // Called every physics step with the shared clock in ms, so times are good to a thousandth of a second
 step(now,car){const k=this.track.kind;if(this.phase==='free'){if(k==='circuit')this.lapStep(now,car,true);return}if(this.phase==='done'){return}
  const T=(now-this.at)/1000;this.T=T;this.top=Math.max(this.top,car.speed);
  if(k==='drag'){const s=car.pos[2]-this.z0;this.prog=Math.max(0,s);if(this.phase==='grid'&&s>.3&&!this.foul){this.foul=true;this.phase='go';this.cross=T;this.t=0;this.onFoul?.()}
   if(this.phase==='grid'&&T>=0)this.phase='go';if(this.phase!=='go')return;if(this.cross===null&&s>.3)this.cross=T;this.t=this.cross===null?0:T-this.cross;
   if(this.t100===null&&car.speed>=100/3.6)this.t100=this.t;if(this.half===null&&s>this.track.length/2)this.half=this.t;if(s>=this.track.length+.3)this.finish({et:this.t,rt:this.cross,total:T,speed:car.speed*3.6,t100:this.t100,half:this.half,foul:this.foul})}
  else{if(this.phase==='grid'){if(T<0)return;this.phase='go';this.lapAt=this.at;this.idx=null}this.t=(now-this.lapAt)/1000;this.lapStep(now,car,false)}}
 lapStep(now,car,free){const t=this.track,q=t.near(car.pos[0],car.pos[2]);if(!q)return;const N=t.N,i=q.i,was=this.idx;this.idx=i;if(was===null){this.gate=i>N*.9?-1:0;return}
  const g=i/N*4|0;if(g===this.gate+1&&g<4&&this.gate>=0)this.gate=g;
  if(was>N*.9&&i<N*.1){const full=this.gate===3;if(this.gate===-1){this.gate=0;if(free){this.lapAt=now;this.running=true}}else if(full){const lt=(now-this.lapAt)/1000;this.gate=0;this.times.push(lt);this.lapAt=now;this.lap++;this.onLap?.(lt,this.lap);if(!free&&this.lap>=this.laps)this.finish({total:(now-this.at)/1000,laps:this.times.slice(),best:Math.min(...this.times),speed:this.top*3.6})}}
  else if(was<N*.1&&i>N*.9)this.gate=-1; // backwards over the line: no lap for going round the post
  if(free)this.t=this.running?(now-this.lapAt)/1000:0;
  this.prog=(this.lap+(this.gate===-1?-1:0)+i/N)*t.len}
 finish(r){this.phase='done';this.result=r;this.onFinish?.(r)}
 // Start lights to show at this moment
 lamps(now){if(this.phase==='free')return{};const T=(now-this.at)/1000,o={stage:T>-3.5&&T<0&&!this.foul};if(this.foul)return{red:true};o.a1=T>=-1.5&&T<-1;o.a2=T>=-1&&T<-.5;o.a3=T>=-.5&&T<0;o.go=T>=0&&T<9;return o}
}
export function verdict(kind,a,b){ // 1 you win, -1 friend wins, 0 level
 if(a.foul&&b.foul)return 0;if(a.foul)return-1;if(b.foul)return 1;const d=b.total-a.total;return Math.abs(d)<.0005?0:Math.sign(d)}

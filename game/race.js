// Start lights, timing and results, for one car or two.
import{G}from'../physics/math.js';
export const fmt=t=>t==null||!isFinite(t)?'–':t>=60?`${t/60|0}:${(t%60).toFixed(2).padStart(5,'0')}`:t.toFixed(3);
export const metres=m=>m>=1000&&m%1000===0?m/1000+' km':m+' m';
// Points along the strip, and speeds, that every car is timed to
export const MARKS=[[18.3,'60 ft'],[201,'⅛ mile'],[402,'¼ mile'],[804,'½ mile'],[1000,'1 km'],[1609,'1 mile'],[3000,'3 km'],[5000,'5 km'],[7500,'7.5 km'],[10000,'10 km'],[20000,'20 km'],[30000,'30 km'],[40000,'40 km'],[50000,'50 km'],[60000,'60 km'],[70000,'70 km'],[80000,'80 km'],[90000,'90 km']],SPEEDS=[100,200,300,400,500];
export const JUMP=1; // s added for a false start, on top of giving back the head start
export class Race{
 constructor(track,laps){this.track=track;this.laps=laps||3;this.phase='free';this.at=0;this.reset()}
 reset(){this.lap=0;this.gate=0;this.idx=null;this.t=0;this.times=[];this.lapAt=0;this.cross=null;this.t100=null;this.half=null;this.foul=false;this.result=null;this.top=0;this.prog=0}
 grid(at,car){this.reset();this.at=at;this.phase='grid';this.z0=this.track.grid?0:this.dist(car);this.p0=[car.pos[0],car.pos[2]];this.marks=this.track.kind==='drag'?MARKS.filter(m=>m[0]<this.track.length-1):[];this.mi=this.vi=0;this.idx=null}
 dist(c){const t=this.track;return t.along?t.along(c.pos[0],c.pos[2]).s:c.pos[2]}
 // Moving off before green. The clock runs from that moment, and the finish adds the penalty
 early(T,car){if(this.phase!=='grid'||T>=0||Math.hypot(car.pos[0]-this.p0[0],car.pos[2]-this.p0[1])<.3)return;this.foul=true;this.phase='go';this.cross=T;this.onFoul?.()}
 // Note a timing point. t: since this car left the line. g: since green, with any penalty. v: km/h
 note(key,t,T,car){this.onSplit?.(key,{t,g:T+this.pen,v:car.speed*3.6})}
 fast(t,T,car){if(this.vi<SPEEDS.length&&car.speed*3.6>=SPEEDS[this.vi])this.note('v'+SPEEDS[this.vi++],t,T,car)}
 // What a false start costs, in seconds: the head start plus the penalty
 get pen(){return this.foul?JUMP-this.cross:0}
 // Called every physics step with the shared clock in ms, so times are good to a thousandth of a second
 step(now,car){const k=this.track.kind;if(this.phase==='free'){if(k==='circuit')this.lapStep(now,car,true);return}if(this.phase==='done'){return}
  const T=(now-this.at)/1000;this.T=T;this.top=Math.max(this.top,car.speed);
  if(k==='drag'){const s=this.dist(car)-this.z0;this.prog=Math.max(0,s);this.early(T,car);
   if(this.phase==='grid'&&T>=0)this.phase='go';if(this.phase!=='go')return;if(this.cross===null&&s>.3)this.cross=T;this.t=this.track.grid?T:this.cross===null?0:T-this.cross;
   if(this.t100===null&&car.speed>=100/3.6)this.t100=this.t;this.fast(this.t,T,car);if(this.mi<this.marks.length&&s>=this.marks[this.mi][0]+.3)this.note('d'+this.marks[this.mi++][0],this.t,T,car);if(this.half===null&&s>this.track.length/2)this.half=this.t;if(s>=this.track.length+.3){this.note('end',this.t,T,car);this.finish({et:this.track.grid?T+this.pen:this.t+(this.foul?JUMP:0),rt:this.cross,total:T+this.pen,pen:this.pen,speed:car.speed*3.6,t100:this.t100,half:this.half,foul:this.foul})}}
  else{this.early(T,car);if(this.foul&&!this.lapAt){this.lapAt=now;this.idx=null}if(this.phase==='grid'){if(T<0)return;this.phase='go';this.lapAt=this.at;this.idx=null}this.t=(now-this.lapAt)/1000;this.fast(T,T,car);this.lapStep(now,car,false)}}
 lapStep(now,car,free){const t=this.track,q=t.near(car.pos[0],car.pos[2]);if(!q)return;const N=t.N,i=q.i,was=this.idx;this.idx=i;if(was===null){this.gate=i>N*.88?-1:0;return}
  const g=i/N*4|0;if(g===this.gate+1&&g<4&&this.gate>=0)this.gate=g;
  if(was>N*.88&&i<N*.1){const full=this.gate===3;if(this.gate===-1){this.gate=0;if(free){this.lapAt=now;this.running=true}}else if(full){const lt=(now-this.lapAt)/1000;this.gate=0;this.times.push(lt);this.lapAt=now;this.lap++;this.onLap?.(lt,this.lap);if(!free)this.note('l'+this.lap,lt,(now-this.at)/1000,car);if(!free&&this.lap>=this.laps)this.finish({total:(now-this.at)/1000+this.pen,pen:this.pen,foul:this.foul,laps:this.times.slice(),best:Math.min(...this.times),speed:this.top*3.6})}}
  else if(was<N*.1&&i>N*.88)this.gate=-1; // backwards over the line: no lap for going round the post
  if(free)this.t=this.running?(now-this.lapAt)/1000:0;
  this.prog=(this.lap+(this.gate===-1?-1:0)+i/N)*t.len}
 finish(r){this.phase='done';this.result=r;this.onFinish?.(r)}
 // Start lights to show at this moment
 lamps(now){if(this.phase==='free')return{};const T=(now-this.at)/1000,o={stage:T>-3.5&&T<0&&!this.foul};if(this.foul)o.red=true;o.a1=T>=-3&&T<0;o.a2=T>=-2&&T<0;o.a3=T>=-1&&T<0;o.go=T>=0&&T<9;return o}
}

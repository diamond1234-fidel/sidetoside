// Scoring jumps. What counts is what the car really did in the air and how it came down.
// The same ramp pays in full once a lap; after that it pays a quarter, so going round and round on one ramp gains nothing.
import{clamp}from'../physics/math.js';
const TAU=Math.PI*2,times=(a,slack)=>Math.floor((Math.abs(a)+slack)/TAU);
export class Stunts{
 constructor(){this.reset()}
 reset(){this.done=new Map();this.over=new Set();this.chain=0;this.at=-99;this.total=0}
 // Flying right over another car
 fly(c,rv){for(const p of rv){const r=p.rv;if(r&&c.pos[1]-r[2]>.9&&Math.hypot(r[1]-c.pos[0],r[3]-c.pos[2])<2.6)this.over.add(p.id)}}
 land(L,track,race,rv,c){const over=this.over.size;this.over.clear();if(L.t<.42||L.far<11){return null}
  const q=track.near?.(c.pos[0],c.pos[2]),len=track.len||1e7,s=q?q.i*track.step-L.far:track.along?track.along(c.pos[0],c.pos[2]).s-L.far:0,near=(track.ramps||[]).map((r,i)=>[Math.abs(((s-r.lip)%len+len*1.5)%len-len/2),i]).sort((a,b)=>a[0]-b[0])[0],key=near&&near[0]<60?near[1]:'hill',lap=race.lap|0,again=this.done.get(key)===lap;
  const rolls=times(L.roll,1),spins=times(L.spin,.9),flips=times(L.flip,1),clean=L.how==='clean',ok=clean||L.how==='two wheels'||L.how==='tail'||L.how==='nose';
  let pts=L.t*60+L.far*1.2+over*150+(ok?rolls*450+spins*400+flips*700:0),T=race.t||0;if(!ok){this.chain=0;return{say:L.how==='roof'?'Upside down!':'Ouch! On its side',pts:0,nitro:0}}
  this.chain=clean&&T-this.at<25?Math.min(4,this.chain+1):clean?1:0;this.at=T;if(clean)pts*=1+.25*(this.chain-1);else pts*=.6;if(again)pts*=.25;this.done.set(key,lap);pts=Math.round(pts);this.total+=pts;
  const W=[];if(flips)W.push(flips>1?`${flips} flips!`:'Flip!');if(rolls)W.push(rolls>1?`${rolls} barrel rolls!`:'Barrel roll!');if(spins)W.push(`${spins*360} spin!`);if(over)W.push('Right over the top!');if(!W.length)W.push(L.far>90?'Huge jump!':`${Math.round(L.far)} m jump!`);if(clean&&(rolls||spins||flips||L.t>1))W.push('Clean landing');if(this.chain>1)W.push(`×${(1+.25*(this.chain-1)).toFixed(2).replace(/0$/,'')}`);
  return{say:`${W.join(' ')}  +${pts}`,pts,nitro:clamp(pts/500,.05,1)*(again?.25:1)}}
}

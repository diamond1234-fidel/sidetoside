// The music: two pieces written for this game (see sound/LICENCE.txt). One for the menu, one for driving. Each goes round without a gap,
// and one fades into the other. Only the one that is playing is kept in memory
import{grab}from'./store.js';
const SONG={menu:66.97673469387755,race:60.95238095238095},LEAD=.1;
export class Music{
 constructor(snd){this.snd=snd;this.vol=.5;this.drive=true;this.k='';this.on=null;this.soft=1}
 // which: 'menu', 'race' or ''. Called all the time, does something only when it changes
 want(which,soft=1){const c=this.snd.c;if(!this.snd.on||!this.vol||which==='race'&&!this.drive)which='';if(!c||c.state!=='running')return;const g=this.vol*this.vol*(which==='race'?.5:.85)*soft;
  if(which!==this.k){this.k=which;this.out(which?1.1:.7);if(which)this.play(which)}
  if(this.on&&Math.abs(this.on.v-g)>.004){this.on.v=g;this.on.g.gain.cancelScheduledValues(0);this.on.g.gain.setTargetAtTime(g,c.currentTime,this.on.fresh?.9:.25);this.on.fresh=false}}
 out(t){const o=this.on;this.on=null;if(!o)return;const c=this.snd.c;o.g.gain.cancelScheduledValues(0);o.g.gain.setTargetAtTime(0,c.currentTime,t/3);o.s.stop(c.currentTime+t*1.6);o.s.onended=()=>{o.s.disconnect();o.g.disconnect();o.s.buffer=null}}
 async play(k){const c=this.snd.c;try{const r=await grab('./sound/'+k+'.mp3');if(!r.ok)throw Error(k);if(this.k!==k)return;const b=await new Promise(async(y,n)=>{const p=c.decodeAudioData(await r.arrayBuffer(),y,n);p?.then?.(y,n)});if(this.k!==k||this.on)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=LEAD;s.loopEnd=LEAD+SONG[k];g.gain.value=0;s.connect(g).connect(c.destination);s.start(0,LEAD);this.on={s,g,v:0,fresh:true}}catch(e){console.warn('music',e?.message||e);setTimeout(()=>{if(this.k===k&&!this.on)this.k=''},20000)}}
}

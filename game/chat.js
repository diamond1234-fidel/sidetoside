// Talking to the others in the room: text, ready-made phrases, and voice with a microphone you switch on or off. It all goes through the race server, so it works
// wherever the game does. Voice is sent as small, telephone-quality pieces and nothing is recorded.
import{clamp}from'../physics/math.js';
export const PHRASES=["Let's go!",'Nice one!','Wait for me','I am coming!','Haha!','Race again?','Sorry!','GG'];
const RATE=12000,FRAME=480,PIECE=5;
const mu=x=>{const s=x<0?0x80:0,a=Math.min(32635,Math.abs(x)*32767)+132;let e=7;for(let m=0x4000;!(a&m)&&e>0;m>>=1)e--;return~(s|e<<4|(a>>e+3)&15)&255};
const TABLE=Float32Array.from({length:256},(_,i)=>{const u=~i&255,e=u>>4&7,v=(((u&15)<<3)+132<<e)-132;return(u&128?-v:v)/32768});
export const encode=f=>{const b=new Uint8Array(f.length);for(let i=0;i<f.length;i++)b[i]=mu(clamp(f[i],-1,1));let s='';for(let i=0;i<b.length;i+=1024)s+=String.fromCharCode(...b.subarray(i,i+1024));return btoa(s)};
export const decode=s=>{const z=atob(s),f=new Float32Array(z.length);for(let i=0;i<z.length;i++)f[i]=TABLE[z.charCodeAt(i)];return f};
const rms=(f,a=0,b=f.length)=>{let s=0;for(let i=a;i<b;i++)s+=f[i]*f[i];return Math.sqrt(s/(b-a))};
// Is the microphone only hearing what this phone is playing? It remembers how loud the others' voices were as they came out of the speaker, and compares:
// the same rise and fall a moment later, no louder than the speaker usually reaches the microphone, is an echo. Someone really talking is louder or differs
export class Echo{
 constructor(){this.ref=[];this.mic=[];this.g=.7;this.corr=0}
 // A voice will be heard from time t (s): its loudness, one number per 40 ms
 played(t,L){L.forEach((v,i)=>this.ref.push([t+i*.04,v]));if(this.ref.length>150)this.ref.splice(0,this.ref.length-150)}
 far(t){let m=0;for(const[a,v]of this.ref)if(a<=t+.04&&a>t-.04&&v>m)m=v;return m}
 // true: leave this piece out. m: how loud the microphone is at time t
 is(t,m){this.mic.push(m);if(this.mic.length>24)this.mic.shift();let loud=0;for(let d=0;d<=.5;d+=.04)loud=Math.max(loud,this.far(t-d));if(loud<.004){this.corr*=.8;return false}
  let best=0;const n=this.mic.length,am=this.mic.reduce((a,b)=>a+b,0)/n;if(n>9)for(let d=0;d<=.52;d+=.04){let ar=0;const R=this.mic.map((_,i)=>{const v=this.far(t-d-(n-1-i)*.04);ar+=v/n;return v});let x=0,y=0,z=0;for(let i=0;i<n;i++){const a=this.mic[i]-am,b=R[i]-ar;x+=a*b;y+=a*a;z+=b*b}const c=x/Math.sqrt(y*z+1e-12);if(c>best)best=c}this.corr=best;
  const q=m/loud;this.avg=(this.avg??.8)*.96+best*.04;if(best>.66)this.g+=(Math.min(2,q*1.2)-this.g)*(q>this.g?.25:.08);else if(q<this.g*.6)this.g+=(q*1.5-this.g)*.06;
  // Nothing of the speaker has been recognised for a while: headphones, or a phone that removes it by itself
  if(this.avg<.56)this.g*=.985;this.g=Math.max(.04,this.g);return best>.8&&m<this.g*loud*3||m<this.g*loud*(best>.6?1.7:1.15)}}
export class Voice{
 // on: {send(piece, last), state('off'|'wait'|'live'|'no')}
 constructor(snd,on){this.snd=snd;this.on=on;this.who=new Map();this.want=false;this.echo=new Echo();this.vol=1;this.keep=12000;this.levels=new Map()}
 // One person louder, softer or silent, for me only. v: 0 to 1.5
 level(id,v){v=clamp(+v||0,0,1.5);this.levels.set(id,v);const w=this.who.get(id);if(w?.g&&this.snd.c)w.g.gain.setTargetAtTime(v,this.snd.c.currentTime,.03)}
 async start(){if(this.want)return;this.want=true;this.on.state('wait');this.snd.start();const c=this.snd.c;try{if(!navigator.mediaDevices?.getUserMedia||!c)throw 0;clearTimeout(this.idle);if(!this.stream||!this.stream.active){this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});this.src=c.createMediaStreamSource(this.stream)}}catch(e){this.want=false;this.on.state('no');return}
  if(!this.want){this.rest();return}this.noise=.006;this.open=0;this.out=[];this.back=[];const mute=this.mute=c.createGain();mute.gain.value=0;
  try{if(!c.audioWorklet)throw 0;await(c.micReady||(c.micReady=c.audioWorklet.addModule(new URL('./mic-worklet.js',import.meta.url).href)));const n=this.node=new AudioWorkletNode(c,'mic',{numberOfInputs:1,numberOfOutputs:1});n.port.onmessage=e=>this.frame(e.data)}
  catch(e){c.micReady=null;let sum=0,cnt=0,pos=0,buf=[];const step=c.sampleRate/RATE,n=this.node=c.createScriptProcessor(2048,1,1);n.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);for(let i=0;i<d.length;i++){sum+=d[i];cnt++;if(++pos>=step){pos-=step;buf.push(sum/cnt);sum=cnt=0}}while(buf.length>=FRAME)this.frame(Float32Array.from(buf.splice(0,FRAME)))}}
  if(!this.want||!this.src){this.drop();this.rest();return}this.src.connect(this.node);this.node.connect(mute).connect(c.destination);this.on.state('live')}
 // The microphone stays on, but only speech is sent, and never the other voices coming back from the speaker. It learns how loud the background is,
 // and keeps the moment before a word so its start isn't cut off
 frame(p){if(!this.want)return;const r=rms(p),e=this.echo.is(this.snd.c.currentTime-.02,r),loud=!e&&r>Math.max(.009,this.noise*2.6);if(!e){if(!loud)this.noise+=(r-this.noise)*(r<this.noise?.2:.02);else this.noise=Math.min(.05,this.noise*1.006+2e-6)}
  if(loud){if(!this.open)this.out.push(...this.back);this.open=15}else if(e)this.open=Math.min(this.open,2);
  if(this.open){if(e&&!loud)p.fill(0);for(let i=0;i<p.length;i++)p[i]*=1.6;this.out.push(p);this.back=[];const last=--this.open===0;if(this.out.length>=PIECE||last)this.ship(last)}else{this.back.push(p.map(x=>x*1.6));if(this.back.length>3)this.back.shift()}this.on.speak?.(this.open>0)}
 ship(last){const n=this.out.length;if(!n){if(last)this.on.send('',true);return}const f=new Float32Array(n*FRAME);this.out.forEach((p,i)=>f.set(p,i*FRAME));this.out=[];this.on.send(encode(f),last)}
 drop(){if(!this.node)return;try{this.src?.disconnect(this.node)}catch(e){}this.node.onaudioprocess=null;this.node.port?.postMessage(0);this.node.disconnect();this.mute.disconnect();this.node=null}
 stop(){if(!this.want)return;this.want=false;if(this.node){this.drop();if(this.open)this.ship(true);this.open=0;this.on.speak?.(false)}this.on.state('off');this.rest()}
 // Let go of the microphone a little after the last word, so the phone's sound goes back to normal
 rest(){clearTimeout(this.idle);this.idle=setTimeout(()=>{if(this.want)return;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.src=null},this.keep)}
 // Someone else's voice. Each has a small store of sound in hand that grows when their pieces arrive unevenly, so a bad line makes it later, not broken
 hear(id,piece,last){const s=this.snd,c=s.c,w=this.who.get(id)||{next:0,lead:.24,good:0,end:0};this.who.set(id,w);if(!c||c.state!=='running')return;const lv=this.levels.get(id)??1;if(lv<=0){w.open=false;w.next=w.end=0;return}if(!piece){w.open=false;return}let f;try{f=decode(piece)}catch(e){return}if(f.length<8)return;
  const t=c.currentTime,was=w.open;let fresh=false;if(w.next<t+.008){if(was){w.lead=Math.min(.75,w.lead+.13);w.good=0;w.broke=(w.broke||0)+1}fresh=true;w.next=t+w.lead;w.end=0}else if(w.next-t>1.5)return;else if(++w.good>100){w.good=0;w.lead=Math.max(.18,w.lead-.05)}w.open=!last;
  // Twice the samples, joined smoothly to the piece before
  const n=f.length,b=c.createBuffer(1,n*2,RATE*2),d=b.getChannelData(0);let p=w.end;for(let i=0;i<n;i++){d[i*2]=(p+f[i])/2;d[i*2+1]=p=f[i]}w.end=p;if(fresh)for(let i=0;i<120;i++)d[i]*=i/120;if(last){for(let i=0;i<240;i++)d[n*2-1-i]*=i/240;w.end=0}
  if(!this.vb){const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=6;this.vb=c.createGain();this.vb.connect(k).connect(c.destination)}this.vb.gain.value=1.5*this.vol;const q=c.createBufferSource();q.buffer=b;if(!w.g){w.g=c.createGain();w.g.connect(this.vb);w.g.gain.value=lv}q.connect(w.g);q.start(w.next);q.onended=()=>q.disconnect();
  const E=[];for(let i=0;i<n;i+=FRAME)E.push(rms(f,i,Math.min(n,i+FRAME))*1.5*this.vol*lv);this.echo.played(w.next,E);const stop=w.next+n/RATE;w.next=stop;
  // The engines step back while someone speaks
  if(s.bus){s.bus.gain.cancelScheduledValues(t);s.bus.gain.setTargetAtTime(.25,t,.05);s.bus.gain.setTargetAtTime(1,stop+.35,.25)}}
 end(){this.stop();clearTimeout(this.idle);this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.src=null}}

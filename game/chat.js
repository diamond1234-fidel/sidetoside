// Talking to the others in the room: text, ready-made phrases, and hold-to-talk voice. It all goes through the race server, so it works
// wherever the game does. Voice is sent as small, telephone-quality pieces and nothing is recorded.
import{clamp}from'../physics/math.js';
export const PHRASES=["Let's go!",'Nice one!','Wait for me','I am coming!','Haha!','Race again?','Sorry!','GG'];
const RATE=12000,PIECE=2400;
const mu=x=>{const s=x<0?0x80:0,a=Math.min(32635,Math.abs(x)*32767)+132;let e=7;for(let m=0x4000;!(a&m)&&e>0;m>>=1)e--;return~(s|e<<4|(a>>e+3)&15)&255};
const TABLE=Float32Array.from({length:256},(_,i)=>{const u=~i&255,e=u>>4&7,v=(((u&15)<<3)+132<<e)-132;return(u&128?-v:v)/32768});
export const encode=f=>{const b=new Uint8Array(f.length);for(let i=0;i<f.length;i++)b[i]=mu(clamp(f[i],-1,1));let s='';for(let i=0;i<b.length;i+=1024)s+=String.fromCharCode(...b.subarray(i,i+1024));return btoa(s)};
export const decode=s=>{const z=atob(s),f=new Float32Array(z.length);for(let i=0;i<z.length;i++)f[i]=TABLE[z.charCodeAt(i)];return f};
export class Voice{
 // on: {send(piece, last), state('off'|'wait'|'live'|'no')}
 constructor(snd,on){this.snd=snd;this.on=on;this.next=new Map();this.want=false}
 async start(){if(this.want)return;this.want=true;this.on.state('wait');this.snd.start();const c=this.snd.c;try{if(!navigator.mediaDevices?.getUserMedia||!c)throw 0;clearTimeout(this.idle);if(!this.stream||!this.stream.active){this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});this.src=c.createMediaStreamSource(this.stream)}}catch(e){this.want=false;this.on.state('no');return}
  if(!this.want){this.rest();return}this.buf=[];this.pos=0;this.sum=0;this.cnt=0;const step=c.sampleRate/RATE,n=this.node=c.createScriptProcessor(4096,1,1),mute=this.mute=c.createGain();mute.gain.value=0;n.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);for(let i=0;i<d.length;i++){this.sum+=d[i];this.cnt++;if(++this.pos>=step){this.pos-=step;this.buf.push(this.sum/this.cnt*1.6);this.sum=this.cnt=0}}while(this.buf.length>=PIECE)this.on.send(encode(this.buf.splice(0,PIECE)),false)};this.src.connect(n);n.connect(mute).connect(c.destination);this.on.state('live');this.max=setTimeout(()=>this.stop(),30000)}
 stop(){if(!this.want)return;this.want=false;clearTimeout(this.max);if(this.node){this.node.onaudioprocess=null;try{this.src.disconnect(this.node)}catch(e){}this.node.disconnect();this.mute.disconnect();this.node=null;this.on.send(this.buf.length?encode(this.buf):'',true);this.buf=[]}this.on.state('off');this.rest()}
 // Let go of the microphone a little after the last word, so the phone's sound goes back to normal
 rest(){clearTimeout(this.idle);this.idle=setTimeout(()=>{if(this.want)return;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.src=null},12000)}
 hear(id,piece){const s=this.snd,c=s.c;if(!c||c.state!=='running'||!piece)return;let f;try{f=decode(piece)}catch(e){return}const k=c.sampleRate/RATE,n=Math.floor(f.length*k);if(n<8)return;const b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++){const x=i/k,j=x|0,a=f[j],e=f[Math.min(f.length-1,j+1)];d[i]=a+(e-a)*(x-j)}
  const t=c.currentTime,at=Math.max(t+(this.next.get(id)>t?0:.18),this.next.get(id)||0);if(at-t>1.6)return;const q=c.createBufferSource(),g=c.createGain();q.buffer=b;g.gain.value=1.5;q.connect(g).connect(c.destination);q.start(at);q.onended=()=>{q.disconnect();g.disconnect()};this.next.set(id,at+b.duration);
  // The engines step back while someone speaks
  if(s.bus){s.bus.gain.cancelScheduledValues(t);s.bus.gain.setTargetAtTime(.25,t,.05);s.bus.gain.setTargetAtTime(1,at+b.duration+.35,.25)}}
 end(){this.stop();clearTimeout(this.idle);this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.src=null}}

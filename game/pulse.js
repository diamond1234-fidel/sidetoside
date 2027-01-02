// The lag watcher. It times every picture and every bit of work behind it, so it knows when the game is not smooth and why:
//  - one slow picture out of nowhere: for a moment the smoke gets thinner and the reflections wait
//  - slow all the time because there is too much to work out: fewer reflections, and fewer far cars with the full body
//  - slow all the time because there is too much to paint: a little less sharpness
// Each change is tried for two seconds. If it did not help it is taken back and something else is tried. What worked is kept for this device and
// this road, and is slowly undone when there is time to spare. How the game drives is never touched.
const KEY='sbs-pulse',CUT=[1,.88,.77,.67,.58,.5];
const read=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));return o&&typeof o==='object'?o:{}}catch(e){return{}}};
export class Pulse{
 // api: {set({lean, cut}), brief(on), rest() an even 30, auto() may it change things}
 constructor(api){this.api=api;this.lean=0;this.cut=0;this.max=CUT.length-1;this.key='';this.reset()}
 reset(){this.n=this.t=this.w=0;this.l=[];this.skip=2;this.good=this.bad=this.low=0;this.try=null;this.no={lean:0,cut:0};this.cap={lean:0,cut:0};this.off={lean:20,cut:20};this.late=null;this.med=0;this.guard=0;this.last=null;this.fps=0}
 // A road has been opened. Begin with what worked on it before
 begin(key,max=CUT.length-1){this.key=key;this.max=max;this.reset();const m=read()[key],ok=m&&Date.now()-m.t<864e5*4;this.lean=ok?Math.min(3,m.l|0):0;this.cut=ok?Math.min(max,m.c|0):0;return this.now()}
 now(){return{lean:this.lean,cut:CUT[this.cut]}}
 keep(){const o=read();o[this.key]={l:this.lean,c:this.cut,t:Date.now()};const K=Object.keys(o);if(K.length>40)delete o[K[0]];try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
 apply(){this.skip=1;this.api.set(this.now(),this.want||'')}
 // ms: since the last picture. work: how much of it was the game's own work. calm: nothing exciting on the screen. goal: pictures a second
 frame(ms,work,calm,goal=60){if(!(ms>0)||ms>400){this.skip=Math.max(this.skip,1);return}
  if(!this.med)this.med=ms;else this.med+=(Math.min(ms,this.med*2)-this.med)*.05;
  // A hitch. Hold back everything that can wait until it is over
  if(ms>Math.max(30,this.med*1.9)&&!this.skip){if(!(this.guard>0))this.api.brief(true);this.guard=1200}else if(this.guard>0&&(this.guard-=ms)<=0)this.api.brief(false);
  // Changing the sharpness is itself a small hitch, so it waits for a quiet moment
  if(this.wait!==undefined&&(calm||(this.wait-=ms)<0)){this.wait=undefined;this.apply()}
  this.n++;this.t+=ms;this.w+=work;this.l.push(ms);if(this.t<900)return;
  const fps=this.fps=this.n/this.t*1000,cpu=this.cpu=this.w/this.t,L=this.l.sort((a,b)=>a-b),p95=L[Math.floor(L.length*.95)];this.p95=p95;this.n=this.t=this.w=0;this.l=[];if(this.skip>0){this.skip--;return}if(this.wait!==undefined||!this.api.auto())return;
  for(const k of['lean','cut'])if(this.no[k]>0)this.no[k]--;
  const T=this.try;if(T){if(++T.n<2)return;this.try=null;
   if(fps<T.fps*1.05&&fps<goal*.93){if(T.again){this[T.k]=T.from;this.no[T.k]=this.off[T.k]=Math.min(900,this.off[T.k]*3);this.change(T.k,calm);return}/* one more step of the same before giving up on it */if(this.step(T.k,fps,T)){return}this[T.k]=T.from;this.no[T.k]=this.off[T.k]=Math.min(900,this.off[T.k]*3);this.change(T.k,calm);return}
   this.keep()}
  if(fps<goal*.9){this.good=0;if(++this.bad<(fps<goal*.55?2:3))return;this.bad=0;
   if(this.late&&this.late.n<14){this.cap[this.late.k]=Math.max(this.cap[this.late.k],this[this.late.k]+1)}this.late=null;
   const first=cpu>.6?'lean':'cut',other=first==='lean'?'cut':'lean';if(this.step(first,fps)||this.step(other,fps)){this.low=0;return}
   if(fps<48&&goal>40&&this.lean>=3&&this.cut>=this.max&&++this.low>4){this.low=0;this.api.rest()}
   return}
  this.bad=0;this.low=0;if(this.late)this.late.n++;
  // Smooth for a long while: give something back
  if(fps>goal*.97&&p95<1000/goal*1.3){if(++this.good>16){this.good=0;const k=this.cut>this.cap.cut&&cpu<.55?'cut':this.lean>this.cap.lean?'lean':'';if(k){this[k]--;this.late={k,n:0};this.change(k,calm);this.keep()}}}else this.good=Math.max(0,this.good-2)}
 step(k,fps,T){if(this.no[k]>0||this[k]>=(k==='lean'?3:this.max))return false;const from=T?T.from:this[k];this[k]++;this.try={k,fps:T?T.fps:fps,from,n:0,again:!!T};this.change(k,false);return true}
 change(k,calm){this.want=k;if(k==='cut'&&!calm)this.wait=2500;else this.apply()}
}

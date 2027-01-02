// The risky things that make a race exciting, and what they pay: driving in another car's wake, passing very close, overtaking, sliding,
// flying and wrecking. Each one pays nitro. Done one after another they build a combo, and a crash breaks it.
// Pure rules, no drawing: step() gets where the other cars are, and returns what happened.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const PAY={near:{pts:60,nitro:.07},oncoming:{pts:120,nitro:.13},pass:{pts:80,nitro:.05},sling:{pts:70,nitro:.04},drift:{pts:110,nitro:0},jump:{pts:0,nitro:0},wreck:{pts:400,nitro:1}};
const HOLD=4.6,STEPS=[1,1.25,1.5,2,2.5,3];
export class Thrill{
 constructor(){this.reset()}
 reset(){this.seen=new Map();this.draft=0;this.pts=0;this.n=0;this.t=0;this.total=0;this.best=0;this.wait=[];this.safe=9;this.start=null;this.say=''}
 get mult(){return STEPS[Math.min(STEPS.length-1,Math.max(0,this.n-1))]}
 get left(){return this.n?clamp(this.t/HOLD,0,1):0}
 add(kind,name,pts,out){const P=PAY[kind];this.n++;this.t=HOLD;const got=Math.round(pts??P.pts);this.pts+=got;this.say=name;const e={kind,name,pts:got,nitro:P.nitro*(1+.1*Math.min(5,this.n-1)),mult:this.mult};if(this.n===5)e.fire=true;out.push(e);return e}
 bank(out){if(!this.n)return;const sum=Math.round(this.pts*this.mult);this.total+=sum;this.best=Math.max(this.best,sum);if(this.n>1)out.push({kind:'bank',pts:sum,n:this.n});this.pts=this.n=this.t=0}
 crash(out=[]){this.wait.length=0;this.safe=0;this.draft=0;if(this.n>1)out.push({kind:'lost',pts:Math.round(this.pts*this.mult)});this.pts=this.n=this.t=0;return out}
 // others: {id, d: metres ahead, o: metres to the side, v: their speed along my road, car: a racer and not traffic}
 step(dt,me,others){const out=[];this.safe+=dt;let wake=0;
  for(const x of others){let m=this.seen.get(x.id);if(!m)this.seen.set(x.id,m={d:x.d,was:x.d>5,t:0});const side=Math.abs(x.o),rel=me.v-x.v;
   if(x.v>15&&me.v>22&&x.d>4&&x.d<34&&side<1.7)wake=Math.max(wake,1-Math.max(0,x.d-20)/18);
   if(m.d>0&&x.d<=0&&m.d<60&&me.v>25&&m.cool!==true&&side<3.15&&side>1.5&&rel>(x.car?4:10)){this.wait.push({t:.32,kind:x.v<-3?'oncoming':'near',rel});m.cool=true;m.ct=5}
   if(x.car){m.pc=Math.max(0,(m.pc||0)-dt);if(x.d>7)m.was=true;else if(x.d<-4&&m.was&&side<14){m.was=false;if(!m.pc){m.pc=9;this.add('pass','Overtake',null,out)}}}
   if(m.cool&&(m.ct-=dt)<=0)m.cool=false;m.d=x.d;m.t=0}
  for(const[k,m]of this.seen)if((m.t+=dt)>1.5)this.seen.delete(k);
  // In the wake: it takes a moment to build. Pulling out with a full wake is a slingshot
  const full=this.draft>=1;if(wake>0)this.draft=Math.min(1,this.draft+dt*1.15*wake);else{if(full&&me.v>28){this.add('sling','Slingshot',null,out).turbo=.55}this.draft=this.draft>=1?.7:Math.max(0,this.draft-dt*1.6)}
  // A near miss counts only if nothing was hit right after it
  for(const w of this.wait)w.t-=dt;for(const w of this.wait.filter(w=>w.t<=0))if(this.safe>.5)this.add(w.kind,w.kind==='oncoming'?'Oncoming near miss':'Near miss',PAY[w.kind].pts*clamp(w.rel/25,.7,1.8),out);this.wait=this.wait.filter(w=>w.t>0);
  if(this.n&&!me.busy&&(this.t-=dt*(wake>0?.4:1))<=0)this.bank(out);return out}
 // Pressing the gas just as the light turns green
 green(T,gas){if(T<-1.2)this.start=null;const was=this.gas;this.gas=gas;if(T<0||T>.6||this.start)return null;if(gas&&!was){this.start=T<.3?'perfect':T<.55?'good':'late';return this.start}return null}
}

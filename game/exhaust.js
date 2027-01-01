// What comes out of the exhausts, and when. Every car has a character: how eagerly it pops, whether it crackles, burbles or bangs, and what
// its turbo does when you lift off. Everything here follows from the engine, the pedals and the gears; nothing plays on a loop.
import{clamp}from'../physics/math.js';import{kindOf}from'./cars3d.js';
const R=Math.random;
// ag: how much it pops. als: keeps its turbo lit off the gas with a burst of bangs. flut: stututu instead of pssshh. two: launch limiter. tune: note of the engine
const WAY={jet:{ag:.8,two:1,tune:1.04},rally:{ag:1.3,als:1,flut:1,two:1,tune:.96},proto:{ag:1,als:1,two:1,tune:1.18},apex:{ag:1.1,two:1,tune:1.12},aero:{ag:.8,two:1,tune:1.04},grand:{ag:.5,tune:.9},blade:{ag:1.25,two:1,tune:1.1},curve:{ag:1,two:1,tune:1.06},tourer:{ag:.9,two:1,tune:1.02},tail6:{ag:1,two:1,tune:1.07},coupe:{ag:.9,flut:1,two:1,tune:1.03},bruiser:{ag:1.15,als:1,flut:1,two:1,tune:.95},saloon:{ag:.3,tune:.88},sport4:{ag:1.1,two:1,tune:.93},hatch:{ag:1,flut:1,two:1,tune:1},mini:{ag:.15,tune:1.1},wedge:{ag:1.2,two:1,tune:1.05},muscle:{ag:.9,burble:1,two:1,tune:.84},pony:{ag:1.1,burble:1,two:1,tune:.9},suv:{ag:.4,tune:.86},urban:{ag:1,flut:1,two:1,tune:.92},pickup:{ag:.5,burble:1,tune:.8},dune:{ag:.7,burble:1,flut:1,tune:.82},classic:{ag:.6,burble:1,tune:.86},spyder:{ag:1,flut:1,two:1,tune:1.08},track:{ag:1.2,two:1,tune:1.15},glide:{ag:0,tune:1},volt:{ag:0,tune:1}};
export const wayOf=spec=>({ag:.7,tune:1,...WAY[kindOf(spec)]});
export class Exhaust{
 constructor(snd){this.snd=snd;this.set({},8)}
 set(spec,cyl){this.way=wayOf(spec);this.cyl=cyl;this.p=0;this.q=[];this.gear=1;this.load=0;this.heat=0;this.als=0;this.lim=0;this.two=0;this.gap=0;this.now=false}
 // Line up a pop. d: seconds from now, k: strength, kind: pop, bang, crackle or brap
 pop(d,k,kind){this.q.push({d,k:k*(.8+R()*.4),kind})}
 // grid: waiting for the green light
 step(dt,c,grid){const e=c.engine,w=this.way,out={p:0,big:false,pops:0};if(!(this.cyl>0)||!dt){this.p=0;this.now=false;return out}const rp=e.rpm/e.redline,L=e.load||0,thr=c.input.throttle,g=c.box.gear,v=c.speed,turbo=e.air==='turbo',ag=w.ag;
  this.lim-=dt;this.two-=dt;this.gap-=dt;
  // Up a gear at high revs: one flat brap. Down a gear: the revs are flicked up and it bangs twice
  if(g>this.gear&&this.gear>0&&rp>.5&&ag>.2){this.pop(.03,.5+.3*rp,'brap')}else if(g<this.gear&&g>0&&v>8&&ag>.2){this.pop(.04,.75,'bang');if(ag>.6)this.pop(.13+R()*.05,.9,'bang');if(ag>1&&R()<.5)this.pop(.24+R()*.06,.6,'pop')}this.gear=g;
  // Off the gas at high revs: unburnt fuel lights in the pipe
  if(this.load>.6&&L<.25&&rp>.45&&this.gap<=0){this.gap=.7;const n=Math.round((1+R()*5)*ag*clamp(rp*1.3-.25,0,1));let t=.05;for(let i=0;i<n;i++){this.pop(t,(.35+R()*.6)*(1-i*.06),R()<.25?'bang':R()<.5?'crackle':'pop');t+=.045+R()*(w.burble?.16:.1)}if(w.als&&turbo&&v>12)this.als=.5+R()*.7}
  if(thr>.3)this.als=0;if(this.als>0){this.als-=dt;if(rp>.35&&R()<dt*15)this.pop(0,.55+R()*.5,'bang')}
  // Rolling along off the gas, a big V8 keeps muttering
  if(w.burble&&thr<.05&&rp>.3&&v>6&&R()<dt*5*ag)this.pop(0,.15+R()*.2,'crackle');
  // Against the limiter, and held at the line on two-step
  const still=(grid||v<1.5)&&thr>.45;if(rp>.975&&thr>.5&&this.lim<=0&&!still){this.lim=.075;this.pop(0,.4+R()*.3,'brap')}
  if(still&&w.two&&rp>.3&&this.two<=0){this.two=.085+R()*.05;this.pop(0,.5+R()*.5,R()<.3?'bang':'brap');out.step=true}
  this.load+=(L-this.load)*Math.min(1,dt*14);
  for(const x of this.q){x.d-=dt;if(x.d<=0&&!x.done){x.done=true;this.p=Math.max(this.p,x.k*(.45+.35*Math.min(1.3,ag)));out.pops++;this.snd.shot(x.kind,x.k*clamp(.4+ag*.5,.3,1.1),w.tune)}}this.q=this.q.filter(x=>!x.done);
  this.p*=Math.exp(-dt*13);this.heat+=(clamp(L*rp*1.25-.25,0,1)-this.heat)*dt*(L*rp>this.heat?.5:.22);out.p=this.p>.05?this.p:0;out.hot=clamp(this.heat+(c.nos?.5:0),0,1);this.now=this.p>.18;return out}
}

// The car: body motion, and how all the systems act on it.
import{G,RAD,clamp,smooth,dot,cross,add,scale,len,norm,axes,toWorld,toBody}from'./math.js';
import{Tyre,COMPOUNDS}from'./tyre.js';import{Corner}from'./suspension.js';import{Steering}from'./steering.js';import{Engine}from'./engine.js';import{Transmission}from'./transmission.js';import{couple}from'./differential.js';import{Brakes}from'./brakes.js';import{Aero}from'./aero.js';import{Cage}from'./deform.js';import{DriftMeter}from'./drift.js';import{Aids}from'./aids.js';import{gliding,glide,land}from'./rocket.js';
export const DT=.001; // s. Fixed physics step
export class Vehicle{
 constructor(spec,world,set={}){this.spec=spec;this.world=world;this.build(set);this.place(0,0,0)}
 // set: changes to the spec from the setup panel or a test
 build(set={}){this.pwr=0;const s=this.set={...this.spec,...set};if(s.calm){s.arb=[s.arb[0]*1.7,s.arb[1]*.35];s.brakes={...s.brakes,bias:Math.min(.78,(s.brakes.bias||.62)+.08)}}const zf=s.zf??s.wb/2,zr=zf-s.wb;this.zf=zf;
  const bal=s.ballast||0,bz=s.ballastZ||0,by=.45,cz0=zr+s.split*s.wb,M=s.mass+bal;this.M=M;
  this.cg=[0,(s.mass*s.cgy+bal*by)/M,(s.mass*cz0+bal*bz)/M];const dz=cz0-this.cg[2],e=bal*(bz-this.cg[2])**2+s.mass*dz*dz;
  this.I=[s.inertia[2]+e+bal*.04,s.inertia[1]+e+bal*.1,s.inertia[0]+bal*.08].map((v,i)=>v);// about left, up and forward axes
  this.uns=2*s.unsprung[0]+2*s.unsprung[1];this.Ms=M-this.uns;
  const old=this.tyres;this.corners=[];this.tyres=[];this.w=[0,0,0,0];this.iw=[];this.spin=[0,0,0,0];
  for(let i=0;i<4;i++){const f=i<2?0:1,side=i%2?-1:1,R=s.R[f],F0=(s.mass*(f?1-s.split:s.split)/2-s.unsprung[f])*G,Fr=s.mass*G/4;
   const p=(s.pressSet?.[f])??s.press[f],t=new Tyre({R,W:s.W[f],Fz0:s.mass*G/4*(s.W[f]*2/(s.W[0]+s.W[1])),kz:215e3*(s.W[f]/.225)**.5,press:p,p0:s.press[f],compound:s.compound,grip:(s.grip??1)*(s.calm&&!f?.95:1),rated:s.rated??1,hook:(f?1:0)===0&&s.drive==='rwd'||f===1&&s.drive==='fwd'?1:s.hook??1});t.temp=t.comp.best-12;t.core=t.temp-4;t.wearRate=s.wearRate??1;if(s.tyreTemp!==undefined)t.temp=t.core=s.tyreTemp;if(s.wear)t.wear=s.wear;this.tyres.push(t);
   const defl=(F0+s.unsprung[f]*G)/t.radial();
   this.corners.push(new Corner({type:s.type[f],half:s.track[f]/2,R:R-defl,side,front:!f,x:side*s.track[f]/2,z:f?zr:zf,m:s.unsprung[f],k:s.k[f],bump:s.bump[f],rebound:s.rebound[f],preload:F0,travel:s.travel+(s.height||0),droop:s.droop-(s.height||0),camber0:s.camber[f]*RAD,toe0:s.toe[f]*RAD,y0:R-defl-(s.height||0),drop:s.height||0}));
   this.iw.push(.5*(s.unsprung[f]*.55)*R*R*1.45)}
  this.steer=new Steering(s.steer);this.engine=new Engine(s.engine);const fw=s.drive==='rwd'?0:s.drive==='fwd'?1:s.front;this.share=[fw/2,fw/2,(1-fw)/2,(1-fw)/2];
  this.box=new Transmission({...s.box,mode:s.mode||'auto',Rw:s.R[s.drive==='fwd'?0:1]*.98});this.brakes=new Brakes({...s.brakes,...(s.road?{hand:3400*Math.max(1,s.mass/1150)}:{}),...(s.abs===undefined?{}:{abs:s.abs})});this.aero=new Aero(s.aero);
  this.cage=new Cage({...s.size,rigid:s.mass/1300*(s.road?2.2:s.arcade?4:1)});this.drift=new DriftMeter();this.aids=new Aids(s);this.input={throttle:0,brake:0,steer:0,hand:0,clutch:0};this.clock=0;this.reaction=0;this.lat=this.lon=0;this.absorbed=0;this.arb=1;this.tank=.5;this.nos=0;this.sliding=0;this.free=0}
 place(x,z,heading,v=0){const h=this.world.shape(x,z);this.pos=[x,h+this.cg[1]+(this.set.height||0)+.004,z];
  const e=.8,s=Math.sin(heading),c=Math.cos(heading),pitch=Math.atan2(this.world.shape(x+s*e,z+c*e)-this.world.shape(x-s*e,z-c*e),2*e),cy=Math.cos(heading/2),sy=Math.sin(heading/2),cp=Math.cos(-pitch/2),sp=Math.sin(-pitch/2);
  this.q=[cy*sp,sy*cp,-sy*sp,cy*cp];this.vel=[s*v,0,c*v];this.om=[0,0,0];
  this.corners.forEach((c,i)=>{c.q=0;c.wv=0;this.w[i]=v/(this.tyres[i].R*.98);this.tyres[i].ux=this.tyres[i].uy=0});this.steer.angle=this.steer.rate=0;
  const b=this.box;b.gear=1;b.next=null;if(this.sel!=='S')this.sel='D';if(v>3){while(b.gear<b.gears.length&&v/b.Rw*b.ratio*30/Math.PI>this.engine.redline*.72)b.gear++;b.eng=1;this.engine.w=v/b.Rw*b.ratio}else{b.eng=0;this.engine.w=this.engine.idle*Math.PI/30}
  this.engine.on=true;this.drift.reset();this.A=axes(this.q);this.wheels=null;this.measure()}
 repair(){this.cage.reset();for(const c of this.corners)c.bend={toe:0,camber:0,dx:0,dz:0,rate:1,runout:0};this.aero.loss=[0,0];this.arb=1;this.seen=0;this.hurt=null}
 // The running gear put right again. The dents stay
 straighten(){for(const c of this.corners)c.bend={toe:0,camber:0,dx:0,dz:0,rate:1,runout:0};this.aero.loss=[0,0];this.arb=1;this.seen=this.cage.changed;this.hurt=null}
 measure(){this.local=toBody(this.A,this.vel);this.speed=Math.hypot(this.vel[0],this.vel[2]);this.roll=Math.asin(clamp(-this.A[0][1],-1,1));this.pitch=Math.asin(clamp(this.A[2][1],-1,1));this.yaw=this.om[1]}
 step(dt=DT){if(this.rocket>0||this.fly){if(gliding(this))return glide(this,dt);if(this.fly)land(this)}
  const W=this.world,A=this.A=axes(this.q),[Lx,U,Fz_]=A,inp=this.input,cg=this.cg,wW=toWorld(A,this.om),s=this.set;this.clock+=dt;
  let F=[0,0,0],T=[0,0,0];const push=(f,r)=>{F=add(F,f);T=add(T,cross(r,f))};
  const front=Math.hypot(this.local[0],this.local[2]);
  // Steering, moved by the tyres' torque from the last step
  this.steer.step(dt,inp.steer,this.kingpin||0,front);const ang=this.steer.angles(s.wb,s.track[0]);
  const bar=[0,1].map(a=>(this.corners[a*2].q-this.corners[a*2+1].q)*s.arb[a]*this.arb);let king=0;const wheels=[];
  for(let i=0;i<4;i++){const c=this.corners[i],t=this.tyres[i],g=c.geometry(),b=c.bend;
   const toe=(-c.side*c.toe0)+b.toe+(c.front?ang[i]:0)+c.side*c.q*(c.type==='macpherson'?-.05:.02),lp=[c.x+b.dx-cg[0],c.y0+c.q-cg[1],c.z+b.dz-cg[2]],r=toWorld(A,lp),P=add(this.pos,r);
   let v=add(this.vel,cross(wW,r));v=add(v,U,c.wv-dot(v,U));
   const gr=W.sample(P[0],P[2]),n=gr.n,run=b.runout*Math.cos(this.spin[i]),dist=(P[1]-gr.h)*n[1],stand=smooth(.12,.45,dot(U,n)),defl=stand>0?clamp(t.R+run-dist,0,t.R*.45):0;
   const cs=Math.cos(toe),sn=Math.sin(toe),dir=add(scale(Fz_,cs),Lx,sn);let f=add(dir,n,-dot(dir,n));f=norm(f);const l=cross(n,f);
   // Tilt of the wheel to the left, against the road: static, linkage, caster and body lean together
   const caster=c.front?-Math.sin(s.caster*RAD)*Math.sin(ang[i])*-1:0,lean=c.side*(c.camber0+g.camber)+b.camber+caster+Math.asin(clamp(dot(U,l),-1,1));
   const kz=t.radial(),vn=dot(v,n);let Fz=defl>0?stand*clamp(kz*defl-vn*Math.min(1,defl/.004)*420,0,60000):0;
   const Vx=dot(v,f),Vy=dot(v,l),o=t.step(dt,Fz,defl,Vx,Vy,this.w[i],lean,gr,W);
   if(Fz>0&&(gr.water>.05||gr.s.loose))if((this.tick=(this.tick||0)+1)%9===0)W.disturb(P[0],P[2],.09*Math.min(1,front/4),gr.s.loose?.01+.03*Math.min(1,o.slide/6):0);
   // Links carry part of the load: sideways by the roll centre, lengthways by anti-dive and anti-squat
   const bv=dot(add(this.vel,cross(wW,r)),U),rel=c.wv-bv,Fs=c.force(rel,(i%2?-1:1)*bar[i>>1]),out=o.Fy*c.side,J=-out*g.slope+(c.front?-1:1)*o.Fx*s.anti[c.front?0:1];
   c.wv+=dt*((Fz*dot(n,U)-Fs-J)/c.m-G*U[1]);
   push(scale(U,Fs+J),r);const flat=add(scale(f,o.Fx),l,o.Fy),low=add(r,U,-(t.R-defl));
   F=add(F,flat);T=add(T,cross(low,scale(l,o.Fy)));T=add(T,cross(r,scale(f,o.Fx)));T=add(T,n,o.Mz);      // drive and brake torque act on the body below
   if(c.front){const trail=Math.tan(s.caster*RAD)*t.R*.8;king+=o.Mz-o.Fy*trail+c.side*-o.Fx*(.012+Math.abs(b.toe)*.05)}
   c.q=clamp(c.q+(c.wv-bv)*dt,-c.droop-.12,c.travel+.12);c.load=Fz;wheels.push({P,f,l,n,cp:add(P,n,-dist),toe,lean,gr,Fs,J,Vx,Vy})}
  this.kingpin=king;this.wheels=wheels;
  this.driveline(dt,T,front);
  // Air
  const rh=[0,1].map(a=>{const z=a?this.zf-s.wb:this.zf;return(s.size.y0||.12)+(s.height||0)-(this.corners[a*2].q+this.corners[a*2+1].q)/2}),wd=W.wind,gust=wd?1+.3*Math.sin(this.clock*1.7)*Math.sin(this.clock*.53+1):0,air=wd?[this.vel[0]-wd[0]*gust,this.vel[1],this.vel[2]-wd[1]*gust]:this.vel,la=wd?toBody(A,air):this.local,ae=this.aero.step(la[2],la[0],rh);
  if(ae.V>.5){const hd=norm(air);push(scale(hd,-ae.drag),scale(U,this.aero.height-cg[1]));push(scale(U,-ae.front),scale(Fz_,this.zf-cg[2]));push(scale(U,-ae.rear),scale(Fz_,this.zf-s.wb-cg[2]))}
  // Nitro and the yellow boost push the car itself, like a small rocket, so they also work where the tyres are already at their limit
  if(s.road&&!this.rocket&&wheels.some((_,i)=>this.tyres[i].out.Fz>0)){const a=(this.nos?this.over?6:4.6:0)+(this.turbo>0?4.2:0)+(this.input.throttle>.3?(this.draft||0)*2:0);if(a){const f=norm([Fz_[0],0,Fz_[2]]);F=add(F,scale(f,this.M*a*clamp(1.35-front/110,.25,1)))}}
  // Crash structure and anything that scrapes the ground
  const hit=this.cage.step(dt,{pos:this.pos,A,vel:this.vel,wW,cg,M:this.M,soft:!!s.arcade&&!s.road},W,push);if(this.cage.changed!==this.seen&&hit>=0&&!this.guard)this.damage();
  // Body motion. Along its up axis only the sprung mass moves; sideways and ahead, all of it does
  const Fu=dot(F,U),ac=add(add(scale(F,1/this.M),U,Fu/this.Ms-Fu/this.M),[0,-G,0]);this.vel=add(this.vel,ac,dt);this.pos=add(this.pos,this.vel,dt);
  const tb=toBody(A,T),w=this.om,I=this.I;this.om=[w[0]+dt*(tb[0]-(I[2]-I[1])*w[1]*w[2])/I[0],w[1]+dt*(tb[1]-(I[0]-I[2])*w[2]*w[0])/I[1],w[2]+dt*(tb[2]-(I[1]-I[0])*w[0]*w[1])/I[2]].map(x=>clamp(x,-18,18));
  const h=toWorld(A,this.om),[x,y,z,q]=this.q,k=dt/2,nq=[x+k*(h[0]*q+h[1]*z-h[2]*y),y+k*(h[1]*q+h[2]*x-h[0]*z),z+k*(h[2]*q+h[0]*y-h[1]*x),q-k*(h[0]*x+h[1]*y+h[2]*z)],m=Math.hypot(...nq);this.q=nq.map(v=>v/m);
  const a=Math.min(1,dt*25);this.lat+=(dot(ac,Lx)/G-this.lat)*a;this.lon+=(dot(ac,Fz_)/G-this.lon)*a;this.hit=hit;this.measure();if(s.road&&!this.rocket&&!this.fly)this.road(dt);else if(s.arcade)this.arcade(dt);this.burnout(dt);this.drift.step(dt,this)}
 // The realistic mode. Nothing here moves the car: speed and direction come only from the tyres, the engine, the brakes, the air and
 // gravity. It keeps the nitro tank (extra engine power), says when a slide or a jump is going on, and how a jump came down
 road(dt){const i=this.input,v=this.speed,W=this.wheels;for(const k of['free','scrape','crashT','turbo'])if(this[k]>0)this[k]-=dt;if(!W)return;
  const on=W.reduce((n,_,k)=>n+(this.tyres[k].out.Fz>0),0),b=this.drift.angle,a=Math.abs(b);
  // The Drift button starts a slide, and stability control then allows a much wider angle until it is over. With that control switched off, the gas alone can start one
  if(this.sliding){this.slid+=dt;this.charge=(this.charge||0)+dt*clamp(a/(26*RAD),0,1.5);this.loose=a<7*RAD&&!(i.hand>.3)?(this.loose||0)+dt:0;if(v<6||this.loose>.45||a>1.5){this.sliding=0;this.slid=this.charge=0}}
  else if(on>2&&v>9&&(i.hand>.5&&Math.abs(i.turn||i.steer||0)>.12||!this.set.esc&&a>13*RAD&&this.local[2]>5)){this.sliding=Math.sign(a>5*RAD?b:i.turn||i.steer)||1;this.slid=this.charge=this.loose=0}
  this.aids.hold=!!this.sliding||i.hand>.4;
  const go=i.nitro&&this.tank>.01&&on>0;this.over=go&&(this.over||!this.nos&&this.tank>.97);this.nos=go?1:0;this.tank=clamp(this.tank+dt*(go?-.3:.03*(i.refill||1)+(this.sliding?.1:0)),0,1);
  const A=this.A,pit=Math.asin(clamp(A[2][1],-1,1)),rol=Math.atan2(A[0][1],A[1][1]);if(this.landT>0)this.landT-=dt;
  if(!on){this.airT=(this.airT||0)+dt;const K=this.K||(this.K={roll:0,spin:0,flip:0,x:this.pos[0],z:this.pos[2],down:0,top:0,v});K.roll+=this.om[2]*dt;K.spin+=this.om[1]*dt;K.flip+=this.om[0]*dt;K.top=Math.max(K.top,this.pos[1]-this.cg[1]-this.world.shape(this.pos[0],this.pos[2]));K.down=Math.max(K.down,-this.vel[1]);const u=i.turn||0,stunt=i.hand>.5&&Math.abs(u)>.2;if(stunt)this.om=[this.om[0],this.om[1],this.om[2]+clamp(-Math.sign(u)*7.4-this.om[2],-1,1)*dt*19];else if(!K.roof&&this.airT>.05){if(i.brake>.3&&K.t>.6)this.om=[this.om[0]+dt*2.2*i.brake,this.om[1],this.om[2]];else this.settleAir(dt,K,pit,rol,this.free>0?.35:1)}if(A[1][1]<.45&&this.hit>this.M*25&&!K.roof){K.roof=true;this.touch(K,A[1][1],pit,rol)}}
  else if(this.K){const K=this.K;if(this.airT>.16&&!K.roof)this.touch(K,A[1][1],pit,rol);this.K=null;this.airT=0}else this.airT=0}
 // Arcade handling. The tyres, engine and suspension still run underneath, but the car turns the way you ask and never spins.
 // turn: -1 to 1, left +. The Drift button while turning starts a drift. The brake only brakes; steer the other way to end it
 arcade(dt){const X=this.world;if(X.edge?.(this.pos,2)){const w=X.barrier([this.pos[0],Math.min(this.pos[1],X.shape(this.pos[0],this.pos[2])+.5),this.pos[2]],1.15);if(w){ // walls turn you back onto the road and cost a little speed, more if you hit them square
    const[pen,n]=w,out=dot(this.vel,n);this.pos=add(this.pos,n,Math.min(pen,.4));if(out<0){if(out<-3&&!(this.crashT>0)){this.crashT=.16;this.crashed={f:-out,n,by:'wall'}}if(out<-30&&!this.guard){this.free=.4;this.om=[this.om[0],this.om[1]+(Math.random()-.5)*3,this.om[2]]}const c=1-Math.min(.35,-out*.012)*(this.guard?.25:1);this.vel=scale(add(this.vel,n,-out*1.12),c);this.hit=Math.max(this.hit,this.M*Math.min(260,-out*22));this.sliding=0}const q=[n[2],0,-n[0]],g=dot(q,this.A[2])<0?-1:1;this.wallh=Math.atan2(q[0]*g+n[0]*.12,q[2]*g+n[2]*.12);this.scrape=.3}}if(this.scrape>0)this.scrape-=dt;if(this.crashT>0)this.crashT-=dt;if(this.turbo>0)this.turbo-=dt;
  const free=this.box.gear===0,i=free?{...this.input,throttle:0,nitro:false}:this.input,v=this.speed,u=clamp(i.turn||0,-1,1),W=this.wheels;if(this.free>0)this.free-=dt;if(this.hit>this.M*45&&!(this.scrape>0))this.free=.22;const down=W&&W.reduce((n,_,k)=>n+(this.tyres[k].out.Fz>0),0)>=2&&this.A[1][1]>.7;
  if(W)this.fly1(dt,u);
  if(!down||this.local[2]<-.5||this.speed<.5){this.aw=this.yaw;this.sliding=0;this.nos=0;this.v0=v;return}
  const h=Math.atan2(this.A[2][0],this.A[2][2]),d=Math.atan2(this.vel[0],this.vel[2]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),b=wrap(h-d),grip=this.wheels[0].gr.s.mu*(this.wheels[0].gr.water>.3?.85:1);
  // Drifting: tap Drift in a turn and the tail swings out. Steering in tightens the slide, easing off opens it, and letting the wheel
  // go or steering the other way ends it. The longer the slide, the bigger the shove when it ends
  if(!this.sliding&&v>12&&Math.abs(u)>.22&&i.hand>.5){this.sliding=Math.sign(u);this.slid=this.charge=this.loose=0;this.aw=(this.aw??this.yaw)+this.sliding*.5}
  if(this.sliding){const us=u*this.sliding;this.slid+=dt;this.loose=us<.12?(this.loose||0)+dt:0;this.charge=(this.charge||0)+dt*clamp(Math.abs(b)/(26*RAD),0,1.5);if(v<8||this.slid>.3&&(us<-.4||this.loose>.12||Math.abs(b)<4*RAD&&this.slid>.7)){const q=this.charge;this.tier=q>3.4?3:q>1.9?2:q>.85?1:0;if(this.tier&&v>14&&this.charge>.0){this.turbo=Math.max(this.turbo||0,[0,.55,1,1.7][this.tier]);this.kick=this.tier}this.sliding=0;this.slid=this.charge=0}}else this.slid=0;
  const s=this.sliding;const road=!s&&this.set.road&&!this.fly&&!this.rocket,hold=29*grip*Math.sqrt(1-Math.min(.5,(i.brake*.62)**2)),stiff=road?4.3:6;let want;const most=Math.min(v/8.5,(s?30:road?20:24)*grip/v,1.45);want=(s?clamp(b*1.8*Math.min(1,.42+this.slid*.55),-31*grip/v,31*grip/v)+clamp(s*(this.loose>0?Math.max(0,1-this.loose*3.4):1)*(28+17*clamp(u*s,-.6,1))*Math.min(1,.34+this.slid*.62)*RAD-b,-.6,.6)*5.2:u*most)+(i.follow||0)*v;if(road){ // Road feel: the tyres share their grip between turning and braking, and ask too much and the car runs wide
    const top=hold/v;this.wide=Math.max(0,Math.abs(want)/top-1);if(this.wide>0){const f=1-Math.min(.5,this.wide)*dt*.22;this.vel=[this.vel[0]*f,this.vel[1],this.vel[2]*f]}want=clamp(want,-top,top)}else this.wide=0;if(this.scrape>0){const e=wrap(this.wallh-h);if(Math.abs(e)<1.5&&e*want<=0||Math.abs(e)>.15)want=clamp(e*5,-2.2,2.2)}
  if(!(this.free>0)){this.aw=(this.aw??this.yaw)+clamp(want-(this.aw??this.yaw),-(s?7:this.scrape>0?20:stiff)*dt,(s?7:this.scrape>0?20:stiff)*dt);this.om=[this.om[0]*(1-dt*2),this.aw,this.om[2]*(1-dt*2)]}else this.aw=this.yaw;
  // Swing the direction of travel towards the nose, quickly when gripping and slowly when drifting
  const grip0=road?1:grip,turn=clamp(b*(s?1.8:road?5.5:9),-(s?31:road?hold*1.1:34)*grip0/v,(s?31:road?hold*1.1:34)*grip0/v)*dt,c=Math.cos(turn),n=Math.sin(turn),[x,y,z]=this.vel;this.vel=[x*c+z*n,y,z*c-x*n];
  // Nitro, and a little push that keeps speed up through a drift
  this.tank=this.tank??.5;const go=i.nitro&&this.tank>.01&&i.throttle>.2;this.over=go&&(this.over||!this.nos&&this.tank>.97);this.nos=go?1:0;this.tank=clamp(this.tank+dt*(go?-.3:.03*(i.refill||1)+(s?.13:0)),0,1);// Hard steering never bogs the car down
  const pw=this.pwr||(this.pwr=Math.max(...this.set.engine.curve.map(([q,t])=>q*t*Math.PI/30))),got=(v-(this.v0??v))/dt,ask=i.throttle>.3&&i.brake<.05&&v<Math.min(45,this.set.vmax||99)?i.throttle*Math.min(4.5*grip,.6*pw/this.M/Math.max(4,v))*clamp((45-v)/12,0,1):0;this.lag=(this.lag||0)+(clamp(ask-got,0,6)-(this.lag||0))*Math.min(1,dt*20);
  const push=(this.lag+(go?this.over?11:8.5:0)+(this.turbo>0&&i.brake<.3?8:0)+(i.throttle>.3?(this.draft||0)*4.2:0)+(s&&i.throttle>.3?4.6:0))*clamp(1.5-v/150,.25,1)*dt;if(push){this.vel[0]+=Math.sin(h)*push;this.vel[2]+=Math.cos(h)*push}// The brake: a firm, even slowing-down that builds up in a moment and works the same while you steer. It never starts a slide,
  // and it leaves a drift that is already going exactly as it was
  if(!s&&i.brake>.05&&v>.25&&this.local[2]>.2){const need=(road?14:16.5)*Math.min(1.1,grip)*i.brake;this.stop=(this.stop||0)+(clamp(need+got,0,need)-(this.stop||0))*Math.min(1,dt*(road?9:14));const f=Math.max(0,1-this.stop*dt/v);this.vel=[this.vel[0]*f,this.vel[1],this.vel[2]*f]}else this.stop=0;
  this.v0=Math.hypot(this.vel[0],this.vel[2]);
  this.measure()}
 // Landing help. It looks ahead: where will the car come down, when, and how does the ground lie there? Then it turns the car gently so that
 // it meets that ground on four wheels just in time. A long flight is corrected slowly, a short one quickly, a heavy car less hard.
 // It only turns the car. Height, speed and the force of the landing stay what they are
 settleAir(dt,K,pit,rol,k=1){if(!(K.look>0)){K.look=.02;const X=this.world,[x,y,z]=this.pos,[vx,vy,vz]=this.vel,low=this.cg[1]+.02;let t=.04;for(;t<3.5;t+=.05)if(y+vy*t-4.905*t*t-low<=X.shape(x+vx*t,z+vz*t))break;const px=x+vx*t,pz=z+vz*t,F=this.A[2],L=Math.hypot(F[0],F[2])||1,f=[F[0]/L,F[2]/L],h=(a,b)=>X.shape(px+f[0]*a+f[1]*b,pz+f[1]*a-f[0]*b);
   K.t=t;K.pit=clamp(Math.atan((h(1.4,0)-h(-1.4,0))/2.8),-.5,.5);K.rol=clamp(Math.atan((h(0,.8)-h(0,-.8))/1.6),-.4,.4)}K.look-=dt;K.t=Math.max(.03,K.t-dt);
  const T=Math.max(.14,K.t*.6),m=k*clamp(1500/this.M,.6,1.25),top=(5+9*clamp(.5/T,0,2.5))*m,go=(err,now)=>clamp((clamp(err/T,-5.5,5.5)-now)*11*m,-top,top)*dt,h=Math.atan2(this.A[2][0],this.A[2][2]),d=Math.atan2(this.vel[0],this.vel[2]),b=Math.atan2(Math.sin(d-h),Math.cos(d-h));
  const[a,y,c]=this.om;this.om=[a+go(pit-K.pit,a),y+(Math.abs(b)<1.2&&this.speed>6?go(b*.7,y)*.5:0),c+go(-(rol-K.rol),c)]}
 // In the air. The car keeps the spin it left the ramp with. A level take-off is steadied a little, so an ordinary jump lands on its
 // wheels; a twisted or spinning one is not. Steering turns it slowly, Drift with steering rolls it, and the brake drops the nose.
 // K: this flight. landed: how it came down, for the camera, the sound and the stunt score
 fly1(dt,u){if(this.landT>0)this.landT-=dt;const A=this.A,X=this.world,W=this.wheels,i=this.input,on=W.reduce((n,_,k)=>n+(this.tyres[k].out.Fz>0),0),pit=Math.asin(clamp(A[2][1],-1,1)),rol=Math.atan2(A[0][1],A[1][1]),g=this.pos[1]-this.cg[1]-X.shape(this.pos[0],this.pos[2]);
  if(!on){this.airT=(this.airT||0)+dt;let K=this.K;if(!K)K=this.K={roll:0,spin:0,flip:0,x:this.pos[0],z:this.pos[2],down:0,top:0,v:this.speed,level:Math.abs(rol)<.4&&Math.abs(this.om[2])<.55&&!(this.free>0)};
   if(this.airT<.1)return;let[a,b,c]=this.om;const e=Math.exp(-dt*(K.level?1.6:.18)),roll=i.hand>.5&&Math.abs(u)>.2,busy=roll||Math.abs(K.roll)>.9;if(roll)K.level=false;
   a*=e;b*=Math.exp(-dt*(K.level?1.2:.18));c*=e;if(roll)c+=clamp(-Math.sign(u)*7.4-c,-1,1)*dt*19;else if(!busy)b+=clamp(u*1.5-b,-1,1)*Math.abs(u)*dt*3.2;if(i.brake>.3)a+=dt*2.2*i.brake;
   const want=clamp(this.vel[1]/Math.max(12,this.speed),-.28,.2);this.om=[a,b,c];if(!roll&&!K.roof&&!(i.brake>.3&&K.t>.6)){this.settleAir(dt,K,pit,rol,this.free>0?.35:1);[a,b,c]=this.om}K.roll+=c*dt;K.spin+=b*dt;K.flip+=a*dt;K.top=Math.max(K.top,g);K.down=Math.max(K.down,-this.vel[1]);
   // The springs can take a flat landing, up to a point. Anything else lands as hard as it falls
   if(g<.45&&this.vel[1]<-5.6&&A[1][1]>.94&&Math.abs(pit)<.3)this.vel=[this.vel[0],this.vel[1]+(-5.6-this.vel[1])*Math.min(1,dt*30),this.vel[2]];
   if(A[1][1]<.45&&this.hit>this.M*25&&!K.roof){K.roof=true;this.touch(K,A[1][1],pit,rol)}}
  else if(this.K){const K=this.K;if(this.airT>.16&&!K.roof)this.touch(K,A[1][1],pit,rol);this.K=null;this.airT=0}else this.airT=0}
 touch(K,up,pit,rol){this.landT=.45;const v=K.down,flat=up>.93&&Math.abs(pit)<.26,L=this.landed={v,t:this.airT,far:Math.hypot(this.pos[0]-K.x,this.pos[2]-K.z),top:K.top,roll:K.roll,spin:K.spin,flip:K.flip,nose:clamp(-pit/.5,-1,1),side:clamp(rol/.7,-1,1),how:up<.1?'roof':up<.72?'side':flat?'clean':Math.abs(pit)>Math.abs(rol)?pit<0?'nose':'tail':'two wheels'};if(this.set.road)return; // the springs, the tyres and the bodywork have already dealt with it
  if(L.how==='clean'){if(v>9){this.crumple?.([0,1,0],Math.min(.07,(v-9)*.012))}return}
  // A poor landing costs speed and throws the car about. On its side or roof it stays there until it is put back
  const bad=L.how==='roof'||L.how==='side',k=clamp(v/10,.15,1),f=bad?.8:1-.14*k;this.vel=[this.vel[0]*f,this.vel[1],this.vel[2]*f];if(!bad){this.free=Math.max(this.free||0,.12+.3*k);this.om=[this.om[0]*.5,this.om[1]+L.side*1.3*k,this.om[2]*.6]}if(v>3.5)this.crumple?.(bad?[L.side,.4,0]:[L.side*.5,.3,-L.nose],Math.min(.26,.03+v*.014))}
 // A burnout: gas and brake together while standing. The driven wheels spin and smoke, the car stays put
 burnout(dt){const i=this.input,W=this.wheels,ask=W&&this.speed<4&&i.throttle>.55&&i.brake>.5&&this.box.gear>0&&this.A[1][1]>.7;this.burn=clamp((this.burn||0)+dt*(ask?2.2:-3.5),0,1);if(!(this.burn>.02)||!W)return;const d=this.set.drive,k=this.burn*(this.speed<8?1:0);for(let n=0;n<4;n++){if(d==='rwd'&&n<2||d==='fwd'&&n>1)continue;const o=this.tyres[n].out;if(!(o.Fz>0))continue;o.slide=Math.max(o.slide||0,15*k);o.heat=Math.max(o.heat||0,82000*k);this.spin[n]=(this.spin[n]+80*k*dt)%(Math.PI*2);this.tyres[n].temp=Math.min(112,this.tyres[n].temp+14*k*dt)}if(ask&&i.brake>.5){const f=Math.max(0,1-dt*9);this.vel=[this.vel[0]*f,this.vel[1],this.vel[2]*f]}}
 // Engine to wheels. Each coupling passes whatever torque makes both sides match, up to what it can hold
 driveline(dt,T,v){const e=this.engine,b=this.box,s=this.set,inp=this.input,w=this.w,I=this.iw,sh=this.share;
  const pads=this.aids.step(dt,this);let pedal=inp.throttle*this.aids.cut;if(s.vmax&&v>s.vmax-.6&&!this.nos&&!(this.turbo>0))pedal*=clamp((s.vmax+.1-v)*1.6,0,1);if(b.next!==null&&b.mode!=='clutch'){const r=Math.abs(v/b.Rw*(b.next>0?b.gears[b.next-1]*b.final:0));pedal=b.next<b.gear&&r>e.w?.7:0}
  b.wheel=w[0]*sh[0]+w[1]*sh[1]+w[2]*sh[2]+w[3]*sh[3];const Te0=e.step(dt,pedal),Te=s.road&&Te0>0?Te0*(1+(this.nos?.3:0)+(this.turbo>0?.28:0)):Te0,cap=b.step(dt,e,this.local[2],inp.clutch,inp.throttle,inp.brake),R=b.ratio;
  const Tt=this.tyres.map((t,i)=>-t.out.Fx*(t.R-t.out.defl)),W=w.map((x,i)=>x+Tt[i]/I[i]*dt);let we=e.w+Te/e.inertia*dt,Tc=0;
  // With traction control, engine braking is held below what the driven tyres can take, as modern cars do
  if(cap>0&&R){const win=R*(W[0]*sh[0]+W[1]*sh[1]+W[2]*sh[2]+W[3]*sh[3]),inv=1/e.inertia+R*R*(sh[0]**2/I[0]+sh[1]**2/I[1]+sh[2]**2/I[2]+sh[3]**2/I[3]);Tc=clamp((we-win)/(inv*dt),s.road&&this.aids.tc?-Math.min(cap,this.M*1.3*this.tyres[2].R/Math.abs(R)):-cap,cap);b.slip=we-win}
  we-=Tc/e.inertia*dt;e.w=Math.max(0,we);if(b.mode==='clutch'&&e.rpm<e.idle*.42)e.on=false;if(e.on&&e.w<30)e.w=30;
  const Td=sh.map(x=>x*Tc*R);W.forEach((_,i)=>W[i]+=Td[i]/I[i]*dt);
  const lock=(a,c,d,drive)=>{const x=couple(d,W[a],W[c],I[a],I[c],drive,dt);W[a]-=x/I[a]*dt;W[c]+=x/I[c]*dt;Td[a]-=x;Td[c]+=x};
  if(s.drive==='awd'){const x=couple(s.center,(W[0]+W[1])/2,(W[2]+W[3])/2,2*I[0],2*I[2],Tc*R,dt)/2;for(let i=0;i<4;i++){const d=i<2?-x:x;W[i]+=d/I[i]*dt;Td[i]+=d}}
  if(s.drive!=='rwd')lock(0,1,s.drive==='fwd'?s.diff:s.diff,(Td[0]+Td[1]));if(s.drive!=='fwd')lock(2,3,s.diff,(Td[2]+Td[3]));
  // Brakes and rolling resistance oppose the spin, and can hold a wheel still but never turn it
  const Tb=this.brakes.step(dt,inp.brake,inp.hand,this.tyres,w,v,pads),used=[];
  for(let i=0;i<4;i++){const stop=Math.abs(W[i])*I[i]/dt,h=Math.min(stop,Tb[i]),r=Math.min(stop-h,this.tyres[i].out.trr),g=Math.sign(W[i]),x=-g*(h+r);W[i]+=x/I[i]*dt;used.push(h*Math.abs((w[i]+W[i])/2));Td[i]+=-g*h;
   const M=-Td[i],a=this.wheels[i].l;T[0]+=a[0]*M;T[1]+=a[1]*M;T[2]+=a[2]*M;this.w[i]=W[i];this.spin[i]=(this.spin[i]+W[i]*dt)%(Math.PI*2)}
  this.brakes.used=used;this.Tc=Tc;this.Td=Td}
 // Crushed structure changes how the car drives
 // Push the bodywork in where a wall was hit, for looks: the car still drives
 crumple(n,k){if(this.guard)return;const A=this.A,l=[dot(n,A[0]),dot(n,A[1]),dot(n,A[2])],N=this.cage.nodes;let far=-1e9;for(const q of N)far=Math.max(far,-(q.p[0]*l[0]+q.p[2]*l[2]));for(const q of N){const e=far+(q.p[0]*l[0]+q.p[2]*l[2]);if(e<.75){const a=k*(1-e/.75)*(.7+.6*Math.abs(Math.sin(q.p[0]*9+q.p[1]*7+q.p[2]*5)));q.d=[clamp(q.d[0]+l[0]*a,-.42,.42),clamp(q.d[1]-a*.22,-.3,.3),clamp(q.d[2]+l[2]*a,-.5,.5)]}}this.cage.changed++;this.seen=this.cage.changed}
 damage(){this.seen=this.cage.changed;const w={};this.corners.forEach((c,i)=>{const d=this.cage.near([c.x,c.y0,c.z]),b=c.bend,m=len(d);if(m<.003)return;b.dx=clamp(d[0]*.55,-.2,.2);b.dz=clamp(d[2]*.55,-.25,.25);b.toe=clamp(d[2]*c.side*-.55+d[0]*(c.front?.35:-.35),-.4,.4);b.camber=clamp(d[0]*.9,-.35,.35);b.rate=clamp(1-m*1.3,.35,1);b.runout=clamp((m-.05)*.035,0,.009);if(this.set.road){const q=.3;b.dx*=q;b.dz*=q;b.toe*=q;b.camber*=q;b.rate=1-(1-b.rate)*q;b.runout*=q}});
  const f=len(this.cage.near([0,.3,this.set.size.L/2],1.1)),r=len(this.cage.near([0,.6,-this.set.size.L/2],1.1));this.aero.loss=[clamp(f*2.4,0,.9),clamp(r*2.4,0,.9)];this.arb=clamp(1-this.cage.energy/9e5,.4,1)}
}
export{COMPOUNDS};

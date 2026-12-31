// Extreme speeds, far past what tyres, springs and wings can be worked out for. While the car is this fast it glides just over the road:
// it still speeds up, brakes, steers, follows hills, hits walls and other cars, and hands back to the ordinary physics as it slows down.
import{clamp,axes,add,scale,dot}from'./math.js';
export const LEVELS=[500,750,1000,1500,2000];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Should the glide be in charge now?
export function gliding(c){const v=c.speed;if(!(c.rocket>0)&&!c.fly)return false;if(c.A[1][1]<.7&&!c.fly)return false;return c.rocket>0?v>(c.fly?9:14)&&c.local[2]>5:!!c.fly&&v>70}
export function glide(c,dt){const W=c.world,i=c.input;c.clock+=dt;
 if(!c.fly){c.fly={ride:clamp(c.pos[1]-W.shape(c.pos[0],c.pos[2]),.2,1.2),h:Math.atan2(c.A[2][0],c.A[2][2]),y:0,bump:0}}const f=c.fly;
 let v=Math.hypot(c.vel[0],c.vel[2]);const top=Math.min(c.rocket||0,c.rocketCap??1e3),v0=v;
 if(i.brake>.08)v-=(35+v*.16)*i.brake*dt;else if(v>top)v-=Math.min(v-top,(c.rocket&&c.rocket>top?150:30+v*.12)*dt);else if(i.throttle>.08&&!(f.bump>0))v+=Math.min(top-v,(34+(c.rocket-v)*.13)*i.throttle*dt);else v-=6*dt;v=Math.max(0,v);if(f.bump>0)f.bump-=dt;
 // Steering: gentle by hand, and as sharp as the road needs when it is being followed
 const want=clamp((i.turn||0)*Math.min(1,60/Math.max(20,v))+(i.follow||0)*v,-9,9);f.y+=clamp(want-f.y,-140*dt,140*dt);f.h=wrap(f.h+f.y*dt);
 let x=c.pos[0]+Math.sin(f.h)*v*dt,z=c.pos[2]+Math.cos(f.h)*v*dt;c.hit=0;
 const y0=W.shape(x,z);if(W.edge?.([x,y0,z],2)){const w=W.barrier([x,y0+.5,z],1.15);if(w){const[pen,n]=w;x+=n[0]*Math.min(pen,3);z+=n[2]*Math.min(pen,3);const out=Math.sin(f.h)*n[0]+Math.cos(f.h)*n[2];if(out<0){if(out<-.7)v*=Math.exp(-dt*9);else{const s=n[2]*Math.sin(f.h)-n[0]*Math.cos(f.h)>0?1:-1;f.h=Math.atan2(n[2]*s+n[0]*.05,-n[0]*s+n[2]*.05);v*=1-Math.min(.2,-out*.25)}f.y=0;if(!(f.scr>0)){f.scr=.4;c.hit=c.M*9.81*(2+Math.min(8,-out*v*.05))}}}}if(f.scr>0)f.scr-=dt;
 // Other racers: a bump that costs speed and moves you over, never a wreck
 if(W.other&&!(f.bump>0))for(const o of W.other){const dx=x-o.x,dz=z-o.z,cs=Math.cos(o.a),sn=Math.sin(o.a),a=dx*cs-dz*sn,b=dx*sn+dz*cs;if(Math.abs(a)<o.hx+.95&&Math.abs(b)<o.hz+2.3){f.bump=.45;const s=a>=0?1:-1,m=o.hx+1.15-Math.abs(a);x+=cs*s*m;z-=sn*s*m;v=Math.max(Math.min(v,40),v*.82);c.hit=c.M*9.81*9;break}}
 const h=W.shape(x,z),e=1.4,s=Math.sin(f.h),k=Math.cos(f.h),pitch=Math.atan2(W.shape(x+s*e,z+k*e)-W.shape(x-s*e,z-k*e),2*e);c.pos=[x,h+f.ride,z];const cy=Math.cos(f.h/2),sy=Math.sin(f.h/2),cp=Math.cos(-pitch/2),sp=Math.sin(-pitch/2);c.q=[cy*sp,sy*cp,-sy*sp,cy*cp];c.vel=[s*v,0,k*v];c.om=[0,f.y,0];c.A=axes(c.q);
 // What the eyes and ears need: wheels, revs, gear and a quiet set of tyres
 const b=c.box,E=c.engine;b.gear=b.gears.length;b.next=null;b.eng=1;E.on=true;const rpm=E.redline*clamp(.55+.42*v/Math.max(60,c.rocket||v),.3,.97);E.w=rpm*Math.PI/30;E.load=i.throttle;
 c.steer.angle=c.steer.rate=0;for(let n=0;n<4;n++){const w=v/(c.tyres[n].R*.98);c.w[n]=w;c.spin[n]=(c.spin[n]+w*dt)%6.283185;c.corners[n].wv=0;c.tyres[n].ux=c.tyres[n].uy=0;const o=c.tyres[n].out;o.slide=0;o.rho=0;if(c.wheels?.[n]){c.wheels[n].toe=0}}
 c.sliding=0;c.free=0;c.scrape=0;c.crashT=0;c.nos=v>v0+.001||c.rocket&&v>c.rocket*.8?1:0;c.lat=0;c.lon=0;c.aw=f.y;c.v0=v;c.lag=0;c.measure();c.drift.step(dt,c)}
// Back to four tyres on the road
export function land(c){const h=c.fly?.h??0,v=c.speed,p=c.pos.slice();c.fly=null;const seen=c.seen;c.place(p[0],p[2],h,v);c.seen=seen}

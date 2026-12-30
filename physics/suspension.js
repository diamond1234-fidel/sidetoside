// One corner. The linkage is solved in front view, so camber change and roll centre come from its geometry.
import{clamp,RAD}from'./math.js';
// Points in metres for a left wheel: [out from the car's centre, height], with the wheel at its design height
export function linkage(type,half,R){
 const w={ // distances inboard of the wheel's centre plane
  wishbone:{lb:[.09,R-.13],li:[.47,R-.115],ub:[.12,R+.14],ui:[.42,R+.105]},
  multilink:{lb:[.08,R-.14],li:[.54,R-.12],ub:[.1,R+.15],ui:[.43,R+.10]},
  macpherson:{lb:[.09,R-.13],li:[.45,R-.10],top:[.2,R+.5]}}[type];
 const f=p=>[half-p[0],p[1]],lb=f(w.lb),li=f(w.li),wc=[half,R],cp=[half,0],al=Math.hypot(lb[0]-li[0],lb[1]-li[1]),a0=Math.atan2(lb[1]-li[1],lb[0]-li[0]);
 const top=w.top&&f(w.top),ub=w.ub&&f(w.ub),ui=w.ui&&f(w.ui),au=ub&&Math.hypot(ub[0]-ui[0],ub[1]-ui[1]),up=ub&&Math.hypot(ub[0]-lb[0],ub[1]-lb[1]);
 const ang0=top?Math.atan2(top[0]-lb[0],top[1]-lb[1]):Math.atan2(ub[0]-lb[0],ub[1]-lb[1]),rows=[];
 for(let i=-60;i<=60;i++){const a=a0+i*.0062,b=[li[0]+al*Math.cos(a),li[1]+al*Math.sin(a)];let e;
  if(top)e=Math.atan2(top[0]-b[0],top[1]-b[1]);
  else{const dx=b[0]-ui[0],dy=b[1]-ui[1],d=Math.hypot(dx,dy),x=(d*d+au*au-up*up)/(2*d),h2=au*au-x*x;if(h2<0)continue;const h=Math.sqrt(h2),u=[ui[0]+(dx*x-dy*h)/d,ui[1]+(dy*x+dx*h)/d];e=Math.atan2(u[0]-b[0],u[1]-b[1])}
  const t=e-ang0,c=Math.cos(t),s=Math.sin(t),mv=p=>{const x=p[0]-lb[0],y=p[1]-lb[1];return[b[0]+x*c+y*s,b[1]-x*s+y*c]},W=mv(wc),P=mv(cp);
  rows.push([W[1]-R,t,P[0]-half])} // travel, camber change (top out +), sideways move of the contact patch
 return rows}
export const lookup=(rows,q)=>{let i=1;while(i<rows.length-1&&rows[i][0]<q)i++;const a=rows[i-1],b=rows[i],t=clamp((q-a[0])/(b[0]-a[0]),-.5,1.5);return{camber:a[1]+(b[1]-a[1])*t,slope:(b[2]-a[2])/(b[0]-a[0])}};
export class Corner{
 constructor(o){Object.assign(this,o);this.rows=linkage(o.type,o.half,o.R);this.zero=lookup(this.rows,-(this.drop||0)).camber;this.q=0;this.wv=0;this.F=0;this.qd=0;this.bend={toe:0,camber:0,dx:0,dz:0,rate:1,runout:0}}
 geometry(){const g=lookup(this.rows,this.q-(this.drop||0));g.camber-=this.zero;return g}
 // Force between body and wheel along the body's up axis (N, + pushes the body up). bar: anti-roll bar force
 force(rel,bar){this.qd=rel;const q=this.q+(this.lift||0),k=this.k*this.bend.rate;let F=this.preload+k*q+bar;
  const c=rel>0?this.bump:this.rebound,v=Math.abs(rel),knee=.12;F+=Math.sign(rel)*(v<knee?c*v:c*knee+c*.45*(v-knee))*this.bend.rate;
  const hi=this.q-this.travel,lo=-this.q-this.droop;this.stop=hi>0;if(hi>0)F+=(hi*180000+hi*hi*9e6)*(rel<0?.35:1)+Math.max(0,rel)*2500; // rubber stops give back about a third
  if(lo>0)F-=lo*150000-Math.min(0,rel)*2000;
  return this.F=Math.max(lo>0?-1e9:0,F)}
}

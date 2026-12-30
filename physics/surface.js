// Road surfaces, water and ground shape.
import{clamp,smooth}from'./math.js';
// mu: peak grip against dry asphalt. tail: sliding grip / peak grip. slip: how much more slip the peak needs.
// rough: height of the bumps (m). crr: rolling resistance. loose: depth of movable material (m). drain: how fast water leaves.
export const SURFACES={
 asphalt:{name:'Dry asphalt',mu:1,tail:.76,slip:1,rough:.0012,crr:.012,loose:0,drain:1,sun:14,col:'#4c4e52'},
 prep:{name:'Rubbered launch pad',mu:1.14,tail:.8,slip:1,rough:.0008,crr:.014,loose:0,drain:1,sun:16,col:'#2b2c30'},
 concrete:{name:'Concrete',mu:.94,tail:.78,slip:1,rough:.002,crr:.011,loose:0,drain:.8,sun:8,col:'#9b9a94'},
 wet:{name:'Wet asphalt',mu:1,tail:.74,slip:1,rough:.0012,crr:.013,loose:0,drain:0,fixed:1.2,sun:2,col:'#34383f'},
 kerb:{name:'Racing kerb',mu:.86,tail:.72,slip:1,rough:.001,crr:.013,loose:0,drain:1.5,sun:10,col:'#b8322f'},
 gravel:{name:'Gravel',mu:.6,tail:.93,slip:2.6,rough:.009,crr:.045,loose:.05,drain:3,sun:8,col:'#8d8676'},
 dirt:{name:'Dirt',mu:.68,tail:.9,slip:2,rough:.011,crr:.032,loose:.02,drain:.7,sun:8,col:'#7a5b3d'},
 sand:{name:'Sand',mu:.5,tail:.97,slip:3.4,rough:.012,crr:.17,loose:.12,drain:4,sun:12,col:'#cbb27c'},
 grass:{name:'Grass',mu:.45,tail:.85,slip:1.7,rough:.013,crr:.06,loose:.01,drain:.6,sun:2,col:'#5b7a3a'},
 snow:{name:'Snow',mu:.3,tail:.9,slip:2.2,rough:.007,crr:.045,loose:.04,drain:.5,sun:-22,cold:1,col:'#e9eef2'},
 ice:{name:'Ice',mu:.11,tail:.8,slip:.8,rough:.0008,crr:.013,loose:0,drain:.2,sun:-24,cold:1,col:'#a9cddb'}};
for(const k in SURFACES)SURFACES[k].id=k;
const hash=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
export function noise(x,z){const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=hash(i,j),q=hash(i+1,j),r=hash(i,j+1),s=hash(i+1,j+1);return(p+(q-p)*a)*(1-b)+(r+(s-r)*a)*b}
export const bumps=(x,z)=>(noise(x*.45,z*.45)-.5)*2.2+(noise(x*1.7+9,z*1.7)-.5)*1.1+(noise(x*5.1,z*5.1+4)-.5)*.5;

export class World{
 // layout: {surface(x,z)->id, shape(x,z)->height, walls:[…]}
 constructor(layout={}){this.at=layout.surface||(()=>'asphalt');this.shape=layout.shape||(()=>0);this.walls=layout.walls||[];this.air=22;this.rain=0;this.water=0;this.cells=new Map();this.time=0;this.rough=1}
 height(x,z,s=SURFACES[this.at(x,z)]){return this.shape(x,z)+s.rough*bumps(x,z)*this.rough}
 // Low spots hold more water. Tyres push it aside, and it flows back.
 depth(x,z,s){const base=s.fixed!==undefined?Math.max(s.fixed,this.water):this.water;if(base<=0||s.cold)return 0;const low=smooth(.52,.86,noise(x*.09+31,z*.09+7));let d=base*(.35+low*5)/(1+s.loose*30);const c=this.cells.get(Math.floor(x*2)+','+Math.floor(z*2));if(c)d*=1-c.dry*Math.exp(-(this.time-c.t)/6);return d}
 disturb(x,z,push,dig){const k=Math.floor(x*2)+','+Math.floor(z*2),c=this.cells.get(k)||{dry:0,rut:0,t:this.time};c.dry=clamp(c.dry*Math.exp(-(this.time-c.t)/6)+push,0,.85);c.rut=clamp(c.rut+dig,0,1);c.t=this.time;this.cells.set(k,c);if(this.cells.size>6000)this.cells.delete(this.cells.keys().next().value)}
 rut(x,z){const c=this.cells.get(Math.floor(x*2)+','+Math.floor(z*2));return c?c.rut:0}
 update(dt){this.time+=dt;const dryRate=(.004+Math.max(0,this.air-5)*.0006);this.water=clamp(this.water+(this.rain/3600*12-(this.rain>0?this.water*.012:dryRate))*dt,0,6)} // mm. Rain is in mm/h, sped up 12 times
 temp(s,wet){return this.air+(wet>.1?s.sun*.1:s.sun*(this.rain>0?.1:1))}
 sample(x,z){const s=SURFACES[this.at(x,z)],e=.06,h=this.height(x,z,s),a=(this.height(x+e,z)-h)/e,b=(this.height(x,z+e)-h)/e,l=1/Math.hypot(a,1,b);return{s,h,n:[-a*l,l,-b*l],water:this.depth(x,z,s),rut:s.loose?this.rut(x,z):0}}
}

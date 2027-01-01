// Ghost cars: your best run, or a friend's, driving again as a see-through car. Kept on this phone.
import{T}from'./kit.js';import{LiteView}from'./cars3d.js';import{specOf}from'../physics/realcars.js';import{Vehicle}from'../physics/vehicle.js';
const KEY='sbs-ghosts',HZ=8,MAX=8*60*HZ;let all=null;const load=()=>{if(!all){try{all=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){all={}}if(typeof all!=='object')all={}}return all};
const save=()=>{const K=Object.entries(all).sort((a,b)=>(b[1].at||0)-(a[1].at||0));while(K.length>8)delete all[K.pop()[0]];for(let i=0;i<3;i++)try{localStorage.setItem(KEY,JSON.stringify(all));return}catch(e){const k=K.pop();if(!k)return;delete all[k[0]]}};
export const best=k=>{const g=load()[k];return g&&Array.isArray(g.p)&&g.p.length>=12&&g.p.every(Number.isFinite)&&Number.isFinite(g.t)?g:null};
// p: positions as differences, in centimetres and hundredths of a radian
export class Taker{constructor(){this.p=[];this.l=[0,0,0,0];this.n=0}
 add(T,x,y,z,a){if(T<0||this.n>=MAX||T<this.n/HZ)return;const v=[x*100,y*100,z*100,a*100].map(Math.round);while(this.n/HZ<=T&&this.n<MAX){for(let i=0;i<4;i++)this.p.push(v[i]-this.l[i]);this.l=v;this.n++}}
 keep(key,t,who){if(this.n<12||this.n>=MAX||!(t>0))return false;const o=best(key);if(o&&o.t<=t)return false;load()[key]={t:+t.toFixed(3),...who,p:this.p,at:Date.now()};save();return true}}
let M=null;export class Ghost{
 constructor(scene,g,world){this.g=g;const q=this.q=[],l=[0,0,0,0];for(let i=0;i+3<g.p.length;i+=4){for(let j=0;j<4;j++)l[j]+=g.p[i+j];q.push([...l])}M=M||new T.MeshBasicMaterial({color:'#9fe8ff',transparent:true,opacity:.3,depthWrite:false,fog:false});const s=specOf(g.car||'coupe',g.real||''),f=new Vehicle(s,world);this.cg=f.cg;this.w=f.corners.map((c,i)=>[c.x,c.y0,c.z,0,0,0]);this.v=new LiteView(scene,s,'blue','');this.v.group.traverse(o=>{if(o.isMesh){o.material=M;o.castShadow=false}});this.v.group.visible=false}
 draw(T,shown){const f=T*HZ,i=Math.floor(f),a=this.q[i],b=this.q[i+1],g=this.v.group;g.visible=shown&&!!a&&T>=0;if(!g.visible)return;const k=b?f-i:0,m=j=>(a[j]+((b?b[j]:a[j])-a[j])*k)/100;let d=b?b[3]-a[3]:0;d=Math.atan2(Math.sin(d/100),Math.cos(d/100));const h=(a[3]/100+d*k)/2;this.v.set({p:[m(0),m(1),m(2)],q:[0,Math.sin(h),0,Math.cos(h)],w:this.w,brake:0},this.cg)}
 remove(){this.v.remove()}}

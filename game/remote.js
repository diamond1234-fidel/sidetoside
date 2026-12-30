// Another player's car, drawn from the messages it sends.
import{T,phone}from'./kit.js';import{CarView,LiteView}from'./cars3d.js';import{Rival}from'./net.js';import{Vehicle}from'../physics/vehicle.js';import{specOf}from'../physics/realcars.js';import{Cage}from'../physics/deform.js';import{SURFACES}from'../physics/surface.js';
function tag(text){const c=document.createElement('canvas');c.width=256;c.height=56;const x=c.getContext('2d');x.font='800 38px "Saira Condensed","Arial Narrow",sans-serif';const w=Math.min(250,x.measureText(text).width+26);x.fillStyle='#1a1013b8';x.fillRect(128-w/2,4,w,48);x.fillStyle='#fff8ec';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,30,240);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));s.scale.set(2.3,.5,1);return s}
export class Remote{
 // lite: a simpler drawing without dents, for a full field
 constructor(scene,world,info,lite){this.info=info;this.scene=scene;this.lite=lite;const s=this.spec=specOf(info.car,info.real);if(lite)this.view=new LiteView(scene,s,info.color,info.mods);else{this.cage=new Cage({...s.size,rigid:s.mass/1300});this.view=new CarView(scene,info.car,s,info.color,this.cage,info.mods)}
  const f=new Vehicle(s,world);this.cg=f.cg;this.base=f.corners.map(c=>[c.x,c.y0,c.z]);this.spin=[0,0,0,0];this.view.group.visible=false;this.path=new Rival();this.tag=tag(info.name);this.tag.visible=false;scene.add(this.tag)}
 push(d,now){this.path.push(d,now)}
 restart(){this.path=new Rival();this.away=false;this.pv=this.fw=this.acc=null;if(!this.lite)this.view.dent(new Float32Array(this.cage.nodes.length*3))}
 dent(a){if(!this.lite&&Array.isArray(a)&&a.length===this.cage.nodes.length*3&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<3000))this.view.dent(new Float32Array(a.map(x=>x/1000)))}
 // Where the car is right now. Messages arrive a moment late, so carry it forward by that moment, using its speed, turn
 // and acceleration. Without this, every player would see themselves ahead
 at(t){if(!this.path.fresh(t))return null;const s=this.path.view(t);if(!s)return null;const dt=Math.min(.1,Math.max(0,(t-(this.pt||t))/1000));this.pt=t;const L=Math.min(.35,this.path.delay/1000),v=[s[8],s[10]],a=this.acc||(this.acc=[0,0]);if(this.pv&&dt>.004){const k=Math.min(1,dt*8);for(let i=0;i<2;i++)a[i]+=(Math.max(-22,Math.min(22,(v[i]-this.pv[i])/dt))-a[i])*k}if(dt>.004||!this.pv)this.pv=v;
  const want=[v[0]*L+a[0]*L*L/2,v[1]*L+a[1]*L*L/2],f=this.fw||(this.fw=[...want]),k=Math.min(1,dt*14);for(let i=0;i<2;i++)f[i]+=(want[i]+a[i]*L/14-f[i])*k;const o=s.slice();o[1]+=f[0];o[3]+=f[1];o[2]+=s[9]*L*(Math.abs(s[9])<4?1:0);o[8]+=a[0]*L;o[10]+=a[1]*L;const h=s[11]*L/2,S=Math.sin(h),C=Math.cos(h),[x,y,z,w]=s.slice(4,8);o[4]=x*C+z*S;o[5]=y*C+w*S;o[6]=z*C-x*S;o[7]=w*C-y*S;return o}
 // Metres covered since the start
 progress(track,s,lap){if(track.kind==='drag')return Math.max(0,(track.along?track.along(s[1],s[3]).s:s[3])-(track.z0??-1.6));const q=track.near(s[1],s[3]);if(!q)return 0;if(q.i>track.N*.12&&q.i<track.N*.5)this.away=true;return lap*track.len+(q.i>track.N*.88&&!lap&&!this.away?q.i-track.N:q.i)*track.step}
 // rv: the car's state at this moment. fx and key leave marks and smoke
 draw(rv,dt,fx,key,W,show,eye){const on=!!rv&&show;this.view.group.visible=on;this.tag.visible=false;if(!on)return;const far=eye?Math.hypot(eye.x-rv[1],eye.z-rv[3]):0;this.tag.visible=far>7&&far<170;if(this.tag.visible){this.tag.position.set(rv[1],rv[2]+1.55+far*.012,rv[3]);const k=Math.max(1,far/22);this.tag.scale.set(2.3*k,.5*k,1)}
  this.spin=this.spin.map((x,i)=>(x+rv[18+i]*dt)%(Math.PI*2));const q=[rv[4],rv[5],rv[6],rv[7]];this.view.set({p:[rv[1],rv[2],rv[3]],q,brake:rv[32],w:this.base.map((b,i)=>[b[0],b[1]+rv[12+i],b[2],i<2?rv[16+i]:0,0,this.spin[i]])},this.cg);if(!dt||far>(phone?60:120))return;
  const l=[1-2*(q[1]**2+q[2]**2),2*(q[0]*q[1]+q[2]*q[3]),2*(q[0]*q[2]-q[1]*q[3])],F=[2*(q[0]*q[2]+q[1]*q[3]),0,1-2*(q[0]**2+q[1]**2)];this.base.forEach((b,i)=>{const z=b[2]-this.cg[2],x=rv[1]+l[0]*b[0]+F[0]*z,y=rv[3]+l[2]*b[0]+F[2]*z,s=SURFACES[W.at(x,y)];fx.wheel(key+i,dt,[x,W.shape(x,y),y],l,this.spec.W[i<2?0:1],{Fz:3000,slide:rv[22+i],heat:rv[26+i]},s,W.water,90,[rv[8],0,rv[10]])})}
 remove(){this.view.remove();this.scene.remove(this.tag);this.tag.material.map.dispose();this.tag.material.dispose()}
}

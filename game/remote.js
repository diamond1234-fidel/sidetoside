// Another player's car, drawn from the messages it sends.
import{CarView}from'./cars3d.js';import{Rival,okState}from'./net.js';import{Vehicle}from'../physics/vehicle.js';import{specOf}from'../physics/realcars.js';import{Cage}from'../physics/deform.js';import{SURFACES}from'../physics/surface.js';
export class Remote{
 constructor(scene,world,info){this.info=info;const s=this.spec=specOf(info.car,info.real);this.cage=new Cage({...s.size,rigid:s.mass/1300});this.view=new CarView(scene,info.car,s,info.color,this.cage);const f=new Vehicle(s,world);this.cg=f.cg;this.base=f.corners.map(c=>[c.x,c.y0,c.z]);this.spin=[0,0,0,0];this.view.group.visible=false;this.path=new Rival()}
 push(d){if(okState(d))this.path.push(d)}
 restart(){this.path=new Rival();this.view.dent(new Float32Array(this.cage.nodes.length*3))}
 dent(a){if(Array.isArray(a)&&a.length===this.cage.nodes.length*3&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<3000))this.view.dent(new Float32Array(a.map(x=>x/1000)))}
 at(t){return this.path.fresh(t)?this.path.at(t-this.path.delay):null}
 // rv: the car's state at this moment. fx and key leave marks and smoke
 draw(rv,dt,fx,key,W,show){this.view.group.visible=!!rv&&show;if(!rv)return;this.spin=this.spin.map((x,i)=>(x+rv[18+i]*dt)%(Math.PI*2));const q=[rv[4],rv[5],rv[6],rv[7]];this.view.set({p:[rv[1],rv[2],rv[3]],q,brake:rv[32],w:this.base.map((b,i)=>[b[0],b[1]+rv[12+i],b[2],i<2?rv[16+i]:0,0,this.spin[i]])},this.cg);if(!show||!dt)return;
  const l=[1-2*(q[1]**2+q[2]**2),2*(q[0]*q[1]+q[2]*q[3]),2*(q[0]*q[2]-q[1]*q[3])],F=[2*(q[0]*q[2]+q[1]*q[3]),0,1-2*(q[0]**2+q[1]**2)];this.base.forEach((b,i)=>{const z=b[2]-this.cg[2],x=rv[1]+l[0]*b[0]+F[0]*z,y=rv[3]+l[2]*b[0]+F[2]*z,s=SURFACES[W.at(x,y)];fx.wheel(key+i,dt,[x,W.shape(x,y),y],l,this.spec.W[i<2?0:1],{Fz:3000,slide:rv[22+i],heat:rv[26+i]},s,W.water,90,[rv[8],0,rv[10]])})}
 remove(){this.view.remove()}
}

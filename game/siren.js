// The flashing lights on a police car
import{T}from'./kit.js';
let G=null;const make=()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#ffffffff');g.addColorStop(.25,'#ffffff80');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64);const map=new T.CanvasTexture(c),glow=k=>new T.SpriteMaterial({map,color:k,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});return{box:new T.BoxGeometry(.42,.13,.24),base:new T.BoxGeometry(1.02,.05,.3),dark:new T.MeshStandardMaterial({color:'#111418',roughness:.5}),on:[new T.MeshBasicMaterial({color:'#ff2a2a'}),new T.MeshBasicMaterial({color:'#2f6bff'})],off:[new T.MeshBasicMaterial({color:'#4a0808'}),new T.MeshBasicMaterial({color:'#0a1a55'})],glow:[glow('#ff3030'),glow('#3b78ff')]}};
export class Siren{
 constructor(group,spec){G=G||make();this.group=group;const g=this.g=new T.Group(),y=(spec.size?.H||1.2)+(spec.size?.y0||.15)-.02;g.position.set(0,y,-.1);g.add(new T.Mesh(G.base,G.dark));this.b=[-1,1].map((s,i)=>{const m=new T.Mesh(G.box,G.on[i]);m.position.set(s*.27,.08,0);g.add(m);const p=new T.Sprite(G.glow[i]);p.position.set(s*.4,.16,0);p.scale.set(2.6,2.6,1);g.add(p);return{m,p}});group.add(g)}
 flash(t){const n=Math.floor(t/110)%8;this.b.forEach((b,i)=>{const on=(n>>2)===i&&n%2===0;b.m.material=on?G.on[i]:G.off[i];b.p.visible=on})}
 off(){this.group.remove(this.g)}
}

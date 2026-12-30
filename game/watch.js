// Spectating: every car live, with places, times and speeds. A watcher sends nothing into the race.
import{T}from'./kit.js';import{fmt}from'./race.js';import{rank}from'./board.js';import{clamp}from'../physics/math.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z);
export class Watch{
 constructor(stage){this.stage=stage;this.follow='lead';this.view=0;this.cam=null;this.who=null}
 // list: the racers in order, best first, each with id, name, rv (its state now), prog and res
 next(list){const live=list.filter(p=>p.rv);if(!live.length)return;const i=this.follow==='lead'?-1:live.findIndex(p=>p.id===this.follow);this.follow=this.follow!=='lead'&&i===live.length-1?'lead':live[i+1].id}
 tick(dt,list,track){const W=track.world,cam=this.stage.cam;let w=this.follow==='lead'?list.find(p=>p.rv&&!p.res)||list.find(p=>p.rv):list.find(p=>p.id===this.follow&&p.rv);if(!w)w=list.find(p=>p.rv);this.who=w||null;
  if(w){const r=w.rv,a=Math.atan2(2*(r[4]*r[6]+r[5]*r[7]),1-2*(r[4]**2+r[5]**2)),P=[r[1],r[2],r[3]];let t,l,f=52;
   if(this.view===0){t=V(P[0]-Math.sin(a)*8,P[1]+2.5,P[2]-Math.cos(a)*8);l=V(P[0]+Math.sin(a)*4,P[1]+.5,P[2]+Math.cos(a)*4);f=60}
   else if(this.view===1){t=V(P[0]+Math.cos(a)*9+Math.sin(a)*4,P[1]+1.7,P[2]-Math.sin(a)*9+Math.cos(a)*4);l=V(P[0],P[1]+.2,P[2]);f=50}
   else{let x=0,z=0,n=0,m=0;for(const p of list)if(p.rv&&Math.hypot(p.rv[1]-P[0],p.rv[3]-P[2])<140){x+=p.rv[1];z+=p.rv[3];n++}x/=n;z/=n;for(const p of list)if(p.rv)m=Math.max(m,Math.min(140,Math.hypot(p.rv[1]-x,p.rv[3]-z)));const h=26+m*1.1;t=V(x-Math.sin(a)*h*.35,P[1]+h,z-Math.cos(a)*h*.35);l=V(x,P[1],z)}
   const g=W.shape(t.x,t.z)+.8;if(t.y<g)t.y=g;if(!this.cam||this.cw!==w.id||this.cv!==this.view)this.cam={p:t.clone(),l:l.clone()};this.cw=w.id;this.cv=this.view;for(const k of['p','l']){this.cam[k].x+=r[8]*dt;this.cam[k].z+=r[10]*dt}this.cam.p.lerp(t,1-Math.exp(-dt*5));this.cam.l.lerp(l,1-Math.exp(-dt*8));cam.position.copy(this.cam.p);cam.up.set(0,1,0);cam.lookAt(this.cam.l);cam.fov=innerWidth<innerHeight?f+16:f;this.stage.follow(P[0],W.shape(P[0],P[2]),P[2])}
  else{const z=track.spawn(0);cam.position.set(z.x+7,W.shape(z.x,z.z)+3,z.z+11);cam.up.set(0,1,0);cam.lookAt(z.x-2,W.shape(z.x,z.z)+.5,z.z);cam.fov=54;this.stage.follow(z.x,W.shape(z.x,z.z),z.z)}
  cam.updateProjectionMatrix()}
 hud(list,T0,track,laps,on){const drag=track.kind==='drag',small=innerHeight<500,max=small?6:10,box=$('wtop');let show=list.map((p,i)=>[p,i+1]);if(show.length>max){const me=show.find(x=>x[0]===this.who);show=show.slice(0,max);if(me&&!show.includes(me))show[max-1]=me}
  while(box.children.length<show.length){const d=document.createElement('div');d.className='w';d.innerHTML='<i></i><span></span><span></span><b></b>';box.append(d)}while(box.children.length>show.length)box.lastChild.remove();
  show.forEach(([p,n],k)=>{const d=box.children[k],x=p.res,r=p.rv,c=[on?n:'',p.name,x?(x.dnf?'out':drag?x.et.toFixed(3)+' s':fmt(x.total)):on&&T0>0&&r?(drag?Math.min(track.length,Math.round(p.told??p.prog))+' m':'lap '+Math.min(laps,(p.lap||0)+1)):'',r?Math.round(Math.hypot(r[8],r[10])*3.6)+' km/h':'–'];[...d.children].forEach((e,i)=>{if(e.textContent!==String(c[i]))e.textContent=c[i]});d.classList.toggle('lead',this.who===p)});if(!show.length)box.textContent='';
  const run=list.filter(p=>!p.res),win=list[0];let t='';if(on&&T0<0)t='Starting…';else if(on&&!run.length&&win?.res&&!win.res.dnf)t=win.name+' wins'+(list[1]?.res&&!list[1].res.dnf?` by ${(list[1].res.total-win.res.total).toFixed(3)} s`:'');else if(on&&list.length>1&&!win.res){const d=Math.abs((win.told??win.prog)-(list[1].told??list[1].prog));t=d<1?'Level at the front':`${win.name} leads by ${d.toFixed(0)} m`}else if(on&&win?.res)t=win.name+' has won';else if(!on)t='Waiting for the next race';$('wgap').textContent=t;$('wtime').textContent=on&&T0>0&&run.length?(drag?T0.toFixed(1):fmt(T0)):''}
}

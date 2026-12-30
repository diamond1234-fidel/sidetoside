// Arrange the touch controls yourself. Each button remembers which bottom corner it belongs to, how far it is from it and its
// size, so a layout still fits when the browser's bars come and go. Upright and sideways, and each way of steering, have their own.
const $=i=>document.getElementById(i),IDS=['wheelpad','al','ar','nos','gas','brk','hnd','clu','pow','b-up','b-down'];
export class Layout{
 constructor(store,save){this.all=store;this.save=save;this.on=false;this.sel=null;this.made();}
 get key(){const c=document.body.classList;return(innerWidth>innerHeight?'side':'up')+(c.contains('tilt')?'-tilt':c.contains('arrows')?'-arrows':'-slide')+(c.contains('autogas')?'-auto':'')}
 get cell(){return[innerWidth/Math.round(innerWidth/16),innerHeight/Math.round(innerHeight/16)]}
 shown(){return IDS.map($).filter(e=>e.offsetParent!==null||getComputedStyle(e).display!=='none')}
 // Put every button where this layout says, or back where the design has it
 apply(){const L=this.all[this.key]||{};for(const i of IDS){const e=$(i),p=L[i],s=e.style;for(const k of['left','right','top','bottom','width','height'])s[k]='';e.classList.toggle('moved',!!p);if(!p)continue;const w=Math.min(p.w,innerWidth),h=Math.min(p.h,innerHeight),x=Math.max(0,Math.min(innerWidth-w,p.x));s.width=w+'px';s.height=h+'px';s.top='auto';s.bottom=Math.max(0,Math.min(innerHeight-h,p.y))+'px';if(p.r){s.left='auto';s.right=x+'px'}else{s.right='auto';s.left=x+'px'}}}
 put(e,b){const L=this.all[this.key]||(this.all[this.key]={}),r=b.x+b.w/2>innerWidth/2;L[e.id]={r,x:r?innerWidth-b.x-b.w:b.x,y:innerHeight-b.y-b.h,w:b.w,h:b.h};this.apply()}
 box(e){const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}}
 // To the nearest grid line, inside the screen and below the top row
 snap(b){const[c,d]=this.cell,o={...b};o.w=Math.max(3*c,Math.round(b.w/c)*c);o.h=Math.max(3*d,Math.round(b.h/d)*d);o.x=Math.max(0,Math.min(innerWidth-o.w,Math.round(b.x/c)*c));const top=Math.ceil(this.top()/d)*d;o.y=Math.max(top,Math.min(innerHeight-o.h,Math.round(b.y/d)*d));return o}
 top(){return 62}
 clash(e,b){return this.shown().some(o=>{if(o===e)return false;const q=this.box(o);return Math.min(q.x+q.w,b.x+b.w)-Math.max(q.x,b.x)>1.5&&Math.min(q.y+q.h,b.y+b.h)-Math.max(q.y,b.y)>1.5})}
 pick(e){this.sel?.classList.remove('sel');this.sel=e;e?.classList.add('sel');for(const i of['ly-less','ly-more'])$(i).disabled=!e;this.say(e?'Drag to move it. Use the plus and minus to resize it.':'Tap a control, then drag it. It snaps to the grid.')}
 say(t){$('ly-note').textContent=t}
 size(k){const e=this.sel;if(!e)return;const[c,d]=this.cell,b=this.box(e),r=b.x+b.w/2>innerWidth/2,to=(i,j)=>this.snap({x:r?b.x-i*c:b.x,y:b.y-j*d,w:b.w+i*c,h:b.h+j*d});if(k<0&&b.w<=3.2*c&&b.h<=3.2*d)return this.say("That's as small as it goes.");if(k>0&&(b.w>=innerWidth*.5||b.h>=innerHeight*.6))return this.say("That's as big as it goes.");
  // Both ways if there's room, or whichever way has some
  for(const[i,j]of[[k,k],[0,k],[k,0]]){const q=to(i,j);if(!this.clash(e,q)&&(Math.abs(q.w-b.w)>1||Math.abs(q.h-b.h)>1)){this.put(e,q);this.say('Resized.');return}}this.say('No room there. Move something first.')}
 open(done){this.on=true;this.done=done;this.before=JSON.stringify(this.all[this.key]||null);document.body.classList.add('editing');$('layout').hidden=false;const p=$('wheelpad');if(this.shown().includes(p)&&!this.all[this.key]?.wheelpad){const b=this.box(p),k=Math.min(168,b.w,b.h),up=innerWidth<innerHeight;this.put(p,this.snap({x:up&&b.w>innerWidth*.8?(innerWidth-k)/2:Math.max(8,b.x),y:innerHeight-k-10,w:k,h:k}))}const[c,d]=this.cell;$('layout').style.setProperty('--cx',c+'px');$('layout').style.setProperty('--cy',d+'px');this.pick(null)}
 close(keep){if(!keep){const b=JSON.parse(this.before);if(b)this.all[this.key]=b;else delete this.all[this.key]}this.pick(null);this.on=false;document.body.classList.remove('editing');$('layout').hidden=true;this.apply();this.save();this.done?.()}
 made(){let d=null;const own=e=>IDS.includes(e?.id)?e:e?.closest?.(IDS.map(i=>'#'+i).join(','));
  const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
  document.addEventListener('pointerdown',e=>{if(!this.on)return;const t=own(e.target);if(!t){if(!e.target.closest('#ly-bar'))this.pick(null);return}stop(e);this.pick(t);const b=this.box(t);d={t,id:e.pointerId,dx:e.clientX-b.x,dy:e.clientY-b.y,from:b,saved:JSON.stringify(this.all[this.key]?.[t.id]||null),moved:false}},true);
  document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;stop(e);const b=this.snap({...d.from,x:e.clientX-d.dx,y:e.clientY-d.dy});if(!d.moved&&Math.hypot(e.clientX-d.dx-d.from.x,e.clientY-d.dy-d.from.y)<5)return;d.moved=true;this.put(d.t,b);d.bad=this.clash(d.t,b);d.t.classList.toggle('bad',d.bad)},true);
  const up=e=>{if(!d||e.pointerId!==d.id)return;stop(e);d.t.classList.remove('bad');if(d.bad){const L=this.all[this.key],o=JSON.parse(d.saved);if(o)L[d.t.id]=o;else delete L[d.t.id];this.apply();this.say('Something is already there, so it went back.')}else if(d.moved)this.say('Moved.');d=null};document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
  $('ly-less').onclick=()=>this.size(-1);$('ly-more').onclick=()=>this.size(1);$('ly-reset').onclick=()=>{delete this.all[this.key];this.pick(null);this.apply();this.say('Back to the standard layout.')};$('ly-ok').onclick=()=>this.close(true);$('ly-no').onclick=()=>this.close(false)}
}

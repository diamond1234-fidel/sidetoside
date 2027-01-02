// The gear selector: Park, Reverse, Neutral, Drive and Sport. Which of them a car has follows the real one.
const STICK=new Set('f1 f40 carreragt countach murcielago eb110 959 r34 supra4 yaris typer wrx mx5 viper'.split(' ')),PADDLE=new Set('enzo lfa huayra valkyrie bolide'.split(' '));
export const NAMES={P:'Park',R:'Reverse',N:'Neutral',D:'Drive',S:'Sport'};
export const has=(real,mode)=>mode!=='auto'||STICK.has(real)?['R','N','D']:PADDLE.has(real)?['R','N','D','S']:['P','R','N','D','S'];
// Can it go in now? Gives the reason when it can not
export function refuse(c,g){const v=Math.abs(c.local[2]);return g==='P'&&v>1?'Stop first, then Park':g==='R'&&c.local[2]>3?'Slow down first, then Reverse':(g==='D'||g==='S')&&c.local[2]<-3?'Stop first, then Drive':''}
export function select(c,g){const b=c.box,was=c.sel||'D';c.sel=g;b.sport=g==='S';
 if(g==='R'){b.next=null;b.gear=-1;b.eng=0;b.wait=.3}else if(g==='N'||g==='P'){b.next=null;b.gear=0;b.eng=0}
 else if(was!=='D'&&was!=='S'||b.gear<1){b.next=null;b.gear=1;b.eng=0;b.wait=.35;const v=Math.max(0,c.local[2]);while(b.gear<b.gears.length&&v/b.Rw*b.ratio*30/Math.PI>c.engine.redline*.72)b.gear++}}
// What the screen shows
export function shown(c){const b=c.box,s=c.sel||'D';if(b.mode!=='auto')return b.gear<0?'R':b.gear||'N';return s==='P'||s==='N'||s==='R'?s:b.gear<0?'R':s+(b.gear||1)}
export class Selector{
 constructor(el,api){this.el=el;this.api=api;el.addEventListener('click',e=>{const b=e.target.closest('button');if(b){this.pick(b.dataset.g);this.open(false)}})}
 list(){const c=this.api.car();return has(this.api.real(),c.box.mode)}
 open(on=this.el.hidden){if(on)this.draw();this.el.hidden=!on;clearTimeout(this.t);if(on)this.t=setTimeout(()=>{this.el.hidden=true},6000)}
 draw(){const c=this.api.car(),now=c.box.mode!=='auto'?(c.box.gear<0?'R':c.box.gear?'D':'N'):c.sel||'D';this.el.replaceChildren(...this.list().map(g=>{const b=document.createElement('button');b.type='button';b.dataset.g=g;b.setAttribute('aria-pressed',g===now);b.innerHTML='<span></span><small></small>';b.firstChild.textContent=g;b.lastChild.textContent=NAMES[g];return b}))}
 pick(g){const c=this.api.car();if(!this.list().includes(g))return;if(this.api.waiting()&&g!=='D'&&g!=='S'){this.api.say('You can change that after the start');return}
  const no=refuse(c,g);if(no){this.api.say(no);return}if(c.box.mode!=='auto'){c.box.next=null;c.box.gear=g==='R'?-1:g==='N'?0:1;c.sel='D'}else select(c,g);this.api.say(NAMES[g]);if(!this.el.hidden)this.draw()}
 step(d){const L=this.list(),i=L.indexOf(this.api.car().sel||'D');const g=L[i+d];if(g)this.pick(g)}}

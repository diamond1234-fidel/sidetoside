// Small reasons to enjoy one more race: levels, the next thing to beat, and cheeky lines. All free, nothing is ever taken away.
import{VERSION}from'./version.js';
const need=l=>120+(l-1)*45;
export function level(xp){let l=1,x=Math.max(0,xp|0);while(x>=need(l)&&l<999){x-=need(l);l++}return{l,x,of:need(l)}}
const RANK=[[1,'New driver'],[3,'Street racer'],[6,'Corner hunter'],[10,'Road star'],[15,'Track boss'],[22,'Speed legend'],[30,'Living myth']];
export const rank=l=>RANK.filter(r=>r[0]<=l).pop()[1];
// Losing is worth something too
export const worth=x=>x.dnf?10:Math.round(35+(x.n>1?Math.max(0,(x.n-x.place)/(x.n-1))*45:10)+(x.place===1&&x.n>1?20:0)+Math.min(30,(x.style||0)/120)+Math.min(20,(x.stunt||0)/200)+Math.min(15,x.drift||0));
const any=L=>L[Math.random()*L.length|0],gap=s=>s<10?s.toFixed(1)+' s':Math.round(s)+' s';
const began=Date.now();
export const long=()=>Date.now()-began>75*6e4;
// o: {many,place,n,ahead:{name,by},behind:{name,by},best,rec,dnf,secret}
export function line(o){
 if(long())return'You have been racing for over an hour. Stretch your legs, the road will still be here.';
 if(o.dnf)return any(['That one does not count. Nobody saw it.','Even the best drivers have parked in a wall.']);
 if(!o.many)return o.rec?any(['New best time. Please do not try to beat it, it is far too good.','That was your best. Better stop now while you are ahead.']):any(['Good enough. No need to try for a faster one.','You could stop here. Your best time would like that.']);
 if(o.place===1)return o.behind&&o.behind.by<1.5?`${o.behind.name} was only ${gap(o.behind.by)} behind. Best not to give a rematch.`:any(['Careful. Keep winning and your friends will stop inviting you.','Too easy. Do not turn the rivals up, you might have to work for it.','You won. A wise person would stop here.']);
 if(o.ahead)return o.ahead.by<1.5?`${gap(o.ahead.by)}. That is all ${o.ahead.name} had on you. Most people would leave it there.`:any([`${o.ahead.name} is hoping you do not press Race again.`,`${o.ahead.name} says ${gap(o.ahead.by)} is too much to catch up.`]);
 return any(['You can stop now. The others would like that.','Do not press Race again. You might win.'])}
export const menuLine=()=>any(['Do not press Race. You will only want another one.','Just one race. That is what they all say.','Warning: your friends may be faster than you.','Nobody has to know how the last race went.']);
export const shareLine=(t,road,name)=>t?`${name||'I'} did ${road} in ${t}. Do not open this if you hate losing.`:any([`Do not open this if you hate losing. ${road}, you against me.`,`I would not race me on ${road}. But you can try.`]);
// A dare in a link: road, laps or length, time in thousandths, name
export const pack=d=>[d.road,d.size,Math.round(d.t*1000),encodeURIComponent(d.name||'')].join('~');
export function unpack(s,roads){const p=String(s||'').split('~');if(p.length<3||!roads.includes(p[0]))return null;const size=+p[1],t=+p[2]/1000;let name='';try{name=decodeURIComponent(p[3]||'')}catch(e){}name=name.replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14)||'A friend';return Number.isFinite(size)&&t>3&&t<36000?{road:p[0],size,t,name}:null}
export function bar(el,xp,gain=0,was=0){const a=level(was),b=level(xp),up=b.l>a.l;el.innerHTML='<span><b></b><em style="font-style:normal"></em></span><i><u></u></i>';el.querySelector('b').textContent=up?`Level ${b.l}! ${rank(b.l)}`:`Level ${b.l} · ${rank(b.l)}`;el.querySelector('b').className=up?'up':'';el.querySelector('em').textContent=gain?`+${gain} XP`:`${b.of-b.x} XP to go`;const u=el.querySelector('u');u.style.transform=`scaleX(${gain&&!up?a.x/a.of:gain?0:b.x/b.of})`;if(gain)requestAnimationFrame(()=>requestAnimationFrame(()=>{u.style.transform=`scaleX(${b.x/b.of})`}))}

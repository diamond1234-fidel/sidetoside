// The room's scoreboard. The host keeps it and sends it to everyone.
import{verdict,fmt,metres}from'./race.js';
const N=x=>Number.isFinite(x)?x:null;
export const blank=()=>({wins:{},races:[]});
export function record(b,race){ // race: {track,length,laps,names:[a,b],r:[a,b]}. A result of {dnf:true} means that player left
 const[a,c]=race.r,both=a.dnf&&c.dnf,v=both?0:a.dnf?-1:c.dnf?1:verdict(race.track,a,c),w=v>0?0:v<0?1:null;for(const n of race.names)b.wins[n]=b.wins[n]||0;if(w!==null)b.wins[race.names[w]]++;
 b.races.unshift({track:race.track,length:race.length,laps:race.laps,names:race.names,w,t:race.r.map(x=>x.dnf?null:race.track==='drag'?x.et:x.total),x:race.r.map(x=>x.dnf?'left':x.foul?'false start':'')});b.races.length=Math.min(b.races.length,12);const k=Object.keys(b.wins);if(k.length>12)for(const n of k.slice(0,k.length-12))delete b.wins[n];return b}
// Check a scoreboard that arrived from another device
export function clean(b){const T=s=>String(s).replace(/[\u0000-\u001f]/g,'').slice(0,16),o=blank();if(!b||typeof b!=='object')return o;for(const[k,v]of Object.entries(b.wins||{}).slice(0,12))if(Number.isFinite(v))o.wins[T(k)]=Math.max(0,Math.min(9999,v|0));for(const r of(Array.isArray(b.races)?b.races:[]).slice(0,12))if(r&&Array.isArray(r.names)&&Array.isArray(r.t)&&Array.isArray(r.x))o.races.push({track:r.track==='circuit'?'circuit':'drag',length:N(r.length)||402,laps:N(r.laps)||1,names:[T(r.names[0]),T(r.names[1])],w:r.w===0||r.w===1?r.w:null,t:[N(r.t[0]),N(r.t[1])],x:[T(r.x[0]||''),T(r.x[1]||'')]});return o}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export function draw(box,b,names=[]){box.innerHTML='';const all={...b.wins};for(const n of names)if(n&&!(n in all))all[n]=0;const L=Object.entries(all).sort((x,y)=>y[1]-x[1]);if(!L.length){box.append(el('p','k','No races yet.'));return}const t=el('div','wins');L.forEach(([n,w])=>{const r=el('div');r.append(el('span','',n),el('b','',w));t.append(r)});box.append(t);
 if(b.races.length){const h=el('div','hist');for(const r of b.races){const d=el('div');d.append(el('small','',r.track==='drag'?metres(r.length):r.laps+(r.laps===1?' lap':' laps')));r.names.forEach((n,i)=>d.append(el('span',r.w===i?'won':'',`${n} ${r.x[i]||(r.t[i]==null?'–':r.track==='drag'?r.t[i].toFixed(3):fmt(r.t[i]))}`)));h.append(d)}box.append(h)}}

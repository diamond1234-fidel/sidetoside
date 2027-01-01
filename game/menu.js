// The menu: four places, each with a few tiles that show what is chosen now. A tile opens one page, and every page has the same way back.
// Settings can be searched, and the search also finds things that live elsewhere.
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span>';
export class Menu{
 // tabs: {box id: [tile]}. A tile: {page, name, now(), show(), flip()}. finds: [[words shown, where, words to look for, page or function]]
 constructor({tabs,finds,opened,changed}){this.tabs=tabs;this.finds=finds;this.opened=opened;this.changed=changed;this.k='race';this.page=null;
  for(const p of document.querySelectorAll('.pg')){const h=el('div','ph'),b=el('button');b.type='button';b.innerHTML=BACK;b.onclick=()=>this.back();h.append(b,el('h2','',p.dataset.title));p.prepend(h)}
  for(const b of $('mtabs').children)b.onclick=()=>this.tab(b.dataset.m);
  $('find').oninput=()=>this.look();$('find').onkeydown=e=>{if(e.key==='Enter')$('found').querySelector('button')?.click();e.stopPropagation()}}
 tab(k){this.k=k;for(const b of $('mtabs').children){const on=b.dataset.m===k;b.setAttribute('aria-selected',on);$('mp-'+b.dataset.m).hidden=!on}this.home()}
 home(){this.page=null;for(const p of document.querySelectorAll('.pg'))p.hidden=true;for(const h of document.querySelectorAll('.home'))h.hidden=false;$('mbody').scrollTop=this.was||0;this.was=0;this.changed()}
 back(){const p=this.page;this.home();document.querySelector(`[data-page="${p}"]`)?.focus({preventScroll:true})}
 open(id,hit){const p=$('pg-'+id);if(!p)return;const sec=p.closest('section'),k=sec.id.slice(3);if(k!==this.k)this.tab(k);this.was=$('mbody').scrollTop;this.page=id;for(const q of document.querySelectorAll('.pg'))q.hidden=q!==p;sec.querySelector('.home').hidden=true;$('mbody').scrollTop=0;this.opened(id);this.changed();
  if(hit){const e=$(hit);if(e){e.scrollIntoView({block:'center'});e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}}}
 draw(){for(const id in this.tabs){const box=$(id),L=this.tabs[id].filter(t=>!t.show||t.show()),row=box.classList.contains('list');if(box.dataset.k!==L.map(t=>t.name).join()){box.dataset.k=L.map(t=>t.name).join();box.replaceChildren(...L.map(t=>{const b=el('button');b.type='button';if(t.flip){b.className='flip';b.setAttribute('role','switch');const s=el('span');s.append(el('small','',t.name),el('b'));b.append(s);b.onclick=()=>t.flip()}else{if(row)b.append(el('b','',t.name),el('small'));else b.append(el('small','',t.name),el('b'));if(t.page)b.dataset.page=t.page;b.onclick=()=>t.go?t.go():this.open(t.page)}return b}))}
   L.forEach((t,i)=>{const b=box.children[i],v=t.now?t.now():'';if(t.flip){b.setAttribute('aria-checked',!!t.on());b.querySelector('b').textContent=t.on()?'On':'Off'}else b.querySelector(row?'small':'b').textContent=v;b.disabled=!!t.off?.()})}}
 look(){const q=$('find').value.trim().toLowerCase(),box=$('found');box.hidden=!q;$('t-options').hidden=!!q;if(!q)return;const W=q.split(/\s+/),hits=this.finds.filter(([n,w,k])=>W.every(x=>(n+' '+w+' '+k).toLowerCase().includes(x))).slice(0,8);
  box.replaceChildren(...hits.map(([n,w,,go,at])=>{const b=el('button');b.type='button';b.append(el('b','',n),el('small','',w));b.onclick=()=>{$('find').value='';this.look();typeof go==='function'?go():this.open(go,at)};return b}))}
}

// The game as an app: it opens with no internet, and it can sit on the Home Screen or the desktop like any other app.
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,macSafari=!ios&&/Mac/.test(ua)&&/Safari/.test(ua)&&!/Chrom|Edg|Firefox/.test(ua);
export const installed=()=>!!navigator.standalone||['standalone','fullscreen','minimal-ui'].some(m=>matchMedia(`(display-mode:${m})`).matches)&&!document.fullscreenElement;
let ask=null,told=()=>{};addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;told()});addEventListener('appinstalled',()=>{ask=null;told()});
// 'ask': the browser can do it now. 'steps': the person does it from a menu. '': not here
export const canInstall=()=>installed()?'':ask?'ask':ios||macSafari?'steps':'';
export const onInstall=f=>{told=f};
export const steps=()=>ios?'Tap the Share button, then “Add to Home Screen”, then “Add”.':'In the menu at the top, open File, then “Add to Dock”.';
export async function install(){if(!ask)return steps();const a=ask;ask=null;a.prompt();const r=await a.userChoice.catch(()=>null);told();return r?.outcome==='accepted'?'Done! Look for Side by Side with your other apps.':''}
// Is there a newer version on the website? version.json is never kept on the device, so this is always the truth. news(v) is called once for each new one
const MINE=()=>self.SBS_FILES?.v||'';let seen='',reg=null;
export async function look(news){if(navigator.onLine===false)return null;try{const r=await fetch('./version.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(8000)});if(!r.ok)return null;const j=await r.json();if(typeof j?.mark!=='string'||!MINE()||j.mark===MINE())return null;const v=String(j.version||'').slice(0,12);if(seen!==j.mark){seen=j.mark;news(v)}return v}catch(e){return null}}
export function watch(news){const f=()=>{if(!document.hidden)look(news)};setTimeout(f,4000);setInterval(f,120000);document.addEventListener('visibilitychange',()=>setTimeout(f,500))}
// Change over to it now. Whatever happens, the page starts again with the new files
let going=false;export async function update(){if(going)return;going=true;const again=()=>location.reload();setTimeout(async()=>{try{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()}catch(e){}again()},25000);
 if(!reg){try{for(const n of['index.html','files.js','game/main.js'])await fetch('./'+n,{cache:'reload'})}catch(e){}again();return}
 navigator.serviceWorker.addEventListener('controllerchange',again);const go=w=>{if(w.state==='installed')w.postMessage('go');else w.addEventListener('statechange',()=>{if(w.state==='installed')w.postMessage('go')})};try{await reg.update()}catch(e){}const w=reg.waiting||reg.installing;if(w)go(w);else reg.addEventListener('updatefound',()=>go(reg.installing))}
// Keep the files. A new version is fetched in the background and takes over when nobody is racing. idle(): true if the page may start again
export async function keep(idle){if(!('serviceWorker'in navigator)||!self.isSecureContext)return false;try{const had=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});reg=r;let on=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(on)location.reload()});
  const swap=()=>{if(!r.waiting||on)return;if(had&&!idle()){setTimeout(swap,4000);return}if(had)on=true;r.waiting.postMessage('go')};
  r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')swap()})});swap();
  let asked=Date.now();const look=()=>r.update().catch(()=>{});if(had)look();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-asked>6e5){asked=Date.now();look()}});
  navigator.storage?.persist?.().catch(()=>{});await Promise.race([navigator.serviceWorker.ready,new Promise(f=>setTimeout(f,60000))]);return!!r.active}catch(e){return false}}

// The game as an app: it opens with no internet, and it can sit on the Home Screen or the desktop like any other app.
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,macSafari=!ios&&/Mac/.test(ua)&&/Safari/.test(ua)&&!/Chrom|Edg|Firefox/.test(ua);
export const installed=()=>!!navigator.standalone||['standalone','fullscreen','minimal-ui'].some(m=>matchMedia(`(display-mode:${m})`).matches)&&!document.fullscreenElement;
let ask=null,told=()=>{};addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;told()});addEventListener('appinstalled',()=>{ask=null;told()});
// 'ask': the browser can do it now. 'steps': the person does it from a menu. '': not here
export const canInstall=()=>installed()?'':ask?'ask':ios||macSafari?'steps':'';
export const onInstall=f=>{told=f};
export const steps=()=>ios?'Tap the Share button, then “Add to Home Screen”, then “Add”.':'In the menu at the top, open File, then “Add to Dock”.';
export async function install(){if(!ask)return steps();const a=ask;ask=null;a.prompt();const r=await a.userChoice.catch(()=>null);told();return r?.outcome==='accepted'?'Done! Look for Side by Side with your other apps.':''}
// Keep the files. A new version is fetched in the background and takes over when nobody is racing. idle(): true if the page may start again
export async function keep(idle){if(!('serviceWorker'in navigator)||!self.isSecureContext)return false;try{const had=!!navigator.serviceWorker.controller,r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});let on=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(on)location.reload()});
  const swap=()=>{if(!r.waiting||on)return;if(had&&!idle()){setTimeout(swap,4000);return}if(had)on=true;r.waiting.postMessage('go')};
  r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')swap()})});swap();
  let asked=Date.now();const look=()=>r.update().catch(()=>{});if(had)look();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-asked>6e5){asked=Date.now();look()}});
  navigator.storage?.persist?.().catch(()=>{});await Promise.race([navigator.serviceWorker.ready,new Promise(f=>setTimeout(f,60000))]);return!!r.active}catch(e){return false}}

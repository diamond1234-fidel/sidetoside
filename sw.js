// Opens the game with no internet. Everything small is saved the first time; the big scenery files are saved as they arrive (game/store.js).
// files.js lists every file with the mark of its contents, so a version is always complete and never mixed with another one.
importScripts('files.js');
const BOX='sbs-files',F=self.SBS_FILES.files,HOME=new URL('./',location.href).href,key=n=>HOME+'_/'+(F[n]||'free')+'/'+n,small=Object.keys(F).filter(n=>!/^(real\/(surface|models)|cars)\//.test(n));
const mark=async d=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',d))].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('');
// config.js may be edited by whoever hosts the game, so it is never compared
async function bring(n,how){const r=await fetch(n==='index.html'?HOME:HOME+n,how);if(!r.ok)throw Error(n);const d=await r.arrayBuffer(),q=new Response(d,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}});if(n==='config.js'||await mark(d)===F[n])await(await caches.open(BOX)).put(key(n),q.clone());else if(how)throw Error('Another version of '+n);return q}
self.addEventListener('install',e=>e.waitUntil((async()=>{const b=await caches.open(BOX),L=[];for(const n of small)if(n==='config.js'||!await b.match(key(n)))L.push(n);await Promise.all([0,1,2,3,4,5].map(async()=>{while(L.length)await bring(L.shift(),{cache:'no-cache'})}))})()));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{const b=await caches.open(BOX),on=new Set(Object.keys(F).map(key));for(const q of await b.keys())if(!on.has(q.url))await b.delete(q);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(HOME)||q.headers.has('range'))return;let n=q.url.slice(HOME.length).split(/[?#]/)[0];if(n==='')n='index.html';if(!F[n])return;
 e.respondWith((async()=>{const b=await caches.open(BOX);if(n==='config.js'){const t=new AbortController(),c=setTimeout(()=>t.abort(),2500);try{return await bring(n,{signal:t.signal,cache:'no-cache'})}catch(x){const r=await b.match(key(n));if(r)return r}finally{clearTimeout(c)}return fetch(q)}
  return await b.match(key(n))||bring(n)})())});

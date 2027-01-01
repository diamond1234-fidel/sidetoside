// The big files are kept on the device under the mark of their contents (see files.js). A new version of the game then only fetches what changed,
// and everything here works with no internet. Where a browser has no such store, files come from the website as usual.
const BOX='sbs-files',F=()=>self.SBS_FILES?.files||{},busy=new Map();
const home=new URL('../',import.meta.url).href,nameOf=u=>new URL(u,location.href).href.split(/[?#]/)[0].replace(home,''),keyOf=n=>F()[n]&&home+'_/'+F()[n]+'/'+n;
const box=async()=>{try{return self.caches?await caches.open(BOX):null}catch(e){return null}};
export async function has(u){const k=keyOf(nameOf(u)),b=k&&await box();return!!(b&&await b.match(k))}
async function bring(u,prio){const n=nameOf(u),k=keyOf(n),b=k&&await box();if(b){const r=await b.match(k).catch(()=>null);if(r)return r}
 const r=await fetch(u,prio?{priority:prio}:undefined);if(!r.ok)return r;const d=await r.arrayBuffer(),H={headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}};
 if(b&&await same(d,F()[n]))await b.put(k,new Response(d,H)).catch(()=>{});return new Response(d,H)}
// Only kept if it is the very file this version expects
const same=async(d,h)=>{try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',d))].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('')===h}catch(e){return false}};
// The same file asked for twice at once is fetched once
export function grab(u,prio){const n=nameOf(u);let j=busy.get(n);if(!j){j=bring(u,prio).finally(()=>busy.delete(n));busy.set(n,j)}return j.then(r=>r.clone())}

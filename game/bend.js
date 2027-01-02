// Asks bend-worker.js to bend a body. One job at a time for each car: while one is being worked out, only the newest wish is remembered
let W=null,no=0,made=new Map(),names=0;const jobs=new Map();
function worker(){if(W!==null)return W;try{W=new Worker(new URL('./bend-worker.js',import.meta.url));W.onmessage=({data:r})=>{const s=jobs.get(r.job);jobs.delete(r.job);if(!s)return;const o=s.owner;o.busy=false;if(r.p&&s.n===o.n)s.done(r);const next=o.next;o.next=null;if(next)next()};W.onerror=()=>{W=false;jobs.clear()}}catch(e){W=false}return W}
// Tell it about a body, once. K: where the crash structure stands before any crash, in the body's own measures
export function learn(of,make){let k=made.get(of);if(k)return k;if(!worker())return null;k='m'+ ++names;made.set(of,k);W.postMessage({model:k,...make()});return k}
export function forget(of){const k=made.get(of);if(k){made.delete(of);W&&W.postMessage({drop:k})}}
// owner: anything that stands for this one car's body. done({p,n,f,lamp}) comes a moment later, unless it was called off
export function bend(owner,key,D,done,give){if(!worker())return false;const o=owner.bender||(owner.bender={busy:false,n:0,next:null}),go=()=>{const n=++o.n,job=++no;o.busy=true;jobs.set(job,{owner:o,n,done});const g=give?.();W.postMessage({job,key,D,give:g},g?g.map(a=>a.buffer):[])};if(o.busy)o.next=go;else go();return true}
export function callOff(owner){const o=owner.bender;if(o){o.n++;o.next=null}}

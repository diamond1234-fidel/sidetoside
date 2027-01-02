// Fetches the realistic road's files quietly as soon as the game is open, so that choosing that road later starts at once, also with no internet.
// It waits while somebody is driving, and while the road itself is being loaded.
import{grab,has}from'./store.js';
const first=['engine.js','strip.js',...['bosco.bin','onda.bin','treeline.webp','botany.webp','chip.webp','beads.webp','slate.webp','groves.webp','schist.webp','tramonto.webp','fields.webp','bark.webp','aretes.webp','luce.webp','weather.webp'].map(f=>'surface/'+f),'models/pass.bin',...[0,1,2,3,4,5].map(i=>`models/${i}-lite.car`)];
// Strada's own road: its villages, bridges, tunnels and the rest
const passo=['passo.js',...['villages','bridges','lago','promontorio','tunnels','funivia','stella','forte','ali','porto','ivy','rami','cascata','osservatorio','sottobosco','falesia','pietra','argine','crinale','riva'].map(f=>`models/${f}.bin`),...['villages','bridges','tunnels','stella','forte','relief'].map(f=>`surface/${f}.webp`)].map(f=>'./real/'+f);
export const filesFor=k=>[...first,...[0,1,2].map(i=>`models/${i}${k}.car`)].map(f=>'./real/'+f).concat('./cars/chiron.car','./cars/jesko.car','./cars/jeskoattack.car','./sound/menu.mp3','./sound/race.mp3',...passo);
const rest=ms=>new Promise(r=>setTimeout(r,ms));
// kind: '' for the finest cars, 'm' for the lighter ones. busy(): true while it should wait. tell(0 to 1). Resolves true when all of it is here
export async function ahead({kind,busy,tell}){const all=filesFor(kind),L=[];for(const f of all)if(!await has(f))L.push(f);if(!L.length)return true;if(navigator.connection?.saveData)return false;
 let done=all.length-L.length;tell(done/all.length);
 const one=async()=>{while(L.length){const f=L.shift();for(let n=0;;n++){while(busy()||navigator.onLine===false)await rest(1500);try{const r=await grab(f,'low');if(!r.ok)throw 0;break}catch(e){if(n>6)return false;await rest(1500*2**n)}}tell(++done/all.length)}return true};
 return(await Promise.all([one(),one()])).every(Boolean)}

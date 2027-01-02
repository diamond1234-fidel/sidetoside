// Coins, the shop, horns, emojis, the daily challenge and the bosses' big mouths. Nothing here changes how a car drives.
import{T}from'./kit.js';
export const HORNS=[['Beep',0],['Truck',150],['Duck',100],['Clown',150],['Tune',250],['Trumpets',400]];
export const SMOKE=[['White','',0],['Pink','#ff6fb5',100],['Blue','#58b6ff',100],['Green','#6be36b',100],['Gold','#ffc93a',250],['Rainbow','*',500]];
export const TOPS=[['Nothing',0],['Flag',120],['Cone',80],['Shark fin',200],['Halo',300],['Crown',600]];
export const EMOJI=['😂','🔥','👋','😡','👍','😱'];
const n1=(t,i,L)=>{const n=parseInt(String(t||'')[i]||'0',36);return n>=0&&n<L.length?n:0};
// What a car wears, as three letters: horn, tyre smoke, roof
export const readGear=t=>({h:n1(t,0,HORNS),s:n1(t,1,SMOKE),t:n1(t,2,TOPS)}),packGear=o=>[o.h,o.s,o.t].map(x=>(x|0).toString(36)).join('');
export const smokeOf=(g,t)=>{const c=SMOKE[readGear(g).s][1];return c==='*'?`hsl(${Math.floor(t/6)%360},90%,68%)`:c};
let G=null;const geo=()=>G||(G={crown:(()=>{const s=new T.Shape(),n=5,w=.62;s.moveTo(-w/2,0);for(let i=0;i<n;i++){const x=-w/2+w*i/(n-1);s.lineTo(x,.34);if(i<n-1)s.lineTo(x+w/(n-1)/2,.17)}s.lineTo(w/2,0);return new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false})})(),gold:new T.MeshStandardMaterial({color:'#ffc21a',metalness:.7,roughness:.25,emissive:'#5a3c00',side:T.DoubleSide}),orange:new T.MeshStandardMaterial({color:'#ff6a1a',roughness:.6}),white:new T.MeshStandardMaterial({color:'#ffffff',roughness:.6,side:T.DoubleSide}),grey:new T.MeshStandardMaterial({color:'#5c6b7d',roughness:.45}),halo:new T.MeshBasicMaterial({color:'#fff2a0'}),green:new T.MeshStandardMaterial({color:'#16a34a',roughness:.7,side:T.DoubleSide})});
// Something fun on the roof
export function topper(kind,spec){const g=new T.Group(),q=geo(),add=(a,m,x=0,y=0,z=0)=>{const o=new T.Mesh(a,m);o.position.set(x,y,z);g.add(o);return o};
 if(kind===1){add(new T.CylinderGeometry(.015,.015,.8,6),q.grey,0,.4,0);for(const[i,m]of[[0,q.green],[1,q.white],[2,q.green]])add(new T.PlaneGeometry(.17,.34),m,0,.6,-.1-.17*i).rotation.y=Math.PI/2}
 else if(kind===2){add(new T.CylinderGeometry(.03,.19,.5,14),q.orange,0,.27,0);add(new T.CylinderGeometry(.1,.135,.12,14),q.white,0,.27,0);add(new T.BoxGeometry(.46,.04,.46),q.orange,0,.02,0)}
 else if(kind===3){const s=new T.Shape();s.moveTo(.45,0);s.quadraticCurveTo(.1,.18,-.28,.55);s.quadraticCurveTo(-.2,.2,-.35,0);const o=add(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),q.grey,.025,0,0);o.rotation.y=-Math.PI/2}
 else if(kind===4){add(new T.TorusGeometry(.3,.035,8,28),q.halo,0,.42,0).rotation.x=Math.PI/2}
 else if(kind===5){for(let i=0;i<6;i++){const a=i/6*Math.PI*2,o=add(new T.ConeGeometry(.08,.3,4),q.gold,Math.sin(a)*.24,.24,Math.cos(a)*.24)}add(new T.CylinderGeometry(.29,.27,.16,18,1,true),q.gold,0,.08,0)}
 g.position.set(0,(spec.size?.H||1.2)+(spec.size?.y0||.15)-.03,-.12);return g}
const signs={};export function bubble(e){if(!signs[e]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='92px "Apple Color Emoji","Noto Color Emoji",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,70);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;signs[e]=new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false,fog:false})}const s=new T.Sprite(signs[e]);s.scale.set(1.5,1.5,1);s.renderOrder=9;return s}
// Horn sounds: [wave, note, start, length, slide to]
export const TOOTS=[[['square',415,0,.32],['square',523,0,.32]],[['sawtooth',147,0,.9],['sawtooth',185,0,.9],['sawtooth',220,0,.9]],[['sawtooth',620,0,.13,330],['sawtooth',600,.2,.16,300]],[['square',300,0,.12,520],['square',520,.14,.2,260]],[['square',523,0,.13],['square',659,.14,.13],['square',784,.28,.13],['square',1047,.42,.3]],[['sawtooth',392,0,.14],['sawtooth',392,.16,.08],['sawtooth',392,.26,.08],['sawtooth',523,.36,.45],['sawtooth',659,.36,.45]]];
// ---- The daily challenge: the same one for everybody on the same day
export const DAILY=[
 {t:'Win a Knockout',s:{kind:'ko',rivals:4},ok:x=>x.md==='ko'&&x.place===1&&x.n>2},
 {t:'Score 3,000 points in a Drift battle',s:{kind:'drift',rivals:4},ok:x=>x.md==='drift'&&x.score>=3000},
 {t:'Escape the police, or catch 2 cars',s:{kind:'cops',rivals:7},ok:x=>x.md==='cops'&&(x.free||x.caught>=2)},
 {t:'Finish in the top 3 against 5 cars',s:{kind:'race',rivals:5},ok:x=>x.md==='race'&&x.place<=3&&x.n>=6},
 {t:'Win a race at Copper Bay',s:{kind:'race',track:'circuit',rivals:4},ok:x=>x.md==='race'&&x.track==='circuit'&&x.place===1&&x.n>2},
 {t:'Win on the drag strip',s:{kind:'race',track:'drag',rivals:4},ok:x=>x.track==='drag'&&x.place===1&&x.n>2},
 {t:'Drift for 15 seconds in one race',s:{kind:'race',track:'city',rivals:4},ok:x=>x.drift>=15},
 {t:'Finish a race in traffic with no big crash',s:{kind:'race',track:'city',rivals:4,traffic:'one'},ok:x=>x.md==='race'&&x.traffic&&!x.crash},
 {t:'Reach 300 km/h in a race',s:{kind:'race',track:'drag',rivals:4},ok:x=>x.top>=300&&!x.secret},
 {t:'Win a race with power-ups on',s:{kind:'race',track:'city',rivals:4,power:true},ok:x=>x.md==='race'&&x.power&&x.place===1&&x.n>2}];
export const today=(d=new Date())=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
export const daily=n=>DAILY[(Math.imul(n,2654435761)>>>8)%DAILY.length];
export const PRIZE=100;
export function earned(x){if(x.dnf||x.place===undefined)return 0;let c=x.n>1?20:10;if(x.n>1)c+=[30,20,10][x.place-1]||0;if(x.md==='drift')c+=Math.min(40,Math.floor(x.score/250));if(x.md==='cops')c+=x.free?20:Math.min(4,x.caught)*10;if(x.champion)c+=60;c+=Math.min(15,Math.floor((x.stunt||0)/250))+Math.min(25,Math.floor((x.style||0)/200));return c}
// ---- Bosses. Each road has its own, and they like to talk
export const BOSS={forest:['Ranger Rosso',['Welcome to my woods!','The trees are clapping for me!','Mind the lake!','Ouch! Poor tree!','Nobody knows this road like me!','You drive like the wind!']],city:['Neon Nina',['My city, my rules!','Bye bye, slow coach!','Hey! That was MY lane!','Did you just park in a wall?','Too easy. Next!','Okay... you got lucky!']],bend:['Captain Curve',['One corner. One winner. Me!','See you round the bend!','Come back here!','That is not how you turn!','The Captain never loses!','You... turned better than me?!']],ten:['Old Man Mile',['I was racing before you were born!','Too slow, youngster!','Oh, my poor back! Come back!','Hah! In my day we used brakes!','Experience wins again!','Well driven, young one.']],drag:['Miss Rocket',['Blink and you will miss me!','Whoosh! That was me!','How did you do that?!','It is a STRAIGHT road!','Still the fastest!','Rematch! Right now!']],circuit:['Salty Sam',['Ahoy! Ready to lose?','Eat my sea spray!','Man overboard! Come back!','Shipwrecked already?','Captain of the bay, that is me!','Shiver me tyres! You beat me!']],lagos:['Mama Turbo',['Oya, let us see who is the boss!','My friend, shift one side!','Ehn?! You pass me?!','Chai! See this driver!','I told you! Mama always wins!','Okay o, today is your day!']],peak:['Snow Fox',['The mountain eats beginners!','Too slow for thin air!','You will not reach the top first!','Mind the rocks! Haha!','King of the mountain!','The mountain likes you...']],beach:['Sunny Dee',['Last one there buys ice cream!','Catch you later, crab!','Hey, no fair!','You got sand in your eyes?','I will take the big ice cream!','Fine. One ice cream for you.']]};
export const BOSSES=Object.values(BOSS).map(b=>b[0]);

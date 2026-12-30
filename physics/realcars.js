// Published figures of real cars, driven on this game's own bodies. Nothing here describes how those cars look.
// Power, torque, weight, 0-100 km/h and top speed come from the makers or, where they publish none, from tests and press.
// Stopping distance, grip off the line and cornering character are estimates for each kind of car.
import{RAD,clamp}from'./math.js';import{CARS}from'./presets.js';import{CAL}from'./realcal.js';
// id, name, PS, Nm, kg, drive, engine (t turbo, n naturally aspirated, s supercharged, h petrol-electric, e electric), redline, gears,
// 0-100 s, top km/h, flags (L limited, C claimed but not proven, E partly estimated), body, cylinders, 100-0 m, wheelspin 0-1, downforce, carbon brakes, character
const L=[
['chiron','Bugatti Chiron',1500,1600,1996,'awd','t',6700,7,2.4,420,'L','track',16,32,.05,.12,1,'Launches clean with all four wheels. Heavy, so brake early for corners.'],
['pursport','Bugatti Chiron Pur Sport',1500,1600,1945,'awd','t',6900,7,2.3,350,'L','track',16,30.5,.05,.4,1,'Shorter gears and more downforce: quicker out of corners, lower top speed.'],
['chironss','Bugatti Chiron Super Sport',1600,1600,1995,'awd','t',7100,7,2.4,440,'L','track',16,32,.05,.1,1,'Built for long straights. Heavy in tight corners.'],
['chiron300','Bugatti Chiron 300+ record car',1600,1600,1978,'awd','t',7100,7,2.4,490,'','track',16,32.5,.05,.06,1,'The run past 490 km/h, one way. Needs many kilometres to get there.'],
['tourbillon','Bugatti Tourbillon',1800,1600,1995,'awd','h',9000,8,2.0,445,'LE','track',16,31,.05,.15,1,'Electric motors fill every gap, so it never stops pulling.'],
['veyronss','Bugatti Veyron Super Sport',1200,1500,1838,'awd','t',6500,7,2.5,431,'','track',16,33,.08,.1,1,'Strong launch, then real turbo lag. Feels its weight in corners.'],
['jesko','Koenigsegg Jesko Absolut',1600,1500,1390,'rwd','t',8500,9,2.6,531,'CE','track',8,29.5,1,.1,1,'Spins its rear tyres off the line, then hooks up once it is moving and keeps pulling.'],
['agerars','Koenigsegg Agera RS',1360,1371,1395,'rwd','t',8250,7,2.8,447,'','track',8,30,.9,.22,1,'Light, with huge power on two wheels. Feed the gas in below 150 km/h.'],
['regera','Koenigsegg Regera',1500,2000,1590,'rwd','d',8250,1,2.8,410,'C','track',8,31,.8,.18,1,'No gearbox: one long pull from start to top speed.'],
['gemera','Koenigsegg Gemera V8',2300,2750,1988,'awd','h',8500,9,1.9,400,'C','track',8,32,.3,.15,1,'Four seats and more power than almost anything. All four wheels work hard.'],
['venomf5','Hennessey Venom F5',1842,1617,1360,'rwd','t',8000,7,2.6,500,'C','track',8,30.5,1,.1,1,'The most power on two wheels here. Lights up its tyres well past 100 km/h.'],
['tuatara','SSC Tuatara',1774,1735,1247,'rwd','t',8800,7,2.5,475,'E','track',8,30,1,.12,1,'Very light and very hard to launch. Settles down with speed.'],
['nevera','Rimac Nevera',1941,2340,2300,'awd','e',16000,1,1.85,412,'','track',0,33,.05,.18,1,'Four motors, no wheelspin, instant push. Weight shows when braking.'],
['neverar','Rimac Nevera R',2136,2340,2280,'awd','e',16500,1,1.72,430,'E','track',0,32,.05,.4,1,'Sharper than the Nevera, with more downforce. Still heavy on its brakes.'],
['battista','Pininfarina Battista',1926,2340,2200,'awd','e',16000,1,1.86,350,'L','track',0,33,.05,.15,1,'Instant launch. Brake early: over two tonnes.'],
['yangwang','Yangwang U9 Xtreme',3042,1680,2480,'awd','e',28000,1,2.0,496,'E','track',0,33,.2,.2,1,'About 3,000 hp. Its weight makes it slow to turn and stop.'],
['revuelto','Lamborghini Revuelto',1015,1062,1970,'awd','h',9400,8,2.5,350,'','track',12,30.5,.1,.25,1,'Front motors pull it out of corners. Easy to launch.'],
['svj','Lamborghini Aventador SVJ',770,720,1700,'awd','n',8700,7,2.8,350,'','track',12,30,.1,.45,1,'Slow, hard gear shifts, big downforce. Pushes wide if you rush in.'],
['sto','Lamborghini Huracán STO',640,565,1480,'rwd','n',8500,7,3.0,310,'','track',10,29.5,.35,.6,1,'A track car: strong brakes and lots of grip in fast corners.'],
['performante','Lamborghini Huracán Performante',640,600,1530,'awd','n',8500,7,2.9,325,'','track',10,30.5,.08,.4,1,'All-wheel drive makes it friendly on the gas.'],
['temerario','Lamborghini Temerario',920,800,1860,'awd','h',10000,8,2.7,343,'','track',8,31,.1,.25,1,'Revs to 10,000. Motors hide the turbo lag.'],
['urusse','Lamborghini Urus SE',800,950,2505,'awd','h',6800,8,3.4,312,'','saloon',8,34,.05,0,1,'A 2.5 tonne SUV. Quick in a line, leans and runs wide in corners.'],
['f80','Ferrari F80',1200,850,1660,'awd','h',9000,8,2.15,350,'L','track',6,28,.1,.9,1,'Huge downforce: the faster the corner, the better it grips.'],
['sf90','Ferrari SF90 Stradale',1000,800,1700,'awd','h',8000,8,2.5,340,'','track',8,29.5,.1,.3,1,'Electric front wheels give a clean launch.'],
['laferrari','Ferrari LaFerrari',963,900,1430,'rwd','h',9250,7,2.95,350,'E','track',12,30,.6,.35,1,'All its power goes to the rear. Be gentle leaving slow corners.'],
['296','Ferrari 296 GTB',830,740,1600,'rwd','h',8500,8,2.9,330,'','track',6,29,.45,.3,1,'Short, quick to turn and strong on the brakes.'],
['12cil','Ferrari 12Cilindri',830,678,1700,'rwd','n',9500,8,2.9,340,'','coupe',12,31,.45,.12,1,'Front engine, rear drive. The tail moves early and gently.'],
['w1','McLaren W1',1275,1340,1500,'rwd','h',9200,8,2.7,350,'L','track',8,29,.9,.9,1,'Spins its tyres when slow, then downforce pins it to the road.'],
['speedtail','McLaren Speedtail',1070,1150,1570,'rwd','h',8500,7,3.0,403,'L','track',8,32,.7,.08,1,'Long and slippery. Made for straights, not tight corners.'],
['p1','McLaren P1',916,900,1490,'rwd','h',8500,7,2.8,350,'L','track',8,30,.75,.55,1,'Turbo punch on two wheels. Known for stepping out when cold.'],
['senna','McLaren Senna',800,800,1309,'rwd','t',8500,7,2.8,335,'','track',8,28.5,.5,.95,1,'Light with extreme downforce. Stops and corners better than it launches.'],
['750s','McLaren 750S',750,800,1389,'rwd','t',8500,7,2.8,332,'','track',8,29.5,.5,.25,1,'Light and playful, with some turbo lag.'],
['f1','McLaren F1',627,650,1138,'rwd','n',7500,6,3.2,386,'','track',12,37,.6,.02,0,'1990s: no carbon brakes, long stops, slow manual shifts. Needs respect.'],
['turbos','Porsche 911 Turbo S',711,800,1725,'awd','h',7500,8,2.5,322,'','coupe',6,30.5,.05,.15,1,'The easiest fast launch here. Rear weight helps it grip.'],
['gt3rs','Porsche 911 GT3 RS',525,465,1450,'rwd','n',9000,7,3.2,296,'','coupe',6,28.5,.15,1,1,'Less power, but the best brakes and corners of them all.'],
['gt2rs','Porsche 911 GT2 RS',700,750,1470,'rwd','t',7200,7,2.8,340,'L','coupe',6,29,.55,.55,1,'Turbo power with the engine behind the rear wheels. Lift mid-corner and the tail comes round.'],
['918','Porsche 918 Spyder',887,1280,1640,'awd','h',9150,7,2.6,345,'','track',8,30,.1,.35,1,'Balanced, with help from the front motor.'],
['taycan','Porsche Taycan Turbo GT',1034,1340,2220,'awd','e',16000,2,2.2,305,'','saloon',0,32,.05,.3,1,'Low and planted for its weight. Brakes hold up lap after lap.'],
['amgone','Mercedes-AMG One',1063,1049,1695,'awd','h',11000,7,2.9,352,'L','track',6,29,.1,.9,1,'Formula 1 engine. Ordinary off the line, superb in fast corners.'],
['gtblack','Mercedes-AMG GT Black Series',730,800,1540,'rwd','t',7200,7,3.2,325,'','coupe',8,30,.45,.6,1,'Long nose, lots of rear grip once it is moving.'],
['valkyrie','Aston Martin Valkyrie',1155,900,1355,'rwd','n',11100,7,2.5,355,'L','track',12,28,.6,1.2,1,'The most downforce here. Weak grip when slow, glued down when fast.'],
['huayra','Pagani Huayra',730,1000,1350,'rwd','t',6500,7,3.1,383,'E','track',12,31,.7,.15,1,'Big turbo torque arrives all at once.'],
['zr1x','Chevrolet Corvette ZR1X',1267,1400,1880,'awd','h',8500,8,2.0,375,'E','track',8,30.5,.2,.35,1,'Electric front axle turns wheelspin into speed.'],
['zr1','Chevrolet Corvette ZR1',1079,1123,1780,'rwd','t',8600,8,2.5,375,'E','track',8,31,.8,.35,1,'Smokes its rear tyres in the first three gears.'],
['redeye','Dodge Challenger Hellcat Redeye',808,958,2050,'rwd','s',6500,8,3.6,327,'E','saloon',8,37,.95,-.02,0,'Heavy nose, narrow grip, endless wheelspin. Steel brakes fade when worked hard.'],
['gtd','Ford Mustang GTD',826,900,1990,'rwd','s',7650,8,3.3,325,'E','coupe',8,31.5,.6,.8,1,'Wide tyres and big wings keep its weight in check.'],
['gtr','Nissan GT-R Nismo',600,652,1720,'awd','t',7100,6,2.8,315,'E','coupe',6,31,.05,.2,1,'All-wheel-drive launch. A little lag, then a steady shove.'],
['m5','BMW M5',727,1000,2435,'awd','h',7200,8,3.5,305,'L','saloon',8,34,.1,0,0,'Fast for its size, but 2.4 tonnes take time to stop.'],
['rs6','Audi RS 6 performance',630,850,2075,'awd','t',6800,8,3.4,305,'L','saloon',8,33.5,.05,0,1,'Sure-footed in any weather. Runs wide when pushed.'],
['plaid','Tesla Model S Plaid',1034,1420,2180,'awd','e',20000,1,2.1,322,'','saloon',0,34.5,.05,0,0,'Silent, brutal launch. Its brakes get hot and fade on a circuit.'],
['sapphire','Lucid Air Sapphire',1251,1940,2420,'awd','e',18000,1,2.0,330,'','saloon',0,33,.1,.03,1,'Huge power in a big saloon. Weight is the limit.'],
['su7','Xiaomi SU7 Ultra',1548,1770,2360,'awd','e',22000,1,1.98,350,'','saloon',0,32,.15,.2,1,'More power than a Chiron in a four-door. Hard on its brakes.'],
['lfa','Lexus LFA',560,480,1480,'rwd','n',9000,6,3.7,325,'','coupe',10,32,.25,.1,1,'Revs instantly. Single-clutch shifts pause the push.'],
['supra','Toyota GR Supra',340,500,1495,'rwd','t',6800,8,4.3,250,'L','coupe',6,34,.25,.02,0,'Short and lively. Slides are easy to hold.'],
['typer','Honda Civic Type R',329,420,1429,'fwd','t',7000,6,5.4,275,'','hatch',4,34,.4,.1,0,'Front wheels do everything: they spin off the line and pull it wide on power.']];
export const ORDER=L.map(x=>x[0]);
const KG={track:[.42,.43],coupe:[.52,.46],saloon:[.5,.54],hatch:[.6,.52]};
export const REAL={};
for(const[id,name,ps,nm,kg,drive,eng,red,gears,t100,top,flag,body,cyl,stop,loose,df,carbon,feel]of L)REAL[id]={id,name,ps,nm,kg,drive,eng,red,gears,t100,top,flag,body,cyl,stop,loose,df,carbon,feel};
export function build(r,cal=CAL[r.id]||{}){const b=CARS[r.body],P=r.ps*735.5,k=r.kg/b.mass,V=r.top/3.6,R=b.R[r.drive==='fwd'?0:1]*.98,one=r.eng==='e'||r.eng==='d',rad=Math.PI/30,g=Object.create(null);
 let curve,n=r.gears,first;const over=r.flag.includes('L')?1.1:1.035;
 if(one){const base=Math.min(V*.5,P/(r.kg*(27.8/r.t100)*(r.eng==='d'?1.02:1.22))),x=r.red/over*base/V,T=P/(x*rad);curve=[[0,T],[x,T]];for(let i=1;i<=7;i++){const q=x+(r.red*1.08-x)*i/7;curve.push([q,P/(q*rad)])}g.ratios=n===1?[1]:[1.45,1];if(n===2){const m=1.45;curve=[[0,T/m*1.15],[x*1.0,T/m*1.15]];for(let i=1;i<=7;i++){const q=x*m/1.15+(r.red*1.08-x*m/1.15)*i/7;curve.push([q,P/(q*rad)])}}}
 else{const np=r.red*.92,Tn=P/(np*rad),T=Math.max(r.nm,Tn*1.06),on={t:.36,n:.6,s:.32,h:.16}[r.eng]*r.red,off=Math.max(on+300,Math.min(.66*r.red,P/(T*rad)*.97));curve=[[0,T*.3],[1000,T*(r.eng==='h'?.8:r.eng==='s'?.72:.5)],[on,T*(r.eng==='n'?.94:1)],[off,T],[np,Tn],[r.red,Tn*.93],[r.red*1.06,Tn*.72]];if(r.eng==='n')curve.splice(2,0,[on*.55,T*.78]);
  first=clamp(r.top*.27,72,112)/3.6;g.ratios=[...Array(n)].map((_,i)=>{const t=i/(n-1);return V*over/(first*Math.pow(V*over/first,t*(1.18-.18*t)))})}
 const final=3.4,to=r.red*rad*R/(V*over)/final,peak=Math.max(...curve.map(c=>c[1])),spl=r.name.startsWith('Porsche 911')?.39:KG[r.body][0],area=b.aero.area,cd=(cal.cda??.7)/area,df=r.df*1.15/area;
 return{...b,cyl:r.cyl,name:r.name,real:r.id,note:r.feel,mass:r.kg,split:r.drive==='fwd'?.62:spl,cgy:KG[r.body][1],drive:r.drive,front:r.eng==='h'?.3:r.eng==='e'?.42:.36,center:{type:'lsd',preload:80,power:.3,coast:.15},diff:r.drive==='fwd'?{type:'lsd',preload:50,power:.25,coast:.1}:{type:'lsd',preload:80,power:.38,coast:.3},
  inertia:b.inertia.map(x=>x*k),k:b.k.map(x=>x*k),bump:b.bump.map(x=>x*k),rebound:b.rebound.map(x=>x*k),arb:b.arb.map(x=>x*k),compound:r.stop<31.6?'semi':'sport',press:r.body==='track'?[200,205]:[225,230],W:{track:[.275,.345],coupe:[.265,.32],saloon:[.275,.305],hatch:[.255,.255]}[r.body],grip:cal.grip??1,hook:cal.hook??1,loose:r.loose,rated:clamp(1-(r.top-250)/130,.25,1),
  engine:{air:r.eng==='t'?'turbo':r.eng==='s'?'super':'na',off:.55,spool:[r.red*.16,r.red*.36],redline:r.red,idle:one?500:950,inertia:one?.035:.13,drag:one?[3,.001]:[24,.05],curve},
  box:{gears:g.ratios.map(x=>x*to),reverse:one?to:g.ratios[0]*to,final,capacity:peak*1.7,shift:r.id==='svj'||r.id==='lfa'?.14:r.id==='f1'?.42:.05,launch:one?.03:.36},
  brakes:{bias:spl<.45?.6:.64,torque:9.6*r.kg*(cal.grip??1),disc:r.carbon?[11*k**.3,10*k**.3]:[8.5,7],carbon:!!r.carbon,hand:3200},aero:{cd,area,clf:df*.42,clr:df*.58,h0:.12,ground:0,wing:0,height:.5},vmax:r.flag.includes('L')?V:0}}
const made={};
// The car to drive: one of the five originals, or a real car's figures on one of them
export const specOf=(car,real)=>Object.hasOwn(REAL,real||'')?made[real]||(made[real]=build(REAL[real])):CARS[car]||CARS.coupe;
export const summary=r=>`${r.ps.toLocaleString('en')} hp, ${r.nm.toLocaleString('en')} Nm, ${r.kg.toLocaleString('en')} kg, ${{rwd:'rear',fwd:'front',awd:'all-wheel'}[r.drive]} drive`;
export const topNote=r=>`${r.top} km/h${r.flag.includes('C')?' claimed':r.flag.includes('L')?' limited':''}`;

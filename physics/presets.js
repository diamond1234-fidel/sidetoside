// The cars. All are invented, with figures typical of their kind.
import{RAD}from'./math.js';
const base={steer:{ratio:14,lock:34*RAD,ackermann:.6},compound:'sport',press:[220,220],toe:[0,.12],caster:5.5,arch:0};
export const CARS={
 track:{...base,name:'Track car',note:'Mid engine, rear drive, big downforce',model:'track',mass:1216,cgy:.42,split:.4,wb:2.75,zf:1.4,track:[1.68,1.65],R:[.34,.355],W:[.27,.34],unsprung:[38,44],inertia:[330,1450,1560],type:['wishbone','wishbone'],
  k:[92e3,118e3],bump:[5200,6200],rebound:[8200,9800],arb:[42e3,26e3],travel:.055,droop:.06,camber:[-2.6,-1.9],anti:[.12,.2],compound:'semi',press:[190,190],
  steer:{ratio:12.5,lock:27*RAD,ackermann:.45},
  engine:{air:'na',redline:8600,idle:1000,inertia:.11,drag:[22,.05],curve:[[0,180],[1000,330],[3000,440],[5000,520],[6600,560],[7600,540],[8600,490],[9200,380]]},
  box:{gears:[2.92,2.08,1.6,1.28,1.05,.88],reverse:2.9,final:3.73,capacity:820,shift:.06},drive:'rwd',diff:{type:'lsd',preload:60,power:.4,coast:.3},
  brakes:{bias:.6,torque:10800,disc:[10,9]},aero:{cd:.62,area:1.95,clf:.72,clr:.75,wing:.6,h0:.1,ground:.5,height:.55},size:{L:4.55,W:1.96,H:1.0,y0:.12,z0:0}},
 coupe:{...base,name:'Light coupe',note:'Front engine, rear drive, easy to rotate',model:'coupe',mass:1090,cgy:.46,split:.53,wb:2.48,track:[1.48,1.48],R:[.31,.31],W:[.205,.215],unsprung:[34,34],inertia:[380,1500,1640],type:['macpherson','multilink'],
  k:[36e3,33e3],bump:[2500,2300],rebound:[4300,4000],arb:[17e3,8e3],travel:.08,droop:.09,camber:[-2,-1.2],anti:[.1,.25],steer:{ratio:13.5,lock:46*RAD,ackermann:.25},
  engine:{air:'na',redline:7400,idle:900,inertia:.12,drag:[14,.04],curve:[[0,70],[1000,135],[2500,185],[4500,215],[6000,214],[7000,198],[7600,160]]},
  box:{gears:[3.63,2.19,1.54,1.21,1,.84],reverse:3.4,final:4.1,capacity:380},drive:'rwd',diff:{type:'lsd',preload:90,power:.55,coast:.35},brakes:{bias:.62,torque:6200,disc:[7,5.5],hand:2700},aero:{cd:.33,area:1.92,clf:-.06,clr:-.08,height:.5},size:{L:4.2,W:1.74,H:1.08,y0:.16,z0:0}},
 saloon:{...base,name:'Heavy saloon',note:'Supercharged V8, rear drive, 1,950 kg',model:'saloon',mass:1950,cgy:.56,split:.54,wb:2.95,track:[1.61,1.62],R:[.345,.345],W:[.255,.285],unsprung:[50,52],inertia:[760,3450,3650],type:['wishbone','multilink'],
  k:[42e3,44e3],bump:[3300,3300],rebound:[5800,5800],arb:[26e3,15e3],travel:.09,droop:.1,camber:[-1.1,-1.3],anti:[.15,.3],press:[235,240],steer:{ratio:15,lock:38*RAD,ackermann:.55},
  engine:{air:'super',redline:6400,idle:750,inertia:.26,drag:[30,.075],curve:[[0,200],[1000,480],[2000,640],[3500,690],[4800,670],[6000,600],[6600,480]]},
  box:{gears:[4.2,2.6,1.8,1.35,1,.8,.66],reverse:3.6,final:3.1,capacity:1150},drive:'rwd',diff:{type:'lsd',preload:70,power:.35,coast:.2},brakes:{bias:.63,torque:10200,disc:[11,9],hand:3800},aero:{cd:.3,area:2.35,clf:-.05,clr:-.05,height:.6},size:{L:4.95,W:1.88,H:1.24,y0:.18,z0:0}},
 rally:{...base,name:'Turbo all-wheel drive',note:'Four driven wheels, turbo lag',model:'hatch',mass:1420,cgy:.52,split:.58,wb:2.6,track:[1.55,1.55],R:[.325,.325],W:[.235,.235],unsprung:[42,42],inertia:[520,2150,2300],type:['macpherson','multilink'],
  k:[40e3,40e3],bump:[3000,3000],rebound:[5200,5200],arb:[20e3,17e3],travel:.1,droop:.11,camber:[-1.8,-1.4],anti:[.1,.2],steer:{ratio:13,lock:37*RAD,ackermann:.5},
  engine:{air:'turbo',off:.45,spool:[1500,3300],redline:7200,idle:900,inertia:.15,drag:[18,.05],curve:[[0,120],[1000,220],[2500,400],[3500,450],[5000,435],[6200,385],[7200,320]]},
  box:{gears:[3.4,2.05,1.45,1.1,.86,.7],reverse:3.2,final:4.1,capacity:720},drive:'awd',front:.42,center:{type:'lsd',preload:80,power:.35,coast:.2},diff:{type:'lsd',preload:60,power:.35,coast:.2},brakes:{bias:.62,torque:8000,disc:[9,7],hand:3200},aero:{cd:.35,area:2.15,clf:0,clr:.06,height:.55},size:{L:4.3,W:1.8,H:1.26,y0:.18,z0:0}},
 hatch:{...base,name:'Front-drive hatch',note:'Pulls itself straight under power',model:'hatch',mass:1210,cgy:.52,split:.62,wb:2.6,track:[1.52,1.5],R:[.31,.31],W:[.215,.215],unsprung:[38,34],inertia:[440,1750,1900],type:['macpherson','multilink'],
  k:[32e3,31e3],bump:[2500,2300],rebound:[4300,4100],arb:[15e3,19e3],travel:.085,droop:.09,camber:[-1.4,-1.4],anti:[.08,.2],steer:{ratio:13.5,lock:37*RAD,ackermann:.6},
  engine:{air:'turbo',off:.6,spool:[1300,2400],redline:6600,idle:850,inertia:.14,drag:[15,.045],curve:[[0,90],[1000,160],[1800,290],[3000,320],[4500,315],[5600,280],[6600,220]]},
  box:{gears:[3.6,2.1,1.45,1.1,.88,.73],reverse:3.3,final:3.9,capacity:500},drive:'fwd',diff:{type:'open',preload:60,power:.3,coast:.1},brakes:{bias:.66,torque:6800,disc:[8,5.5],hand:2800},aero:{cd:.32,area:2.15,clf:-.03,clr:-.04,height:.55},size:{L:4.2,W:1.78,H:1.26,y0:.18,z0:0}}};

// Differential: open, clutch-type limited slip, or locked. It moves torque from the faster side to the slower.
import{clamp}from'./math.js';
export const DIFFS={open:'Open',lsd:'Limited slip',locked:'Locked'};
// wa, wb: speeds (rad/s) once the other torques have acted. ia, ib: inertias. drive: torque going in (Nm)
export function couple(d,wa,wb,ia,ib,drive,dt){const cap=d.type==='locked'?1e5:d.type==='open'?6:d.preload+Math.abs(drive)*(drive>=0?d.power:d.coast);
 const same=(wa-wb)/(dt*(1/ia+1/ib));return clamp(same,-cap,cap)}

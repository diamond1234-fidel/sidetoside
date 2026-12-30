// Shared 3D helpers: colours, materials, merged and repeated shapes.
export const T=window.THREE;
export const phone=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const col=c=>new T.Color(c).convertSRGBToLinear();
export const mat=(c,o={})=>new T.MeshStandardMaterial({color:col(c),roughness:.9,metalness:0,envMapIntensity:.5,...o});
let seed=7;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;export const reseed=()=>{seed=7};
export const speckle=(base,amt,size,n=9000)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<n;i++){const v=rnd()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${rnd()*amt})`;x.fillRect(rnd()*256,rnd()*256,1+rnd()*size,1+rnd()*size)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
export const mesh=(to,geo,m,x=0,y=0,z=0,cast=false)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=cast;q.receiveShadow=true;to.add(q);return q};
const dummy=new T.Object3D();
export function many(to,geo,m,list,cast=true){const q=new T.InstancedMesh(geo,m,Math.max(1,list.length));q.count=list.length;list.forEach((p,i)=>{dummy.position.set(p.x,p.y||0,p.z);dummy.rotation.set(p.rx||0,p.r||0,0);const s=p.s||1;dummy.scale.set(s,p.h||s,s);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix);if(p.c)q.setColorAt(i,p.c)});q.castShadow=cast;q.receiveShadow=true;q.frustumCulled=false;to.add(q);return q}
export const sign=(text,w,h,bg,fg,size)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const draw=()=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`800 ${size}px "Saira Condensed","Arial Narrow",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+size*.05);t.needsUpdate=true};draw();document.fonts?.load(`800 ${size}px "Saira Condensed"`).then(draw).catch(()=>{});return t};

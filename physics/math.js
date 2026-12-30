// Small vector helpers. Axes: x = left, y = up, z = forward. SI units throughout.
export const G=9.81,RAD=Math.PI/180;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
export const scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const len=a=>Math.hypot(a[0],a[1],a[2]);
export const norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
// The body's left, up and forward directions, from its quaternion [x,y,z,w]
export const axes=([x,y,z,w])=>[[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]];
export const toWorld=(A,v)=>[A[0][0]*v[0]+A[1][0]*v[1]+A[2][0]*v[2],A[0][1]*v[0]+A[1][1]*v[1]+A[2][1]*v[2],A[0][2]*v[0]+A[1][2]*v[1]+A[2][2]*v[2]];
export const toBody=(A,v)=>[dot(A[0],v),dot(A[1],v),dot(A[2],v)];
export const curve=(pts,x)=>{if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const[a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(x-a)/(c-a)}return pts[pts.length-1][1]};

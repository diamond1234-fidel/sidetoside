// Soft smoke and small flames. Every one is a flat square that faces the camera, and all of them are drawn together in one go.
import{T,phone}from'./kit.js';
export class Clouds{
 constructor(scene){const N=this.N=phone?80:190;this.q=Array.from({length:N},()=>({t:1,life:0}));this.i=0;const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);const at=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};this.P=at('iP',4);this.Q=at('iQ',4);this.C=at('iC',4);g.instanceCount=0;
  this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,premultipliedAlpha:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{},defines:phone?{LESS:1}:{},vertexShader:`attribute vec4 iP,iQ,iC;varying vec2 u;varying vec4 q,c;void main(){u=position.xy;q=iQ;c=iC;float a=iQ.z*6.283+iQ.x*(iQ.z-.5)*1.6*(1.-iC.w);vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*u;if(iC.w>.5)r=vec2(u.x*.62,u.y*1.25+.35);vec4 m=modelViewMatrix*vec4(iP.xyz,1.);m.xy+=r*iP.w;m.z+=iP.w*.35;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying vec2 u;varying vec4 q,c;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(vec2 p){float v=.55*n(p)+.3*n(p*2.1+3.7);
#ifndef LESS
v+=.15*n(p*4.3+9.1);
#else
v+=.075;
#endif
return v;}
void main(){float t=q.x,e=q.z*57.;
 if(c.w>.5){ // a lick of flame: wide and bright at the foot, thin and torn at the top
  float y=u.y*.5+.5,w=s(vec2(u.x*2.2+e,y*2.6-t*5.5-e));float x=u.x+(w-.5)*(.25+y*1.1);float b=1.-smoothstep(.15,1.,abs(x)/(1.02-y*.78));float k=b*(1.-smoothstep(.42,1.,y+(w-.5)*.75))*smoothstep(-.02,.12,y);k*=1.-t*t;if(k<.01)discard;
  vec3 f=mix(vec3(.62,.08,.01),vec3(1.,.38,.05),smoothstep(.05,.45,k));f=mix(f,vec3(1.,.72,.28),smoothstep(.5,1.,k));float a=smoothstep(0.,.35,k)*q.y;gl_FragColor=vec4(f*a*1.15,a*.55);return;}
 float w=s(u*1.5+e+vec2(0.,-t*.7)),d=length(u)+(w-.5)*.95;float a=smoothstep(1.,.18,d)*q.y*smoothstep(0.,.06,t)*pow(1.-t,1.35);if(a<.004)discard;float l=.66+.5*(w-.35)+.16*q.w;gl_FragColor=vec4(c.rgb*l*a,a);}`}));this.m.frustumCulled=false;this.m.renderOrder=7;this.m.visible=false;scene.add(this.m);this.s=new T.Color()}
 // o: size, grow, life, op, c, flame, rise, drag
 add(p,v,o){const q=this.q[this.i=(this.i+1)%this.N];q.t=0;q.life=o.life;q.p=[p[0],p[1],p[2]];q.v=[v[0],v[1],v[2]];q.s=o.size;q.g=o.grow??3;q.op=o.op;q.e=Math.random();q.f=o.flame?1:0;q.up=o.rise||0;q.k=o.drag??1.6;const c=this.s.set(o.c||'#dcdad6');q.c=[c.r,c.g,c.b]}
 update(dt){let n=0;const P=this.P.array,Q=this.Q.array,C=this.C.array;for(const q of this.q){if(q.t>=q.life)continue;q.t+=dt;const k=q.t/q.life,e=Math.exp(-dt*q.k);q.v[0]*=e;q.v[2]*=e;q.v[1]=q.v[1]*e+q.up*dt;for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;if(k>=1)continue;const s=q.s*(q.f?1-.35*k:1+q.g*(1-(1-k)**1.7)),o=n++*4;P.set([q.p[0],q.p[1]+(q.f?0:s*.35),q.p[2],s],o);Q.set([k,q.op,q.e,Math.sin(q.e*40)],o);C.set([...q.c,q.f],o)}this.m.visible=n>0;this.g.instanceCount=n;if(n)this.P.needsUpdate=this.Q.needsUpdate=this.C.needsUpdate=true}
 clear(){for(const q of this.q)q.t=q.life;this.m.visible=false}
}

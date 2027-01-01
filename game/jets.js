// Fire out of the exhausts, for every car at once in one drawing. Each pipe has three flat pieces: the flame seen from the side, the same
// flame seen end-on (which is how the player behind it sees it), and the light it throws on the road. Strada has no exhaust flames, so
// these are made to sit in its light: white and blue at the pipe, warm and torn further out, no two bursts alike.
import{T,phone}from'./kit.js';
export class Jets{
 constructor(scene){const N=this.N=phone?36:96;this.n=0;const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);const at=(n)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};this.P=at('jP');this.D=at('jD');this.K=at('jK');this.C=at('jC');g.instanceCount=0;
  this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:`attribute vec4 jP,jD,jK,jC;varying vec2 u;varying vec4 k,c;varying float e;
void main(){u=position.xy;k=jK;c=jC;vec3 P=jP.xyz,D=jD.xyz;float L=jP.w,W=jD.w;vec3 V=normalize(cameraPosition-(modelMatrix*vec4(P,1.)).xyz);vec3 Dw=normalize(mat3(modelMatrix)*D);float a=abs(dot(V,Dw));vec3 q;
 if(jK.w<.5){vec3 s=cross(D,normalize((vec4(V,0.)*modelMatrix).xyz));float l=length(s);s=l>.001?s/l:vec3(1.,0.,0.);q=P+D*(position.y*L)+s*position.x*W*(.45+position.y*1.5);e=(1.-smoothstep(.7,.995,a));}
 else if(jK.w<1.5){vec3 r=normalize(cross(D,vec3(0.,1.,0.))),t=cross(r,D);vec2 o=vec2(position.x,position.y*2.-1.);q=P+D*L*.22+(r*o.x+t*o.y)*W*(1.25+L*.4);u=o;e=smoothstep(.25,.9,a);}
 else{vec2 o=vec2(position.x,position.y*2.-1.);vec3 r=normalize(vec3(D.z,0.,-D.x));q=P+D*(L*.8+o.y*(1.2+L*1.1))+r*o.x*(.9+W*3.);q.y=jP.y;u=o;e=1.;}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);if(jK.w>1.5)gl_Position.z-=.0006*gl_Position.w;}`,
   fragmentShader:`uniform float t;varying vec2 u;varying vec4 k,c;varying float e;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// k: strength, seed, nitro 0 to 1, which piece
void main(){float s=k.y*61.,p=k.x;vec3 col;float a;
 if(k.w<.5){float y=u.y,w=n(vec2(u.x*1.6+s,y*3.2-t*19.))*.65+n(vec2(u.x*4.+s,y*8.-t*34.))*.35;float x=u.x+(w-.5)*(.18+y*1.15);float body=1.-smoothstep(.1,1.,abs(x)/mix(.62,.34-.2*y,y));float tail=1.-smoothstep(.35+.3*k.z,1.,y+(w-.5)*.5);a=body*tail;float core=(1.-smoothstep(0.,.5,abs(u.x)*2.4+y*mix(1.9,1.1,k.z)));
  float dia=k.z*pow(.5+.5*cos(y*26.-.6),5.)*(1.-smoothstep(.5,.95,y))*(1.-smoothstep(.05,.42,abs(u.x)));col=mix(c.rgb,mix(vec3(1.,.86,.62),vec3(.86,.95,1.),k.z),clamp(core*1.2+dia,0.,1.));a=a*(mix(.95,.5,k.z)+.9*core)+dia*.5;}
 else if(k.w<1.5){float r=length(u),g=atan(u.y,u.x),w=n(vec2(g*2.1+s,r*2.6-t*13.))*.6+n(vec2(g*5.+s,r*6.-t*23.))*.4;float edge=.5+(w-.5)*.75;a=1.-smoothstep(edge*.35,edge+.28,r);float core=1.-smoothstep(.02,.3+.1*w,r),ring=k.z*smoothstep(.1,.2,r)*(1.-smoothstep(.22,.36,r));col=mix(c.rgb,mix(vec3(1.,.88,.66),vec3(.88,.96,1.),k.z),clamp(core*1.3+ring*.5,0.,1.));a=a*(.62+.9*core);}
 else{float r=length(u*vec2(1.,1.));a=pow(max(0.,1.-r),2.)*.5;col=c.rgb;}
 a=min(1.,a*p*e);if(a<.004)discard;gl_FragColor=vec4(col*1.45,a);}`}));this.m.frustumCulled=false;this.m.renderOrder=8;this.m.visible=false;scene.add(this.m);this.q=new T.Quaternion();this.v=new T.Vector3();this.d=new T.Vector3();this.c=new T.Color();this.back=new T.Vector3(0,0,-1)}
 begin(t){this.n=0;this.m.material.uniforms.t.value=t%50}
 put(x,y,z,L,d,W,p,seed,nitro,kind){const i=this.n;if(i>=this.N)return;this.n++;const o=i*4,c=this.c;this.P.array.set([x,y,z,L],o);this.D.array.set([d.x,d.y,d.z,W],o);this.K.array.set([p,seed,nitro,kind],o);this.C.array.set([c.r,c.g,c.b,1],o)}
 // One car. pipes measured on the car; power 0 to 1.6; nitro 0 to 1; ground: height of the road
 car(pos,quat,cg,pipes,power,color,nitro,ground,seed,t,light=true){if(power<.03)return;this.q.set(quat[0],quat[1],quat[2],quat[3]);this.d.copy(this.back).applyQuaternion(this.q);this.c.set(color);const two=pipes.length;let mx=0,mz=0;pipes.forEach((e,i)=>{const b=nitro>.3?1:.62+.38*Math.sin(t*47+i*2.4+seed*9);const p=power*(.82+.18*Math.sin(t*83+i*3.1+seed))*(nitro>.3?1:b);this.v.set(e[0]-cg[0],e[1]-cg[1],e[2]-cg[2]).applyQuaternion(this.q);const x=pos[0]+this.v.x,y=pos[1]+this.v.y,z=pos[2]+this.v.z,L=(nitro>.3?.7+1.0*nitro:.45+1.05*power)*Math.min(1.35,.35+p),W=(nitro>.3?.15:.17)*(.7+.5*p);mx+=x;mz+=z;this.put(x,y,z,L,this.d,W,Math.min(1.15,p),seed+i*.37,nitro,0);this.put(x,y,z,L,this.d,W,Math.min(1.15,p),seed+i*.61,nitro,1)});
  if(light)this.put(mx/two,ground+.03,mz/two,.5+power*.8,this.d,.4,Math.min(1,power*.8),seed,nitro,2)}
 end(){this.m.visible=this.n>0;this.g.instanceCount=this.n;if(this.n)for(const a of[this.P,this.D,this.K,this.C])a.needsUpdate=true}
}

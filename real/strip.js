/* Scenery, light and cars based on STRADA: Passo Sera, MIT licence. See STRADA-LICENSE.txt */
var A4=Object.create;var Ge=Object.defineProperty;var P4=Object.getOwnPropertyDescriptor;var C4=Object.getOwnPropertyNames;var E4=Object.getPrototypeOf,k4=Object.prototype.hasOwnProperty;var z4=(e,t,n)=>t in e?Ge(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var L4=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}};var D4=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of C4(t))!k4.call(e,i)&&i!==n&&Ge(e,i,{get:()=>t[i],enumerable:!(r=P4(t,i))||r.enumerable});return e};var F=(e,t,n)=>(n=e!=null?A4(E4(e)):{},D4(t||!e||!e.__esModule?Ge(n,"default",{value:e,enumerable:!0}):n,e));var h1=(e,t,n)=>z4(e,typeof t!="symbol"?t+"":t,n);var I=L4((mr,R2)=>{var N2=window.THREE;R2.exports={...N2,ShaderMaterial:class extends N2.ShaderMaterial{constructor(e){super(e),this.toneMapped=!1}}}});var R=F(I(),1);var u0=F(I(),1);function I2(e){return e.replace(/^\.\//,"")}var U2="./",Ut=null,N4=e=>{Ut=e};async function We(e){if(!Ut)return[e,()=>{}];let t=await Ut(e);if(!t.ok)throw Error("Could not load "+e);let n=URL.createObjectURL(await t.blob());return[n,()=>URL.revokeObjectURL(n)]}var R4=e=>{U2=e};function Ft(e){return e=e.replace(/^\.\//,U2),globalThis.__stradaFiles?.[I2(e)]??e}function I4(e,t){let n=new Map;async function r(i,a){let o=await t(i);if(!o.ok)throw Error("Could not load "+i+" ("+o.status+")");let s=o.body.pipeThrough(new DecompressionStream("gzip")),l=await new Response(s).blob();if(l.size!==a)throw Error("Incomplete model bundle "+i);return l}return async i=>{let a=I2(i),o=e.files[a];if(!o)return t(Ft(i));let[s,l,c]=o,[h,f,d]=e.groups[s],v=n.get(s);v||(v={data:r(h,f),seen:new Set},n.set(s,v));try{let m=await v.data;if(l<0||c<=0||l+c>f)throw Error("Invalid byte range for "+i);v.seen.add(a);let g=m.slice(l,l+c,"application/octet-stream");return v.seen.size===d&&n.get(s)===v&&n.delete(s),new Response(g)}catch(m){throw n.get(s)===v&&n.delete(s),m}}}var It;function F1(e){if(It===void 0){let t=globalThis.document?.getElementById?.("strada-packs")?.textContent;It=t?I4(JSON.parse(t),n=>fetch(n)):null}return It?It(e):(Ut||fetch)(Ft(e))}function U4(e){let t=new DataView(e);if(t.getUint32(0)!==1112494897)throw Error("Missing floor strata");let n=t.getUint16(4,!0),r=t.getUint16(6,!0),i=t.getUint16(8,!0);if(n!==512||r!==512||i!==2||n*r*i*4+12!==e.byteLength)throw Error("Wrong forest floor dimensions");let a=new u0.DataArrayTexture(new Uint8Array(e,12),n,r,i);return a.wrapS=a.wrapT=u0.RepeatWrapping,a.generateMipmaps=!0,a.anisotropy=4,a.minFilter=u0.LinearMipmapLinearFilter,a.magFilter=u0.LinearFilter,a.name="Bosco / Ghiaia \u2022 beds",a.needsUpdate=!0,a}async function F2(){let e=await F1("./surface/bosco.bin");if(!e.ok)throw Error("Missing forest floor");return U4(await e.arrayBuffer())}var je=`
uniform highp sampler2DArray bosco;
vec4 bedGrains(vec3 p,vec3 n,vec3 view,vec2 warp,float dist,float layer,out vec3 bend){
  vec3 u=vec3(.937,.436,.278);
  vec3 v=vec3(-.278,.16,.937);
  vec2 tex=.574713*vec2(dot(p,u),dot(p,v))+warp;
  vec2 dx=dFdx(tex),dy=dFdy(tex);
  u-=n*dot(u,n);
  v-=n*dot(v,n);
  vec4 crest=textureGrad(bosco,vec3(tex,layer),dx,dy);
  float nearWeight=1.-smoothstep(4.,12.5,dist);
  if(nearWeight>.001){
    vec2 shift=vec2(dot(u,view),dot(v,view))*(.011/ max(.288,dot(n,view)));
    tex+=shift*((crest.b-.46)*nearWeight);
    vec4 resolved=textureGrad(bosco,vec3(tex,layer),dx,dy);
    crest=mix(crest,resolved,.744);
  }
  bend=(crest.x-.5)*u+(crest.y-.5)*v;
  return crest;
}
`,V2=je+`
// Botanical indices follow the duff height. Unbroken gravel and moss
// strands stay on the same sediment layer as the surface shading.
void duff(inout vec3 col,inout vec3 slope,vec3 p,vec3 normal,vec3 view,
          vec4 mass,vec4 cut,float dist,float forestCover,float weight){
  vec3 stones,stems;
  vec4 mica=bedGrains(p,normal,view,(mass.ba-.5)*.19,dist,1.,stones);
  vec4 bark=bedGrains(p,normal,view,(mass.ga-.5)*.19,dist,0.,stems);
  float warm=smoothstep(.57,.786,bark.a);
  float cup=1.-smoothstep(.078,.207,bark.a);
  float loam=smoothstep(.243,.596,bark.a)*(1.-warm);
  vec3 oldLeaf=mix(vec3(.244,.138,.059),vec3(.573,.381,.139),sat(1.47*mass.r-.23));
  vec3 fern=mix(vec3(.091,.137,.04),vec3(.269,.342,.101),mass.g);
  vec3 clay=mix(vec3(.176,.144,.097),vec3(.398,.328,.221),cut.g);
  vec3 litter=mix(vec3(.136,.117,.072),clay,loam);
  litter=mix(litter,fern,cup);
  litter=mix(litter,oldLeaf,warm);
  // A cool, sun-bleached edge on a few of the cleft faces.
  vec3 mineral=mix(vec3(.198,.175,.138),vec3(.462,.469,.443),mica.a);
  mineral*=.86+.25*mass.b;
  vec3 pigment=mix(mineral,litter,forestCover);
  float height=mix(mica.b-.504,bark.b-.456,forestCover);
  float intensity=mix(.427,.468,forestCover);
  vec3 base=mix(col,pigment,intensity);
  vec3 pigmentHi=base*(1.+1.027*height)+max(0.,height)*vec3(.08,.071,.061);
  col=mix(col,pigmentHi,weight);
  slope+=mix(stones,stems,forestCover)*weight*1.34;
}
`;var q0=F(I(),1);var O2=new Set(["luce.webp","tramonto.webp","aretes.webp","treeline.webp","botany.webp","villages.webp","stella.webp","bridges.webp","forte.webp","tunnels.webp"]);function F4(e,t,n,r,i){let a=r&&O2.has(e)?1:0;for(;Math.max(t,n)/2**a>i&&a<12;)a++;return[Math.max(1,t>>a),Math.max(1,n>>a)]}var V4=new q0.TextureLoader,B2=e=>Ft("./surface/"+e);async function H2(e,t){if(!t||!O2.has(e)){let[n,r]=await We(B2(e));try{return await V4.loadAsync(n)}finally{r()}}return t.load(e)}var O4=()=>new Promise(e=>setTimeout(e,16)),Vt=class{constructor(t,n,r,i,a=new q0.ImageLoader){this.touch=t,this.small=t&&n<=1,this.maxSide=r||8192,this.redraw=i,this.source=a,this.items=[]}async sample(t,n){let[r,i]=await We(B2(t)),a;try{a=await this.source.loadAsync(r)}finally{i()}let{width:o,height:s}=a,[l,c]=F4(t,o,s,n,this.maxSide);if((l!==o||c!==s)&&typeof createImageBitmap=="function")try{let h=await createImageBitmap(a,{imageOrientation:"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none",resizeWidth:l,resizeHeight:c,resizeQuality:"medium"});if(h.width===l&&h.height===c)return{image:h,flipY:!1};h.close?.()}catch{}return{image:a,flipY:!0}}async load(t){let n=this.small,r=await this.sample(t,n),i=new q0.Texture(r.image);return i.flipY=r.flipY,i.needsUpdate=!0,this.items.push({file:t,texture:i,small:n}),i}select(t){let n=this.touch&&t<=1;n!==this.small&&(this.small=n,clearTimeout(this.timer),this.timer=setTimeout(()=>this.refresh(),550))}async refresh(){if(!this.pending){this.pending=!0;try{for(;;){let t=this.small;for(let n of this.items){if(t!==this.small)break;if(n.small===t)continue;let r;try{r=await this.sample(n.file,t)}catch{continue}if(t!==this.small){r.image.close?.();break}let i=n.texture,a=i.image;i.dispose(),i.image=r.image,i.flipY=r.flipY,i.needsUpdate=!0,n.small=t,a.close?.(),this.redraw?.(),await O4()}if(t===this.small)break}}finally{this.pending=!1}}}};var Q1=F(I(),1),B4=Object.freeze({x:.58,k:.405,lo:-.59,hi:.35,near:4.91,far:10.11}),H4=[{vertices:86536,triangles:112860,hash:1216151064,visible:78671,steps:[8960,80,108,4,1,1,46,80,48,4,1,1,26,12,1,1,12,10,1,1,42,80,44,10,1,1,12,32,1,1,2,14,1,7,1,1,32,80,34,6,1,15,4,70,30,80,30,100,30,80,30,100,1,1,28,80,30,102,28,80,28,104,28,80,28,104,28,80,28,104,28,80,28,104,28,80,28,102,32,76,30,1,1,104,24,84,22,1,1,106,26,84,24,1,1,104,26,84,24,1,1,102,2,2,24,84,24,3,1,100,1,1,24,88,22,1,3,102,24,88,22,1,1,104,26,84,26,102,26,88,24,1,1,98,1,1,26,88,26,1,1,98,1,1,28,80,30,100,28,84,26,1,1,98,32,80,30,1,1,94,32,1,1,80,32,1,1,92,34,80,34,92,34,80,34,92,34,80,34,86,2,4,32,84,32,90,36,80,34,1,1,86,38,80,36,1,1,78,2,4,38,80,38,74,4,2,44,76,40,1,1,4,2,1,1,48,66,1,1,72,66,1,1,16,84,72,168,72,168,72,168,72,168,72,168,72,168,72,168,72,168,72,168,72,168,72,168,1,1,68,172,68,172,68,172,68,172,68,172,68,172,68,172,1,1,64,176,64,176,64,176,1,1,60,180,60,180,1,1,56,184,56,184,56,184,56,122,4,1,1,56,56,58,4,1,1,29,1,24,10,1,1,54,56,56,10,1,1,24,6,1,1,16,16,1,1,50,56,52,16,1,1,16,48,1,1,48,56,50,86,48,56,48,88,1,1,46,56,48,90,46,56,46,92,1,1,44,56,46,94,44,56,44,96,44,56,44,96,1,1,42,56,44,98,42,56,42,100,42,1,1,52,44,100,1,1,42,52,44,102,42,52,42,104,42,52,1,1,40,104,40,56,40,106,1,1,36,56,38,110,36,56,1,1,34,112,1,1,1,1,30,60,1,1,31,117,1,1,1,1,24,64,27,125,1,1,18,72,20,132,1,1,10,80,1,1,10,68,3596,3596,78,66,56,44,76,68,54,46,74,70,1,1,48,50,70,78,42,54,8,1,1,168,1,5,1,1,4,54,78,66,54,1,1,44,74,1,1,68,52,1,1,46,72,1,1,70,48,1,1,50,68,1,1,78,42,54,10,168,2,4,6,54,16,416,16,416,18,120,3583,2,2,1,2,4,1,13,2,4,62,44,50,48,48,48,47,49,46,52,40,2,1,53,2,2,1,1,32,64,32,64,30,68,28,68,30,64,3451,1,4,2,1,1,4,16,6,2,15,1,2,1,1,2,1,2,1,28,4,2,9,3,1,1,2,40,8,728,428,3,1,1,5,618,2,34,5,7,6,4,132,112,14,954,1124,4,8,1,10,1,1600,4,724,46,1,45,4,44,4,42,1,1,4,40,1,1,6,42,6,46,2,44,1,1,2,94,1,47,2,46,2,44,1,1,2,44,4,44,4,44,4,44,1,1,2,44,234,40,4,4,2,930,3,5,7,1,4,30,5,1,490,1352,2,44,4,44,4,42,6,40,1,1,6,42,1,1,4,46,2,44,4,94,2,46,2,46,2,44,4,44,4,44,4,44,4,44,4,44,234,43,7,934,3,3,1,1,8,32,7,1,486,1306,1280,1,1,1,1125,1,2,1,1,1,2910,7390,6424,18,1,1,72,14,1,1,76,6,1,1,2,2,1,1,78,6,5,1,80,2,1,1,1,1,86,2,1,1,1,1,5,1,4588,1,1,18,74,14,78,6,2,1,1,2,80,6,86,2,90,2,13927,1]},{vertices:97972,triangles:121302,hash:1414319959,visible:92634,steps:[8280,1,1,36,164,36,164,36,164,36,164,36,164,36,164,36,164,36,170,24,88,42,52,12,52,84,1,1,30,52,32,86,1,1,28,1,1,48,32,90,28,52,28,90,30,52,28,1,1,90,28,52,28,90,30,52,28,1,1,88,30,52,30,86,1,1,28,56,28,1,1,84,1,1,28,56,28,1,1,84,30,56,28,1,1,84,28,60,28,82,30,60,28,1,1,80,28,64,28,80,28,1,1,60,30,78,32,60,30,1,1,74,34,60,32,1,1,68,38,60,34,1,1,62,42,60,36,1,3,1,1,54,46,56,44,1,1,48,50,56,48,1,1,24,8,1,1,2,60,52,58,1,1,2,8,1,1,2,74,1,1,48,152,48,152,48,152,48,152,48,152,48,152,48,152,48,152,48,152,48,152,48,152,48,152,1,1,44,156,44,156,44,156,44,156,44,156,1,1,40,160,40,160,40,160,40,160,40,160,1,1,36,164,36,164,36,164,36,164,1,1,32,168,32,168,32,168,32,168,32,1,1,164,36,164,36,164,36,164,36,164,36,164,36,164,36,164,36,164,36,82,42,40,36,40,86,1,1,36,36,38,90,1,1,34,36,36,94,1,1,32,36,1,1,32,98,1,1,28,40,30,104,1,1,24,40,26,112,1,1,20,40,1,1,20,120,1,1,8,56,10,128,1,1,4,56,1,1,4,266,2496,2496,100,44,80,20,100,44,80,20,100,44,80,20,100,44,80,20,18,154,1,3,1,1,20,46,100,44,80,20,100,44,80,20,100,44,80,20,98,1,1,44,78,1,1,20,17,155,2,2,20,1,1,46,32,400,32,400,20,116,3485,1,5,1,4,2,1,1,2,12,4,2,60,1,2,7,1,25,2,2,2,2,53,45,50,48,48,1,1,44,51,45,50,48,44,5,1,44,2,4,40,1,1,2,1,45,2,2,44,1,1,48,1,1,44,48,2,2,1,1,40,1,1,52,44,1,3,1,1,41,2186,1,4,2,1,1,6,2,26,4,1,13,2,4,13,1,2,2,1,25,2,2,7,3,1,33,2,2,2,264,380,1,9,5,1,1,5,18,1,10,1,360,2,9,1,12,5,7,5,5,9,3,150,1,1,68,22,954,3478,42,8,40,8,40,8,38,1,1,8,38,10,36,1,1,8,1,1,36,8,1,1,42,4,44,6,42,8,42,6,42,6,40,1,1,6,40,8,40,6,1,1,40,8,40,1,1,6,40,204,840,10,10,286,16,1,1,14,6,1,1,24,4,1,1,36,2,1,1,70,156,1,1,3,1,9,1,20,34,24,56,24,56,24,30,2,6,2,6,3,5,2,1,1,4,2,7,1,7,1,8,1,5,1,1,5,1,16,660,2,1,1,10,2,32,4,6,10,2,8,4,8,2,20,1,1,6,4,6,8,2,16,66,1,1,2,2,1,1,22,16,6,68,1,1,26,16,6,1,1,42,6,1,1,40,8,40,8,38,10,38,10,36,12,36,1,1,8,42,4,44,4,1,1,42,1,1,4,1,1,42,6,42,6,40,8,40,8,40,8,40,8,40,8,40,204,840,10,10,286,16,16,6,26,4,36,1,1,2,72,156,12,1,23,34,24,56,24,56,24,31,1,6,2,6,4,4,4,4,2,6,4,4,2,8,2,1,1,2,6,1,17,660,1,1,2,10,1,34,3,6,1,1,8,2,8,4,8,2,17,1,4,6,4,6,8,2,10,1,5,66,2,1,1,2,6,1,17,16,6,68,2,1,25,16,324,1,4491,7324,396,1,173,4,1,1,138,2,1,1,4408,1060,132,1,7,116,570,4,140,2,142,1,146,1,4120,1060,136,1,3,230]},{vertices:79489,triangles:120296,hash:1550886121,visible:83511,steps:[7568,49,79,6,1,1,72,48,74,34,1,1,50,48,52,58,1,1,4,2,44,45,43,2,6,62,1,1,2,1,2,1,1,1,44,36,2,1,44,1,6,66,1,1,2,4,44,36,44,2,6,70,1,5,1,1,42,36,44,4,2,75,1,4,42,36,42,4,2,76,1,5,42,36,42,4,2,82,42,36,42,88,42,36,42,88,42,36,42,88,42,36,42,88,1,1,46,24,48,92,28,56,1,1,24,1,1,94,1,1,28,56,28,1,1,92,28,60,24,1,1,92,1,3,26,60,26,3,1,88,28,64,24,1,1,1,1,86,3,1,26,64,28,90,28,60,28,90,28,64,26,1,1,86,30,64,28,1,1,84,30,64,30,82,32,64,30,80,2,2,30,64,30,3,1,74,4,2,30,64,30,2,2,1,1,74,1,1,32,64,30,1,2,77,34,64,32,1,1,74,36,64,31,1,2,1,1,70,38,64,30,1,5,1,1,66,40,64,38,1,1,58,46,64,31,1,12,1,1,46,52,1,1,60,32,1,19,1,1,36,58,60,56,1,1,24,66,60,64,1,1,8,74,60,148,60,148,60,148,60,148,60,148,60,148,60,148,60,148,60,148,60,148,60,148,60,148,60,150,56,152,56,152,56,152,56,152,56,152,56,152,56,152,56,152,1,1,52,156,52,156,52,156,52,156,52,156,52,156,52,156,52,156,1,1,48,123,1,36,48,122,2,36,48,122,1,37,48,125,1,34,48,35,1,88,2,34,48,34,2,88,2,34,48,34,2,88,2,34,48,34,2,88,2,34,48,34,2,45,1,42,2,34,48,34,2,44,6,1,1,36,2,34,48,34,2,1,1,3,1,32,52,34,48,34,92,1,1,32,48,34,94,1,1,30,48,32,98,30,48,30,100,1,1,28,48,1,1,28,102,26,52,26,108,1,1,20,52,22,114,1,1,18,52,20,120,16,52,1,1,14,124,1,1,12,56,14,62,2704,2410,1,65,2,34,1,1,6,56,8,28,1,1,1,1,8,56,12,12,14,2,58,70,76,24,12,4,54,74,76,24,12,4,1,1,50,76,56,8,12,24,12,6,1,1,46,78,1,1,52,16,1,1,4,24,4,1,1,238,12,1,1,2,56,1,1,70,76,24,12,4,52,1,1,74,76,24,12,4,50,1,1,76,54,1,1,8,12,24,12,6,46,1,1,78,54,16,4,1,1,24,6,238,16,416,16,416,18,120,3201,1,4,4,1,13,2,4,63,37,2,2,54,44,52,44,51,45,50,48,48,46,50,48,48,48,45,1,2,48,44,2,1,49,2,2,1,1,36,52,2,6,36,60,36,60,36,1,1,56,38,60,2e3,4,1,13,2,4,13,1,2,2,1,25,2,2,7,41,2,130,2,352,324,1,5,30,1,10,1,1,2,465,4,8,4,7,1,24,5,7,7,2,81,92,10,954,3236,44,1,1,2,42,1,1,4,42,6,42,6,40,1,1,6,38,1,1,8,44,4,44,4,92,1,1,2,44,1,1,2,44,4,44,4,44,4,42,1,1,4,42,6,44,4,44,214,800,4,2,117,3,430,1058,4,42,6,42,6,42,6,40,8,38,1,1,8,44,4,44,4,92,1,1,2,44,4,44,4,44,4,44,4,42,6,42,1,1,4,44,4,44,214,800,2,2,117,3,432,1014,5616,46,1,11,1,2,1,8,4,52,8,1,23,34,6,1,2,1,22,30,1,1,6,1,2,1,24,30,2,1,1,4,1,1,8,1,17,28,1,2,1,6,8,1,1,2,16,30,4,1,1,4,26,4,10,40,6,40,6,40,6,40,4,1,1,40,6,40,286,3,5,6,4,110,3,3,324,108,413,3,1476,198,244,34,2,10,2,10,4,8,4,52,32,34,32,30,36,30,4,4,28,28,4,6,10,2,16,30,6,4,26,4,10,40,6,40,6,40,6,40,6,40,6,40,282,1,9,5,3,114,3,3,324,108,413,3,1476,198,816,816,19054,1,1,10,12,1,53,1,1,1,13,1,1,10,1292,128,10628,2,44,8,1,1,3266,2,68,4,10,4,188,1,5,304,428,2,1,1,42,8,3268,2,1,1,66,4,10,4,188,1,7,302,428,4855,1,1,1,140,2,2,6,78,1,1,4,80,1,1,1,1317,4,144,1,1,1,1,2,78,6,80,4,4992]}];function G4(e){let t=e.attributes.position.array,n=new Uint32Array(t.buffer,t.byteOffset,t.length),r=2166136261;for(let a=0;a<n.length;a++)r=Math.imul(r^n[a],16777619);let i=e.index.array;for(let a=0;a<i.length;a++)r=Math.imul(r^i[a],16777619);return r>>>0}var qe=new WeakMap,G2=new WeakMap,W2=new Q1.Matrix4,Q0=new Q1.Vector3;function W4(e,t){let n=e.index.array,r=new Uint32Array(3*t.visible),i=0,a=0;for(let o=0;o<t.steps.length;o+=2){let s=i+3*t.steps[o];r.set(n.subarray(i,s),a),a+=s-i,i=s+3*t.steps[o+1]}return r.set(n.subarray(i),a),r}function j4(e,t){let n=new Q1.BufferGeometry;n.attributes=e.attributes,n.setIndex(new Q1.BufferAttribute(t,1)),n.boundingSphere=e.boundingSphere,n.boundingBox=e.boundingBox;function r(){e.removeEventListener("dispose",r),qe.delete(e),n.dispose()}return e.addEventListener("dispose",r),n}function j2(e,t,n){let r=H4[e.id],i=t.index,a=t.attributes.position;if(!r||a.count!==r.vertices||i?.count!==3*r.triangles)return;let o=qe.get(t);if(o||(o={compact:null,valid:!1},qe.set(t,o)),(o.position!==a||o.index!==i||o.pv!==a.version||o.iv!==i.version||o.rule!==r)&&(o.valid=G4(t)===r.hash,o.position=a,o.index=i,o.pv=a.version,o.iv=i.version,o.rule=r,o.valid&&!o.compact&&(o.compact=j4(t,n??W4(t,r)))),o.valid&&o.compact.attributes===t.attributes)return o.compact}function Qe(e){if(!(e.lite||!e.body?.index))return j2(e,e.body)}function q4(e,t){if(!t?.isPerspectiveCamera||!e.matrixWorld)return!1;let n=t.matrixWorld.elements,r=e.matrixWorld.elements;if((n[12]-r[12])*n[8]+(n[13]-r[13])*n[9]+(n[14]-r[14])*n[10]<=t.near+3.1)return!1;W2.copy(e.matrixWorld).invert(),Q0.setFromMatrixPosition(t.matrixWorld).applyMatrix4(W2);let a=B4,o=Q0.y-a.k*Q0.z;return Math.abs(Q0.x)<=a.x&&Q0.z>=a.near&&Q0.z<=a.far&&o>=a.lo&&o<=a.hi}function q2(e,t,n,r){if(!n||!e?.visible||e.data.lite)return;let{data:i,shell:a}=e,{material:o,geometry:s}=a,l=s!==i.body;if(l){if(r?.car!==e||r.damaged!==!1||r.disposed||r.pristine!==i.body||r.geometry!==s||r.material!==o)return}else if(o!==e.material)return;if(!a.visible||o.side!==Q1.DoubleSide||o.transparent||o.clippingPlanes||!o.depthTest||!o.depthWrite||o.alphaTest>0||o.wireframe||!s.index||s.drawRange.start||s.drawRange.count<s.index.count||!q4(a,t))return;let c=Qe(i);if(!c)return;let h=l?j2(i,s,c.index.array):c;if(!h)return;let f=G2.get(e);return f?.compact!==h&&(f={compact:h,restore(){a.geometry===h&&(a.geometry=s)}},G2.set(e,f)),a.geometry=h,f.restore}var Q2=F(I(),1),Q4=6,Xe=new Q2.Vector4(1,1,1,1);function X2(){return Array.from({length:Q4+1},()=>Xe.clone())}function Y2(e,t,n,r){e[0].copy(t.sampleLamps?.()??t.lampHealth??Xe);for(let i=1;i<e.length;i++){let a=n[i-1];e[i].copy(a?.sampleLamps?.()??a?.lampHealth??Xe)}r?.params.mirrorLamps?.value.copy(e[0])}var a1=F(I(),1);var Bt=F(I()),{clamp:X,lerp:X4}=Bt.MathUtils,K=X4,u1=Math.PI*2,p1=24e3,Ht=1e9,V=80,Ye=4.25,X0=4.68,Z2=[{name:"Lake Forest",label:"Lake Forest",start:0}],K2="Bosco Sera",G=[],j=[],Y=[];var s1=[[-400,260],[420,1180],[1330,2100],[2240,3300],[3460,4700],[4860,6400],[6560,8100],[8250,9900],[10050,13600]],L=(e,t,n=0)=>{for(let r=0;r<t.length;r++){let i=t[r];if(e<i[0]-n)return null;if(e<=i[1]+n)return i}return null};function N(e,t,n){let r=X((n-e)/(t-e),0,1);return r*r*(3-2*r)}function r1(e,t,n){let r=L(e,t,n);return r?N(-n,0,Math.min(e-r[0],r[1]-e)):0}function l1(e){let t=e|0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Ot(e){let t=Math.imul(e^1370948239,1759714724);return t=Math.imul(t^t>>>14,458671337),((t^t>>>13)>>>0)/2147483648-1}function W(e,t){let n=Math.floor(e),r=Math.floor(t),i=N(0,1,e-n),a=N(0,1,t-r),o=n+r*9311;return K(K(Ot(o),Ot(o+1),i),K(Ot(o+9311),Ot(o+9312),i),a)}var J2=()=>0;var Ze=24,Y0={strip:!0},Y4=(e,t)=>({d:t,off:e,a:0});var O=()=>0,v0=()=>0,g0=()=>Ze,W1=()=>0,M1=()=>0,p0=13.513,e0=p0-Ye,Gt=6,m0=3.4,z0=!0,Z0=!1;function $2(e){Gt=e,p0=e*2.2+.313,e0=p0-Ye}globalThis.STRIP_LANES&&$2(globalThis.STRIP_LANES);var Z4=e=>Math.abs(e)<=m0?e*(m0+e0)/m0:e+Math.sign(e)*e0,Ke=e=>Math.abs(e)<=m0+e0?e*m0/(m0+e0):e-Math.sign(e)*e0;function D(e,t=0,n=0,r=new Bt.Vector3){return r.set(Z4(t),Ze+n,-e)}var m1=()=>0,v1=()=>10,g1=e=>g0(e),X1=()=>0;function Wt(e,t){let n=Math.abs(e),r=Math.max(0,n-p0-10),i=1-Math.abs(W(e*.0052+7,t*.0052)),a=W(e*.0021+40,t*.0021);return Ze+.35*Math.min(r,60)+Math.pow(r,1.05)*(.2+.3*i*i+.12*a)+W(e*.021,t*.021)*Math.min(7,r*.08)}function j1(e,t){if(t<-32){if(t<=-166)return-7;let s=j1(e,-32);if(s<0)return-7;let l=r1(e,s1,76),c=W(e*.0082,62.59),h=W(e*.021,19.36),f=X(7+Math.pow(s,.863)*1.32+l*18+c*18+h*9,13,100),d=-t-32,v=W(e*.052,d*.039)+.47*W(e*.119,d*.092),m=(d+N(0,22,d)*(v*4.32+2.35*W(e*.155,d*.182)))/f,g=(3.47*v+7.82*c+4.31*h+2.64*W(e*.029,d*.031))*N(0,13,d),p=1-Math.abs(W(.034*e+d*.006,d*.032)),w=g*(1-N(.78,1.08,m)),b=N(0,.157,m)*(1-N(.54,1,m));return K(X(s*(1-m)+w+b*(p*7.9-6),-7,Math.max(6,s+3)),-7,N(74,96,d))}let n=Math.max(0,Math.abs(t)-Ye),r=(W(e/21,t/9)+.55*W(e/7,t/3)+.2*W(e/2,t/1.26))*Math.min(3.1,.07+n*.128),i=r1(e,s1,76),a;if(t>0){let s=.87+.31*Math.cos(e*.021)+.56*W(e/83,15);a=.043+Math.max(0,n-.95)*(.78+.36*s)*Math.max(.16,s),a+=r+.14*W(e*.24,t*.2)}else{let s=1.09+.35*W(e*.009,52);a=.01-Math.max(0,n-1.11)*s+r,a=K(a,Math.max(0,n-1.32)*(.35+W(e*.019,42)*.32)+r*1.29,i*.98)}let o=g0(e)-.038+N(0,.84,n)*a;if(t>14){let s=D(e,t);o=K(o,Wt(s.x,s.z),N(14,62,t))}return t<-29&&(o-=-(t+29)/54*Math.max(0,o+5)*.81),o}function V1(e,t,n=0){let r=D(e,t);return r.y=j1(e,t)+n,r}var vt=()=>0;var Y1=(e,t,n,r,i)=>N(t,n,e)*(1-N(r,i,e));function t5(e,t,n){let r=0,i=0,a=1;return typeof t=="object"?(e.wetness=t.damp,e.rain=t.rain*(1-vt(n)),e.cover=t.cover,e):(t===0?(r=.867*Y1(n,4440,4690,4970,5310)+.56*Y1(n,5760,6010,6510,6900)+Y1(n,12370,12910,13725,14310)+.39*Y1(n,18510,18780,19150,19660),i=.912*Y1(n,4110,4700,5150,5790)+.665*Y1(n,5530,5950,6570,7380)+.966*Y1(n,11580,12870,13750,14920)+.475*Y1(n,18020,18610,19130,19890),a=1-.725*Y1(n,7800,9250,11450,12520)-.822*Y1(n,14370,16600,17900,18670)):t===2?(r=1,i=.974):t===3&&(a=0),e.wetness=a,e.rain=r*(1-vt(n)),e.cover=i,e)}var jt=[[.98,.9,.76],[1,.69,.38],[.81,.925,1],[1,.805,.535],[.884,.954,1],[1,.73,.426],[.829,.938,1],[1,.688,.391],[1,.888,.73],[.85,.942,1]];var $e=["weather","chip","fields","beads","bark","schist","slate","groves","treeline.webp","luce.webp","tramonto.webp","aretes.webp"];async function e5(e,t,n){let r=await Promise.all(e.map(async i=>{let a=i.includes(".")?i:i+".webp",o=await H2(a,n),s=a.split(".")[0];return o.name=s,o.wrapS=o.wrapT=a1.RepeatWrapping,["luce","tramonto","aretes"].includes(s)&&(o.wrapT=a1.ClampToEdgeWrapping),["weather","chip"].includes(s)&&(o.anisotropy=4),["bark","schist","slate"].includes(s)&&(o.anisotropy=2),t?.(),[s,{value:o}]}));return Object.fromEntries(r)}var n0=(e=0,t=0,n=0)=>new a1.Vector3(e,t,n),Je=()=>new a1.Matrix4,B=e=>({value:e}),qt=class{constructor(t){this.u={...t,timedRun:B(0),sun:B(n0()),keyLight:B(n0()),bounce:B(n0()),mist:B(n0()),shadeVP:B(Je()),shadeDepth:B(null),shadePixel:B(1/2048),passId:B(0),shadeLastVP:B(Je()),shadeLast:B(null),shadeHistory:B(0),probe:B(null),mirrorMap:B(null),mirrorVP:B(Je()),terrainReach:B(new a1.Vector2(930,467)),clock:B(0),dusk:B(0),seaGate:B(0),waterLevel:B(0),rangeShift:B(0),damp:B(1),rain:B(0),rainCloud:B(0),canopySample:B(new a1.Vector2),under:B(0),tunnelHue:B(n0(.98,.9,.76)),odometer:B(0),forest:B(0),sight:B(650),eyePos:B(n0()),playerPos:B(n0()),playerDir:B(n0()),brakePower:B(0),lampsOn:B(0),wind:B(0),lampOutput:B(X2()),cars:B(Array.from({length:6},()=>new a1.Vector4(1e4,0,1e4,0))),axes:B(Array.from({length:6},()=>n0(0,0,-1)))},this.style="afternoon",this.weather=0,this.local={},this.update(0,0)}update(t,n){let r=this.u,{rain:i,wetness:a,cover:o}=t5(this.local,this.weather,t);r.rain.value=i,r.damp.value=a,r.rainCloud.value=o;let s=this.style==="sunset"?1:this.style==="journey"?N(12500,23500,t):0,l=-.536,c=K(.206,.062,s);if(r.canopySample.value.set(0,0),r.clock.value=n%2048,r.dusk.value=s,r.seaGate.value=N(17260,20620,t),r.sun.value.set(Math.sin(l)*Math.cos(c),Math.sin(c),-Math.cos(l)*Math.cos(c)),r.keyLight.value.set(K(1.09,1.22,s),K(.94,.639,s),K(.71,.32,s)),r.bounce.value.set(K(.465,.378,s),K(.495,.341,s),K(.547,.39,s)),r.mist.value.set(K(.728,.803,s),K(.805,.623,s),K(.871,.571,s)),o>0){let f=r.keyLight.value,d=r.bounce.value,v=r.mist.value;f.multiplyScalar(1-.933*o),d.set(K(d.x,.489-s*.079,o),K(d.y,.541-s*.131,o),K(d.z,.593-s*.151,o)),v.set(K(v.x,.566-s*.107,o),K(v.y,.625-s*.159,o),K(v.z,.675-s*.171,o))}r.under.value=vt(t),r.odometer.value=t;let h=L(t,G,281);h&&r.tunnelHue.value.fromArray(jt[G.indexOf(h)]),r.rangeShift.value=t*79e-6}};function n5(e,t,n){let r=(e.right-e.left)/(t*e.zoom),i=(e.top-e.bottom)/(n*e.zoom),a=e.matrixWorldInverse.elements;e.translateX(a[12]-Math.round(a[12]/r)*r),e.translateY(a[13]-Math.round(a[13]/i)*i),e.updateMatrixWorld()}var e1=`
uniform vec3 sun, keyLight, bounce, mist, eyePos, playerPos, playerDir;
uniform sampler2DShadow shadeDepth,shadeLast;
uniform mat4 shadeLastVP;
uniform float shadeHistory;
uniform sampler2D fields;
uniform mat4 shadeVP;
uniform float shadePixel,passId,dusk,clock,rangeShift,under,sight,forest,rainCloud;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
vec3 safeNorm(vec3 x){return x*inversesqrt(max(1.e-8,dot(x,x)));}
float sunShaft(vec3 v){float k=max(0.,dot(v,sun));return k*k*k*k;}
vec3 fogTint(vec3 v){
  float k=sunShaft(v);
  return mist*(.78+.22*k)+vec3(.132,.082,.027)*k*(1.-rainCloud);
}
vec3 aerial(vec3 col,vec3 p){
  vec3 ray=p-cameraPosition;
  float dist=length(ray);
  float thick=.00082+forest*.00197+rainCloud*.00581;
  float haze=1.-exp(-dist*thick);
  float falloff=smoothstep(.64,1.,dist/sight);
  return mix(col,fogTint(ray/max(.001,dist)),haze+falloff*(1.-haze)*.56);
}
vec3 ambientLight(vec3 n,vec3 p){
  return bounce*(.847+.306*n.y+.055*n.x)*mix(1.,.452,under);
}
float coverageAt(sampler2DShadow atlas,vec3 s){
  float g=max(abs(s.x-.5),abs(s.y-.5));
  if(g>.50||s.z<0.||s.z>=1.)return 1.;
  if(passId>.5)return texture(atlas,s);
  vec2 t=vec2(shadePixel,shadePixel*1.6);
  vec2 o=vec2(.749,.36);
  // Four hardware-filtered comparison taps at the corners of a rotated grid.
  float a=texture(atlas,s+vec3(o*t,0.));
  a+=texture(atlas,s-vec3(o*t,0.));
  if(shadePixel>.000635)return mix(a*.5,1.,smoothstep(.405,.50,g));
  a+=texture(atlas,s+vec3(vec2(-o.y,o.x)*t,0.));
  a+=texture(atlas,s-vec3(vec2(-o.y,o.x)*t,0.));
  return mix(a*.25,1.,smoothstep(.405,.50,g));
}
float staticShadow(vec3 p){
  vec3 here=(shadeVP*vec4(p,1.)).xyz*.5+.5;
  float sunlit=coverageAt(shadeDepth,here);
  if(shadeHistory>0.){
    vec3 last=(shadeLastVP*vec4(p,1.)).xyz*.5+.5;
    sunlit=mix(sunlit,coverageAt(shadeLast,last),shadeHistory);
  }
  return sunlit;
}
float surfaceLight(vec3 p,vec3 n){
  float sh=staticShadow(p+n*.036+sun*.034);
  return sh*(1.-under*.993);
}
float hash21(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
`,K4=`
uniform sampler2D luce,tramonto,aretes,lagoMap;
uniform mat4 lagoVP;
uniform float seaGate;
const float itau=.15915494309;
vec3 air(vec3 d,float u){
  // Both lookup tables describe the same 3D cloud. Their channels contain
  // integrated opacity, skylight and visibility, then transmission towards
  // the two sun elevations and the high cirrus layer. The same calculation
  // is used in the road mirror, lake, and each face of the car probe.
  float el=asin(clamp(d.y,-.04,1.));
  vec2 uv=vec2(u,(el+.045)*.618889);
  float height=max(.0,d.y);
  float broad=smoothstep(.011,.736,height);
  float s=sat(dot(d,sun));
  float s2=s*s,s4=s2*s2,s8=s4*s4,s16=s8*s8;
  float shoulder=s16*s16;
  float solar=shoulder*shoulder;
  vec3 volume=textureLod(luce,uv,.886*passId).rgb;
  vec3 paths=textureLod(tramonto,uv,.886*passId).rgb;
  float strength=min(volume.r,volume.b);
  float high=paths.b;
  float silver=min(strength,mix(paths.r,paths.g,dusk));
  float warm=exp(-height*7.26);
  vec3 day=mix(vec3(.907,.931,.968),vec3(.243,.443,.711),1.-exp(-height*3.23));
  day+=vec3(.135,.092,.057)*s8;
  vec3 late=mix(vec3(.959,.637,.417),vec3(.176,.251,.422),1.-exp(-height*4.143));
  late+=vec3(.284,.054,-.057)*s8;
  late=mix(late,vec3(1.,.817,.522),warm*(.22+.78*s4));
  vec3 color=mix(day,late,dusk);
  vec3 lamp=mix(vec3(1.,.954,.863),vec3(1.,.595,.256),dusk);
  color=mix(color,mix(vec3(.967,.973,.983),vec3(.956,.555,.437),dusk),high*(.378+.53*broad));
  // Front layers filter the light from behind them. Keep the lower
  // surface cool to separate bright, sun-facing edges from the core.
  vec3 foot=mix(vec3(.251,.282,.346),vec3(.187,.18,.264),dusk);
  vec3 ambient=foot*strength+min(strength,volume.g)*mix(vec3(.419,.431,.466),vec3(.24,.205,.226),dusk);
  float glow=(.592+.253*s8+.531*shoulder+.813*solar);
  float inner=sqrt(silver*strength);
  vec3 cloud=ambient+lamp*glow*(silver*.737+inner*.263);
  float back=mix(.763,.31,dusk);
  cloud+=vec3(.161,.155,.14)*s8*strength*back;
  color=color*(1.-strength)+cloud;
  float halo=solar*solar;
  color+=lamp*(shoulder*.128+halo*.299+halo*halo*.41)*(.412+.588*(1.-volume.r));
  // Do not wipe out the storm texture when the rain reaches the valley.
  float y=dot(color,vec3(.213,.715,.072));
  vec3 storm=mist*(.911+(y-.61)*.769-.327*broad);
  color=mix(color,storm,rainCloud);
  vec3 excess=max(color-.764,vec3(0.));
  color=min(color,vec3(.764))+.21*excess/(.208+.895*excess);
  float disc=smoothstep(.999932,.999961,s);
  float corona=.22*pow(s,467.)+.243*pow(s,1968.);
  color+=mix(vec3(1.,.942,.844),vec3(1.,.807,.461),dusk)*
    (corona+disc*.652)*(1.-rainCloud)*(.801+.199*(1.-volume.r));
  return color;
}
vec3 mountain(vec3 d,float u,float angle,vec3 sky){
  float ua=u+rangeShift*itau;
  float cosSun=sunShaft(d);
  // The valley narrows to a broken line of headlands where it opens
  // onto the water. Taller peaks stay behind the driver in the east.
  // Looking out of the bay the alpine skyline recedes into the low
  // blue distance. Vary the whole mountain group together, preserving
  // the undistorted shape of individual peaks at the water's edge.
  float sea=seaGate*smoothstep(-.86,.513,-d.x+max(0.,d.z)*.18);
  float relief=.947/(1.+sea*sea*(3.74+1.62*cosSun));
  vec2 suv=vec2(ua,(angle/relief+.051)/.47);
  vec4 mountain=textureLod(aretes,suv,passId*.75+.03);
  // Resolve the cold snow flutes against the warmer western faces.
  // Limit local contrast to solid texels so a distant ridge never gains
  // a fringe where it meets the sky.
  vec4 broad=textureLod(aretes,suv,1.71+passId*.55);
  vec3 ridge=mountain.rgb+clamp(mountain.rgb-broad.rgb,vec3(-.133),vec3(.133))*(.524*broad.a);
  float summit=smoothstep(.044,.193,suv.y*.47-.051);
  float lit=dot(ridge,vec3(.211,.714,.075));
  float snow=smoothstep(.503,.74,lit+.047*summit);
  float fluting=smoothstep(.045,.15,ridge.b-ridge.r+.082);
  vec3 shade=ridge*vec3(.744,.903,1.121)+vec3(.012,.036,.066)*(.601+.399*fluting);
  vec3 cornice=mix(ridge*vec3(.981,1.029,1.067),vec3(.932,.964,.993),.117);
  ridge=mix(ridge,mix(shade,cornice,snow),(.291+.683*summit)*(1.-.468*dusk));
  vec3 warm=vec3(1.,.59,.281)*cosSun;
  ridge=mix(ridge,ridge*vec3(.574,.547,.641)+warm*.29,dusk);
  ridge=mix(ridge,(ridge*.419+vec3(.183,.216,.254))*(1.-dusk*.25),sea);
  vec2 puv=vec2(ua*8.,angle*3.35);
  vec3 billow=textureLod(fields,puv+vec2(clock/2048.,0.),1.341+passId).rgb;
  vec3 eddies=textureLod(fields,vec2(ua*22.,angle*12.)+billow.gb*.067,2.1+passId).rgb;
  float height=angle-(.063+.097*(billow.b-.5))*relief;
  float lowMist=exp(-abs(height)*26.);
  float field=billow.x*.739+eddies.g*.46+.23*(eddies.r-.5);
  float fog=lowMist*smoothstep(.416,.881,field)*.858;
  ridge=mix(ridge,fogTint(d)*1.126,fog);
  ridge+=cosSun*cosSun*vec3(.091,.077,.062)*(1.-.734*summit);
  ridge=mix(ridge,mist,.81*rainCloud);
  ridge=mix(ridge,mist*.784+.082*warm,sea*.37);
  vec3 c=mix(sky,ridge,mountain.a);
  return c;
}
vec3 atmosphere(vec3 d){
  float u=atan(d.x,-d.z)*itau+.5;
  float angle=d.y*inversesqrt(max(.00001,1.-d.y*d.y));
  vec3 sky=air(d,u);
  vec3 c=sky;
  if(angle<.423)c=mountain(d,u,angle+eyePos.y*.000065,sky);
  return c;
}
uniform sampler2D onda;
vec3 lake(vec3 d,vec3 camera){
  float t=-camera.y/min(-.0001,d.y);
  vec2 p=camera.xz+d.xz*t;
  // Decimetre chop travels on a larger swell. Integer repeats over the
  // clock cycle keep the wave phase continuous on long drives.
  float epoch=clock/2048.;
  vec4 swell=texture2D(onda,p/48.-vec2(36.,83.)*epoch);
  vec2 chop=texture2D(onda,p/13.+vec2(55.,-122.)*epoch).ba-.5;
  vec4 gust=texture2D(fields,p*.00352-vec2(7.,18.)*epoch);
  vec2 cap=texture2D(onda,mat2(.844,.536,-.536,.844)*p/5.33-vec2(57.,196.)*epoch).ba-.5;
  float turbulence=.61+.69*smoothstep(.22,.783,gust.b)+rainCloud*.52;
  vec2 ripples=(swell.rg-.5)*.216+turbulence*(.168*chop+.102*cap);
  // Unresolved short crests disappear into the longer onshore swell.
  vec4 banding=texture2D(fields,p*vec2(.0078,.033)+vec2(-9.,-21.)*epoch);
  ripples+=(banding.gr-.5)*(.053+.069*smoothstep(129.,1508.,t));
  // A pixel against the far bank can cover more than a complete wave
  // tile. Resolve that missing band of reflected energy in angular space
  // with log spacing in distance and an unbroken periodic azimuth.
  float distant=smoothstep(183.,1184.,t)*smoothstep(.0,.032,-d.y);
  float pitch=log(.028-d.y);
  vec2 quarter=vec2(atan(d.x,-d.z)*itau,pitch);
  vec2 bearing=camera.xz*vec2(.00018,.00014);
  vec4 swellFar=textureLod(onda,quarter*vec2(2.,.241)+bearing+vec2(-1.,4.)*epoch,.18+.61*passId)-.5;
  vec4 crest=textureLod(onda,quarter*vec2(5.,.448)+bearing.yx*2.-vec2(4.,-7.)*epoch,.241+.53*passId)-.5;
  vec2 run=swellFar.ba*.54+crest.ba*.46;
  vec2 seaFace=distant*(swellFar.rg*.028+run*.072);
  ripples+=seaFace;
  vec3 norm=normalize(vec3(ripples.x,1.,ripples.y));
  vec3 ray=reflect(d,norm);
  vec3 sky=atmosphere(vec3(ray.x,abs(ray.y),ray.z));
  float grazing=1.-clamp(-dot(d,norm),.0,1.);
  float fresnel=.022+.978*sq(sq(grazing))*grazing;
  // Work in the same display-referred response as the rest of the valley.
  float r=sqrt(fresnel);
  vec3 tint=mix(vec3(.032,.219,.268),vec3(.081,.325,.359),smoothstep(.19,.872,gust.g));
  tint=mix(tint,tint*vec3(.91,.649,.737),dusk);
  float caustic=(gust.x-.5)*.235+(banding.g-.5)*.237+(swell.g-.5)*.108;
  vec3 water=tint*(1.+caustic);
  vec4 hit=lagoVP*vec4(p.x,0.,p.y,1.);
  vec2 spot=hit.xy/hit.w*.5+.5;
  float reach=1.-smoothstep(1483.,5370.,t);
  float mask=min(min(spot.x,spot.y),min(1.-spot.x,1.-spot.y));
  vec2 distortion=ripples*mix(vec2(.226,.491),vec2(.074,.247),grazing)*(.225+.775*reach);
  // Blur in the long axis of the reflection lobe. Alpha and radiance
  // are filtered together to keep luminous water visible between masts.
  vec2 uv=spot+distortion+seaFace*vec2(.053,.151);
  vec2 widthUV=vec2(.00161,.00424)*distant;
  vec4 remote=texture2D(lagoMap,uv)*.438;
  remote+=texture2D(lagoMap,uv+widthUV)*.281;
  remote+=texture2D(lagoMap,uv-widthUV)*.281;
  vec3 shore=remote.rgb/max(remote.a,.21);
  float reflectivity=remote.a*step(.01,hit.w)*smoothstep(0.,.056,mask);
  vec3 reflection=mix(sky,shore,reflectivity);
  vec3 c=mix(water,reflection,.062+.73*r);
  // Occluded piers and shores interrupt the sky's long golden reflection.
  c*=1.-.152*reflectivity*(1.-r);
  float alignment=clamp(dot(ray,sun),0.,1.);
  float width=smoothstep(45.,532.,t);
  float s=pow(alignment,mix(2140.,498.,width));
  float glitter=max(0.,dot(normalize(ray.xz),normalize(sun.xz)));
  float band=pow(glitter,78.)*exp(-abs(ray.y-sun.y)*6.73);
  float split=band*(.078+max(.0,banding.z+chop.y-.48+run.x*distant)*1.433);
  float facets=clamp(.793+3.07*run.y+.603*crest.x,.237,1.378);
  s*=mix(1.,facets,distant);
  c*=1.+distant*(.261*run.y+.196*swellFar.x+.117*crest.y);
  c+=mix(vec3(1.,.822,.593),vec3(1.,.5,.18),dusk)*(2.24*s+split)*(1.-.924*reflectivity)*(1.-rainCloud);
  c=mix(c,mist,(.42+.385*smoothstep(155.,1130.,t))*rainCloud);
  c+=vec3(.068,.063,.078)*seaGate*(1.-rainCloud);
  c=mix(c,fogTint(d),.43*smoothstep(2000.,10000.,t));
  if(d.y>-.005)c=mix(atmosphere(d),c,smoothstep(.0,.005,-d.y));
  return c;
}
`;function i5(e){let t=new a1.Mesh(new a1.BoxGeometry(2,2,2),new a1.ShaderMaterial({uniforms:e,vertexShader:`
      varying vec3 vDir;
      void main(){
        vDir=position;
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip.xyww;
      }`,fragmentShader:e1+K4+`
      varying vec3 vDir;
      void main(){
        vec3 d=normalize(vDir);
        vec3 c;
        if(d.y<-.00001 && cameraPosition.y>0.)c=lake(d,cameraPosition);
        else c=atmosphere(d);
        gl_FragColor=vec4(c,1.);
      }`,side:a1.BackSide,depthWrite:!1,depthTest:!0}));return t.renderOrder=100,t.frustumCulled=!1,t}var J=F(I(),1);var i0=F(I(),1);function r5(){let e=[],t=[],n=[],r=l1(3500588579);function i(o,s,l,c,h,f){return e.push(o,s,l),t.push(c,h,f),e.length/3-1}for(let o=0;o<24;o++){let s=u1*(o*.618034+.07*r()),l=Math.cos(s),c=Math.sin(s),h=.32+r()*.68,f=.081+r()*.249,d=.036+.116*r(),v=.0066+.0071*r(),m=.68+r()*.505,g=[];for(let p of[0,.374,.719,1]){let w=d+f*p*p,b=h*(1.17*p-.35*p*p*p),u=v*(1-.435*p),x=w*l,y=w*c;if(p===1){let _=i(x,b,y,0,p,m);n.push(...g,_)}else{let _=i(x+c*u,b,y-l*u,0,p,m);i(x-c*u,b,y+l*u,0,p,m),g.length&&n.push(g[0],g[1],_,_,g[1],_+1),g[0]=_,g[1]=_+1}}}for(let o=0;o<6;o++){let s=o*u1/6+.19*r(),l=Math.cos(s),c=Math.sin(s),h=.086+.141*r(),f=h*l,d=h*c,v=.716+r()*.503,m=i(f*.63+.005*c,0,d*.63-.005*l,0,0,.86);if(i(f*.63-.005*c,0,d*.63+.005*l,0,0,.77),i(f,v,d,0,1,.97),n.push(m,m+1,m+2),o>2){let g=i(f,v-.087,d,1,1,.84);i(f-.0127*c,v+.075,d+.0127*l,1,1,1.057),i(f+.0127*c,v+.075,d-.0127*l,1,1,.78),i(f+.031*l,v+.221,d+.031*c,1,1,.953),n.push(g,g+1,g+2,g+1,g+2,g+3)}else{let g=i(f,v+.013,d,3,1,.99);for(let p=0;p<5;p++){let w=p*u1/5,b=Math.cos(w),u=Math.sin(w),x=i(f+.037*b-.012*u,v+.063*b,d+.037*u+.012*b,2,1,.86+r()*.252);i(f+.04*b+.012*u,v+.044*b+.029,d+.04*u-.012*b,2,1,.824+r()*.234),n.push(g,x,x+1)}}}let a=new i0.BufferGeometry;return a.setAttribute("position",new i0.Float32BufferAttribute(e,3)),a.setAttribute("anatomy",new i0.Float32BufferAttribute(t,3)),a.setIndex(n),a.computeVertexNormals(),a}function a5(e){return new i0.ShaderMaterial({side:i0.DoubleSide,uniforms:{...e,grassRange:{value:1}},vertexShader:`
      attribute vec3 anatomy;
      varying vec3 P,C,N;
      varying float ao;
      uniform vec3 playerPos;
      uniform float clock,grassRange;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        float range=length(root.xz-playerPos.xz);
        float tall=1.-smoothstep(15.,29.,range/grassRange);
        vec3 p=mat3(instanceMatrix)*position;
        float tide=sin(.617*root.z+.432*root.x+clock*2.85);
        float gust=sin(.781*root.x+.232*root.z-clock*1.67);
        float t=anatomy.y;
        p.xz+=vec2(.014*tide+.023*gust,.012*gust)*t*t;
        P=root+p*tall;
        N=normalize(mat3(instanceMatrix)*normal);
        float flowers=instanceMatrix[0].w;
        vec3 grass=mix(vec3(.107,.123,.039),vec3(.367,.426,.154),t);
        if(anatomy.x==1.)grass=vec3(.559,.491,.254);
        if(anatomy.x>=2.){
          if(flowers>.5){
            if(anatomy.x>2.5)grass=vec3(.956,.612,.137);
            else grass=flowers>.72?vec3(.774,.483,.689):vec3(.896,.851,.714);
          }else grass=vec3(.347,.38,.157);
        }
        C=grass*instanceColor*anatomy.z;
        ao=.314+.686*t;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }
    `,fragmentShader:e1+`
      varying vec3 P,C,N;
      varying float ao;
      void main(){
        vec3 n=normalize(N);
        float lit=surfaceLight(P,vec3(0.,1.,0.));
        float scatter=.251+.536*abs(dot(n,sun))+.287*sunShaft(normalize(P-eyePos));
        vec3 c=C*(bounce*(.739+.181*abs(n.y))+keyLight*lit*scatter)*ao;
        gl_FragColor=vec4(aerial(c,P),1.);
      }
    `})}var Qt=F(I(),1);function o5(e){e.attributes.position.count<65536&&e.index.array.BYTES_PER_ELEMENT===4&&e.setIndex(new Qt.BufferAttribute(new Uint16Array(e.index.array),1))}var J4=(e,t)=>e.getW(t+2)>.64?4:6,$4=[0,3,7,12,15,18,21,24,25,27,29],tn=[0,3,7,12,15,18,21,24,26,28,29];function s5(e){let{position:t,uv:n,info:r}=e.attributes,i=[],a=0;for(let s=0;s<t.count;){if(r.getX(s)>1.5){let p=J4(r,s),w=s+p-2,b=(t.getX(s)+t.getX(s+1))*.5,u=(t.getZ(s)+t.getZ(s+1))*.5;(r.getW(w)>.9||t.getY(s)<6.31||b*b+u*u>20.7)&&(i.push(s,s+1,w+1,w+1,w,s),a++),s+=p;continue}let l=s,c=1;for(;l+c<t.count&&n.getX(l+c)>0&&r.getX(l+c)<1.5;)c++;let h=r.getZ(l),f=0;do s+=c,f++;while(s<t.count&&r.getX(s)<1.5&&n.getX(s)===0&&r.getZ(s)===h&&n.getY(s)>n.getY(s-c));let d=c-1;if(f<2||d<3)throw Error("Missing branch rings");let v=d>=10;if(!v&&(t.getY(l)<1||f<3))continue;if(d===4){if(t.getY(l)>7.66)continue;let p=u=>Math.abs(t.getY(l+u)-t.getY(l+u+2)),w=l+(p(0)>p(1)?0:1),b=w+(f-1)*c;i.push(w,b,b+2,w,b+2,w+2);continue}let m=v?6:3,g=(p,w)=>{let b=l+p*c,u=l+w*c;for(let x=0;x<m;x++){let y=Math.round(d*x/m),_=Math.round(d*(x+1)/m);i.push(b+y,u+y,u+_,u+_,b+_,b+y)}};if(d===18&&f===30){let p=r.getX(l)>.5?tn:$4;for(let w=1;w<p.length;w++)g(p[w-1],p[w])}else if(d===6&&f===4)g(0,2),g(2,3);else if(d===6&&f===6){if(t.getY(l)>7.85){g(0,5);continue}g(0,1);let p=l+c,w=p,b=p;for(let x=2;x<=4;x+=2)t.getY(p+x)>t.getY(w)&&(w=p+x),t.getY(p+x)<t.getY(b)&&(b=p+x);let u=w-p;for(let x=2;x<f;x++){let y=l+x*c+u,_=l+x*c+(u+3)%6;i.push(w,y,_,_,b,w),w=y,b=_}}else{let p=v||f>=6?3:f-1;for(let w=0;w<f-1;w+=p)g(w,Math.min(w+p,f-1))}}if(a<30)throw Error("Incomplete crown");let o=new Qt.BufferGeometry;for(let s of Object.keys(e.attributes))o.setAttribute(s,e.attributes[s]);return o.setIndex(i),o.boundingSphere=e.boundingSphere,o}function K0(e,t,n,r,i,a,o,s,l,c,h,f,d,v,m){let g=Math.ceil(l/80),p=Math.ceil(c/80),w=Math.round(l*.908);return Object.freeze({label:e,scale:t,pixels:n,mirror:r,probe:i,air:a,shadow:o,density:s,ahead:l,back:c,forest:h,crown:f,limbs:d,stone:v,verge:m,road:g,rear:p,sight:w})}var gt=Object.freeze([K0("Auto",0,21e5,0,256,0,0,.87,930,467,734,57,17.5,174,1.07),K0("Low",.74,163e4,.344,192,.72,1280,.68,774,467,568,43,13.2,127,.81),K0("Medium",.935,235e4,.487,256,.935,1792,.935,935,467,754,64,18.3,188,1.16),K0("High",1,402e4,.64,320,1,2304,1,1088,549,924,81,23.5,226,1.37),K0("X-High",1.067,512e4,.763,384,1.14,3072,1.18,1250,625,1082,102,31,282,1.58),K0("Ultra",1.17,672e4,.875,512,1.28,3840,1.38,1410,709,1235,126,37.5,336,1.83)]),Ur=gt.map(e=>e.label);function l5(e,t,n,r,i){let a=Math.sqrt(i/(e*t));return Math.min(n*r,a*Math.min(1,r))}function c5(e,t,n,r,i,a,o,s,l){if(!n)return+(!t||e%2===0||i>1.636||a>.072)|+(o>.38&&(!t||e%2===1||o>1.795))<<1;let c=i>3.1||a>.052||s>=4||s>=3&&!r,h=o>3.77||o>.62&&(l>=4||l>=2&&!c&&!r);return Number(c)|Number(h)<<1}var l0=F(I(),1);var f1=Z0?[4.235,4.54,4.97,5.57,6.24,7.19,8.35,9.43,11.02,13.43,16.58,20.64,25.9,32,36.4,41,46.6,53,59.7,66,71,79.7,88,97,108.5,121,135,150.5,167,182,202,331,468]:[4.235,4.54,4.97,5.57,6.24,7.19,8.35,9.43,11.02,13.43,16.58,20.64,25.9,32,36.4,41,46.6,53,59.7,66,71,79.7,88,97,108.5,121],{sin:Xt,cos:Yt,abs:Zt,min:Kt,max:h5}=Math;function f5(e,t,n,r,i){let a=r.x-n.x,o=r.z-n.z,s=i.x-n.x,l=i.z-n.z,c=a*l-s*o,h=((e-n.x)*l-(t-n.z)*s)/c,f=(a*(t-n.z)-o*(e-n.x))/c;return h<-1e-6||f<-1e-6||h+f>1.000001?-1/0:n.y+h*(r.y-n.y)+f*(i.y-n.y)}function xt(e,t,n,r,i=.1){let a=D(e,t),o=Math.sign(t),s=O(e),l=a.x+r*Yt(n)+i*Xt(n),c=a.z+r*Xt(n)-i*Yt(n),h=e-r*Xt(n-s)+i*Yt(n-s),f=t+r*Yt(n-s)+i*Xt(n-s),d=h<e?e-2:e,v=0;for(;v<f1.length-2&&f1[v+1]<Zt(f);)v++;let m=(w,b)=>{if(b<0||b>=f1.length-1)return-1/0;let u=o*f1[o>0?b:b+1],x=o*f1[o>0?b+1:b],y=V1(w,x),_=V1(w+2,u),M=f5(l,c,V1(w,u),y,_);return Number.isFinite(M)?M:f5(l,c,y,V1(w+2,x),_)},g=m(d,v);if(!Number.isFinite(g)){for(let w of[0,-2,2])if(g=h5(m(d+w,v-1),m(d+w,v),m(d+w,v+1)),Number.isFinite(g))break}let p=L(h,j,24);if(p){let w=[7.94,6.59,6.74,7.59,6.85,6.63,6.39,6.87,8.34,6.76,7.83][j.indexOf(p)],b=N(0,20,Kt(h-p[0]+24,p[1]+24-h)),u=4.974+(w-4.974)*b;if(Zt(f)<u){let x=o>0&&(h<p[0]-2||h>p[1]+4),y=x?4.608:4.66,_=x?.121:.127+.01*b,M=Zt(f)-y,T=_+(.121+.051*Kt(1,b*3)-_)*Kt(1,M/(u-.236-y)),S=.124+.119*Kt(1,b*3);g=h5(g,g0(h)+f*M1(h)+(Zt(f)>=u-.224?S:T))}}return(Number.isFinite(g)?g:V1(h,f).y)-a.y}var r0=1536,Jt=e=>15+e,t2=Jt(G.length),L0=[];function a0(e,t,n,r,i,a,o="",s=16){L0[e]={cell:e,kind:t,x:n,y:r,width:i,height:a,label:o,pad:s}}a0(1,"chevron",0,0,384,384);L0[0]=L0[1];a0(2,"warning",384,0,384,384);a0(8,"warning",768,0,384,384);a0(3,"warning",1152,0,384,384);a0(4,"speed",0,384,320,336,"60");a0(5,"speed",320,384,320,336,"80");a0(7,"tunnel",640,384,384,336);var en=[...Z2.slice(1).map(e=>e.name),K2];for(let[e,t]of en.entries())a0(9+e,"direction",e%2*768,832+Math.floor(e/2)*232,768,232,t.toUpperCase());var nn=[[6,"3 km"],...G.map(([e,t],n)=>[Jt(n),t-e+" m"]),[t2,"300 m"]];for(let[e,[t,n]]of nn.entries()){let r=e<6?1024+e%2*256:(e-6)*256,i=e<6?384+Math.floor(e/2)*112:720;a0(t,"distance",r,i,256,112,n,10)}var{abs:N1,floor:rn,atan2:d5,cos:$t,sin:te}=Math,D0=new Map,an=new Map([[7374,7384],[16732,16792]]),on=new Map([[16730,16738],[16744,16752],[16758,16766],[17822,17828],[17836,17840],[17850,17854],[18158,18156],[22512,22520],[22526,22532]]),sn=new Map([[7044,.32],[17828,-.082]]),n2=e=>L(e,G,11)||L(e,j,26)||L(e,Y,7),e2=e=>Math.abs(e-Math.round(e/Ht)*Ht),i2=(e,t,n)=>{for(let r=e-n;r<=e+n;r+=2){let i=D0.get(r);if(i&&(!t||t===i.side))return!0}return!1};function J0(e,t,n,r,i=null,a=!1){let o=n==="direction",s=t*(o?6.48:n==="chevron"?5.057:5.019),l=O(e),c=D(e,s),h=D(e-(n==="chevron"?22:32),1.53),f=d5(c.x-h.x,h.z-c.z)-l,d=d5(te(f),$t(f)),v=l+X(d*.84,-.424,.424),m=o?Math.max(xt(e,s,v,-.88),xt(e,s,v,.88)):xt(e,s,v,0),g=Math.max(0,m-.236)+(sn.get(e)??0),p=g+(n==="warning"?i===null?1.987:2.35:n==="tunnel"?2.127:o?2.151:1.55),w=[{kind:n,cell:r,h:p,mirror:a}];if(i!==null){let u=i===4||i===5;w.push({kind:u?"speed":"distance",cell:i,h:g+(u?1.454:n==="tunnel"?1.443:1.662)})}let b={d:e,side:t,x:s,yaw:v,boards:w,h:p,half:o?1.408:n==="chevron"?.327:.533};D0.set(e,b)}function ln(e){let t=e*Ht,n,r=1/0;for(let i=t-46;i>=t-456;i-=2)if(!(i>23845||n2(i)||i2(i,0,20)))for(let a of[-1,1]){let o=a*6.48,s=D(i,o).y,l=j1(i,a*7.92)-s;if(l>1.41)continue;let c=j1(i,a*7.36)-s,h=j1(i,a*5.6)-s,f=.25*N1(t-110-i)/80+N1(c-h)*.19+N1(c)*.18+Math.max(0,l-.9)*1.7+N1(W1(i-34))*23+(a<0?.117:0);f<r&&(r=f,n=[i,a])}n&&J0(...n,"direction",e+8)}function cn(e){let t=D(e-46,1.48,1.154),n=D(e,5.32,1.16),r=n.x-t.x,i=n.z-t.z;for(let a=e-44;a<e;a+=2){let o=D(a),s=O(a),l=$t(s),c=te(s),h=t.x-o.x,f=t.z-o.z,d=X((f*l-h*c)/(r*c-i*l),0,1),v=(h+d*r)*l+(f+d*i)*c;if(v>4.6&&j1(a,v+.12)>t.y+(n.y-t.y)*d-.181)return!0}return!1}function hn(){for(let[i,[a]]of G.entries())for(let o=a-68;o>a-216;o-=2)if(!(n2(o)||e2(o)<13)){J0(o,1,"tunnel",7,Jt(i));break}for(let i=1;i<=6;i++)ln(i);J0(12,1,"warning",2,6);let e=12,t=-1/0,n=0,r=-1/0;for(let i=104;i<p1-176;i+=2){if(i-e<275)continue;let a=an.get(i)??i;if(n2(a)||i2(a,0,50)||e2(a)<18||a%44===0)continue;let o=W1(a+54),s=a>15770&&a<18680;if(N1(o)<.00565&&(!s||a-e<440)||cn(a))continue;let l=s||j1(a,11)-g0(a)>5.5,c=O(a+84)-O(a+24),h=O(a+157)-O(a+96),f=c*h<-.052,d=l&&!f&&a-t>870,v=d?3:f?2:8,m=d||Math.max(N1(o),N1(W1(a+81)),N1(W1(a+113)))>.0093?4:5,g=m===n&&a-r<890,p=g?f?t2:null:m,w=L(a,G,24);w&&a<w[0]?(J0(a,1,"speed",4),n=4,r=a):(J0(a,1,"warning",v,p,!d&&c<0),g||(n=m,r=a),d&&(t=a)),e=i}for(let i=0;i<p1-87;i+=14){let a=W1(i+3),o=i===28||i===42||i===56;if(!o&&(i<=56||N1(a)<.00671||N1(W1(i-11))<.0044&&N1(W1(i+17))<.0044)||L(i,G,9)||L(i,Y,3)||e2(i)<8||D0.has(i))continue;let s=L(i,j,24),l=on.get(i)??i;s&&!L(i,j,18)&&(l=i<s[0]?s[0]-18:s[1]+18);let c=o||W1(l+3)>0?-1:1,h=s?6:12;D0.has(l)||i2(l,c,h)||J0(l,c,"chevron",c<0?1:0,null,c>0)}}hn();var u5=e=>z0?(e%p1+p1)%p1:e,$0=e=>{let t=D0.get(u5(e));return t&&e!==t.d?{...t,d:e}:t};Y0?.strip&&D0.clear();var fn=Array.from(D0.values()).sort((e,t)=>e.d-t.d),x0=128,m5=[new Float32Array(p1+x0*2),new Float32Array(p1+x0*2)];for(let e of fn){let t=m5[e.side>0?1:0],n=e.side,r=D(e.d,e.x);r.x+=n*e.half*$t(e.yaw),r.z+=n*e.half*te(e.yaw);for(let a of[18,30,46]){let o=D(e.d-a,1.48),s=r.x-o.x,l=r.z-o.z;for(let c=e.d-a;c<=e.d+1;c++){let h=O(c),f=$t(h),d=te(h),v=D(c),m=o.x-v.x,g=o.z-v.z,p=X((g*f-m*d)/(s*d-l*f),0,1),w=(f*(m+s*p)+d*(g+l*p))*n;w>3.64&&(t[x0+c]=Math.max(t[x0+c],w+.28))}}let i=e.d===20062?1.731:e.half+.204;for(let a=e.d-1;a<=e.d+1;a++)t[x0+a]=Math.max(t[x0+a],N1(e.x)+i)}function S1(e,t,n=.64,r=.32){e=u5(e);let i=m5[t>0?1:0],a=0;for(let o=Math.max(0,x0+rn(e-n)),s=Math.min(i.length-1,x0+Math.ceil(e+n));o<=s;o++)i[o]>a&&(a=i[o]);return a?Math.max(0,a+r-N1(t)):0}function p5(e,t){let{d:n,x:r,yaw:i}=e;return xt(n,r,i,t)}function Z1(e,t,n=0){return t>7.23&&t<21.8+n&&e>4114-8.5-n&&e<4114+10.1+n}function r2(e){let t=l1(457*e+1923),n=e*2+t()*1.34,i=t()<.5?5.783+t()*1.832:v1(n)-.18-t()*1.85,a=(.233+t()**2*.756)*(Math.abs(n-4114)<2.13&&Math.abs(i-8.61)<1.86?.428:1);return{d:n,l:i,r:a,j:9+(t()>.5),yaw:t()-.5,height:.42+t()*.548,gloss:.723+t()*.347}}function v5(e,t,n){if(t>5296||n<3688)return;let r=[];for(let o=t/2-3;o<=n/2+3;o++)r.push(r2(o));let i=19,a=!1;for(let o=t*2;o<=n*2;o++){let s=o*.5,l=m1(s);if(l<.012){a=!1;continue}let c=g1(s),h=v1(s),f=X((g1(s+.571)-g1(s-.571))*5.04,0,1);for(let d=0;d<i;d++){let m=5.272+d*.392,g=0,p=0,w=0;for(let T of r){let S=(s-T.d)/T.r;if(S<-4.18||S>1.91)continue;let A=(m-T.l)/T.r,P=Math.abs(A);if(P>2.42)continue;let C=Math.hypot(A*1.14,S*.89),E=(1-N(.75,1.63,C))*N(-1.04,.71,S),k=Math.abs(P-.47+.214*S),z=(1-N(.086,1.04,k))*(1-N(.36,4.18,-S))*(1-N(0,.84,S)),U=N(.12,.32,T.height*T.r)*.6+.4,H=(1-N(.599,2.13,C))*A,q=N(-1.15,.095,S);p+=H*(q*1.25-.36)*U,w+=T.r*(E*.147-.047*z),g+=U*(E*.959+z*.868+Math.abs(H)*.311)}let b=D(s,m),u=Math.min(m-5.73,h-.3-m),x=(1-N(.39,2.231,Math.abs(m-8.61)))*(1-N(1.759,5.9,Math.abs(s-4114+.42))),y=X(g+x,0,1);p+=x*.45*(m-8.61),b.y=c-(1-l)*1.48+X(w,-.059,.124)+(.013+.062*y)*W(s*2,m*1.76);let _=1-N(.126,.71,u),M=e.vertex(b,m,s,[y,X(p,-1,1),f*(1-_*.47)]);a&&d&&e.quad(M-i-1,M-i,M,M-1)}a=!0}}function g5(e,t,n){let r=e.normal;for(let i=0;i<e.uv.length;i+=2){let a=e.uv[i],o=e.uv[i+1];if(o!==t&&o!==n)continue;let s=O(o),l=(g1(o+.5)-g1(o-.5))/Math.max(.5,1-a*W1(o)),c=1/Math.sqrt(1+l*l),h=i*1.5;r[h]=-Math.sin(s)*l*c,r[h+1]=c,r[h+2]=Math.cos(s)*l*c}return e}var{min:tt,max:a2,abs:ne}=Math,x5=[.884,.919,.505],y5=[.811,.96,1.121],dn=[38,42,45];function un(e,t){return L(e,j,26)||L(e,G,8)||L(e,Y,7)?!0:t<0?e>8657&&e<8890||e>17058&&e<17224||e>18204&&e<18265||e>23878&&e<24135:e>18161&&e<18216||e>17264&&e<17294||e>23944&&e<24021}function b5(e,t,n){let r=v1(e),i=g1(e)+n,a=r-1.72,o=r+1.06;for(let s=0;s<6;s++){let l=.5*(a+o);t(e,l).y<i?a=l:o=l}return o}function _5(e,t,n,r,i,a,o,s,l,c,h,f,d,v,m){let g=o*(.761+.237*v()),p=v()*u1;if(m){let u=p+O(n),x=.093+.088*d;h-=Math.sin(u)*x,f+=Math.cos(u)*x,l*=1.117}let w=(a===0?.033:.069)*o+(m?.041:.024)*s,b=tt(e(n,r-w).y,e(n,r+w).y,e(n-w,r).y,e(n+w,r).y);i.y=tt(i.y-.019*s,b+.039*s),t(24+a,i,o,s,g,p,l,c,h,f,d)}function mn(e,t,n,r,i,a,o){let s=l1(n*7919+11361);if(s()>.634+.176*a||(r+=(s()-.5)*.608,i-=.113+.249*s(),i<7.7||Z1(r,i,1.74)||S1(r,i,1.91,1.45)))return;let l=e(r,i);if(l.y<g1(r)-.065)return;let c=s()<.721,h=(c?.833:.652)+.469*s(),f=(c?.833:.614)+.382*s(),d=c?s():a2(0,tt(1,.51*o+.271*s()+.348));_5(e,t,r,i,l,c?0:2,h,f,.855+.265*s(),.896+.188*s(),(s()-.5)*.144,(s()-.5)*.17,d,s,!0)}function w5(e,t,n){let r=e*V;for(let i of[-1,1])for(let a=0;a<3;a++){let o=a===0,s=a===1,l=dn[a],c=l1((e*101+i*5+a)*63971+58791);for(let h=0;h<l;h++){let f=r+V*(h+.04+.92*c())/l;if(un(f,i))continue;let d=r1(f,s1,67),v=i===1?m1(f):0,m=N(16540,16860,f)*(1-N(18176,18420,f)),g=W(f*.129,i*31.14+a*1.323),p=i<0?1-d:0,w=(o?.694:s?.858:.948)+d*.318+g*.38;if(c()>w*(1-m*.942)*(1-p*(s?.81:o?.453:.063)))continue;let b=W(f*.078,i*114.5),u=c(),x=c(),y=e*l+h,_,M,T;if(s){T=i>0?5.419+x*(1.274+d*4.146):6.095+x*(2.627+d*4.519),v>.14&&(T=v1(f)+.131+x*2.649);let G1=.842+.22*g+.592*d+.107*b+(i>0?.126*(1-d):0);_=G1*(.826+.479*u),M=G1*(.623+.62*c()),v>.14&&(M*=.847)}else o?(T=5.273+x*x*(2.448+d*1.903),_=(.668+.749*u)*(1+.173*d+.195*g),M=_*(.669+.46*c()),v>.48?y%5===0||y%5===3?T=5.172+x*.739:(T=b5(f,t,.118+.337*x+.261*a2(0,g)),_=1.008+.562*u,M=.777+.521*u):v>.14&&(T=x<.42?5.172+x*1.76:v1(f)-.29+(x-.42)*2.19)):(T=5.026+x*x*(.861+.872*d),_=(.513+.73*u)*(1+.181*b),M=(.376+.621*c())*(1-.142*p+.09*g),v>.14&&(M*=1.198,v<=.48?T=x<.748?5.093+.964*x:v1(f)-.188+(x-.748)*3.897:y%4===0?(T=b5(f,t,.088+.449*x),M=.641+.503*u):T=5.093+.723*x));let S=i*T;if(Z1(f,S,1.74)||X1(f,S)>.057)continue;let A=(c()-.5)*.164,P=(c()-.5)*.147,C=(ne(A)+ne(P))*y5[a]*M;if(_=tt(_,(T-4.654-C-.048)/x5[a]),_<.24)continue;let E=t(f,S);if(E.y<.269||v>.35&&E.y<g1(f)-.115)continue;let k=_*x5[a],z=k+C+.059;if(S1(f,S,1.33*z,z)>.001){let I1=.884-(E.y-g0(f)-S*M1(f))-k*(ne(A)+ne(P));if(I1<.284)continue;M=tt(M,I1/y5[a])}let U=v>.48&&S>7.23,H=o||s?c():a2(0,tt(1,.54*b+.265*c()+.329-(U?0:.25*d))),q=.826+.343*c()+.124*g,E1=.873+.254*c()+.112*b;_5(t,n,f,S,E,a,_,M,q,E1,A,P,H,c,U),s&&U&&mn(t,n,y,f,S,g,b)}}}var{abs:o0,min:M5,max:S5,sin:s0,cos:y0,atan2:T5,sqrt:pn}=Math;function A5(e,t){return L(e,j,28)||L(e,G,12)||L(e,Y,6)?!0:t<0?e>8657&&e<8890||e>17058&&e<17224||e>18198&&e<18271||e>23878&&e<24135:e>18161&&e<18216||e>17264&&e<17294||e>23944&&e<24021}function P5(e,t,n){let r=e*V;for(let i of[-1,1]){let s=function(l,c,h,f,d,v,m,g=0){let p=l<29,w=l===30,b=o0(h);if(b<=4.74||b>21.884||X1(c,h)>.154&&l>=29||Z1(c,h,v+.351))return;let u=t(c,h);if(u.y<.35)return;let x=M5(.44,.8*f),y=M5(.42,.54*v),_=(t(c,h+x).y-t(c,h-x).y)/(2*x),M=(t(c+y,h).y-t(c-y,h).y)/(2*y),T=X(T5(_,1),-1.14,1.14),S=X(T5(M,1),-.564,.564),A=y0(m),P=s0(m),C=(T*A+S*P)*(p?.714:.619)+o(-.161,.153),E=(S*A-T*P)*.627+o(-.16,.19),k=o0(A)*(f*o0(y0(C))+d*o0(s0(C)))+o0(P)*(v+o0(s0(E))*(f*o0(s0(C))+d*o0(y0(C)))),z=pn(f*f+d*d+v*v),U=k+.012*z*z+.028;b<4.691+U||S1(c,h,z+.248,U+.041)>1e-4||w&&u.y<g1(c)-d*.594||(u.y-=d*((p?.206:.15)+g),n(l,u,f,d,v,-O(c)+m,o(.795,1.276),o(.863,1.158),E,C,a()))},a=l1(e*57203+i*5039+31),o=(l,c)=>l+(c-l)*a();for(let l=0;l<32;l++){let c=r+V*(l+.083+.831*a())/32;if(A5(c,i))continue;let h=r1(c,s1,61);if(i<0&&a()>.143+h*.497)continue;let d=(i>0?m1(c):0)>.321?v1(c)-.15:5.278,v=W(c*.043,i*3.68),m=N(-.59,.66,v)*.757+.403;if(a()>m)continue;let g=i*(d+.74+1.543*a()**2),p=o(.884,1.831),w=o(.568,1.126),b=o(.44,1.013)*(1.09-.321*h),u=.24*W(c*.018,i*11.415)+o(-.212,.161),x=i<0?Math.PI:0;s(l%3===0?28:27,c,g,w,b,p,x+u),a()<.73&&s(27,c+o(-.963,1.16),g+i*o(.571,1.411),.905*w,.807*b,p*o(.739,1.072),x+u+o(-.256,.114),.031);let y=2+Math.floor(4*a());for(let _=0;_<y;_++){let M=c+o(-p,p)*1.316,T=g-i*w*o(.456,1.343),S=o(.119,.607);s(29,M,T,S*.73,S*o(.316,.801),S,u+o(-.66,.934))}}for(let l=0;l<87;l++){let c=r+V*(l+.04+.92*a())/87;if(A5(c,i))continue;let h=i>0?m1(c):0,f=a();if(h>.52&&f<.627){let d=g1(c),v=v1(c)-1.51,m=v+2.94;for(let p=0;p<6;p++){let w=.5*(v+m);t(c,w).y<d?v=w:m=w}let g=o(.138,.533);s(30,c,m+o(-.174,.556),g*.91,g*.739,g*1.214,o(.1,u1),-.051)}else if(a()<(i>0?.679:.385)){let d=o(.049,.252),v=i*(4.836+d+o(.01,.63));s(29,c,v,d,d*o(.345,.79),d*o(.729,1.344),o(0,u1))}}}if(e===0){let i=[[.99,5.824,.648,.719,1.096],[1.928,6.073,.82,.473,1.436],[3.05,5.953,.65,.82,1.032],[4.368,6.339,.763,.623,1.087],[4.68,6.791,1.024,.689,1.492],[6.682,5.742,.463,.613,.792],[7.252,6.34,.739,.532,1.42],[8.372,5.962,.72,.79,1.217],[10.929,6.431,.757,.851,1.08],[13.828,6.493,.789,.766,1.22]];for(let[a,o,s,l,c]of i){let h=S5(4.719,.1+S1(a,.1,c*1.3+.38,0)),f=.636+.114*s0(a*2.824),d=s*f,v=l*f,m=c*(.758+.121*y0(a*3.4)),g=.172*y0(a*1.53),p=.657+.234*s0(a*1.214),b=d*y0(p)+v*s0(p)+(m+v*.223)*o0(s0(g))+.096+.023*m*m,u=S5(o,h+b),x=t(a,u,-.223*v);n((a*5|0)%2+27,x,d,v,m,-O(a)+g,.881+.11*y0(a),.994+.032*s0(a),.211*y0(a*1.585),p,.527)}}}var et=F(I(),1);var{cos:C5,sin:E5,abs:k5,min:z5,max:L5}=Math,vn=[[.759,.659,.769],[.596,.646,.824],[.686,.425,.932]];function D5(e,t){return L(e,j,28)||L(e,G,9)||L(e,Y,7.5)||e>16708&&e<18378?!1:t<0?!(e>8657&&e<8890||e>23878&&e<24135):e<23944||e>24021}function N5(e,t,n,r){let i=e*V,a=new et.Vector3,o=new et.Vector3,s=new et.Vector3,l=new et.Matrix4,c=l1(24589*e+4149877);function h(f,d,v,m,g,p){let w=t(f,d);if(w.y<.34||g>.22&&w.y<g1(f)+.022||X1(f,d)>.029||Z1(f,d,1.581))return;let b=m*(.812+.379*c()),u=m*(.914+.502*c()),x=m*(p?.776+.286*c():.651+.441*c()),y=z5(.274,m*.287);if(o.copy(t(f,d+y)).sub(t(f,d-y)).normalize(),s.copy(t(f-y,d)).sub(t(f+y,d)),a.crossVectors(s,o).normalize(),a.y<.234||v===2&&a.y<.422)return;s.crossVectors(o,a).normalize();let _=(c()-.5)*(v===2?1.324:2.41)+(c()<.5?0:Math.PI),M=E5(_),T=C5(_),S=(o.x*T-s.x*M)*b,A=(o.y*T-s.y*M)*b,P=(o.z*T-s.z*M)*b,C=a.x*x,E=a.y*x,k=a.z*x,z=(o.x*M+s.x*T)*u,U=(o.y*M+s.y*T)*u,H=(o.z*M+s.z*T)*u,[q,E1,G1]=vn[v],I1=O(f),_1=C5(I1),k1=E5(I1),E0=Math.hypot(q*(P*_1-S*k1),E1*(k*_1-C*k1),G1*(H*_1-z*k1))+.108,Dt=Math.hypot(q*(S*_1+P*k1),E1*(C*_1+k*k1),G1*(z*_1+H*k1))+.067*x,k0=L5(4.717,.1+S1(f,Math.sign(d)*.1,E0*1.35+.19,0)),Nt=k5(d)-k0-.063-.018*E0*E0,w1=z5(1,Nt/Dt);if(w1*m<.302)return;let t0=W(f*.282,d*.485)*.176,U1=.902+.211*c()+t0+.093*(1-g),j0=.811+.312*c()+t0+.058*g,Rt=m*w1*(.027+.028*(1-a.y));l.set(S*w1,C*w1,z*w1,w.x,A*w1,E*w1,U*w1,w.y-Rt,P*w1,k*w1,H*w1,w.z,(c()-.5)*1.62,0,0,1),n(31+v,l,j0,U1)}for(let f of[-1,1]){let d=f>0?354:243;for(let v=0;v<d;v++){let m=i+V*(v+.034+.932*c())/d;if(!D5(m,f))continue;let g=r1(m,s1,68),p=f===1?m1(m):0;if(f===-1&&c()>.221+g*.777)continue;let w=W(m*.166,f*14.152),b=c(),u=5.681+b**1.726*(3.627+3.614*g);p>.25&&(u=v1(m)-.26+b*(4.954+w*.842)),f<0&&(u=5.879+b**1.27*(2.511+6.114*g));let x=W(m*.603,u*.509);if(c()>.773+.297*w+.43*x+.156*p)continue;let y=g*.79+p*.21,_=c()-.177*x,M=_<.25*y?2:_>.612+.214*y?1:0,T=(.566+.776*c())*(.894+.193*y+.08*w);h(m,u*f,M,T,p,!1)}}if(e===0)for(let f=0;f<42;f++){let d=.226+f*.381+c()*.473,v=.1+S1(d,.1,.76,0),m=L5(5.893,v+.398)+c()*.368;h(d,m,c()<.689?0:1,.548+.514*c(),0,!0)}for(let f=0;f<r.length;f+=3){let d=r[f],v=r[f+1],m=r[f+2],g=Math.sign(v);if(!(k5(v)>18||!D5(d,g)))for(let p of[-1,1]){let w=v-g*(.249+.147*c())*m;h(d+p*(.164+c()*.402)*m,w,c()<.689?0:1,.711+.515*c(),g>0?m1(d):0,!0)}}}var Q=20,gn=[[17.37,19.37],[18.54,19.09],[16.42,22.58],[11.125,22.224],[3.957,16.827]],xn=[[-4.6,7.32,2,16.4,2.52],[1.68,-7.12,2,18.733,1.947],[6.68,6.68,0,17.3,1.31],[17.12,6.47,2,15.79,.813],[22.62,10.45,3,18.729,1.55],[30.7,-8.51,2,12.58,1.932],[26.95,6.82,1,16.41,.89],[34.6,8.42,3,16.23,2.76],[42.91,7.11,4,14,.91],[45.8,-7.77,2,16.26,2.51],[51.1,6.34,0,15.5,3.47],[56.17,7.99,2,13.11,1.31],[60.16,-7.94,0,13.43,2.31],[65.1,7.94,3,16.9,.24],[69.42,-7.33,1,16.87,.75],[70,7.45,0,14.4,1],[77.4,-7.88,3,17.6,.24],[78.9,6.16,2,15.7,1.08],[89.2,7.65,0,18.3,1.22],[92,-6.32,2,16.3,1.2],[98,6.75,1,14,.26],[101.1,10.26,3,13.2,3.31]];function yn(){let e=new Map;function t(n,r,i){let a=n*64+r*i+(r<0?-1:0),o=e.get(a);return o||(o=V1(n,f1[i]*r),e.set(a,o)),o}return function(r,i,a=0){let o=i>0?1:-1,s=Math.abs(i),l=Math.floor(r*.5)*2,c=0;for(;f1[c+1]<s&&c<f1.length-2;)c++;let h=o===1?c:c+1,f=h+o,d=(s-f1[h])/(f1[f]-f1[h]),v=(r-l)*.5,m=t(l,o,f),g=t(l+2,o,h),p=new l0.Vector3;return d+v<1?p.copy(t(l,o,h)).multiplyScalar(1-d-v).addScaledVector(m,d).addScaledVector(g,v):p.copy(t(l+2,o,f)).multiplyScalar(d+v-1).addScaledVector(m,1-v).addScaledVector(g,1-d),p.y+=a,p}}function ie(e){let t=e*V,n=t+V,r=l1(e*359+7878),i=(u,x)=>u+(x-u)*r(),a=new Float32Array(3600*Q),o=0,s=J2(t),l=yn(),c=[],h=new l0.Matrix4,f=new l0.Quaternion,d=new l0.Euler,v=new l0.Vector3;function m(u,x,y,_,M,T,S=1,A=1,P=0,C=0,E=0){if(o>=a.length)throw Error("Too many habitat instances");f.setFromEuler(d.set(P,T,C,"YXZ")),h.compose(x,f,v.set(y,_,M)),h.toArray(a,o),a[o+3]=E,a[o+16]=S*A,a[o+17]=S*(1.025-A*.025),a[o+18]=S*(1.18-.18*A),a[o+19]=u,o+=Q}let g=(u,x)=>x<0?u>=23882&&u<24132:u>=23947&&u<24018&&x<14;function p(u,x,y,_,M,T=!1){if(Math.abs(x)<24&&L(u,Y,7))return;let S=l(u,x,T?-.688:-.471);if(S.y<.28||x<-31||Math.abs(x)<10.4&&L(u,G,14))return;let A=_/[17.37,17.39,20.26,20.5,14.92][y],P=A*i(.886,1.136),C=i(.758,1.081),E=y===1&&r()<.24,k=E?i(1.169,1.356):i(.911,1.116),z=i(-3.7,3.7),U=Math.sin(u*.063+.019*x)+.418*Math.sin(.124*u-.098*x);if(u>142&&x<0&&U>.714-.127*(T?1:0)&&r1(u,s1,76)>.083||g(u,x)||Z1(u,x,3.8)||!T&&S1(u,x,1.33*P,.88*P)>.01||x>0&&m1(u)>.226&&x<v1(u)+.21||u>=8660&&u<8886&&x<0||u>=18210&&u<18254&&x<0||u>=18166&&u<18211&&x>0&&x<13||u>17060&&u<17220&&x<0||u>17175&&u<17485&&Math.abs((S.x-92.258)*.961262+(S.z+16393.312)*.275637)<(u>17420?16:11))return;if(!T){let _1=(y===2?.729:y===0||y===1?.977:.393)*P,k1=Math.min(l(u,x-_1).y,l(u,x+_1).y,l(u-_1,x).y,l(u+_1,x).y);S.y=Math.max(S.y-1.6,Math.min(S.y,k1+.008))}T||(m(y,S,P,A,P,M,E?C*.893:C,k,0,0,z),c.push(u,x,P));let[H,q]=gn[y],E1=D(u-60,1.3),G1=Math.atan2(E1.x-S.x,E1.z-S.z),I1=(Math.round((G1-M)*4/u1)+32)%4+4*y;m(17,S,P*H,A*q,A,0,C*(E?.84:.941),k,0,0,z),a[o-Q+7]=I1,a[o-Q+11]=T?1:0,a[o-Q+15]=u}function w(u,x,y,_,M,T,S,A,P,C,E,k){let z=O(u),U=_*1.14*Math.cos(S)+T*1.073*Math.abs(Math.sin(S))+1.26*M*Math.abs(Math.sin(C))*Math.cos(S)+1.21*M*Math.abs(Math.sin(P)*Math.sin(S)),H=x*(A+U)+(x>0&&y<9?m1(u)*(v1(u)-4.993):0);if(M>.25&&(H+=x*S1(u,H,1.24*T+.6*_,U*.937)),Z1(u,H,Math.min(5.5,T))||g(u,H)||x>0&&u>17269&&u<17286&&y<9||x<0&&u>17060&&u<17220&&M>1.14)return;let q=l(u,H,-M*(x>0?.48:.411)),E1=l(u,x*Math.max(4.619,Math.abs(H)-U*.679));q.y-E1.y>M*.823&&(q.y=E1.y+M*.716),!(q.y+M<0)&&m(y,q,_,M,T,-z+S,E,k,P,C)}for(let u of[-1,1]){for(let y=t+r()*2.5;y<n;y+=i(1.52,3.72)){if(L(y,j,27)||L(y,G,12)||L(y,Y,5))continue;let _=r1(y,s1,65),M=r1(y,Y,9),T=u===1,S=T?.92:.4+_*.48,A=y>-18&&y<105,P=s===4&&y<18200;if(r()<S&&M<.1){let C=i(.556,1.989)*(T?1:.687),E=(T?i(.813,2.833)+C*.614:i(.541,1.791))*(1-_*.428);w(y,u,5+Math.floor(r()*4),C,E,i(1.49,3.39),i(-.326,.31),i(4.73,5.435),i(-.21,.26),i(-.26,.131),i(.731,1.181),i(.933,1.094))}if(T&&M<.25&&r()<.87-_*.266){let C=i(2.237,4.611),E=i(2.61,6.859);w(y,u,5+Math.floor(r()*4),C,E,i(2.83,6.12),i(-.48,.346),i(5.376,7.167),i(-.36,.346),i(-.29,.061),i(.728,1.17),i(.913,1.061))}if(!A&&!L(y,G,8)&&r()<(T?.336+_*.332:.091+_*.446)*(1-M*.878)){let C=r()<.19+_*.046?3:Math.floor(i(0,3));(s===2||s===5)&&(C=r()<.5?4:C),P&&(C=3);let E=u*i(6.221,9.21);p(y,E,C,i(13.71,21.42)*(P?.69:1),i(0,u1))}if(!A&&r()<(.304+_*.27)*(1-M*.88)){let C=r()<.578||P?3:Math.floor(r()*3);p(y,u*i(10.49,17.3),C,i(12.71,22.04),i(0,u1))}if(M<.21)for(let C=0;C<5;C++){let E=i(.267,1.25);w(y+i(-.927,.87),u,9+Math.floor(r()*2),E*i(.36,.879),E*i(.228,.589),E*.661,i(-.895,.75),i(4.627,5.56),i(-.28,.246),i(-.275,.319),i(.66,1.173),1)}}for(let y=0;y<175;y++){let _=i(t,n);if(L(_,j,22)&&u<0)continue;let M=u*(17+Math.pow(r(),1.42)*104);if(u<0&&_>-30&&_<137||u<0&&M<-30&&r1(_,s1,12)<.5&&r()>.52)continue;let S=W(_*.015,M*.032)>.156?Math.floor(i(0,3)):3;s===4&&r()<.43||p(_,M,S,i(13.1,23.36),i(.31,5.286),!0)}let x=s===4?391:548;for(let y=0;y<x;y++){let _=i(t,n);if(L(_,G,6)||L(_,j,27)||L(_,Y,5))continue;let M=r(),T=r1(_,s1,54),S=u*(4.626+i(.01,.365)+Math.pow(M,2.2)*6.228),A=r()<.176+T*.298?11:r()<.67?12:15;M>.36&&r()<.569&&(A=14),M<.486&&W(_*.55,u*7)>.147&&r()>.387+T*.376&&(A=13);let P=A===14?i(.783,1.927):A===12?i(.201,.614):A===13?i(.438,.853):i(.329,.893),C=l(_,S,-P*(A===11?.051:.129)),E=P*i(1.01,1.44);if(u>0&&m1(_)>.25&&S>5.7&&S<v1(_)-.32||g(_,S)||A===14&&Math.abs(_-12)<1.9&&u>0)continue;let k=o;if(m(A,C,E,P,E,i(0,u1),i(.696,1.131),i(.91,1.141),i(-.216,.201),i(-.21,.21)),P>.55&&S1(_,S,E*.63,E*.53)>.02){let z=C.y-D(_,S).y,U=Math.min(.751,1.016-z);if(U<.267||A===14&&U<.52)o=k;else if(U<P){let H=U/P,q=k;for(let E1 of[0,1,2,4,5,6,8,9,10])a[q+E1]*=H;a[q+13]+=(P-U)*(A===11?.051:.129)}}}for(let y=0;y<49;y++){let _=i(t,n);if(L(_,G,2)||L(_,j,7))continue;let M=u*i(3.859,4.265),T=D(_,M,-.00117*M*M+.009);g(_,M)||m(16,T,i(.49,1.01),1,i(.739,1.83),-O(_),i(.76,1.136),1,v0(_),M1(_)-.00234*M)}}if(Z0&&t<5296&&n>3688)for(let u=t/2;u<n/2;u++){let{d:x,l:y,r:_,j:M,yaw:T,height:S,gloss:A}=r2(u),P=m1(x);if(P<.22)continue;let C=D(x,y);C.y=g1(x)-.087-(1-P)*1.48,m(M,C,_*.859,_*S,_*1.14,-O(x)+T,A,.953,T*.386,.127)}for(let[u,x,y,_,M]of xn)u>=t&&u<n&&p(u,x,y,_,M);let b=l1(e*557+1687);for(let u of[-1,1])for(let x=0;x<205;x++){let y=t+V*(x+b())/205;if(L(y,j,24)||L(y,G,5)||L(y,Y,6))continue;let _=4.811+.163*b()+b()**2*1.684,M=u*_,T=r1(y,s1,54);if(g(y,M)||u>0&&m1(y)>.14&&_>5.647||X1(y,M)>.087)continue;let S=W(y*.297,u*28.76+_*.956);if(b()>.755+S*.258-T*.276)continue;let A=.43+b()*.516,P=(.126+b()*.259)*(.91+.16*S),C=l(y,M,-.018-P*.071),E=W(y*.18,M*.47)>.126&&T<.326?b():0;m(23,C,A,P,A,b()*u1,.684+.446*b(),.869+.335*b(),0,0,E)}return w5(e,l,m),P5(e,l,m),N5(e,l,(u,x,y,_)=>{if(o>=a.length)throw Error("Too many habitat instances");x.toArray(a,o),a[o+16]=y*_,a[o+17]=y*(1.025-_*.025),a[o+18]=y*(1.18-.18*_),a[o+19]=u,o+=Q},c),a.slice(0,o)}var H1=F(I(),1);var b0=`
float highPass(vec3 p){
  float latitude=smoothstep(14460.,15740.,-p.z)*(1.-smoothstep(17450.,18890.,-p.z));
  return latitude*smoothstep(291.,362.,p.y);
}
// Drift on the metre scale, then let granular melt expose the stone along
// the snow line. The final noise channel comes from each host's existing
// fine material samples. Keep it independent of the eye and face winding.
float snowField(vec3 p,vec3 n,float height,float grit,float bank,float flecks){
  if(height<.047)return 0.;
  vec2 slope=p.xz*vec2(.0241,.0293)+p.y*vec2(.0097,.0132);
  vec4 detail=texture2D(fields,slope);
  float wind=.681*(detail.r-.5)+.243*(detail.g-.5)+.151*(detail.a-.5);
  float grains=.142*(grit-.524)+.287*(flecks-.5);
  float shelf=sat(n.y+.397*grains);
  float shade=1.-smoothstep(-.097,.661,dot(n,sun));
  float level=height*.608+shelf*.406+.111*shade+wind+grains+bank*.484;
  return smoothstep(.964,1.166,level)*smoothstep(.077,.556,shelf);
}
float snowDepth(vec3 p,vec3 n,float height,float grit,float bank){
  return snowField(p,n,height,grit,bank,.5);
}
vec3 firn(float grain,float shade){
  return mix(vec3(.686,.752,.824),vec3(.883,.892,.891),shade)*(.919+.141*grain);
}
`;function bn(e){if(e<16040||e>18336||e%34!==8||L(e,G,14)||L(e,j,21)||L(e,Y,6)||e%44===0)return!1;for(let t=e-6;t<=e+6;t+=2)if($0(t))return!1;return!0}function R5(e,t){if(!bn(t))return;let n=[.89,.217,.036],r=[.082,.071,.061],i=[.867,.868,.826],a=[.381,.389,.405],o=l1(t+3741);for(let s of[-1,1]){let l=(o()-.5)*.043,c=s*(s===1?4.803:4.963);if(S1(t,c,0,.025))continue;let h=D(t,c),f=[[-.331,.039],[.213,.039,r],[.23,.035,a],[.27,.035,a],[.296,.023,r],[.947,.023,n],[1.17,.023,i],[1.417,.023,n],[1.504,.023,i],[1.746,.023,n],[1.759,.025,r],[1.787,.025,r],[1.802,.004,r]],d=(m,g,p)=>h.clone().set(h.x+Math.cos(m)*p+g*l,h.y+g,h.z+Math.sin(m)*p),v=6;for(let m=1;m<f.length;m++){let[g,p]=f[m-1],[w,b,u]=f[m];for(let x=0;x<v;x++){let y=x*Math.PI*2/v,_=(x+1)*Math.PI*2/v;e.face(d(y,g,p),d(y,w,b),d(_,w,b),d(_,g,p),u,u===a?.57:.069,u===i?.37:0)}}}}var z1=F(I(),1);var _0=F(I(),1);var{abs:c0,min:I5,max:bt,sqrt:re}=Math,o2=.96,U5=.18,s2=.006,F5=new WeakMap;function oe(e){let t=F5.get(e);if(t)return t;let{position:n,erosion:r}=e.attributes,i=new Float64Array(27),a=0;for(let o=0;o<n.count;o++){let s=n.getX(o),l=n.getY(o),c=n.getZ(o);for(let h=0;h<(r?2:1);h++){h&&(s+=r.getX(o),l+=r.getY(o),c+=r.getZ(o)),a=bt(a,s*s+l*l+c*c);let f=0;for(let d=-1;d<=1;d++)for(let v=-1;v<=1;v++)for(let m=-1;m<=1;m++){let g=m*s+v*l+d*c;g>i[f]&&(i[f]=g),f++}}}return t={extent:i,radius2:a},F5.set(e,t),t}function _n(e,t,n,r){let i=c0(t),a=c0(n),o=c0(r),s=t<0?-1:1,l=n<0?-3:3,c=r<0?-9:9,h;return i<a&&(h=i,i=a,a=h,h=s,s=l,l=h),a<o&&(h=a,a=o,o=h,h=l,l=c,c=h),i<a&&(h=i,i=a,a=h,h=s,s=l,l=h),(i-a)*e[13+s]+(a-o)*e[13+s+l]+o*e[13+s+l+c]}var ae=class{constructor(t){this.player=t,this.matrix=new _0.Matrix4,this.previous=new _0.Frustum,this.latest=new _0.Frustum,this.axis=new _0.Vector3,this.eye=new _0.Vector3,this.ready=!1,this.pad=o2+.028,this.radii=new Float64Array(6),this.clearances=new Float64Array(6)}begin(t,n,r,i){let a=this.player?.value;if(this.active=!!(!r&&n?.projectionMatrix&&n?.matrixWorldInverse&&a),this.changed=i||!this.ready,!this.active){let s=this.ready||i;return this.ready=!1,s}let o=this.axis;if(D(t,0,0,o),o.distanceToSquared(a)<81&&o.copy(a),this.latest.setFromProjectionMatrix(this.matrix.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse)),!this.changed&&this.eye.distanceToSquared(o)<o2*o2){let s=!0,l=n.position?bt(0,.055+s2*n.position.distanceTo(this.eye)-this.reserve):0;for(let c=0;c<6;c++){if(!this.radii[c])continue;let h=this.previous.planes[c],f=this.latest.planes[c];if(f.distanceToPoint(this.eye)-h.distanceToPoint(this.eye)+l+this.radii[c]*h.normal.distanceTo(f.normal)>this.clearances[c]){s=!1;break}}if(s)return!1}return this.eye.copy(o),this.previous.copy(this.latest),this.reach=0,this.radii.fill(0),this.clearances.fill(1/0),this.reserve=.055+s2*(n.position?n.position.distanceTo(o):12),this.ready=!0,!0}visible(t,n,r,i=0,a=!1){let o=t[n+12],s=t[n+13],l=t[n+14],c=1,h=0,f=0;for(let d=0;d<6;d++){let v=this.previous.planes[d],m=v.normal.x,g=v.normal.y,p=v.normal.z,w=m*o+g*s+p*l+v.constant;if(w>=-U5-this.reserve)continue;let b=m*t[n]+g*t[n+1]+p*t[n+2],u=m*t[n+4]+g*t[n+5]+p*t[n+6],x=m*t[n+8]+g*t[n+9]+p*t[n+10],y=r?_n(r.extent,b,u,x):c0(b)+c0(u)+c0(x);if(!h){let M=o-this.eye.x,T=l-this.eye.z,S=s-this.eye.y;if(i){let E=a?.704:.644,k=I5(1,bt(0,(re(M*M+T*T)-this.pad-E*i)/((1-E)*i)));c=1-k*k*(3-2*k)}let A=t[n+4]**2+t[n+5]**2+t[n+6]**2,P=A+t[n]**2+t[n+1]**2+t[n+2]**2+t[n+8]**2+t[n+9]**2+t[n+10]**2,C=re(P*(r?r.radius2:3));a&&(f=re(A)),h=re(M*M+S*S+T*T)+c*(C+(a?.226+.124*f:0))}a&&(y+=.2001*c0(g)+.02255*c0(m+.51*p)+.062*c0(f*g-u));let _=-w-y*c-this.reserve-s2*h;if(!(_<=U5))return this.clearances[d]=I5(this.clearances[d],_),this.radii[d]=bt(this.radii[d],h),this.reach=bt(this.reach,h),!1}return!0}};function se(){return{matrices:{start:0,count:0},colors:{start:0,count:0}}}function le(e,t){t.matrices.count=16*e.count,t.colors.count=3*e.count,e.instanceMatrix.updateRanges[0]=t.matrices,e.instanceColor.updateRanges[0]=t.colors,e.instanceMatrix.needsUpdate=e.instanceColor.needsUpdate=!0}var ce=class{constructor(t,n,r){this.occluders=[],this.hulls=t.map(oe),this.updates=t.map(se),this.dirtyMask=0,this.root=new z1.Group,this.root.name="Falesia \u2022 near outcrops",this.layers=t.map((i,a)=>{let o=new z1.InstancedMesh(i,n,a<4?47:168);if(o.name="Falesia \u2022 "+["Naso","Gola","Corno","Muro","Ciottolo","Macigno"][a],o.frustumCulled=!1,o.layers.set(3),o.instanceMatrix.setUsage(z1.DynamicDrawUsage),o.setColorAt(0,new z1.Color),o.instanceColor.setUsage(z1.DynamicDrawUsage),o.count=0,this.root.add(o),r){let s=new z1.InstancedMesh(i,r,1);s.name="Crag depth",s.layers.set(9),s.renderOrder=-4,s.instanceMatrix=o.instanceMatrix,s.instanceColor=o.instanceColor,s.frustumCulled=!1,s.visible=!1,s.count=0,this.occluders[a]=s,this.root.add(s)}return o})}populate(t,n,r,i,a,o,s=null){let l=t.density,c=!s||s.changed!==!1;this.dirtyMask=0;for(let h=0;h<6;h++){let f=t.sets[h+5],d=this.layers[h],v=f.instanceMatrix.array,m=d.instanceMatrix.array,g=f.instanceColor.array,p=h>=4,w=(p?11.2:19.2)*l,b=(w+(s?s.pad:7.13))**2,u=p?f.count:f.short??f.count,x=0,y=c;for(let M=0;M<u;M++){let T=M*16,S=v[T+12]-n.x,A=v[T+14]-n.z,P=S*S+A*A<=b&&x<d.instanceMatrix.count;if(P&&s)P=s.visible(v,T,this.hulls[h]);else if(P&&!o){let E=S*r+A*i;P=E>=(p?-10:-15)&&Math.abs(S*i-A*r)<=Math.max(0,E)*a+(p?13:18)}let C=P?1:0;if(v[T+7]!==C&&(v[T+7]=C,y=!0,this.dirtyMask|=1<<h),!!P){if(y){let E=x*16;for(let k=0;k<16;k++)m[E+k]=v[T+k];for(let k=0;k<3;k++)d.instanceColor.array[x*3+k]=g[M*3+k];m[E+7]=w}x++}}d.visible=x>0,d.count=x;let _=this.occluders[h];_&&(_.visible=x>0,_.count=x),x&&y&&le(d,this.updates[h])}}},l2=`
  invariant gl_Position;
  uniform vec3 playerPos;
  attribute vec3 erosion,reliefNormal;
  attribute vec2 quartz;
  varying vec3 P,N,Vcolor;
  varying vec2 coord;
  varying vec4 vMode;
  varying float keep;
  void main(){
    mat3 m=mat3(instanceMatrix);
    vec3 anchor=instanceMatrix[3].xyz;
    float reach=instanceMatrix[1].w;
    float range=length(playerPos.xz-anchor.xz);
    float t=1.-smoothstep(reach*.56,reach,range);
    vec3 local=position+erosion*t;
    vec3 scale=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    vec3 a=m*(normal/scale);
    vec3 b=m*(reliefNormal/scale);
    N=normalize(mix(a,b,t));
    vMode=vec4(3.,mix(uv,quartz,t),.5+.5*local.y);
    coord=vec2(0.);
    keep=t;
    Vcolor=instanceColor;
    P=m*local+anchor;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(P-cameraPosition),1.);
  }
`;var it=F(I(),1);var N0=432,h2=3,{round:nt,floor:he,ceil:fe,abs:wn,min:w0,max:B1,sqrt:c2}=Math,L1=N0,O1=h2;function f2(e){let t=new Float32Array(e.length),n=0;for(let r=0;r<e.length;r+=Q){let i=e[r+19];if(!(i>10&&i!==14&&(i<24||i>33)))for(let a=0;a<Q;a++)t[n++]=e[r+a]}return t.slice(0,n)}function V5(e,t,n,r){let i=n.x-t.x,a=n.z-t.z,o=r.x-t.x,s=r.z-t.z,l=i*s-o*a;if(wn(l)<1e-7)return;let c=B1(0,fe(w0(t.x,n.x,r.x))),h=w0(L1-1,he(B1(t.x,n.x,r.x))),f=B1(0,fe(w0(t.z,n.z,r.z))),d=w0(L1-1,he(B1(t.z,n.z,r.z)));if(c>h||f>d)return;let v=s/l,m=-a/l,g=-o/l,p=i/l,w=n.y-t.y,b=r.y-t.y;for(let u=f;u<=d;u++){let x=u*L1+c,y=v*(c-t.x)+g*(u-t.z),_=m*(c-t.x)+p*(u-t.z);for(let M=c;M<=h;M++,x++,y+=v,_+=m){if(y<-1e-6||_<-1e-6||y+_>1.000001)continue;let T=t.y+y*w+_*b;T>e[x]&&(e[x]=T)}}}function Mn(e,t,n){let r=new Float32Array(L1*L1).fill(-64);for(let i of[-1,1]){let a=[];for(let o=n-102;o<=n+102;o+=2){let s=[];for(let l=0;l<14;l++){let c=i*f1[i===1?l:13-l],h=V1(o,c);h.x=h.x*O1-e,h.z=h.z*O1-t,s.push(h),a.length&&l&&(V5(r,a[l-1],a[l],s[l-1]),V5(r,a[l],h,s[l-1]))}a=s}}return r}function Sn(e,t,n,r,i){for(let a=0;a<n.length;a+=Q){let o=n[a+19],s=n[a+12]*O1-r,l=n[a+13],c=n[a+14]*O1-i,h=n[a],f=n[a+1],d=n[a+2],v=n[a+4],m=n[a+5],g=n[a+6],p=n[a+8],w=n[a+9],b=n[a+10],u=h*h+f*f+d*d,x=v*v+m*m+g*g,y=p*p+w*w+b*b;if(w0(u,x,y)<1e-5)continue;let _=o>=31,M=o<=4,T=o>=5&&o<=10||o>26&&o<=30,S=M?o===2?1.32:o>2?.96:1.75:.86,A=c2(u),P=_?.616*c2(B1(u,y))+.22:T?1.65*c2(B1(u,x,y))+.91:o===24?.53*A+.28:o===25?.54*A+.347:o===26?.34*A+.22:S*A+.79,C=B1(0,fe(s-P*O1)),E=w0(L1-1,he(s+P*O1)),k=B1(0,fe(c-P*O1)),z=w0(L1-1,he(c+P*O1));if(E<C||z<k)continue;let U=(o===9||o===10||o>=29)&&T,H=1/u,q=1/x,E1=1/y,G1=P*P;for(let I1=k;I1<=z;I1++){let _1=I1*L1+C,k1=(I1-c)/O1;for(let E0=C;E0<=E;E0++,_1++){let Dt=e[_1];if(Dt<=-63.99)continue;let k0=(E0-s)/O1,Nt=k0*k0+k1*k1;if(Nt>G1)continue;let w1=Dt-l,t0=_1*4;if(T){let U1=(h*k0+f*w1+d*k1)*H,j0=(v*k0+m*w1+g*k1)*q,Rt=(p*k0+w*w1+b*k1)*E1,He=U1*U1+.87*j0*j0+.94*Rt*Rt;if(He>2.91)continue;let M4=1-N(.522,U?2.91:2.08,He),S4=(1-N(.78,2.7,He))*(U?.73:1),T4=(U?129:o>=27?193:217)*M4;t[t0+2]=B1(t[t0+2],nt(T4)),t[t0+3]=B1(t[t0+3],nt(S4*255))}else{let U1=1-N(0,1,Nt/G1),j0=M?184*U1*U1:_?78*U1:o===14?92*U1*U1:123*U1*U1;t[t0+2]=B1(t[t0+2],nt(j0))}}}}}function O5(e,t=n=>f2(ie(n))){let n=e*V+V*.5,r=D(n),i=nt(r.x*O1)-L1/2,a=nt(r.z*O1)-L1/2,o=Mn(i,a,n),s=new Uint8Array(L1*L1*4);for(let l=0;l<L1*L1;l++){let c=B1(0,w0(65535,nt((o[l]+64)*128)));s[l*4]=c>>8,s[l*4+1]=c&255}for(let l=e-1;l<=e+1;l++)Sn(o,s,t(l),i,a);return{x:i,z:a,pixels:s}}var de=class{constructor(t){let n=new it.DataTexture(new Uint8Array(N0*N0*4),N0,N0);n.magFilter=n.minFilter=it.LinearFilter,n.name="Sottobosco / relief and ambient contact",this.texture=n,this.frame=new it.Vector4,t.soilMap={value:n},t.soilFrame={value:this.frame}}update(t,n){let r=Math.floor(n/V);if(r===this.index)return;this.index=r;let{x:i,z:a,pixels:o}=t.get("soil",r);this.frame.set(i,a,h2,1/N0),this.texture.image.data=o,this.texture.needsUpdate=!0}},h0=`
  uniform sampler2D soilMap;
  uniform vec4 soilFrame;
  vec4 groundContact(vec3 p){
    vec2 uv=(p.xz*soilFrame.z-soilFrame.xy+.5)*soilFrame.w;
    vec4 bed=textureLod(soilMap,uv,0.);
    float base=dot(bed.rg,vec2(510.,1.9921875))-64.;
    vec2 offset=p.xz-playerPos.xz;
    float zone=1.-smoothstep(324.,691.,dot(offset,offset));
    return vec4(p.y-base,bed.ba*zone,zone);
  }

  vec3 mossAndGravel(vec3 soil,vec3 rock,vec3 p,float grain,float veins,float level,float green){
    vec3 speckle=texture2D(fields,p.xz*.431+p.y*vec2(.124,.163)).rgb;
    float strata=veins*.38+grain*.25+speckle.r*.37;
    float coverage=smoothstep(.22,.703,level+(.523-strata)*.884);
    float cover=sat(green+(.43-speckle.b)*.89+(.5-grain)*.311);
    vec3 base=mix(soil,rock,coverage);
    vec3 moss=mix(vec3(.107,.112,.049),vec3(.303,.338,.12),speckle.g+.19*grain);
    return mix(base,moss,cover*.854)*(.752+.364*speckle.b+.103*grain);
  }
`;var Tn=`
attribute vec4 info;
varying vec3 P,N,Vcolor;
varying vec2 coord;
varying vec4 vMode;
varying float keep;
uniform float clock,passId,woodScale,woodRear,odometer;
uniform vec3 playerPos;
uniform vec2 woodAnchor;
uniform vec4 woodRange;
void main(){
  coord=uv;
  vMode=info;
  Vcolor=instanceColor;
  vec3 p=position;
  vec3 q=instanceMatrix[3].xyz;
  vec3 local;
  mat3 m=mat3(instanceMatrix);
  keep=1.;
  #ifdef ROCK
    float span=instanceMatrix[0].w;
    if(span>1.){
      // Low stone clusters taper into a point below the soil. No part
      // crosses the shoulder or jumps to a new shape as the view changes.
      float grow=1.-smoothstep(.644*span,span,length(playerPos.xz-q.xz));
      if(grow<.0001){
        gl_Position=vec4(3.,3.,3.,1.);
        return;
      }
      p*=grow;
      coord=vec2(instanceMatrix[2].w,grow);
    }else if(span< -1.){
      // Reflections use the lighter guide surface and have a shorter
      // catchment. Its trailing edge used to jump in the road puddles.
      // Keep every sample tied to the car rather than the survey anchor.
      float edge=passId>.5?53.*woodScale:-span;
      // Lower a distant rock into the slope over the last part of its
      // visible range. The anchored base never slides along the bank.
      float bury=smoothstep(.731*edge,edge,length(playerPos.xz-q.xz));
      if(bury>.999){
        gl_Position=vec4(3.,3.,3.,1.);
        return;
      }
      p.y-=bury*.98;
      p*=1.-bury;
    }
    if(instanceMatrix[1].w>.5&&passId<.5){
      gl_Position=vec4(3.,3.,3.,1.);
      return;
    }
  #endif
  bool proxy=info.x>4.5;
  #ifndef ROCK
  if(proxy||info.x<2.5){
    bool distant=instanceMatrix[2].w>.5;
    float radial=length(woodAnchor-q.xz);
    // Keep a single set of branches in the shadow and reflection views.
    // The driver sees two short, complementary dissolves: detailed twigs
    // to the same tree's structural mesh, then that mesh to the far crown.
    #ifdef DEPTH
      float handoff=step(32.*woodScale,radial);
      keep=proxy?max(float(distant),handoff):1.-handoff;
    #else
      float phase=instanceMatrix[0].w;
      float dist=length(playerPos.xz-q.xz);
      if(passId>.5){
        // A tree already present in the world must not suddenly acquire
        // a different silhouette in a puddle, side glass or rear mirror.
        float handoff=smoothstep(12.*woodScale,19.*woodScale,dist+.229*phase);
        float extent=passId>1.5?126.:woodRange.w;
        float fade=1.-smoothstep(.793*extent,extent,dist);
        keep=proxy?-max(float(distant),handoff)*fade:1.-handoff;
      }else{
        float farMix=smoothstep(woodRange.y,woodRange.z,dist+phase);
        if(proxy){
          float skyFade=1.-smoothstep(.824*woodRange.w,woodRange.w,dist);
          keep=-max(float(distant),farMix)*skyFade;
        }else{
          float kind=instanceMatrix[1].w;
          float closeMix=smoothstep(.706*woodRange.x,woodRange.x,dist+.39*phase);
          keep=kind>1.5?1.-closeMix:kind>.5&&closeMix<1.?-closeMix:1.-farMix;
        }
      }
      if(proxy){
        // A forest around a switchback can be much closer in a straight
        // line than its station suggests. Let its leading edge emerge
        // continuously, even when the next packet is already nearby.
        float delta=instanceMatrix[3].w-odometer;
        float edge=delta<0.?woodRear:woodRange.w;
        if(passId>1.5)edge=min(edge,126.);
        float fade=1.-smoothstep(.866*edge,edge,abs(delta));
        keep=max(keep,-fade);
      }
    #endif
    if(abs(keep)<.00001){
      gl_Position=vec4(3.,3.,3.,1.);
      return;
    }
  }else if(info.x>3.5&&instanceMatrix[0].w>1.){
    float range=instanceMatrix[0].w;
    keep=1.-smoothstep(.72*range,range,length(playerPos.xz-q.xz));
    if(keep<.00001){
      gl_Position=vec4(3.,3.,3.,1.);
      return;
    }
  }
  if(proxy){
    float tile=instanceMatrix[1].w;
    vec2 grid=vec2(mod(tile,4.),4.-floor(tile*.25));
    // Measured living extents for all four directions of each species.
    // Clip transparent sky around the leaders before rasterisation.
    float broad=uv.y<.01?.268:uv.y<.17?.305:uv.y<.49?1.:uv.y<.78?.973:.741;
    float fir=uv.y<.01?.344:uv.y<.17?1.:uv.y<.49?.953:uv.y<.78?.771:.335;
    float column=uv.y<.01?.315:uv.y<.17?.724:uv.y<.49?.667:uv.y<.78?.591:.452;
    float breadth=tile>=16.?column:tile>=12.?fir:broad;
    // At very small scales the mip hierarchy retains a wider fringe.
    breadth=mix(breadth,1.,smoothstep(185.,517.,length(cameraPosition.xz-q.xz)));
    p.x*=breadth;
    vec2 sampleUV=vec2(.5+p.x,uv.y);
    coord=(grid+sampleUV*.987+.0065)*vec2(.25,.2);
    vec2 toward=normalize(cameraPosition.xz-q.xz);
    vec2 right=vec2(toward.y,-toward.x);
    vec2 delta=right*(p.x*m[0].x);
    local=vec3(delta.x,p.y*m[1].y-.84*m[2].z,delta.y);
    N=vec3(toward.x,.1,toward.y);
    vMode.y=sampleUV.y;vMode.z=sampleUV.x;
  }else{
    if(info.w>0.&&abs(info.x-3.)>.21){
      float a=sin(dot(q.xz,vec2(.651,.159))+clock*1.35)+.5*sin(q.z*.13-clock*2.83);
      float b=sin(dot(position,vec3(.385,1.28,.627))+clock*1.31);
      p.x+=(a*.021+b*.011)*info.w;
      p.z+=(a*.011-b*.008)*info.w;
    }
  #endif
    local=m*p;
    vec3 scale=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    N=normalize(m*(normal/scale));
  #ifndef ROCK
  }
  #endif
  P=q+local;
  #ifdef ROCK
    // Keep host surfaces and their pinned ivy on the same transform.
    gl_Position=projectionMatrix*(viewMatrix*vec4(P,1.));
  #else
    // Preserve the smaller branch motion even 24 km from the origin.
    vec3 eyeRelative=mat3(viewMatrix)*((q-cameraPosition)+local);
    gl_Position=projectionMatrix*vec4(eyeRelative,1.);
  #endif
}`,ue=`
varying vec3 P,N,Vcolor;
varying vec2 coord;
varying vec4 vMode;
varying float keep;
uniform sampler2D botany,treeline;
`,An=h0+`
uniform sampler2D bark;
uniform vec2 canopySample;
uniform float damp;
void main(){
  vec3 col;
  if(abs(keep)<.99999){
    // Overlap for just the centre of the transition. Both species passes
    // use exactly complementary masks so no second layer of dots shows.
    float coverage=abs(keep);
    float noise=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+canopySample.x);
    if((keep<0.?noise:1.-noise)>=coverage)discard;
  }
  if(vMode.x>4.5){
    // Branch and leaf masks are cut from the same material as the near
    // sprays. Protect the small gaps between them down to the coarser mips.
    vec4 leaf=texture2D(treeline,coord,-.673);
    if(leaf.a<.395+canopySample.y*.64)discard;
    float tf=smoothstep(.15,.927,vMode.y);
    if(passId>.5){
      col=leaf.rgb*(bounce*(.614+.315*tf)+keyLight*(.12+.33*tf));
      gl_FragColor=vec4(aerial(col*Vcolor,P),1.);
      return;
    }
    vec3 V=normalize(cameraPosition-P);
    float over=sunShaft(-V);
    // The light and the eye see the same canopy along different axes.
    // Sampling its flat, sun-facing depth card on the eye-facing card
    // used to put a perfectly straight shadow line through its trunk.
    // Reconstruct a sunward volume and use world-fixed sky visibility.
    vec2 sideAxis=vec2(N.z,-N.x);
    vec2 bulb=(vMode.zy-vec2(.5,.621))*vec2(2.12,2.7);
    vec2 lightUV=(P.xz+P.y*vec2(.367,.543))*.029;
    vec2 grove=textureLod(fields,lightUV,2.).gb;
    float tissue=sat((leaf.g-leaf.b)*5.31);
    float radial=sqrt(max(.0,1.-dot(bulb,bulb)));
    vec3 surface=vec3(sideAxis.x*bulb.x,bulb.y,sideAxis.y*bulb.x)+N*radial;
    float face=dot(surface,sun);
    float free=smoothstep(.253,.768,grove.x*.64+.36*grove.y+.189*face);
    float sh=(.232+.579*free)*(.117+.818*tf);
    float through=tissue*(.089+.255*over)*(.557+.537*tf);
    vec3 amb=bounce*(.582+.346*tf+.064*sh);
    vec3 lit=keyLight*(.245+.193*tf+.342*sat(face)+through*vec3(1.13,1.05,.683))*sh;
    col=leaf.rgb*(amb+lit);
    col+=keyLight*(.041*tf*over*over*sh*tissue);
  }else if(vMode.x>1.5){
    // The projected UV ellipse collapses on edge-on sprays. A coarse mip
    // otherwise joins adjacent leaflets into a visibly solid sheet. Thin
    // that edge while keeping the full blade on face-on sprays.
    float edge=0.;
    if(passId<.5){
      vec2 dx=dFdx(coord),dy=dFdy(coord);
      float aspect=2.*abs(dx.x*dy.y-dx.y*dy.x)/max(1.e-10,dot(dx,dx)+dot(dy,dy));
      edge=1.-smoothstep(.038,.342,aspect);
    }
    bool low=vMode.x>3.5;
    float bias=low?-.201:-.619;
    vec4 leaf=texture2D(botany,coord,bias-.491*edge);
    float threshold=low?.412+.214*edge:.401+.286*edge;
    if(leaf.a<threshold+canopySample.y)discard;
    vec3 n=normalize(N);
    vec3 V=normalize(cameraPosition-P);
    float over=sunShaft(-V);
    float sh=surfaceLight(P,n*.321+vec3(0.,.646,0.));
    float incidence=dot(n,sun);
    float ao=vMode.y;
    if(low){
      float diff=.187+.233*abs(incidence)+.389*max(0.,incidence);
      float back=over*(.358+.254*max(0.,-incidence));
      vec3 amb=bounce*(.807+.186*n.y+.1*sh)*(.42+.594*ao);
      vec3 key=keyLight*(diff+back*vec3(1.19,1.08,.67))*sh*ao;
      vec3 base=mix(leaf.rgb,vec3(dot(leaf.rgb,vec3(.267,.621,.112))),.148);
      col=base*(amb+key)*vMode.z;
      col+=vec3(.04,.033,.011)*sh*over*over*ao*(1.-rainCloud);
      col*=.804+.107*vMode.w;
      if(passId<.5)col*=.813+.318*texture2D(fields,P.xz*.08).y;
    }else{
      // The blue underside receives diffuse skylight. Light through the
      // thinner parts of the blade turns yellow-green, leaving the woody
      // petiole and veins in relief. Pigment is authored per leaflet.
      float tissue=sat((leaf.g-leaf.b)*5.31);
      float front=sat(incidence),back=sat(-incidence);
      float lamina=tissue*(.494+.506*ao);
      float through=(.177*back+over*(.299+.397*back))*lamina;
      vec3 amb=bounce*(.906+.198*n.y+.069*sh)*(.413+.608*ao);
      vec3 key=keyLight*(.201+.626*front+.169*back+through*vec3(1.26,1.057,.469))*sh*ao;
      col=leaf.rgb*(amb+key)*vMode.z;
      col+=keyLight*(sh*over*over*lamina*.064);
    }
  }else{
    // Mix furrows with a finer layer of cracked bark. Integral U periods
    // close the cylinder seam. Birch carries horizontal papery scars.
    vec2 wood=coord+vec2(.317,2.251)*vMode.z;
    vec4 tex=texture2D(bark,wood);
    bool birch=vMode.x>.5;
    vec4 fine=tex;
    if(passId<.5){
      vec2 pore=birch?wood.yx*vec2(6.32,2.):wood*vec2(4.,4.18);
      fine=texture2D(bark,pore+(tex.ab-.5)*vec2(.034,.12));
    }
    vec3 n=normalize(N);
    float sh=surfaceLight(P,n);
    vec3 tangent=safeNorm(vec3(n.z,0.,-n.x));
    vec2 grooves=birch?(tex.rg-.5)*.49+(fine.gr-.5)*.687:
                      (tex.rg-.5)*1.287+(fine.rg-.5)*.612;
    n=normalize(n+tangent*grooves.x+cross(n,tangent)*grooves.y);
    float root=sat(1.67*(1.-vMode.y));
    float relief=1.+.791*(tex.b-.48)+.684*(fine.b-.48);
    vec3 c=mix(vec3(.213,.179,.146),vec3(.393,.346,.281),tex.a);
    if(birch){
      float paper=smoothstep(.217,.441,fine.b+.307*(tex.a-.55)-.263*root);
      c=mix(vec3(.169,.146,.136),vec3(.702,.681,.637),paper);
      relief=mix(relief,1.,.41);
    }
    float lichen=smoothstep(.596,.821,.64*fine.a+.36*tex.b+.207*root);
    c=mix(c,vec3(.347,.368,.236),lichen*.641);
    if(passId<.5){
      vec4 foot=groundContact(P);
      // The rough buttress disappears into the mulch. Moisture rises
      // along the furrows and lichen follows the dripping side.
      float base=1.-smoothstep(.043,.702,foot.x+.307*(tex.a-.47)+.233*(fine.b-.47));
      base*=foot.w;
      c=mix(c,vec3(.143,.148,.068)*(.6+.963*fine.b),base*(.427+lichen*.414)*forest);
      root=max(base,root);
      c*=1.-base*(.227+.183*foot.y);
    }
    c*=relief*(1.-root*damp*.16)*vMode.y*vMode.z;
    col=c*(ambientLight(n,P)+keyLight*(sat(dot(n,sun))+.094)*sh);
  }
  col*=Vcolor;
  // Preserve the leaf hue when the sun and the autumn tint coincide.
  float peak=max(col.r,max(col.g,col.b));
  float high=max(0.,peak-.591);
  col*=(min(peak,.591)+high/(1.+high*2.85))/max(peak,.0001);
  gl_FragColor=vec4(aerial(col,P),1.);
}`,B5=je+h0+b0+`
uniform sampler2D schist,slate;
uniform float damp;
void main(){
  // Coverage and projections use one continuous outward normal. Per-face
  // derivatives would redraw every edge of the source triangulation in snow.
  vec3 n=safeNorm(N);
  float alpine=highPass(P);
  if(passId>.5){
    vec4 stone=texture2D(slate,vec2(.119*(.45*P.x+.893*P.z),.254*dot(P,vec3(.358,1.,.197))));
    float mask=smoothstep(.293,.682,n.y*.456+.131*forest+.137*(1.-vMode.y)+.457*(stone.a-.5))*(1.-.79*alpine);
    vec3 rock=mix(vec3(.402,.377,.343),vec3(.236,.252,.132),mask);
    rock*=(.957+(stone.b-.553)*1.13)*sat(.131+.95*vMode.y)*vMode.z;
    if(alpine>.04)rock=mix(rock,firn(stone.b,.52),snowDepth(P,n,alpine,stone.b,.054));
    rock*=ambientLight(n,P)+keyLight*(sat(dot(n,sun))+.071)*surfaceLight(P,n);
    gl_FragColor=vec4(aerial(rock*Vcolor,P),1.);
    return;
  }
  vec3 view=safeNorm(cameraPosition-P);
  float shade=dot(n,sun);
  vec4 foot=groundContact(P);

  // Local dip and strike, in metres. A common folded bed cuts through
  // adjacent outcrops and continues across the smaller pieces of scree.
  const vec3 across=vec3(.893,0.,-.45);
  const vec3 along=vec3(.45,0.,.893);
  const vec3 plane=vec3(.358,1.,.197);
  vec2 h=vec2(dot(across,P),dot(along,P));
  float dip=dot(plane,P);
  vec4 bed=texture2D(fields,vec2(h.y*.053+h.x*.023,P.y*.047+h.x*.031));
  float slip=smoothstep(.472,.548,bed.a+.172*(bed.r-.5));
  float level=dip+.638*(bed.g-.5)+.284*slip;
  vec3 axis=vec3(dot(across,n),n.y,dot(along,n));
  vec3 tr=axis*axis*(.35+.65*abs(axis));
  tr/=max(.001,tr.x+tr.y+tr.z);
  vec3 p=vec3(.134*h.x,.254*dip,.119*h.y)+.018*(bed.bgr-.5);
  vec4 a=texture2D(slate,p.zy);
  vec4 b=texture2D(slate,p.xz+vec2(.341,.238));
  vec4 c=texture2D(slate,p.xy+vec2(.193,.693));
  vec4 t=a*tr.x+b*tr.y+c*tr.z;

  // Silty laminae weather much faster than the blue-grey quartzite.
  // Elongate their grain along strike. Runoff instead follows gravity.
  vec4 fine=texture2D(schist,vec2(.459*h.x+.74*h.y,dip*1.873)+.081*(bed.ba-.5));
  vec4 seam=texture2D(fields,vec2(.173*h.y+.067*h.x,.031*P.y)+vec2(.038,.106)*(bed.rg-.5));
  float channel=smoothstep(.489,.719,.69*seam.r+.231*seam.a+.079*fine.a);
  float joint=1.-smoothstep(.153,.416,t.b+.084*(fine.a-.5));
  float basin=foot.x+.177*(t.a-.53)+.251*(fine.b-.57)+.194*(seam.b-.53);
  float growth=(1.-smoothstep(.047,.42+.161*forest,basin))*foot.w;
  float dampFoot=(1.-smoothstep(.02,.211,basin))*foot.w;

  // A filtered comparison on a long steep face can hit the same face
  // one texel uphill. Bound the filter footprint in metres along n for
  // the 110 x 66 m orthographic shadow map. Retain tight soil contacts.
  vec2 slopeXY=(mat3(shadeVP)*n).xy*vec2(55.,33.);
  vec2 texel=slopeXY*(vec2(110.,105.6)*shadePixel);
  float span=max(abs(dot(texel,vec2(.749,.36))),abs(dot(texel,vec2(-.36,.749))));
  span+=.939*(abs(texel.x)+abs(texel.y));
  float bias=clamp(span-.033-.034*shade,0.,.062)*(1.-.681*dampFoot-.16*growth);
  float sh=surfaceLight(P+n*bias,n);

  // Calcite tends to fill one side of the joint, leaving a dark recessed
  // lip opposite it. Use the projected footprint of the bed to filter both
  // edges before the hairline fractures shrink below a pixel.
  float width=min(.26,.65*fwidth(level)+.003);
  vec2 band=fract(level*vec2(1.317,4.217)+vec2(.17,.61)+
                  vec2(.234*bed.r+.051*t.a,.357*seam.g+.093*fine.a))-.5;
  float bedDetail=1.-smoothstep(.034,.144,width);
  float bands=bedDetail*smoothstep(.323,.618,bed.r+.12*(fine.a-.5));
  float split=bands*(1.-smoothstep(.006,.057+width,abs(band.x+.035)));
  float quartz=bands*(1.-smoothstep(.0,.032+width,abs(band.x-.021)));
  float lamina=(1.-smoothstep(.009,.051,width))*(1.-smoothstep(.0,.112+width,abs(band.y)));
  lamina*=smoothstep(.387,.619,.526*bed.b+.474*seam.b);
  // Cross joints split selected beds into angular plates. The edge
  // above a flaked plate catches the sun, its recessed seam stays wet.
  const vec3 cleave=vec3(.606,-.278,.719);
  float fault=dot(P,cleave)*.777+.436*bed.r-.327*bed.g+.103*slip+.071*t.a;
  float footprint=.003+min(.138,.583*fwidth(fault));
  float edge=fract(fault)-.5;
  float recess=smoothstep(.392,.628,.556*seam.r+.253*bed.a+.191*t.a)*(1.-smoothstep(.032,.122,footprint));
  float notch=recess*(1.-smoothstep(.001,.024+footprint,abs(edge+.014)));
  float flank=recess*(1.-smoothstep(.027,.164+footprint,abs(edge-.073)));
  float shelf=bedDetail*(1.-smoothstep(.084,.267,abs(band.x-.14)))*smoothstep(.348,.633,bed.b+.264*(seam.g-.5));
  float slab=smoothstep(.379,.583,.412*bed.a+.335*seam.g+.253*t.a+.134*shelf-.101*flank);
  float jointWet=sat(.66*joint+.76*split+.61*notch+.42*(1.-vMode.y));
  float wet=sat(damp*(.274+.436*channel+.236*jointWet+.219*dampFoot)+.51*coord.x);

  // Bluish fresh cleavages, rusty inclusions and pale carbonate shelves.
  // Break up the fine dark cracks, exposing some broad quiet slabs.
  float carbonate=sat(.47+1.714*(bed.b-.5)+.548*(t.a-.5)+.383*(fine.a-.5));
  float stain=smoothstep(.531,.769,.72*bed.g+.28*seam.b+.146*channel);
  float bleach=sat(.534*n.y+.716*shade)*sh*(1.-wet)*(.439+.561*bed.r);
  float rough=smoothstep(.232,.729,.593*bed.a+.407*seam.g);
  vec3 granite=mix(vec3(.242,.266,.291),vec3(.575,.544,.495),carbonate);
  granite=mix(granite,vec3(.179,.211,.242),slab*.412);
  granite=mix(granite,vec3(.473,.338,.24),stain*.477);
  granite=mix(granite,vec3(.319,.343,.332),coord.x*.652);
  granite*=max(.186,1.023+(.484+.452*rough)*(t.b-.558)+.649*(fine.b-.529)+.195*(seam.g-.5));
  granite*=max(.147,1.-.109*channel-.137*joint-.165*wet-.443*split-.217*lamina-.394*notch);
  granite+=vec3(.216,.219,.205)*(quartz*(.546+.876*fine.b)+.573*bleach+.274*flank);

  // Dark olive moss spreads out from sheltered seams, ledges and banks.
  // Sparse lichens survive higher up the dry, exposed face.
  float heel=1.-smoothstep(.196,.653,vMode.w);
  float ledge=.389*n.y+.311*(t.a-.5)+.306*(bed.r-.5)+.352*(fine.a-.5);
  ledge+=.123*forest+.143*channel+.111*heel+.168*jointWet+.219*growth-.129*bleach;
  // Cool wall fissures trap a few moist cushions of moss, broken
  // into individual patches by the grit on their margins.
  float pockets=notch*smoothstep(.351,.599,bed.b+.291*(fine.a-.5));
  float shelter=.57*(1.-smoothstep(.271,.791,vMode.y))+.381*jointWet+.307*pockets+.153*channel;
  float colonies=smoothstep(.341,.596,shelter+.46*(fine.a-.5)+.37*(t.a-.5)+.123*(1.-sh));
  float mask=max(smoothstep(.329,.596,ledge),.894*colonies)*(1.-.799*alpine);
  float lichen=smoothstep(.559,.704,.41*seam.g+.427*fine.a+.163*bed.b+.082*joint);
  vec3 moss=mix(vec3(.112,.129,.054),vec3(.289,.346,.109),sat(.67*fine.a+.33*bed.r));
  moss=mix(moss,vec3(.153,.177,.084),colonies*.594);
  moss*=1.+.794*(fine.b-.529)+.416*(seam.b-.5)-.147*wet;
  vec3 col=mix(granite,moss,.918*mask+.266*lichen*(1.-mask));
  float living=forest*.535+.285*mask+.172*damp+.096*(1.-alpine);
  vec3 shale=mossAndGravel(vec3(.172,.156,.121),vec3(.328,.302,.273),P,fine.b,bed.b,
                           .571+.43*(t.a-.5),living);
  col=mix(col,shale,growth*(.52+.457*foot.z)*(1.-.7*alpine));
  vec3 splinters;
  float dist=length(P-cameraPosition);
  vec4 mica=bedGrains(P,n,view,(bed.ba-.5)*.19,dist,1.,splinters);
  // Exposed clefts take a polished edge, while mineral fragments
  // collected in the shadows of the face retain softer, damp highlights.
  float flakes=(1.-smoothstep(8.,22.,dist))*(.236+.503*growth+.129*mask);
  float fissure=1.-smoothstep(.096,.311,mica.b+.155*seam.r);
  float exposed=mica.b-.51-.112*fissure+.19*(mica.a-.57);
  col*=1.+flakes*(exposed*1.347);
  float strand=mask*smoothstep(.57,.846,seam.a+.416*exposed);
  col=mix(col,col*vec3(1.35,1.47,.847),strand*.693);
  float snow=snowField(P,n,alpine,t.b,.054,.691*fine.a+.309*seam.g);
  col=mix(col*(1.-.263*snow),firn(fine.b,sh),snow);

  // Project the layered normal map onto the local tangent plane. This
  // retains the broad silhouette without cutting hard facets into the light.
  vec3 slopes=across*((b.r-.5)*tr.y+(c.r-.5)*tr.z)+
              along*((a.r-.5)*tr.x+(b.g-.5)*tr.y)+plane*((a.g-.5)*tr.x+(c.g-.5)*tr.z);
  slopes*=(.496+.36*rough)*(1.-.224*slab);
  slopes+=cleave*(.193*flank-.299*notch)+plane*(.127*shelf-.091*slab);
  slopes+=vec3(.744,0.,.451)*((fine.r-.5)*.409)+
          plane*((fine.g-.5)*.638+.237*quartz-.291*split-.139*lamina);
  slopes+=splinters*flakes*1.172;
  slopes-=n*dot(n,slopes);
  n=safeNorm(n+slopes*(1.042-.841*snow));
  float diff=sat(dot(n,sun))*smoothstep(-.216,.056,shade);
  float spec=pow(sat(dot(n,safeNorm(sun+view))),32.);
  float occlusion=mix(sat(.131+.95*vMode.y),.951,snow*.391);
  occlusion*=1.-dampFoot*(.171+.163*foot.y)-.086*growth;
  col*=1.-coord.x*(.129+.164*(1.-smoothstep(.108,.873,vMode.w)));
  col*=(ambientLight(n,P)+keyLight*(diff+.073)*sh)*occlusion;
  float sheen=pow(1.-sat(dot(view,n)),3.)*.081+.032;
  float lobe=sq(sq(sq(spec)));
  col+=keyLight*(.51+.693*rainCloud)*sh*lobe*wet*(1.-.747*mask);
  col+=keyLight*(spec*sh*wet*(.127+.164*channel+.394*coord.x)*(1.-.691*mask)*(1.-.844*snow));
  col+=bounce*sheen*wet*(.579+.74*sh)*(.68+.911*coord.x)*(.75+.4*n.y);
  gl_FragColor=vec4(aerial(col*Vcolor*vMode.z,P),1.);
}`,Pn=`
  void main(){
    if(vMode.x>4.5){
      if(texture2D(treeline,coord,-.26).a<.32)discard;
    }else if(vMode.x>1.5&&abs(vMode.x-3.)>.21&&texture2D(botany,coord).a<.42)discard;
    gl_FragColor=vec4(1.);
  }
`;function H5(e){let t={vertexShader:Tn,side:H1.DoubleSide,uniforms:{...e,woodScale:{value:1},woodRear:{value:125},woodAnchor:{value:new H1.Vector2},woodRange:{value:new H1.Vector4(17,34,53,520)}}};return{depth:new H1.ShaderMaterial({...t,colorWrite:!1,defines:{DEPTH:1},fragmentShader:ue+Pn}),mat:new H1.ShaderMaterial({...t,fragmentShader:e1+ue+An}),escarpmentDepth:new H1.ShaderMaterial({...t,colorWrite:!1,vertexShader:l2,fragmentShader:"void main(){gl_FragColor=vec4(0.);}"}),crag:new H1.ShaderMaterial({...t,vertexShader:l2,fragmentShader:e1+ue+B5}),rock:new H1.ShaderMaterial({...t,defines:{ROCK:1},fragmentShader:e1+ue+B5})}}var Cn=`(()=>{var Cr=Object.defineProperty;var Rr=(r,t,e)=>t in r?Cr(r,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):r[t]=e;var Ee=(r,t,e)=>Rr(r,typeof t!="symbol"?t+"":t,e);var Ei=0,Ti=1,wi=2,Ai=3,Ci=4,Ri=5,Ii=6,Pi=7;var Li=300;var fi=1e3,Qe=1001,di=1002;var ms=1006;var gs=1008;var _s=1009;var xs=1015;var vs=1023;var en=2300,wn=2301,En=2302,pi=2400,mi=2401,gi=2402;var Di="",Ct="srgb",_i="srgb-linear",xi="linear",Tn="srgb";var vi=35044;var je=2e3,yi=2001;var Ne=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,t);t.target=null}}},ct=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],is=1234567,ys=Math.PI/180,Ui=180/Math.PI;function on(){let r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ct[r&255]+ct[r>>8&255]+ct[r>>16&255]+ct[r>>24&255]+"-"+ct[t&255]+ct[t>>8&255]+"-"+ct[t>>16&15|64]+ct[t>>24&255]+"-"+ct[e&63|128]+ct[e>>8&255]+"-"+ct[e>>16&255]+ct[e>>24&255]+ct[n&255]+ct[n>>8&255]+ct[n>>16&255]+ct[n>>24&255]).toLowerCase()}function W(r,t,e){return Math.max(t,Math.min(e,r))}function Ni(r,t){return(r%t+t)%t}function Ir(r,t,e,n,i){return n+(r-t)*(i-n)/(e-t)}function Pr(r,t,e){return r!==t?(e-r)/(t-r):0}function tn(r,t,e){return(1-e)*r+e*t}function Lr(r,t,e,n){return tn(r,t,1-Math.exp(-e*n))}function Dr(r,t=1){return t-Math.abs(Ni(r,t*2)-t)}function Ur(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*(3-2*r))}function Nr(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*r*(r*(r*6-15)+10))}function Fr(r,t){return r+Math.floor(Math.random()*(t-r+1))}function Or(r,t){return r+Math.random()*(t-r)}function Br(r){return r*(.5-Math.random())}function zr(r){r!==void 0&&(is=r);let t=is+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function kr(r){return r*ys}function Vr(r){return r*Ui}function Hr(r){return(r&r-1)===0&&r!==0}function Gr(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function Wr(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function Xr(r,t,e,n,i){let s=Math.cos,o=Math.sin,a=s(e/2),l=o(e/2),c=s((t+n)/2),h=o((t+n)/2),u=s((t-n)/2),f=o((t-n)/2),d=s((n-t)/2),p=o((n-t)/2);switch(i){case"XYX":r.set(a*h,l*u,l*f,a*c);break;case"YZY":r.set(l*f,a*h,l*u,a*c);break;case"ZXZ":r.set(l*u,l*f,a*h,a*c);break;case"XZX":r.set(a*h,l*p,l*d,a*c);break;case"YXY":r.set(l*d,a*h,l*p,a*c);break;case"ZYZ":r.set(l*p,l*d,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function De(r,t){switch(t.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function dt(r,t){switch(t.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}var Fi={DEG2RAD:ys,RAD2DEG:Ui,generateUUID:on,clamp:W,euclideanModulo:Ni,mapLinear:Ir,inverseLerp:Pr,lerp:tn,damp:Lr,pingpong:Dr,smoothstep:Ur,smootherstep:Nr,randInt:Fr,randFloat:Or,randFloatSpread:Br,seededRandom:zr,degToRad:kr,radToDeg:Vr,isPowerOfTwo:Hr,ceilPowerOfTwo:Gr,floorPowerOfTwo:Wr,setQuaternionFromProperEuler:Xr,normalize:dt,denormalize:De},pt=class r{constructor(t=0,e=0){r.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=W(this.x,t.x,e.x),this.y=W(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=W(this.x,t,e),this.y=W(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(W(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,o=this.y-t.y;return this.x=s*n-o*i+t.x,this.y=s*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ut=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=s[o+0],d=s[o+1],p=s[o+2],m=s[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=m;return}if(u!==m||l!==f||c!==d||h!==p){let v=1-a,y=l*f+c*d+h*p+u*m,T=y>=0?1:-1,g=1-y*y;if(g>Number.EPSILON){let _=Math.sqrt(g),S=Math.atan2(_,y*T);v=Math.sin(v*S)/_,a=Math.sin(a*S)/_}let x=a*T;if(l=l*v+f*x,c=c*v+d*x,h=h*v+p*x,u=u*v+m*x,v===1-a){let _=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=_,c*=_,h*=_,u*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[o],f=s[o+1],d=s[o+2],p=s[o+3];return t[e]=a*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-a*d,t[e+2]=c*p+h*d+a*f-l*u,t[e+3]=h*p-a*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(s/2),f=l(n/2),d=l(i/2),p=l(s/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(o-i)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(s+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(s-c)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-i)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(W(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+i*c-s*l,this._y=i*h+o*l+s*a-n*c,this._z=s*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,o=this._w,a=o*t._w+n*t._x+i*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=s,this;let l=1-a*a;if(l<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},w=class r{constructor(t=0,e=0,n=0){r.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ss.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ss.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,o=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*i-a*n),h=2*(a*e-s*i),u=2*(s*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-s*u,this.z=i+l*u+s*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=W(this.x,t.x,e.x),this.y=W(this.y,t.y,e.y),this.z=W(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=W(this.x,t,e),this.y=W(this.y,t,e),this.z=W(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(W(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,o=e.x,a=e.y,l=e.z;return this.x=i*l-s*a,this.y=s*o-n*l,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ii.copy(this).projectOnVector(t),this.sub(ii)}reflect(t){return this.sub(ii.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(W(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ii=new w,ss=new Ut,U=class r{constructor(t,e,n,i,s,o,a,l,c){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,l,c)}set(t,e,n,i,s,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=s,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],m=i[0],v=i[3],y=i[6],T=i[1],g=i[4],x=i[7],_=i[2],S=i[5],M=i[8];return s[0]=o*m+a*T+l*_,s[3]=o*v+a*g+l*S,s[6]=o*y+a*x+l*M,s[1]=c*m+h*T+u*_,s[4]=c*v+h*g+u*S,s[7]=c*y+h*x+u*M,s[2]=f*m+d*T+p*_,s[5]=f*v+d*g+p*S,s[8]=f*y+d*x+p*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*s*h+n*a*l+i*s*c-i*o*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*s,d=c*s-o*l,p=e*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return t[0]=u*m,t[1]=(i*c-h*n)*m,t[2]=(a*n-i*o)*m,t[3]=f*m,t[4]=(h*e-i*l)*m,t[5]=(i*s-a*e)*m,t[6]=d*m,t[7]=(n*l-c*e)*m,t[8]=(o*e-n*s)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-i*c,i*l,-i*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(si.makeScale(t,e)),this}rotate(t){return this.premultiply(si.makeRotation(-t)),this}translate(t,e){return this.premultiply(si.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},si=new U;function Ms(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}function Mi(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}var rs={};function Si(r){r in rs||(rs[r]=!0,console.warn(r))}var os=new U().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),as=new U().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function qr(){let r={enabled:!0,workingColorSpace:_i,spaces:{},convert:function(i,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Tn&&(i.r=qt(i.r),i.g=qt(i.g),i.b=qt(i.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Tn&&(i.r=Ue(i.r),i.g=Ue(i.g),i.b=Ue(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Di?xi:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,o){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Si("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Si("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return r.define({[_i]:{primaries:t,whitePoint:n,transfer:xi,toXYZ:os,fromXYZ:as,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ct},outputColorSpaceConfig:{drawingBufferColorSpace:Ct}},[Ct]:{primaries:t,whitePoint:n,transfer:Tn,toXYZ:os,fromXYZ:as,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ct}}}),r}var At=qr();function qt(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Ue(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var Te,An=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Te===void 0&&(Te=Mi("canvas")),Te.width=t.width,Te.height=t.height;let i=Te.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Te}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Mi("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=qt(s[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(qt(e[n]/255)*255):e[n]=qt(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Yr=0,Cn=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Yr++}),this.uuid=on(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(ri(i[o].image)):s.push(ri(i[o]))}else s=ri(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function ri(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?An.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Zr=0,oi=new w,Fe=class r extends Ne{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,n=Qe,i=Qe,s=ms,o=gs,a=vs,l=_s,c=r.DEFAULT_ANISOTROPY,h=Di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Zr++}),this.uuid=on(),this.name="",this.source=new Cn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new U,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(oi).x}get height(){return this.source.getSize(oi).y}get depth(){return this.source.getSize(oi).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(\`THREE.Texture.setValues(): parameter '\${e}' has value of undefined.\`);continue}let i=this[e];if(i===void 0){console.warn(\`THREE.Texture.setValues(): property '\${e}' does not exist.\`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Li)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case fi:t.x=t.x-Math.floor(t.x);break;case Qe:t.x=t.x<0?0:1;break;case di:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case fi:t.y=t.y-Math.floor(t.y);break;case Qe:t.y=t.y<0?0:1;break;case di:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=Li;Fe.DEFAULT_ANISOTROPY=1;var ee=class{constructor(t=new w(1/0,1/0,1/0),e=new w(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Lt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Lt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Lt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Lt):Lt.fromBufferAttribute(s,o),Lt.applyMatrix4(t.matrixWorld),this.expandByPoint(Lt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),gn.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),gn.copy(n.boundingBox)),gn.applyMatrix4(t.matrixWorld),this.union(gn)}let i=t.children;for(let s=0,o=i.length;s<o;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Lt),Lt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ze),_n.subVectors(this.max,Ze),we.subVectors(t.a,Ze),Ae.subVectors(t.b,Ze),Ce.subVectors(t.c,Ze),Kt.subVectors(Ae,we),Qt.subVectors(Ce,Ae),de.subVectors(we,Ce);let e=[0,-Kt.z,Kt.y,0,-Qt.z,Qt.y,0,-de.z,de.y,Kt.z,0,-Kt.x,Qt.z,0,-Qt.x,de.z,0,-de.x,-Kt.y,Kt.x,0,-Qt.y,Qt.x,0,-de.y,de.x,0];return!ai(e,we,Ae,Ce,_n)||(e=[1,0,0,0,1,0,0,0,1],!ai(e,we,Ae,Ce,_n))?!1:(xn.crossVectors(Kt,Qt),e=[xn.x,xn.y,xn.z],ai(e,we,Ae,Ce,_n))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Lt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Lt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Wt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Wt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Wt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Wt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Wt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Wt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Wt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Wt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Wt),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Wt=[new w,new w,new w,new w,new w,new w,new w,new w],Lt=new w,gn=new ee,we=new w,Ae=new w,Ce=new w,Kt=new w,Qt=new w,de=new w,Ze=new w,_n=new w,xn=new w,pe=new w;function ai(r,t,e,n,i){for(let s=0,o=r.length-3;s<=o;s+=3){pe.fromArray(r,s);let a=i.x*Math.abs(pe.x)+i.y*Math.abs(pe.y)+i.z*Math.abs(pe.z),l=t.dot(pe),c=e.dot(pe),h=n.dot(pe);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Jr=new ee,Je=new w,ci=new w,nn=class{constructor(t=new w,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Jr.setFromPoints(t).getCenter(n);let i=0;for(let s=0,o=t.length;s<o;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Je.subVectors(t,this.center);let e=Je.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Je,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ci.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Je.copy(t.center).add(ci)),this.expandByPoint(Je.copy(t.center).sub(ci))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}};var xt=class r{constructor(t,e,n,i,s,o,a,l,c,h,u,f,d,p,m,v){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,o,a,l,c,h,u,f,d,p,m,v)}set(t,e,n,i,s,o,a,l,c,h,u,f,d,p,m,v){let y=this.elements;return y[0]=t,y[4]=e,y[8]=n,y[12]=i,y[1]=s,y[5]=o,y[9]=a,y[13]=l,y[2]=c,y[6]=h,y[10]=u,y[14]=f,y[3]=d,y[7]=p,y[11]=m,y[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/Re.setFromMatrixColumn(t,0).length(),s=1/Re.setFromMatrixColumn(t,1).length(),o=1/Re.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,m=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-m*c,e[9]=-a*l,e[2]=m-f*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,p=c*h,m=c*u;e[0]=f+m*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=m+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,p=c*h,m=c*u;e[0]=f-m*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=m-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,m=a*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+m,e[1]=l*u,e[5]=m*c+f,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,d=o*c,p=a*l,m=a*c;e[0]=l*h,e[4]=m-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-m*u}else if(t.order==="XZY"){let f=o*l,d=o*c,p=a*l,m=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+m,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=m*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose($r,t,Kr)}lookAt(t,e,n){let i=this.elements;return Mt.subVectors(t,e),Mt.lengthSq()===0&&(Mt.z=1),Mt.normalize(),jt.crossVectors(n,Mt),jt.lengthSq()===0&&(Math.abs(n.z)===1?Mt.x+=1e-4:Mt.z+=1e-4,Mt.normalize(),jt.crossVectors(n,Mt)),jt.normalize(),vn.crossVectors(Mt,jt),i[0]=jt.x,i[4]=vn.x,i[8]=Mt.x,i[1]=jt.y,i[5]=vn.y,i[9]=Mt.y,i[2]=jt.z,i[6]=vn.z,i[10]=Mt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],m=n[6],v=n[10],y=n[14],T=n[3],g=n[7],x=n[11],_=n[15],S=i[0],M=i[4],b=i[8],E=i[12],A=i[1],C=i[5],I=i[9],L=i[13],O=i[2],H=i[6],k=i[10],X=i[14],Z=i[3],K=i[7],at=i[11],nt=i[15];return s[0]=o*S+a*A+l*O+c*Z,s[4]=o*M+a*C+l*H+c*K,s[8]=o*b+a*I+l*k+c*at,s[12]=o*E+a*L+l*X+c*nt,s[1]=h*S+u*A+f*O+d*Z,s[5]=h*M+u*C+f*H+d*K,s[9]=h*b+u*I+f*k+d*at,s[13]=h*E+u*L+f*X+d*nt,s[2]=p*S+m*A+v*O+y*Z,s[6]=p*M+m*C+v*H+y*K,s[10]=p*b+m*I+v*k+y*at,s[14]=p*E+m*L+v*X+y*nt,s[3]=T*S+g*A+x*O+_*Z,s[7]=T*M+g*C+x*H+_*K,s[11]=T*b+g*I+x*k+_*at,s[15]=T*E+g*L+x*X+_*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],m=t[7],v=t[11],y=t[15];return p*(+s*l*u-i*c*u-s*a*f+n*c*f+i*a*d-n*l*d)+m*(+e*l*d-e*c*f+s*o*f-i*o*d+i*c*h-s*l*h)+v*(+e*c*u-e*a*d-s*o*u+n*o*d+s*a*h-n*c*h)+y*(-i*a*h-e*l*u+e*a*f+i*o*u-n*o*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],m=t[13],v=t[14],y=t[15],T=u*v*c-m*f*c+m*l*d-a*v*d-u*l*y+a*f*y,g=p*f*c-h*v*c-p*l*d+o*v*d+h*l*y-o*f*y,x=h*m*c-p*u*c+p*a*d-o*m*d-h*a*y+o*u*y,_=p*u*l-h*m*l-p*a*f+o*m*f+h*a*v-o*u*v,S=e*T+n*g+i*x+s*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/S;return t[0]=T*M,t[1]=(m*f*s-u*v*s-m*i*d+n*v*d+u*i*y-n*f*y)*M,t[2]=(a*v*s-m*l*s+m*i*c-n*v*c-a*i*y+n*l*y)*M,t[3]=(u*l*s-a*f*s-u*i*c+n*f*c+a*i*d-n*l*d)*M,t[4]=g*M,t[5]=(h*v*s-p*f*s+p*i*d-e*v*d-h*i*y+e*f*y)*M,t[6]=(p*l*s-o*v*s-p*i*c+e*v*c+o*i*y-e*l*y)*M,t[7]=(o*f*s-h*l*s+h*i*c-e*f*c-o*i*d+e*l*d)*M,t[8]=x*M,t[9]=(p*u*s-h*m*s-p*n*d+e*m*d+h*n*y-e*u*y)*M,t[10]=(o*m*s-p*a*s+p*n*c-e*m*c-o*n*y+e*a*y)*M,t[11]=(h*a*s-o*u*s-h*n*c+e*u*c+o*n*d-e*a*d)*M,t[12]=_*M,t[13]=(h*m*i-p*u*i+p*n*f-e*m*f-h*n*v+e*u*v)*M,t[14]=(p*a*i-o*m*i-p*n*l+e*m*l+o*n*v-e*a*v)*M,t[15]=(o*u*i-h*a*i+h*n*l-e*u*l-o*n*f+e*a*f)*M,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,o=t.x,a=t.y,l=t.z,c=s*o,h=s*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,o){return this.set(1,n,s,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,o=e._y,a=e._z,l=e._w,c=s+s,h=o+o,u=a+a,f=s*c,d=s*h,p=s*u,m=o*h,v=o*u,y=a*u,T=l*c,g=l*h,x=l*u,_=n.x,S=n.y,M=n.z;return i[0]=(1-(m+y))*_,i[1]=(d+x)*_,i[2]=(p-g)*_,i[3]=0,i[4]=(d-x)*S,i[5]=(1-(f+y))*S,i[6]=(v+T)*S,i[7]=0,i[8]=(p+g)*M,i[9]=(v-T)*M,i[10]=(1-(f+m))*M,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=Re.set(i[0],i[1],i[2]).length(),o=Re.set(i[4],i[5],i[6]).length(),a=Re.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],Dt.copy(this);let c=1/s,h=1/o,u=1/a;return Dt.elements[0]*=c,Dt.elements[1]*=c,Dt.elements[2]*=c,Dt.elements[4]*=h,Dt.elements[5]*=h,Dt.elements[6]*=h,Dt.elements[8]*=u,Dt.elements[9]*=u,Dt.elements[10]*=u,e.setFromRotationMatrix(Dt),n.x=s,n.y=o,n.z=a,this}makePerspective(t,e,n,i,s,o,a=je,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(n-i),f=(e+t)/(e-t),d=(n+i)/(n-i),p,m;if(l)p=s/(o-s),m=o*s/(o-s);else if(a===je)p=-(o+s)/(o-s),m=-2*o*s/(o-s);else if(a===yi)p=-o/(o-s),m=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,o,a=je,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),f=-(e+t)/(e-t),d=-(n+i)/(n-i),p,m;if(l)p=1/(o-s),m=o/(o-s);else if(a===je)p=-2/(o-s),m=-(o+s)/(o-s);else if(a===yi)p=-1/(o-s),m=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Re=new w,Dt=new xt,$r=new w(0,0,0),Kr=new w(1,1,1),jt=new w,vn=new w,Mt=new w,cs=new xt,ls=new Ut,me=class r{constructor(t=0,e=0,n=0,i=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(W(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-W(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(W(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-W(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(W(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-W(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return cs.makeRotationFromQuaternion(t),this.setFromRotationMatrix(cs,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ls.setFromEuler(this),this.setFromQuaternion(ls,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};me.DEFAULT_ORDER="XYZ";var Rn=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Qr=0,hs=new w,Ie=new Ut,Xt=new xt,yn=new w,$e=new w,jr=new w,to=new Ut,us=new w(1,0,0),fs=new w(0,1,0),ds=new w(0,0,1),ps={type:"added"},eo={type:"removed"},Pe={type:"childadded",child:null},li={type:"childremoved",child:null},ge=class r extends Ne{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Qr++}),this.uuid=on(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new w,e=new me,n=new Ut,i=new w(1,1,1);function s(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new xt},normalMatrix:{value:new U}}),this.matrix=new xt,this.matrixWorld=new xt,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Rn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ie.setFromAxisAngle(t,e),this.quaternion.multiply(Ie),this}rotateOnWorldAxis(t,e){return Ie.setFromAxisAngle(t,e),this.quaternion.premultiply(Ie),this}rotateX(t){return this.rotateOnAxis(us,t)}rotateY(t){return this.rotateOnAxis(fs,t)}rotateZ(t){return this.rotateOnAxis(ds,t)}translateOnAxis(t,e){return hs.copy(t).applyQuaternion(this.quaternion),this.position.add(hs.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(us,t)}translateY(t){return this.translateOnAxis(fs,t)}translateZ(t){return this.translateOnAxis(ds,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xt.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?yn.copy(t):yn.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),$e.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xt.lookAt($e,yn,this.up):Xt.lookAt(yn,$e,this.up),this.quaternion.setFromRotationMatrix(Xt),i&&(Xt.extractRotation(i.matrixWorld),Ie.setFromRotationMatrix(Xt),this.quaternion.premultiply(Ie.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ps),Pe.child=t,this.dispatchEvent(Pe),Pe.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(eo),li.child=t,this.dispatchEvent(li),li.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ps),Pe.child=t,this.dispatchEvent(Pe),Pe.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($e,t,jr),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($e,to,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(s(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};ge.DEFAULT_UP=new w(0,1,0);ge.DEFAULT_MATRIX_AUTO_UPDATE=!0;ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ss={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},te={h:0,s:0,l:0},Mn={h:0,s:0,l:0};function hi(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var tt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ct){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,At.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=At.workingColorSpace){return this.r=t,this.g=e,this.b=n,At.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=At.workingColorSpace){if(t=Ni(t,1),e=W(e,0,1),n=W(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,o=2*n-s;this.r=hi(o,s,t+1/3),this.g=hi(o,s,t),this.b=hi(o,s,t-1/3)}return At.colorSpaceToWorking(this,i),this}setStyle(t,e=Ct){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\\w+)\\(([^\\)]*)\\)/.exec(t)){let s,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*(?:,\\s*(\\d*\\.?\\d+)\\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\\s*(\\d+)\\%\\s*,\\s*(\\d+)\\%\\s*,\\s*(\\d+)\\%\\s*(?:,\\s*(\\d*\\.?\\d+)\\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\\s*(\\d*\\.?\\d+)\\s*,\\s*(\\d*\\.?\\d+)\\%\\s*,\\s*(\\d*\\.?\\d+)\\%\\s*(?:,\\s*(\\d*\\.?\\d+)\\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\\#([A-Fa-f\\d]+)$/.exec(t)){let s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ct){let n=Ss[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=qt(t.r),this.g=qt(t.g),this.b=qt(t.b),this}copyLinearToSRGB(t){return this.r=Ue(t.r),this.g=Ue(t.g),this.b=Ue(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ct){return At.workingToColorSpace(lt.copy(this),t),Math.round(W(lt.r*255,0,255))*65536+Math.round(W(lt.g*255,0,255))*256+Math.round(W(lt.b*255,0,255))}getHexString(t=Ct){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=At.workingColorSpace){At.workingToColorSpace(lt.copy(this),e);let n=lt.r,i=lt.g,s=lt.b,o=Math.max(n,i,s),a=Math.min(n,i,s),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=At.workingColorSpace){return At.workingToColorSpace(lt.copy(this),e),t.r=lt.r,t.g=lt.g,t.b=lt.b,t}getStyle(t=Ct){At.workingToColorSpace(lt.copy(this),t);let e=lt.r,n=lt.g,i=lt.b;return t!==Ct?\`color(\${t} \${e.toFixed(3)} \${n.toFixed(3)} \${i.toFixed(3)})\`:\`rgb(\${Math.round(e*255)},\${Math.round(n*255)},\${Math.round(i*255)})\`}offsetHSL(t,e,n){return this.getHSL(te),this.setHSL(te.h+t,te.s+e,te.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(te),t.getHSL(Mn);let n=tn(te.h,Mn.h,e),i=tn(te.s,Mn.s,e),s=tn(te.l,Mn.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},lt=new tt;tt.NAMES=Ss;var $=new w,Sn=new pt,no=0,zt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:no++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=vi,this.updateRanges=[],this.gpuType=xs,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Sn.fromBufferAttribute(this,e),Sn.applyMatrix3(t),this.setXY(e,Sn.x,Sn.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)$.fromBufferAttribute(this,e),$.applyMatrix3(t),this.setXYZ(e,$.x,$.y,$.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)$.fromBufferAttribute(this,e),$.applyMatrix4(t),this.setXYZ(e,$.x,$.y,$.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)$.fromBufferAttribute(this,e),$.applyNormalMatrix(t),this.setXYZ(e,$.x,$.y,$.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)$.fromBufferAttribute(this,e),$.transformDirection(t),this.setXYZ(e,$.x,$.y,$.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=De(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=dt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=De(e,this.array)),e}setX(t,e){return this.normalized&&(e=dt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=De(e,this.array)),e}setY(t,e){return this.normalized&&(e=dt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=De(e,this.array)),e}setZ(t,e){return this.normalized&&(e=dt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=De(e,this.array)),e}setW(t,e){return this.normalized&&(e=dt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=dt(e,this.array),n=dt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=dt(e,this.array),n=dt(n,this.array),i=dt(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=dt(e,this.array),n=dt(n,this.array),i=dt(i,this.array),s=dt(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==vi&&(t.usage=this.usage),t}};var In=class extends zt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Pn=class extends zt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ne=class extends zt{constructor(t,e,n){super(new Float32Array(t),e,n)}},io=0,wt=new xt,ui=new ge,Le=new w,St=new ee,Ke=new ee,j=new w,sn=class r extends Ne{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:io++}),this.uuid=on(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ms(t)?Pn:In)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new U().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return wt.makeRotationFromQuaternion(t),this.applyMatrix4(wt),this}rotateX(t){return wt.makeRotationX(t),this.applyMatrix4(wt),this}rotateY(t){return wt.makeRotationY(t),this.applyMatrix4(wt),this}rotateZ(t){return wt.makeRotationZ(t),this.applyMatrix4(wt),this}translate(t,e,n){return wt.makeTranslation(t,e,n),this.applyMatrix4(wt),this}scale(t,e,n){return wt.makeScale(t,e,n),this.applyMatrix4(wt),this}lookAt(t){return ui.lookAt(t),ui.updateMatrix(),this.applyMatrix4(ui.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Le).negate(),this.translate(Le.x,Le.y,Le.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ne(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ee);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new w(-1/0,-1/0,-1/0),new w(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];St.setFromBufferAttribute(s),this.morphTargetsRelative?(j.addVectors(this.boundingBox.min,St.min),this.boundingBox.expandByPoint(j),j.addVectors(this.boundingBox.max,St.max),this.boundingBox.expandByPoint(j)):(this.boundingBox.expandByPoint(St.min),this.boundingBox.expandByPoint(St.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new nn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new w,1/0);return}if(t){let n=this.boundingSphere.center;if(St.setFromBufferAttribute(t),e)for(let s=0,o=e.length;s<o;s++){let a=e[s];Ke.setFromBufferAttribute(a),this.morphTargetsRelative?(j.addVectors(St.min,Ke.min),St.expandByPoint(j),j.addVectors(St.max,Ke.max),St.expandByPoint(j)):(St.expandByPoint(Ke.min),St.expandByPoint(Ke.max))}St.getCenter(n);let i=0;for(let s=0,o=t.count;s<o;s++)j.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(j));if(e)for(let s=0,o=e.length;s<o;s++){let a=e[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)j.fromBufferAttribute(a,c),l&&(Le.fromBufferAttribute(t,c),j.add(Le)),i=Math.max(i,n.distanceToSquared(j))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new zt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let b=0;b<n.count;b++)a[b]=new w,l[b]=new w;let c=new w,h=new w,u=new w,f=new pt,d=new pt,p=new pt,m=new w,v=new w;function y(b,E,A){c.fromBufferAttribute(n,b),h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,A),f.fromBufferAttribute(s,b),d.fromBufferAttribute(s,E),p.fromBufferAttribute(s,A),h.sub(c),u.sub(c),d.sub(f),p.sub(f);let C=1/(d.x*p.y-p.x*d.y);isFinite(C)&&(m.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(C),v.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(C),a[b].add(m),a[E].add(m),a[A].add(m),l[b].add(v),l[E].add(v),l[A].add(v))}let T=this.groups;T.length===0&&(T=[{start:0,count:t.count}]);for(let b=0,E=T.length;b<E;++b){let A=T[b],C=A.start,I=A.count;for(let L=C,O=C+I;L<O;L+=3)y(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let g=new w,x=new w,_=new w,S=new w;function M(b){_.fromBufferAttribute(i,b),S.copy(_);let E=a[b];g.copy(E),g.sub(_.multiplyScalar(_.dot(E))).normalize(),x.crossVectors(S,E);let C=x.dot(l[b])<0?-1:1;o.setXYZW(b,g.x,g.y,g.z,C)}for(let b=0,E=T.length;b<E;++b){let A=T[b],C=A.start,I=A.count;for(let L=C,O=C+I;L<O;L+=3)M(t.getX(L+0)),M(t.getX(L+1)),M(t.getX(L+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new zt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new w,s=new w,o=new w,a=new w,l=new w,c=new w,h=new w,u=new w;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),m=t.getX(f+1),v=t.getX(f+2);i.fromBufferAttribute(e,p),s.fromBufferAttribute(e,m),o.fromBufferAttribute(e,v),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,m),c.fromBufferAttribute(n,v),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(m,l.x,l.y,l.z),n.setXYZ(v,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)j.fromBufferAttribute(t,e),j.normalize(),t.setXYZ(e,j.x,j.y,j.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let m=0,v=l.length;m<v;m++){a.isInterleavedBufferAttribute?d=l[m]*a.data.stride+a.offset:d=l[m]*h;for(let y=0;y<h;y++)f[p++]=c[d++]}return new zt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new r,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=t(l,n);e.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}};function bs(r){let t={};for(let e in r){t[e]={};for(let n in r[e]){let i=r[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function mt(r){let t={};for(let e=0;e<r.length;e++){let n=bs(r[e]);for(let i in n)t[i]=n[i]}return t}function bn(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function so(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var _e=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=s)){let a=e[1];t<a&&(n=2,s=a);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=e[--n-1],t>=s)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let o=0;o!==i;++o)e[o]=n[s+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ln=class extends _e{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:pi,endingEnd:pi}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,o=t+1,a=i[s],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case mi:s=t,a=2*e-n;break;case gi:s=i.length-2,a=e+i[s]-i[s+1];break;default:s=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case mi:o=t,l=2*n-e;break;case gi:o=1,l=n+i[1]-i[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=o*h}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),m=p*p,v=m*p,y=-f*v+2*f*m-f*p,T=(1+f)*v+(-1.5-2*f)*m+(-.5+f)*p+1,g=(-1-d)*v+(1.5+d)*m+.5*p,x=d*v-d*m;for(let _=0;_!==a;++_)s[_]=y*o[h+_]+T*o[c+_]+g*o[l+_]+x*o[u+_];return s}},Dn=class extends _e{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==a;++f)s[f]=o[c+f]*u+o[l+f]*h;return s}},Un=class extends _e{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},bt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=bn(e,this.TimeBufferType),this.values=bn(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:bn(t.times,Array),values:bn(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Un(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Dn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ln(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case en:e=this.InterpolantFactoryMethodDiscrete;break;case wn:e=this.InterpolantFactoryMethodLinear;break;case En:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return en;case this.InterpolantFactoryMethodLinear:return wn;case this.InterpolantFactoryMethodSmooth:return En}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,o=i-1;for(;s!==i&&n[s]<t;)++s;for(;o!==-1&&n[o]>e;)--o;if(++o,s!==0||o!==i){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==s;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(i!==void 0&&so(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===En,s=t.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(i)l=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let m=e[u+p];if(m!==e[f+p]||m!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(s>0){t[o]=t[s];for(let a=s*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};bt.prototype.ValueTypeName="";bt.prototype.TimeBufferType=Float32Array;bt.prototype.ValueBufferType=Float32Array;bt.prototype.DefaultInterpolation=wn;var ie=class extends bt{constructor(t,e,n){super(t,e,n)}};ie.prototype.ValueTypeName="bool";ie.prototype.ValueBufferType=Array;ie.prototype.DefaultInterpolation=en;ie.prototype.InterpolantFactoryMethodLinear=void 0;ie.prototype.InterpolantFactoryMethodSmooth=void 0;var Nn=class extends bt{constructor(t,e,n,i){super(t,e,n,i)}};Nn.prototype.ValueTypeName="color";var Fn=class extends bt{constructor(t,e,n,i){super(t,e,n,i)}};Fn.prototype.ValueTypeName="number";var On=class extends _e{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(i-e),c=t*a;for(let h=c+a;c!==h;c+=4)Ut.slerpFlat(s,0,o,c-a,o,c,l);return s}},rn=class extends bt{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new On(this.times,this.values,this.getValueSize(),t)}};rn.prototype.ValueTypeName="quaternion";rn.prototype.InterpolantFactoryMethodSmooth=void 0;var se=class extends bt{constructor(t,e,n){super(t,e,n)}};se.prototype.ValueTypeName="string";se.prototype.ValueBufferType=Array;se.prototype.DefaultInterpolation=en;se.prototype.InterpolantFactoryMethodLinear=void 0;se.prototype.InterpolantFactoryMethodSmooth=void 0;var Bn=class extends bt{constructor(t,e,n,i){super(t,e,n,i)}};Bn.prototype.ValueTypeName="vector";var zn=class{constructor(t,e,n){let i=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,s===!1&&i.onStart!==void 0&&i.onStart(h,o,a),s=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Es=new zn,kn=class{constructor(t){this.manager=t!==void 0?t:Es,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};kn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Oi="\\\\[\\\\]\\\\.:\\\\/",ro=new RegExp("["+Oi+"]","g"),Bi="[^"+Oi+"]",oo="[^"+Oi.replace("\\\\.","")+"]",ao=/((?:WC+[\\/:])*)/.source.replace("WC",Bi),co=/(WCOD+)?/.source.replace("WCOD",oo),lo=/(?:\\.(WC+)(?:\\[(.+)\\])?)?/.source.replace("WC",Bi),ho=/\\.(WC+)(?:\\[(.+)\\])?/.source.replace("WC",Bi),uo=new RegExp("^"+ao+co+lo+ho+"$"),fo=["material","materials","bones","map"],bi=class{constructor(t,e,n){let i=n||q.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},q=class r{constructor(t,e,n){this.path=e,this.parsedPath=n||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,n):new r(t,e,n)}static sanitizeNodeName(t){return t.replace(/\\s/g,"_").replace(ro,"")}static parseTrackName(t){let e=uo.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);fo.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[i];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};q.Composite=bi;q.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};q.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};q.prototype.GetterByBindingType=[q.prototype._getValue_direct,q.prototype._getValue_array,q.prototype._getValue_arrayElement,q.prototype._getValue_toArray];q.prototype.SetterByBindingTypeAndVersioning=[[q.prototype._setValue_direct,q.prototype._setValue_direct_setNeedsUpdate,q.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[q.prototype._setValue_array,q.prototype._setValue_array_setNeedsUpdate,q.prototype._setValue_array_setMatrixWorldNeedsUpdate],[q.prototype._setValue_arrayElement,q.prototype._setValue_arrayElement_setNeedsUpdate,q.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[q.prototype._setValue_fromArray,q.prototype._setValue_fromArray_setNeedsUpdate,q.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var H0=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");var go=\`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif\`,_o=\`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif\`,xo=\`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif\`,vo=\`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif\`,yo=\`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif\`,Mo=\`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif\`,So=\`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif\`,bo=\`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif\`,Eo=\`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif\`,To=\`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif\`,wo=\`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif\`,Ao=\`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif\`,Co=\`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated\`,Ro=\`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif\`,Io=\`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif\`,Po=\`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif\`,Lo=\`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif\`,Do=\`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif\`,Uo=\`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif\`,No=\`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif\`,Fo=\`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif\`,Oo=\`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif\`,Bo=\`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif\`,zo=\`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated\`,ko=\`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif\`,Vo=\`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif\`,Ho=\`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif\`,Go=\`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif\`,Wo=\`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif\`,Xo=\`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif\`,qo="gl_FragColor = linearToOutputTexel( gl_FragColor );",Yo=\`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}\`,Zo=\`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif\`,Jo=\`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif\`,$o=\`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif\`,Ko=\`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif\`,Qo=\`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif\`,jo=\`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif\`,ta=\`#ifdef USE_FOG
	varying float vFogDepth;
#endif\`,ea=\`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif\`,na=\`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif\`,ia=\`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}\`,sa=\`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif\`,ra=\`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;\`,oa=\`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert\`,aa=\`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif\`,ca=\`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif\`,la=\`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;\`,ha=\`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon\`,ua=\`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;\`,fa=\`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong\`,da=\`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif\`,pa=\`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}\`,ma=\`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif\`,ga=\`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif\`,_a=\`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif\`,xa=\`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif\`,va=\`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif\`,ya=\`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif\`,Ma=\`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif\`,Sa=\`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif\`,ba=\`#ifdef USE_MAP
	uniform sampler2D map;
#endif\`,Ea=\`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif\`,Ta=\`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif\`,wa=\`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif\`,Aa=\`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif\`,Ca=\`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif\`,Ra=\`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif\`,Ia=\`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif\`,Pa=\`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif\`,La=\`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif\`,Da=\`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;\`,Ua=\`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif\`,Na=\`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif\`,Fa=\`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif\`,Oa=\`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif\`,Ba=\`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif\`,za=\`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif\`,ka=\`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif\`,Va=\`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif\`,Ha=\`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif\`,Ga=\`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );\`,Wa=\`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}\`,Xa=\`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif\`,qa=\`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;\`,Ya=\`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif\`,Za=\`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif\`,Ja=\`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif\`,$a=\`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif\`,Ka=\`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif\`,Qa=\`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif\`,ja=\`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif\`,t1=\`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}\`,e1=\`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif\`,n1=\`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif\`,i1=\`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif\`,s1=\`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif\`,r1=\`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif\`,o1=\`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif\`,a1=\`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif\`,c1=\`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }\`,l1=\`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif\`,h1=\`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif\`,u1=\`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif\`,f1=\`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif\`,d1=\`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif\`,p1=\`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif\`,m1=\`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}\`,g1=\`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,_1=\`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}\`,x1=\`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,v1=\`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}\`,y1=\`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,M1=\`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}\`,S1=\`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}\`,b1=\`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}\`,E1=\`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}\`,T1=\`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}\`,w1=\`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}\`,A1=\`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}\`,C1=\`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}\`,R1=\`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}\`,I1=\`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,P1=\`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,L1=\`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,D1=\`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}\`,U1=\`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,N1=\`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}\`,F1=\`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}\`,O1=\`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,B1=\`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,z1=\`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}\`,k1=\`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,V1=\`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,H1=\`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}\`,G1=\`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}\`,W1=\`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}\`,X1=\`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}\`,q1=\`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}\`,Y1=\`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}\`,Z1=\`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}\`,F={alphahash_fragment:go,alphahash_pars_fragment:_o,alphamap_fragment:xo,alphamap_pars_fragment:vo,alphatest_fragment:yo,alphatest_pars_fragment:Mo,aomap_fragment:So,aomap_pars_fragment:bo,batching_pars_vertex:Eo,batching_vertex:To,begin_vertex:wo,beginnormal_vertex:Ao,bsdfs:Co,iridescence_fragment:Ro,bumpmap_pars_fragment:Io,clipping_planes_fragment:Po,clipping_planes_pars_fragment:Lo,clipping_planes_pars_vertex:Do,clipping_planes_vertex:Uo,color_fragment:No,color_pars_fragment:Fo,color_pars_vertex:Oo,color_vertex:Bo,common:zo,cube_uv_reflection_fragment:ko,defaultnormal_vertex:Vo,displacementmap_pars_vertex:Ho,displacementmap_vertex:Go,emissivemap_fragment:Wo,emissivemap_pars_fragment:Xo,colorspace_fragment:qo,colorspace_pars_fragment:Yo,envmap_fragment:Zo,envmap_common_pars_fragment:Jo,envmap_pars_fragment:$o,envmap_pars_vertex:Ko,envmap_physical_pars_fragment:ca,envmap_vertex:Qo,fog_vertex:jo,fog_pars_vertex:ta,fog_fragment:ea,fog_pars_fragment:na,gradientmap_pars_fragment:ia,lightmap_pars_fragment:sa,lights_lambert_fragment:ra,lights_lambert_pars_fragment:oa,lights_pars_begin:aa,lights_toon_fragment:la,lights_toon_pars_fragment:ha,lights_phong_fragment:ua,lights_phong_pars_fragment:fa,lights_physical_fragment:da,lights_physical_pars_fragment:pa,lights_fragment_begin:ma,lights_fragment_maps:ga,lights_fragment_end:_a,logdepthbuf_fragment:xa,logdepthbuf_pars_fragment:va,logdepthbuf_pars_vertex:ya,logdepthbuf_vertex:Ma,map_fragment:Sa,map_pars_fragment:ba,map_particle_fragment:Ea,map_particle_pars_fragment:Ta,metalnessmap_fragment:wa,metalnessmap_pars_fragment:Aa,morphinstance_vertex:Ca,morphcolor_vertex:Ra,morphnormal_vertex:Ia,morphtarget_pars_vertex:Pa,morphtarget_vertex:La,normal_fragment_begin:Da,normal_fragment_maps:Ua,normal_pars_fragment:Na,normal_pars_vertex:Fa,normal_vertex:Oa,normalmap_pars_fragment:Ba,clearcoat_normal_fragment_begin:za,clearcoat_normal_fragment_maps:ka,clearcoat_pars_fragment:Va,iridescence_pars_fragment:Ha,opaque_fragment:Ga,packing:Wa,premultiplied_alpha_fragment:Xa,project_vertex:qa,dithering_fragment:Ya,dithering_pars_fragment:Za,roughnessmap_fragment:Ja,roughnessmap_pars_fragment:$a,shadowmap_pars_fragment:Ka,shadowmap_pars_vertex:Qa,shadowmap_vertex:ja,shadowmask_pars_fragment:t1,skinbase_vertex:e1,skinning_pars_vertex:n1,skinning_vertex:i1,skinnormal_vertex:s1,specularmap_fragment:r1,specularmap_pars_fragment:o1,tonemapping_fragment:a1,tonemapping_pars_fragment:c1,transmission_fragment:l1,transmission_pars_fragment:h1,uv_pars_fragment:u1,uv_pars_vertex:f1,uv_vertex:d1,worldpos_vertex:p1,background_vert:m1,background_frag:g1,backgroundCube_vert:_1,backgroundCube_frag:x1,cube_vert:v1,cube_frag:y1,depth_vert:M1,depth_frag:S1,distanceRGBA_vert:b1,distanceRGBA_frag:E1,equirect_vert:T1,equirect_frag:w1,linedashed_vert:A1,linedashed_frag:C1,meshbasic_vert:R1,meshbasic_frag:I1,meshlambert_vert:P1,meshlambert_frag:L1,meshmatcap_vert:D1,meshmatcap_frag:U1,meshnormal_vert:N1,meshnormal_frag:F1,meshphong_vert:O1,meshphong_frag:B1,meshphysical_vert:z1,meshphysical_frag:k1,meshtoon_vert:V1,meshtoon_frag:H1,points_vert:G1,points_frag:W1,shadow_vert:X1,shadow_frag:q1,sprite_vert:Y1,sprite_frag:Z1},R={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},Ts={basic:{uniforms:mt([R.common,R.specularmap,R.envmap,R.aomap,R.lightmap,R.fog]),vertexShader:F.meshbasic_vert,fragmentShader:F.meshbasic_frag},lambert:{uniforms:mt([R.common,R.specularmap,R.envmap,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.fog,R.lights,{emissive:{value:new tt(0)}}]),vertexShader:F.meshlambert_vert,fragmentShader:F.meshlambert_frag},phong:{uniforms:mt([R.common,R.specularmap,R.envmap,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.fog,R.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:F.meshphong_vert,fragmentShader:F.meshphong_frag},standard:{uniforms:mt([R.common,R.envmap,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.roughnessmap,R.metalnessmap,R.fog,R.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag},toon:{uniforms:mt([R.common,R.aomap,R.lightmap,R.emissivemap,R.bumpmap,R.normalmap,R.displacementmap,R.gradientmap,R.fog,R.lights,{emissive:{value:new tt(0)}}]),vertexShader:F.meshtoon_vert,fragmentShader:F.meshtoon_frag},matcap:{uniforms:mt([R.common,R.bumpmap,R.normalmap,R.displacementmap,R.fog,{matcap:{value:null}}]),vertexShader:F.meshmatcap_vert,fragmentShader:F.meshmatcap_frag},points:{uniforms:mt([R.points,R.fog]),vertexShader:F.points_vert,fragmentShader:F.points_frag},dashed:{uniforms:mt([R.common,R.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:F.linedashed_vert,fragmentShader:F.linedashed_frag},depth:{uniforms:mt([R.common,R.displacementmap]),vertexShader:F.depth_vert,fragmentShader:F.depth_frag},normal:{uniforms:mt([R.common,R.bumpmap,R.normalmap,R.displacementmap,{opacity:{value:1}}]),vertexShader:F.meshnormal_vert,fragmentShader:F.meshnormal_frag},sprite:{uniforms:mt([R.sprite,R.fog]),vertexShader:F.sprite_vert,fragmentShader:F.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:F.background_vert,fragmentShader:F.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:F.backgroundCube_vert,fragmentShader:F.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:F.cube_vert,fragmentShader:F.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:F.equirect_vert,fragmentShader:F.equirect_frag},distanceRGBA:{uniforms:mt([R.common,R.displacementmap,{referencePosition:{value:new w},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:F.distanceRGBA_vert,fragmentShader:F.distanceRGBA_frag},shadow:{uniforms:mt([R.lights,R.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:F.shadow_vert,fragmentShader:F.shadow_frag}};Ts.physical={uniforms:mt([Ts.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:F.meshphysical_vert,fragmentShader:F.meshphysical_frag};var xe=(1+Math.sqrt(5))/2,Oe=1/xe,m3=[new w(-xe,Oe,0),new w(xe,Oe,0),new w(-Oe,0,xe),new w(Oe,0,xe),new w(0,xe,-Oe),new w(0,xe,Oe),new w(-1,1,-1),new w(1,1,-1),new w(-1,1,1),new w(1,1,1)];var g3=new Float32Array(16),_3=new Float32Array(9),x3=new Float32Array(4);var v3={[Ei]:Ti,[wi]:Ii,[Ci]:Pi,[Ai]:Ri,[Ti]:Ei,[Ii]:wi,[Pi]:Ci,[Ri]:Ai};var{clamp:it,lerp:$1}=Fi,Be=$1,Nt=Math.PI*2,re=24e3,Gn=1e9,J=80,Vi=4.25,ze=4.68,ws=[{name:"Lake Forest",label:"Lake Forest",start:0}],As="Bosco Sera",z=[],V=[],Y=[];var ht=[[-400,260],[420,1180],[1330,2100],[2240,3300],[3460,4700],[4860,6400],[6560,8100],[8250,9900],[10050,13600]],P=(r,t,e=0)=>{for(let n=0;n<t.length;n++){let i=t[n];if(r<i[0]-e)return null;if(r<=i[1]+e)return i}return null};function N(r,t,e){let n=it((e-r)/(t-r),0,1);return n*n*(3-2*n)}function st(r,t,e){let n=P(r,t,e);return n?N(-e,0,Math.min(r-n[0],n[1]-r)):0}function vt(r){let t=r|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Vn(r){let t=Math.imul(r^1370948239,1759714724);return t=Math.imul(t^t>>>14,458671337),((t^t>>>13)>>>0)/2147483648-1}function B(r,t){let e=Math.floor(r),n=Math.floor(t),i=N(0,1,r-e),s=N(0,1,t-n),o=e+n*9311;return Be(Be(Vn(o),Vn(o+1),i),Be(Vn(o+9311),Vn(o+9312),i),s)}var Cs=()=>0;var Hi=24,Rs={strip:!0};var G=()=>0,Is=()=>0,oe=()=>Hi,Ft=()=>0,Ot=()=>0,Hn=13.513,ki=Hn-Vi,K1=6,zi=3.4,Ps=!0,ke=!1;function Q1(r){K1=r,Hn=r*2.2+.313,ki=Hn-Vi}globalThis.STRIP_LANES&&Q1(globalThis.STRIP_LANES);var j1=r=>Math.abs(r)<=zi?r*(zi+ki)/zi:r+Math.sign(r)*ki;function D(r,t=0,e=0,n=new w){return n.set(j1(t),Hi+e,-r)}var et=()=>0,rt=()=>10,ot=r=>oe(r),kt=()=>0;function t0(r,t){let e=Math.abs(r),n=Math.max(0,e-Hn-10),i=1-Math.abs(B(r*.0052+7,t*.0052)),s=B(r*.0021+40,t*.0021);return Hi+.35*Math.min(n,60)+Math.pow(n,1.05)*(.2+.3*i*i+.12*s)+B(r*.021,t*.021)*Math.min(7,n*.08)}function Bt(r,t){if(t<-32){if(t<=-166)return-7;let a=Bt(r,-32);if(a<0)return-7;let l=st(r,ht,76),c=B(r*.0082,62.59),h=B(r*.021,19.36),u=it(7+Math.pow(a,.863)*1.32+l*18+c*18+h*9,13,100),f=-t-32,d=B(r*.052,f*.039)+.47*B(r*.119,f*.092),p=(f+N(0,22,f)*(d*4.32+2.35*B(r*.155,f*.182)))/u,m=(3.47*d+7.82*c+4.31*h+2.64*B(r*.029,f*.031))*N(0,13,f),v=1-Math.abs(B(.034*r+f*.006,f*.032)),y=m*(1-N(.78,1.08,p)),T=N(0,.157,p)*(1-N(.54,1,p));return Be(it(a*(1-p)+y+T*(v*7.9-6),-7,Math.max(6,a+3)),-7,N(74,96,f))}let e=Math.max(0,Math.abs(t)-Vi),n=(B(r/21,t/9)+.55*B(r/7,t/3)+.2*B(r/2,t/1.26))*Math.min(3.1,.07+e*.128),i=st(r,ht,76),s;if(t>0){let a=.87+.31*Math.cos(r*.021)+.56*B(r/83,15);s=.043+Math.max(0,e-.95)*(.78+.36*a)*Math.max(.16,a),s+=n+.14*B(r*.24,t*.2)}else{let a=1.09+.35*B(r*.009,52);s=.01-Math.max(0,e-1.11)*a+n,s=Be(s,Math.max(0,e-1.32)*(.35+B(r*.019,42)*.32)+n*1.29,i*.98)}let o=oe(r)-.038+N(0,.84,e)*s;if(t>14){let a=D(r,t);o=Be(o,t0(a.x,a.z),N(14,62,t))}return t<-29&&(o-=-(t+29)/54*Math.max(0,o+5)*.81),o}function Rt(r,t,e=0){let n=D(r,t);return n.y=Bt(r,t)+e,n}var Q=ke?[4.235,4.54,4.97,5.57,6.24,7.19,8.35,9.43,11.02,13.43,16.58,20.64,25.9,32,36.4,41,46.6,53,59.7,66,71,79.7,88,97,108.5,121,135,150.5,167,182,202,331,468]:[4.235,4.54,4.97,5.57,6.24,7.19,8.35,9.43,11.02,13.43,16.58,20.64,25.9,32,36.4,41,46.6,53,59.7,66,71,79.7,88,97,108.5,121],{sin:Wn,cos:Xn,abs:qn,min:Yn,max:Ls}=Math;function Ds(r,t,e,n,i){let s=n.x-e.x,o=n.z-e.z,a=i.x-e.x,l=i.z-e.z,c=s*l-a*o,h=((r-e.x)*l-(t-e.z)*a)/c,u=(s*(t-e.z)-o*(r-e.x))/c;return h<-1e-6||u<-1e-6||h+u>1.000001?-1/0:e.y+h*(n.y-e.y)+u*(i.y-e.y)}function an(r,t,e,n,i=.1){let s=D(r,t),o=Math.sign(t),a=G(r),l=s.x+n*Xn(e)+i*Wn(e),c=s.z+n*Wn(e)-i*Xn(e),h=r-n*Wn(e-a)+i*Xn(e-a),u=t+n*Xn(e-a)+i*Wn(e-a),f=h<r?r-2:r,d=0;for(;d<Q.length-2&&Q[d+1]<qn(u);)d++;let p=(y,T)=>{if(T<0||T>=Q.length-1)return-1/0;let g=o*Q[o>0?T:T+1],x=o*Q[o>0?T+1:T],_=Rt(y,x),S=Rt(y+2,g),M=Ds(l,c,Rt(y,g),_,S);return Number.isFinite(M)?M:Ds(l,c,_,Rt(y+2,x),S)},m=p(f,d);if(!Number.isFinite(m)){for(let y of[0,-2,2])if(m=Ls(p(f+y,d-1),p(f+y,d),p(f+y,d+1)),Number.isFinite(m))break}let v=P(h,V,24);if(v){let y=[7.94,6.59,6.74,7.59,6.85,6.63,6.39,6.87,8.34,6.76,7.83][V.indexOf(v)],T=N(0,20,Yn(h-v[0]+24,v[1]+24-h)),g=4.974+(y-4.974)*T;if(qn(u)<g){let x=o>0&&(h<v[0]-2||h>v[1]+4),_=x?4.608:4.66,S=x?.121:.127+.01*T,M=qn(u)-_,b=S+(.121+.051*Yn(1,T*3)-S)*Yn(1,M/(g-.236-_)),E=.124+.119*Yn(1,T*3);m=Ls(m,oe(h)+u*Ot(h)+(qn(u)>=g-.224?E:b))}}return(Number.isFinite(m)?m:Rt(h,u).y)-s.y}var ln=1536,Zn=r=>15+r,Gi=Zn(z.length),cn=[];function Yt(r,t,e,n,i,s,o="",a=16){cn[r]={cell:r,kind:t,x:e,y:n,width:i,height:s,label:o,pad:a}}Yt(1,"chevron",0,0,384,384);cn[0]=cn[1];Yt(2,"warning",384,0,384,384);Yt(8,"warning",768,0,384,384);Yt(3,"warning",1152,0,384,384);Yt(4,"speed",0,384,320,336,"60");Yt(5,"speed",320,384,320,336,"80");Yt(7,"tunnel",640,384,384,336);var e0=[...ws.slice(1).map(r=>r.name),As];for(let[r,t]of e0.entries())Yt(9+r,"direction",r%2*768,832+Math.floor(r/2)*232,768,232,t.toUpperCase());var n0=[[6,"3 km"],...z.map(([r,t],e)=>[Zn(e),t-r+" m"]),[Gi,"300 m"]];for(let[r,[t,e]]of n0.entries()){let n=r<6?1024+r%2*256:(r-6)*256,i=r<6?384+Math.floor(r/2)*112:720;Yt(t,"distance",n,i,256,112,e,10)}var{abs:Et,floor:i0,atan2:Us,cos:Jn,sin:$n}=Math,ve=new Map,s0=new Map([[7374,7384],[16732,16792]]),r0=new Map([[16730,16738],[16744,16752],[16758,16766],[17822,17828],[17836,17840],[17850,17854],[18158,18156],[22512,22520],[22526,22532]]),o0=new Map([[7044,.32],[17828,-.082]]),Xi=r=>P(r,z,11)||P(r,V,26)||P(r,Y,7),Wi=r=>Math.abs(r-Math.round(r/Gn)*Gn),qi=(r,t,e)=>{for(let n=r-e;n<=r+e;n+=2){let i=ve.get(n);if(i&&(!t||t===i.side))return!0}return!1};function Ve(r,t,e,n,i=null,s=!1){let o=e==="direction",a=t*(o?6.48:e==="chevron"?5.057:5.019),l=G(r),c=D(r,a),h=D(r-(e==="chevron"?22:32),1.53),u=Us(c.x-h.x,h.z-c.z)-l,f=Us($n(u),Jn(u)),d=l+it(f*.84,-.424,.424),p=o?Math.max(an(r,a,d,-.88),an(r,a,d,.88)):an(r,a,d,0),m=Math.max(0,p-.236)+(o0.get(r)??0),v=m+(e==="warning"?i===null?1.987:2.35:e==="tunnel"?2.127:o?2.151:1.55),y=[{kind:e,cell:n,h:v,mirror:s}];if(i!==null){let g=i===4||i===5;y.push({kind:g?"speed":"distance",cell:i,h:m+(g?1.454:e==="tunnel"?1.443:1.662)})}let T={d:r,side:t,x:a,yaw:d,boards:y,h:v,half:o?1.408:e==="chevron"?.327:.533};ve.set(r,T)}function a0(r){let t=r*Gn,e,n=1/0;for(let i=t-46;i>=t-456;i-=2)if(!(i>23845||Xi(i)||qi(i,0,20)))for(let s of[-1,1]){let o=s*6.48,a=D(i,o).y,l=Bt(i,s*7.92)-a;if(l>1.41)continue;let c=Bt(i,s*7.36)-a,h=Bt(i,s*5.6)-a,u=.25*Et(t-110-i)/80+Et(c-h)*.19+Et(c)*.18+Math.max(0,l-.9)*1.7+Et(Ft(i-34))*23+(s<0?.117:0);u<n&&(n=u,e=[i,s])}e&&Ve(...e,"direction",r+8)}function c0(r){let t=D(r-46,1.48,1.154),e=D(r,5.32,1.16),n=e.x-t.x,i=e.z-t.z;for(let s=r-44;s<r;s+=2){let o=D(s),a=G(s),l=Jn(a),c=$n(a),h=t.x-o.x,u=t.z-o.z,f=it((u*l-h*c)/(n*c-i*l),0,1),d=(h+f*n)*l+(u+f*i)*c;if(d>4.6&&Bt(s,d+.12)>t.y+(e.y-t.y)*f-.181)return!0}return!1}function l0(){for(let[i,[s]]of z.entries())for(let o=s-68;o>s-216;o-=2)if(!(Xi(o)||Wi(o)<13)){Ve(o,1,"tunnel",7,Zn(i));break}for(let i=1;i<=6;i++)a0(i);Ve(12,1,"warning",2,6);let r=12,t=-1/0,e=0,n=-1/0;for(let i=104;i<re-176;i+=2){if(i-r<275)continue;let s=s0.get(i)??i;if(Xi(s)||qi(s,0,50)||Wi(s)<18||s%44===0)continue;let o=Ft(s+54),a=s>15770&&s<18680;if(Et(o)<.00565&&(!a||s-r<440)||c0(s))continue;let l=a||Bt(s,11)-oe(s)>5.5,c=G(s+84)-G(s+24),h=G(s+157)-G(s+96),u=c*h<-.052,f=l&&!u&&s-t>870,d=f?3:u?2:8,p=f||Math.max(Et(o),Et(Ft(s+81)),Et(Ft(s+113)))>.0093?4:5,m=p===e&&s-n<890,v=m?u?Gi:null:p,y=P(s,z,24);y&&s<y[0]?(Ve(s,1,"speed",4),e=4,n=s):(Ve(s,1,"warning",d,v,!f&&c<0),m||(e=p,n=s),f&&(t=s)),r=i}for(let i=0;i<re-87;i+=14){let s=Ft(i+3),o=i===28||i===42||i===56;if(!o&&(i<=56||Et(s)<.00671||Et(Ft(i-11))<.0044&&Et(Ft(i+17))<.0044)||P(i,z,9)||P(i,Y,3)||Wi(i)<8||ve.has(i))continue;let a=P(i,V,24),l=r0.get(i)??i;a&&!P(i,V,18)&&(l=i<a[0]?a[0]-18:a[1]+18);let c=o||Ft(l+3)>0?-1:1,h=a?6:12;ve.has(l)||qi(l,c,h)||Ve(l,c,"chevron",c<0?1:0,null,c>0)}}l0();var Ns=r=>Ps?(r%re+re)%re:r,He=r=>{let t=ve.get(Ns(r));return t&&r!==t.d?{...t,d:r}:t};Rs?.strip&&ve.clear();var h0=Array.from(ve.values()).sort((r,t)=>r.d-t.d),ae=128,Fs=[new Float32Array(re+ae*2),new Float32Array(re+ae*2)];for(let r of h0){let t=Fs[r.side>0?1:0],e=r.side,n=D(r.d,r.x);n.x+=e*r.half*Jn(r.yaw),n.z+=e*r.half*$n(r.yaw);for(let s of[18,30,46]){let o=D(r.d-s,1.48),a=n.x-o.x,l=n.z-o.z;for(let c=r.d-s;c<=r.d+1;c++){let h=G(c),u=Jn(h),f=$n(h),d=D(c),p=o.x-d.x,m=o.z-d.z,v=it((m*u-p*f)/(a*f-l*u),0,1),y=(u*(p+a*v)+f*(m+l*v))*e;y>3.64&&(t[ae+c]=Math.max(t[ae+c],y+.28))}}let i=r.d===20062?1.731:r.half+.204;for(let s=r.d-1;s<=r.d+1;s++)t[ae+s]=Math.max(t[ae+s],Et(r.x)+i)}function gt(r,t,e=.64,n=.32){r=Ns(r);let i=Fs[t>0?1:0],s=0;for(let o=Math.max(0,ae+i0(r-e)),a=Math.min(i.length-1,ae+Math.ceil(r+e));o<=a;o++)i[o]>s&&(s=i[o]);return s?Math.max(0,s+n-Et(t)):0}function Os(r,t){let{d:e,x:n,yaw:i}=r;return an(e,n,i,t)}function Vt(r,t,e=0){return t>7.23&&t<21.8+e&&r>4114-8.5-e&&r<4114+10.1+e}function Zi(r){let t=vt(457*r+1923),e=r*2+t()*1.34,i=t()<.5?5.783+t()*1.832:rt(e)-.18-t()*1.85,s=(.233+t()**2*.756)*(Math.abs(e-4114)<2.13&&Math.abs(i-8.61)<1.86?.428:1);return{d:e,l:i,r:s,j:9+(t()>.5),yaw:t()-.5,height:.42+t()*.548,gloss:.723+t()*.347}}function zs(r,t,e){if(t>5296||e<3688)return;let n=[];for(let o=t/2-3;o<=e/2+3;o++)n.push(Zi(o));let i=19,s=!1;for(let o=t*2;o<=e*2;o++){let a=o*.5,l=et(a);if(l<.012){s=!1;continue}let c=ot(a),h=rt(a),u=it((ot(a+.571)-ot(a-.571))*5.04,0,1);for(let f=0;f<i;f++){let p=5.272+f*.392,m=0,v=0,y=0;for(let b of n){let E=(a-b.d)/b.r;if(E<-4.18||E>1.91)continue;let A=(p-b.l)/b.r,C=Math.abs(A);if(C>2.42)continue;let I=Math.hypot(A*1.14,E*.89),L=(1-N(.75,1.63,I))*N(-1.04,.71,E),O=Math.abs(C-.47+.214*E),H=(1-N(.086,1.04,O))*(1-N(.36,4.18,-E))*(1-N(0,.84,E)),k=N(.12,.32,b.height*b.r)*.6+.4,X=(1-N(.599,2.13,I))*A,Z=N(-1.15,.095,E);v+=X*(Z*1.25-.36)*k,y+=b.r*(L*.147-.047*H),m+=k*(L*.959+H*.868+Math.abs(X)*.311)}let T=D(a,p),g=Math.min(p-5.73,h-.3-p),x=(1-N(.39,2.231,Math.abs(p-8.61)))*(1-N(1.759,5.9,Math.abs(a-4114+.42))),_=it(m+x,0,1);v+=x*.45*(p-8.61),T.y=c-(1-l)*1.48+it(y,-.059,.124)+(.013+.062*_)*B(a*2,p*1.76);let S=1-N(.126,.71,g),M=r.vertex(T,p,a,[_,it(v,-1,1),u*(1-S*.47)]);s&&f&&r.quad(M-i-1,M-i,M,M-1)}s=!0}}function ks(r,t,e){let n=r.normal;for(let i=0;i<r.uv.length;i+=2){let s=r.uv[i],o=r.uv[i+1];if(o!==t&&o!==e)continue;let a=G(o),l=(ot(o+.5)-ot(o-.5))/Math.max(.5,1-s*Ft(o)),c=1/Math.sqrt(1+l*l),h=i*1.5;n[h]=-Math.sin(a)*l*c,n[h+1]=c,n[h+2]=Math.cos(a)*l*c}return r}var{min:Ge,max:Ji,abs:Kn}=Math,Vs=[.884,.919,.505],Hs=[.811,.96,1.121],u0=[38,42,45];function f0(r,t){return P(r,V,26)||P(r,z,8)||P(r,Y,7)?!0:t<0?r>8657&&r<8890||r>17058&&r<17224||r>18204&&r<18265||r>23878&&r<24135:r>18161&&r<18216||r>17264&&r<17294||r>23944&&r<24021}function Gs(r,t,e){let n=rt(r),i=ot(r)+e,s=n-1.72,o=n+1.06;for(let a=0;a<6;a++){let l=.5*(s+o);t(r,l).y<i?s=l:o=l}return o}function Ws(r,t,e,n,i,s,o,a,l,c,h,u,f,d,p){let m=o*(.761+.237*d()),v=d()*Nt;if(p){let g=v+G(e),x=.093+.088*f;h-=Math.sin(g)*x,u+=Math.cos(g)*x,l*=1.117}let y=(s===0?.033:.069)*o+(p?.041:.024)*a,T=Ge(r(e,n-y).y,r(e,n+y).y,r(e-y,n).y,r(e+y,n).y);i.y=Ge(i.y-.019*a,T+.039*a),t(24+s,i,o,a,m,v,l,c,h,u,f)}function d0(r,t,e,n,i,s,o){let a=vt(e*7919+11361);if(a()>.634+.176*s||(n+=(a()-.5)*.608,i-=.113+.249*a(),i<7.7||Vt(n,i,1.74)||gt(n,i,1.91,1.45)))return;let l=r(n,i);if(l.y<ot(n)-.065)return;let c=a()<.721,h=(c?.833:.652)+.469*a(),u=(c?.833:.614)+.382*a(),f=c?a():Ji(0,Ge(1,.51*o+.271*a()+.348));Ws(r,t,n,i,l,c?0:2,h,u,.855+.265*a(),.896+.188*a(),(a()-.5)*.144,(a()-.5)*.17,f,a,!0)}function Xs(r,t,e){let n=r*J;for(let i of[-1,1])for(let s=0;s<3;s++){let o=s===0,a=s===1,l=u0[s],c=vt((r*101+i*5+s)*63971+58791);for(let h=0;h<l;h++){let u=n+J*(h+.04+.92*c())/l;if(f0(u,i))continue;let f=st(u,ht,67),d=i===1?et(u):0,p=N(16540,16860,u)*(1-N(18176,18420,u)),m=B(u*.129,i*31.14+s*1.323),v=i<0?1-f:0,y=(o?.694:a?.858:.948)+f*.318+m*.38;if(c()>y*(1-p*.942)*(1-v*(a?.81:o?.453:.063)))continue;let T=B(u*.078,i*114.5),g=c(),x=c(),_=r*l+h,S,M,b;if(a){b=i>0?5.419+x*(1.274+f*4.146):6.095+x*(2.627+f*4.519),d>.14&&(b=rt(u)+.131+x*2.649);let at=.842+.22*m+.592*f+.107*T+(i>0?.126*(1-f):0);S=at*(.826+.479*g),M=at*(.623+.62*c()),d>.14&&(M*=.847)}else o?(b=5.273+x*x*(2.448+f*1.903),S=(.668+.749*g)*(1+.173*f+.195*m),M=S*(.669+.46*c()),d>.48?_%5===0||_%5===3?b=5.172+x*.739:(b=Gs(u,t,.118+.337*x+.261*Ji(0,m)),S=1.008+.562*g,M=.777+.521*g):d>.14&&(b=x<.42?5.172+x*1.76:rt(u)-.29+(x-.42)*2.19)):(b=5.026+x*x*(.861+.872*f),S=(.513+.73*g)*(1+.181*T),M=(.376+.621*c())*(1-.142*v+.09*m),d>.14&&(M*=1.198,d<=.48?b=x<.748?5.093+.964*x:rt(u)-.188+(x-.748)*3.897:_%4===0?(b=Gs(u,t,.088+.449*x),M=.641+.503*g):b=5.093+.723*x));let E=i*b;if(Vt(u,E,1.74)||kt(u,E)>.057)continue;let A=(c()-.5)*.164,C=(c()-.5)*.147,I=(Kn(A)+Kn(C))*Hs[s]*M;if(S=Ge(S,(b-4.654-I-.048)/Vs[s]),S<.24)continue;let L=t(u,E);if(L.y<.269||d>.35&&L.y<ot(u)-.115)continue;let O=S*Vs[s],H=O+I+.059;if(gt(u,E,1.33*H,H)>.001){let nt=.884-(L.y-oe(u)-E*Ot(u))-O*(Kn(A)+Kn(C));if(nt<.284)continue;M=Ge(M,nt/Hs[s])}let k=d>.48&&E>7.23,X=o||a?c():Ji(0,Ge(1,.54*T+.265*c()+.329-(k?0:.25*f))),Z=.826+.343*c()+.124*m,K=.873+.254*c()+.112*T;Ws(t,e,u,E,L,s,S,M,Z,K,A,C,X,c,k),a&&k&&d0(t,e,_,u,E,m,T)}}}var{abs:Zt,min:qs,max:Ys,sin:Jt,cos:ce,atan2:Zs,sqrt:p0}=Math;function Js(r,t){return P(r,V,28)||P(r,z,12)||P(r,Y,6)?!0:t<0?r>8657&&r<8890||r>17058&&r<17224||r>18198&&r<18271||r>23878&&r<24135:r>18161&&r<18216||r>17264&&r<17294||r>23944&&r<24021}function $s(r,t,e){let n=r*J;for(let i of[-1,1]){let a=function(l,c,h,u,f,d,p,m=0){let v=l<29,y=l===30,T=Zt(h);if(T<=4.74||T>21.884||kt(c,h)>.154&&l>=29||Vt(c,h,d+.351))return;let g=t(c,h);if(g.y<.35)return;let x=qs(.44,.8*u),_=qs(.42,.54*d),S=(t(c,h+x).y-t(c,h-x).y)/(2*x),M=(t(c+_,h).y-t(c-_,h).y)/(2*_),b=it(Zs(S,1),-1.14,1.14),E=it(Zs(M,1),-.564,.564),A=ce(p),C=Jt(p),I=(b*A+E*C)*(v?.714:.619)+o(-.161,.153),L=(E*A-b*C)*.627+o(-.16,.19),O=Zt(A)*(u*Zt(ce(I))+f*Zt(Jt(I)))+Zt(C)*(d+Zt(Jt(L))*(u*Zt(Jt(I))+f*Zt(ce(I)))),H=p0(u*u+f*f+d*d),k=O+.012*H*H+.028;T<4.691+k||gt(c,h,H+.248,k+.041)>1e-4||y&&g.y<ot(c)-f*.594||(g.y-=f*((v?.206:.15)+m),e(l,g,u,f,d,-G(c)+p,o(.795,1.276),o(.863,1.158),L,I,s()))},s=vt(r*57203+i*5039+31),o=(l,c)=>l+(c-l)*s();for(let l=0;l<32;l++){let c=n+J*(l+.083+.831*s())/32;if(Js(c,i))continue;let h=st(c,ht,61);if(i<0&&s()>.143+h*.497)continue;let f=(i>0?et(c):0)>.321?rt(c)-.15:5.278,d=B(c*.043,i*3.68),p=N(-.59,.66,d)*.757+.403;if(s()>p)continue;let m=i*(f+.74+1.543*s()**2),v=o(.884,1.831),y=o(.568,1.126),T=o(.44,1.013)*(1.09-.321*h),g=.24*B(c*.018,i*11.415)+o(-.212,.161),x=i<0?Math.PI:0;a(l%3===0?28:27,c,m,y,T,v,x+g),s()<.73&&a(27,c+o(-.963,1.16),m+i*o(.571,1.411),.905*y,.807*T,v*o(.739,1.072),x+g+o(-.256,.114),.031);let _=2+Math.floor(4*s());for(let S=0;S<_;S++){let M=c+o(-v,v)*1.316,b=m-i*y*o(.456,1.343),E=o(.119,.607);a(29,M,b,E*.73,E*o(.316,.801),E,g+o(-.66,.934))}}for(let l=0;l<87;l++){let c=n+J*(l+.04+.92*s())/87;if(Js(c,i))continue;let h=i>0?et(c):0,u=s();if(h>.52&&u<.627){let f=ot(c),d=rt(c)-1.51,p=d+2.94;for(let v=0;v<6;v++){let y=.5*(d+p);t(c,y).y<f?d=y:p=y}let m=o(.138,.533);a(30,c,p+o(-.174,.556),m*.91,m*.739,m*1.214,o(.1,Nt),-.051)}else if(s()<(i>0?.679:.385)){let f=o(.049,.252),d=i*(4.836+f+o(.01,.63));a(29,c,d,f,f*o(.345,.79),f*o(.729,1.344),o(0,Nt))}}}if(r===0){let i=[[.99,5.824,.648,.719,1.096],[1.928,6.073,.82,.473,1.436],[3.05,5.953,.65,.82,1.032],[4.368,6.339,.763,.623,1.087],[4.68,6.791,1.024,.689,1.492],[6.682,5.742,.463,.613,.792],[7.252,6.34,.739,.532,1.42],[8.372,5.962,.72,.79,1.217],[10.929,6.431,.757,.851,1.08],[13.828,6.493,.789,.766,1.22]];for(let[s,o,a,l,c]of i){let h=Ys(4.719,.1+gt(s,.1,c*1.3+.38,0)),u=.636+.114*Jt(s*2.824),f=a*u,d=l*u,p=c*(.758+.121*ce(s*3.4)),m=.172*ce(s*1.53),v=.657+.234*Jt(s*1.214),T=f*ce(v)+d*Jt(v)+(p+d*.223)*Zt(Jt(m))+.096+.023*p*p,g=Ys(o,h+T),x=t(s,g,-.223*d);e((s*5|0)%2+27,x,f,d,p,-G(s)+m,.881+.11*ce(s),.994+.032*Jt(s),.211*ce(s*1.585),v,.527)}}}var{cos:Ks,sin:Qs,abs:js,min:tr,max:er}=Math,m0=[[.759,.659,.769],[.596,.646,.824],[.686,.425,.932]];function nr(r,t){return P(r,V,28)||P(r,z,9)||P(r,Y,7.5)||r>16708&&r<18378?!1:t<0?!(r>8657&&r<8890||r>23878&&r<24135):r<23944||r>24021}function ir(r,t,e,n){let i=r*J,s=new w,o=new w,a=new w,l=new xt,c=vt(24589*r+4149877);function h(u,f,d,p,m,v){let y=t(u,f);if(y.y<.34||m>.22&&y.y<ot(u)+.022||kt(u,f)>.029||Vt(u,f,1.581))return;let T=p*(.812+.379*c()),g=p*(.914+.502*c()),x=p*(v?.776+.286*c():.651+.441*c()),_=tr(.274,p*.287);if(o.copy(t(u,f+_)).sub(t(u,f-_)).normalize(),a.copy(t(u-_,f)).sub(t(u+_,f)),s.crossVectors(a,o).normalize(),s.y<.234||d===2&&s.y<.422)return;a.crossVectors(o,s).normalize();let S=(c()-.5)*(d===2?1.324:2.41)+(c()<.5?0:Math.PI),M=Qs(S),b=Ks(S),E=(o.x*b-a.x*M)*T,A=(o.y*b-a.y*M)*T,C=(o.z*b-a.z*M)*T,I=s.x*x,L=s.y*x,O=s.z*x,H=(o.x*M+a.x*b)*g,k=(o.y*M+a.y*b)*g,X=(o.z*M+a.z*b)*g,[Z,K,at]=m0[d],nt=G(u),ut=Ks(nt),_t=Qs(nt),ue=Math.hypot(Z*(C*ut-E*_t),K*(O*ut-I*_t),at*(X*ut-H*_t))+.108,dn=Math.hypot(Z*(E*ut+C*_t),K*(I*ut+O*_t),at*(H*ut+X*_t))+.067*x,fe=er(4.717,.1+gt(u,Math.sign(f)*.1,ue*1.35+.19,0)),pn=js(f)-fe-.063-.018*ue*ue,ft=tr(1,pn/dn);if(ft*p<.302)return;let Gt=B(u*.282,f*.485)*.176,Tt=.902+.211*c()+Gt+.093*(1-m),be=.811+.312*c()+Gt+.058*m,mn=p*ft*(.027+.028*(1-s.y));l.set(E*ft,I*ft,H*ft,y.x,A*ft,L*ft,k*ft,y.y-mn,C*ft,O*ft,X*ft,y.z,(c()-.5)*1.62,0,0,1),e(31+d,l,be,Tt)}for(let u of[-1,1]){let f=u>0?354:243;for(let d=0;d<f;d++){let p=i+J*(d+.034+.932*c())/f;if(!nr(p,u))continue;let m=st(p,ht,68),v=u===1?et(p):0;if(u===-1&&c()>.221+m*.777)continue;let y=B(p*.166,u*14.152),T=c(),g=5.681+T**1.726*(3.627+3.614*m);v>.25&&(g=rt(p)-.26+T*(4.954+y*.842)),u<0&&(g=5.879+T**1.27*(2.511+6.114*m));let x=B(p*.603,g*.509);if(c()>.773+.297*y+.43*x+.156*v)continue;let _=m*.79+v*.21,S=c()-.177*x,M=S<.25*_?2:S>.612+.214*_?1:0,b=(.566+.776*c())*(.894+.193*_+.08*y);h(p,g*u,M,b,v,!1)}}if(r===0)for(let u=0;u<42;u++){let f=.226+u*.381+c()*.473,d=.1+gt(f,.1,.76,0),p=er(5.893,d+.398)+c()*.368;h(f,p,c()<.689?0:1,.548+.514*c(),0,!0)}for(let u=0;u<n.length;u+=3){let f=n[u],d=n[u+1],p=n[u+2],m=Math.sign(d);if(!(js(d)>18||!nr(f,m)))for(let v of[-1,1]){let y=d-m*(.249+.147*c())*p;h(f+v*(.164+c()*.402)*p,y,c()<.689?0:1,.711+.515*c(),m>0?et(f):0,!0)}}}var Ht=20,g0=[[17.37,19.37],[18.54,19.09],[16.42,22.58],[11.125,22.224],[3.957,16.827]],_0=[[-4.6,7.32,2,16.4,2.52],[1.68,-7.12,2,18.733,1.947],[6.68,6.68,0,17.3,1.31],[17.12,6.47,2,15.79,.813],[22.62,10.45,3,18.729,1.55],[30.7,-8.51,2,12.58,1.932],[26.95,6.82,1,16.41,.89],[34.6,8.42,3,16.23,2.76],[42.91,7.11,4,14,.91],[45.8,-7.77,2,16.26,2.51],[51.1,6.34,0,15.5,3.47],[56.17,7.99,2,13.11,1.31],[60.16,-7.94,0,13.43,2.31],[65.1,7.94,3,16.9,.24],[69.42,-7.33,1,16.87,.75],[70,7.45,0,14.4,1],[77.4,-7.88,3,17.6,.24],[78.9,6.16,2,15.7,1.08],[89.2,7.65,0,18.3,1.22],[92,-6.32,2,16.3,1.2],[98,6.75,1,14,.26],[101.1,10.26,3,13.2,3.31]];function x0(){let r=new Map;function t(e,n,i){let s=e*64+n*i+(n<0?-1:0),o=r.get(s);return o||(o=Rt(e,Q[i]*n),r.set(s,o)),o}return function(n,i,s=0){let o=i>0?1:-1,a=Math.abs(i),l=Math.floor(n*.5)*2,c=0;for(;Q[c+1]<a&&c<Q.length-2;)c++;let h=o===1?c:c+1,u=h+o,f=(a-Q[h])/(Q[u]-Q[h]),d=(n-l)*.5,p=t(l,o,u),m=t(l+2,o,h),v=new w;return f+d<1?v.copy(t(l,o,h)).multiplyScalar(1-f-d).addScaledVector(p,f).addScaledVector(m,d):v.copy(t(l+2,o,u)).multiplyScalar(f+d-1).addScaledVector(p,1-d).addScaledVector(m,1-f),v.y+=s,v}}function hn(r){let t=r*J,e=t+J,n=vt(r*359+7878),i=(g,x)=>g+(x-g)*n(),s=new Float32Array(3600*Ht),o=0,a=Cs(t),l=x0(),c=[],h=new xt,u=new Ut,f=new me,d=new w;function p(g,x,_,S,M,b,E=1,A=1,C=0,I=0,L=0){if(o>=s.length)throw Error("Too many habitat instances");u.setFromEuler(f.set(C,b,I,"YXZ")),h.compose(x,u,d.set(_,S,M)),h.toArray(s,o),s[o+3]=L,s[o+16]=E*A,s[o+17]=E*(1.025-A*.025),s[o+18]=E*(1.18-.18*A),s[o+19]=g,o+=Ht}let m=(g,x)=>x<0?g>=23882&&g<24132:g>=23947&&g<24018&&x<14;function v(g,x,_,S,M,b=!1){if(Math.abs(x)<24&&P(g,Y,7))return;let E=l(g,x,b?-.688:-.471);if(E.y<.28||x<-31||Math.abs(x)<10.4&&P(g,z,14))return;let A=S/[17.37,17.39,20.26,20.5,14.92][_],C=A*i(.886,1.136),I=i(.758,1.081),L=_===1&&n()<.24,O=L?i(1.169,1.356):i(.911,1.116),H=i(-3.7,3.7),k=Math.sin(g*.063+.019*x)+.418*Math.sin(.124*g-.098*x);if(g>142&&x<0&&k>.714-.127*(b?1:0)&&st(g,ht,76)>.083||m(g,x)||Vt(g,x,3.8)||!b&&gt(g,x,1.33*C,.88*C)>.01||x>0&&et(g)>.226&&x<rt(g)+.21||g>=8660&&g<8886&&x<0||g>=18210&&g<18254&&x<0||g>=18166&&g<18211&&x>0&&x<13||g>17060&&g<17220&&x<0||g>17175&&g<17485&&Math.abs((E.x-92.258)*.961262+(E.z+16393.312)*.275637)<(g>17420?16:11))return;if(!b){let ut=(_===2?.729:_===0||_===1?.977:.393)*C,_t=Math.min(l(g,x-ut).y,l(g,x+ut).y,l(g-ut,x).y,l(g+ut,x).y);E.y=Math.max(E.y-1.6,Math.min(E.y,_t+.008))}b||(p(_,E,C,A,C,M,L?I*.893:I,O,0,0,H),c.push(g,x,C));let[X,Z]=g0[_],K=D(g-60,1.3),at=Math.atan2(K.x-E.x,K.z-E.z),nt=(Math.round((at-M)*4/Nt)+32)%4+4*_;p(17,E,C*X,A*Z,A,0,I*(L?.84:.941),O,0,0,H),s[o-Ht+7]=nt,s[o-Ht+11]=b?1:0,s[o-Ht+15]=g}function y(g,x,_,S,M,b,E,A,C,I,L,O){let H=G(g),k=S*1.14*Math.cos(E)+b*1.073*Math.abs(Math.sin(E))+1.26*M*Math.abs(Math.sin(I))*Math.cos(E)+1.21*M*Math.abs(Math.sin(C)*Math.sin(E)),X=x*(A+k)+(x>0&&_<9?et(g)*(rt(g)-4.993):0);if(M>.25&&(X+=x*gt(g,X,1.24*b+.6*S,k*.937)),Vt(g,X,Math.min(5.5,b))||m(g,X)||x>0&&g>17269&&g<17286&&_<9||x<0&&g>17060&&g<17220&&M>1.14)return;let Z=l(g,X,-M*(x>0?.48:.411)),K=l(g,x*Math.max(4.619,Math.abs(X)-k*.679));Z.y-K.y>M*.823&&(Z.y=K.y+M*.716),!(Z.y+M<0)&&p(_,Z,S,M,b,-H+E,L,O,C,I)}for(let g of[-1,1]){for(let _=t+n()*2.5;_<e;_+=i(1.52,3.72)){if(P(_,V,27)||P(_,z,12)||P(_,Y,5))continue;let S=st(_,ht,65),M=st(_,Y,9),b=g===1,E=b?.92:.4+S*.48,A=_>-18&&_<105,C=a===4&&_<18200;if(n()<E&&M<.1){let I=i(.556,1.989)*(b?1:.687),L=(b?i(.813,2.833)+I*.614:i(.541,1.791))*(1-S*.428);y(_,g,5+Math.floor(n()*4),I,L,i(1.49,3.39),i(-.326,.31),i(4.73,5.435),i(-.21,.26),i(-.26,.131),i(.731,1.181),i(.933,1.094))}if(b&&M<.25&&n()<.87-S*.266){let I=i(2.237,4.611),L=i(2.61,6.859);y(_,g,5+Math.floor(n()*4),I,L,i(2.83,6.12),i(-.48,.346),i(5.376,7.167),i(-.36,.346),i(-.29,.061),i(.728,1.17),i(.913,1.061))}if(!A&&!P(_,z,8)&&n()<(b?.336+S*.332:.091+S*.446)*(1-M*.878)){let I=n()<.19+S*.046?3:Math.floor(i(0,3));(a===2||a===5)&&(I=n()<.5?4:I),C&&(I=3);let L=g*i(6.221,9.21);v(_,L,I,i(13.71,21.42)*(C?.69:1),i(0,Nt))}if(!A&&n()<(.304+S*.27)*(1-M*.88)){let I=n()<.578||C?3:Math.floor(n()*3);v(_,g*i(10.49,17.3),I,i(12.71,22.04),i(0,Nt))}if(M<.21)for(let I=0;I<5;I++){let L=i(.267,1.25);y(_+i(-.927,.87),g,9+Math.floor(n()*2),L*i(.36,.879),L*i(.228,.589),L*.661,i(-.895,.75),i(4.627,5.56),i(-.28,.246),i(-.275,.319),i(.66,1.173),1)}}for(let _=0;_<175;_++){let S=i(t,e);if(P(S,V,22)&&g<0)continue;let M=g*(17+Math.pow(n(),1.42)*104);if(g<0&&S>-30&&S<137||g<0&&M<-30&&st(S,ht,12)<.5&&n()>.52)continue;let E=B(S*.015,M*.032)>.156?Math.floor(i(0,3)):3;a===4&&n()<.43||v(S,M,E,i(13.1,23.36),i(.31,5.286),!0)}let x=a===4?391:548;for(let _=0;_<x;_++){let S=i(t,e);if(P(S,z,6)||P(S,V,27)||P(S,Y,5))continue;let M=n(),b=st(S,ht,54),E=g*(4.626+i(.01,.365)+Math.pow(M,2.2)*6.228),A=n()<.176+b*.298?11:n()<.67?12:15;M>.36&&n()<.569&&(A=14),M<.486&&B(S*.55,g*7)>.147&&n()>.387+b*.376&&(A=13);let C=A===14?i(.783,1.927):A===12?i(.201,.614):A===13?i(.438,.853):i(.329,.893),I=l(S,E,-C*(A===11?.051:.129)),L=C*i(1.01,1.44);if(g>0&&et(S)>.25&&E>5.7&&E<rt(S)-.32||m(S,E)||A===14&&Math.abs(S-12)<1.9&&g>0)continue;let O=o;if(p(A,I,L,C,L,i(0,Nt),i(.696,1.131),i(.91,1.141),i(-.216,.201),i(-.21,.21)),C>.55&&gt(S,E,L*.63,L*.53)>.02){let H=I.y-D(S,E).y,k=Math.min(.751,1.016-H);if(k<.267||A===14&&k<.52)o=O;else if(k<C){let X=k/C,Z=O;for(let K of[0,1,2,4,5,6,8,9,10])s[Z+K]*=X;s[Z+13]+=(C-k)*(A===11?.051:.129)}}}for(let _=0;_<49;_++){let S=i(t,e);if(P(S,z,2)||P(S,V,7))continue;let M=g*i(3.859,4.265),b=D(S,M,-.00117*M*M+.009);m(S,M)||p(16,b,i(.49,1.01),1,i(.739,1.83),-G(S),i(.76,1.136),1,Is(S),Ot(S)-.00234*M)}}if(ke&&t<5296&&e>3688)for(let g=t/2;g<e/2;g++){let{d:x,l:_,r:S,j:M,yaw:b,height:E,gloss:A}=Zi(g),C=et(x);if(C<.22)continue;let I=D(x,_);I.y=ot(x)-.087-(1-C)*1.48,p(M,I,S*.859,S*E,S*1.14,-G(x)+b,A,.953,b*.386,.127)}for(let[g,x,_,S,M]of _0)g>=t&&g<e&&v(g,x,_,S,M);let T=vt(r*557+1687);for(let g of[-1,1])for(let x=0;x<205;x++){let _=t+J*(x+T())/205;if(P(_,V,24)||P(_,z,5)||P(_,Y,6))continue;let S=4.811+.163*T()+T()**2*1.684,M=g*S,b=st(_,ht,54);if(m(_,M)||g>0&&et(_)>.14&&S>5.647||kt(_,M)>.087)continue;let E=B(_*.297,g*28.76+S*.956);if(T()>.755+E*.258-b*.276)continue;let A=.43+T()*.516,C=(.126+T()*.259)*(.91+.16*E),I=l(_,M,-.018-C*.071),L=B(_*.18,M*.47)>.126&&b<.326?T():0;p(23,I,A,C,A,T()*Nt,.684+.446*T(),.869+.335*T(),0,0,L)}return Xs(r,l,p),$s(r,l,p),ir(r,l,(g,x,_,S)=>{if(o>=s.length)throw Error("Too many habitat instances");x.toArray(s,o),s[o+16]=_*S,s[o+17]=_*(1.025-S*.025),s[o+18]=_*(1.18-.18*S),s[o+19]=g,o+=Ht},c),s.slice(0,o)}function le(r,t){if(P(r,z,4))return 0;let e=P(r,V,3),n=P(r,Y);return t<0?(!n||e)&&(r<23920||r>=24104)?1:0:et(r)>.413?2:e||!n&&st(r,ht,28)>.61?1:0}var sr=[[.121,.452],[.052,.451],[.006,.477],[-.008,.537],[-.003,.551],[.046,.602],[.046,.643],[-.007,.706],[-.009,.754],[0,.771],[.056,.806],[.107,.806],[.136,.792]],un=[[.308,.308,.32,.79,0],[.436,.438,.433,.87,0],[.178,.177,.167,.73,0],[.117,.128,.136,.56,0],[.032,.034,.033,.132,0],[.74,.725,.678,.39,0],[.04,.04,.038,.34,0],[.81,.045,.02,2.08,.385],[.932,.874,.718,2.09,.436],[.22,.216,.19,.24,0],[.594,.59,.56,.86,0],[.166,.152,.135,.59,0],[.033,.032,.03,.26,0],[.321,.29,.232,.78,0],[.298,.188,.128,-1,0],[.264,.241,.205,.285,0],[.061,.06,.053,.05,0]],rr={bollard:{v:[935,720,-2430,9,765,890,-2430,9,765,890,360,9,935,720,360,9,765,890,-2430,9,-765,890,-2430,9,-765,890,360,9,765,890,360,9,-765,890,-2430,9,-935,720,-2430,9,-935,720,360,9,-765,890,360,9,-935,720,-2430,9,-935,-720,-2430,9,-935,-720,360,9,-935,720,360,9,-935,-720,-2430,9,-765,-890,-2430,9,-765,-890,360,9,-935,-720,360,9,-765,-890,-2430,9,765,-890,-2430,9,765,-890,360,9,-765,-890,360,9,765,-890,-2430,9,935,-720,-2430,9,935,-720,360,9,765,-890,360,9,935,-720,-2430,9,935,720,-2430,9,935,720,360,9,935,-720,360,9,935,720,360,2,765,890,360,2,560,710,520,2,750,520,520,2,765,890,360,2,-765,890,360,2,-560,710,520,2,560,710,520,2,-765,890,360,2,-935,720,360,2,-750,520,520,2,-560,710,520,2,-935,720,360,2,-935,-720,360,2,-750,-520,520,2,-750,520,520,2,-935,-720,360,2,-765,-890,360,2,-560,-710,520,2,-750,-520,520,2,-765,-890,360,2,765,-890,360,2,560,-710,520,2,-560,-710,520,2,765,-890,360,2,935,-720,360,2,750,-520,520,2,560,-710,520,2,935,-720,360,2,935,720,360,2,750,520,520,2,750,-520,520,2,750,-520,520,2,750,520,520,2,560,710,520,2,-560,710,520,2,-750,520,520,2,-750,-520,520,2,-560,-710,520,2,560,-710,520,2,695,495,450,5,545,645,450,5,505,570,6840,5,655,420,6840,5,545,645,450,5,-545,645,450,5,-505,570,6840,5,505,570,6840,5,-545,645,450,5,-695,495,450,5,-655,420,6840,5,-505,570,6840,5,-695,495,450,5,-695,-495,450,5,-655,-420,6840,5,-655,420,6840,5,-695,-495,450,5,-545,-645,450,5,-505,-570,6840,5,-655,-420,6840,5,-545,-645,450,5,545,-645,450,5,505,-570,6840,5,-505,-570,6840,5,545,-645,450,5,695,-495,450,5,655,-420,6840,5,505,-570,6840,5,695,-495,450,5,695,495,450,5,655,420,6840,5,655,-420,6840,5,655,420,6840,6,505,570,6840,6,500,535,9380,6,650,385,9380,6,505,570,6840,6,-505,570,6840,6,-500,535,9380,6,500,535,9380,6,-505,570,6840,6,-655,420,6840,6,-650,385,9380,6,-500,535,9380,6,-655,420,6840,6,-655,-420,6840,6,-650,-385,9380,6,-650,385,9380,6,-655,-420,6840,6,-505,-570,6840,6,-500,-535,9380,6,-650,-385,9380,6,-505,-570,6840,6,505,-570,6840,6,500,-535,9380,6,-500,-535,9380,6,505,-570,6840,6,655,-420,6840,6,650,-385,9380,6,500,-535,9380,6,655,-420,6840,6,655,420,6840,6,650,385,9380,6,650,-385,9380,6,650,385,9380,5,500,535,9380,5,470,530,9560,5,630,370,9560,5,500,535,9380,5,-500,535,9380,5,-470,530,9560,5,470,530,9560,5,-500,535,9380,5,-650,385,9380,5,-630,370,9560,5,-470,530,9560,5,-650,385,9380,5,-650,-385,9380,5,-630,-370,9560,5,-630,370,9560,5,-650,-385,9380,5,-500,-535,9380,5,-470,-530,9560,5,-630,-370,9560,5,-500,-535,9380,5,500,-535,9380,5,470,-530,9560,5,-470,-530,9560,5,500,-535,9380,5,650,-385,9380,5,630,-370,9560,5,470,-530,9560,5,650,-385,9380,5,650,385,9380,5,630,370,9560,5,630,-370,9560,5,630,370,9560,5,470,530,9560,5,385,480,9690,5,565,300,9690,5,470,530,9560,5,-470,530,9560,5,-385,480,9690,5,385,480,9690,5,-470,530,9560,5,-630,370,9560,5,-565,300,9690,5,-385,480,9690,5,-630,370,9560,5,-630,-370,9560,5,-565,-300,9690,5,-565,300,9690,5,-630,-370,9560,5,-470,-530,9560,5,-385,-480,9690,5,-565,-300,9690,5,-470,-530,9560,5,470,-530,9560,5,385,-480,9690,5,-385,-480,9690,5,470,-530,9560,5,630,-370,9560,5,565,-300,9690,5,385,-480,9690,5,630,-370,9560,5,630,370,9560,5,565,300,9690,5,565,-300,9690,5,565,-300,9690,5,565,300,9690,5,385,480,9690,5,-385,480,9690,5,-565,300,9690,5,-565,-300,9690,5,-385,-480,9690,5,385,-480,9690,5,745,575,505,16,615,705,505,16,615,705,795,16,745,575,795,16,615,705,505,16,-615,705,505,16,-615,705,795,16,615,705,795,16,-615,705,505,16,-745,575,505,16,-745,575,795,16,-615,705,795,16,-745,575,505,16,-745,-575,505,16,-745,-575,795,16,-745,575,795,16,-745,-575,505,16,-615,-705,505,16,-615,-705,795,16,-745,-575,795,16,-615,-705,505,16,615,-705,505,16,615,-705,795,16,-615,-705,795,16,615,-705,505,16,745,-575,505,16,745,-575,795,16,615,-705,795,16,745,-575,505,16,745,575,505,16,745,575,795,16,745,-575,795,16,745,-575,795,16,745,575,795,16,615,705,795,16,-615,705,795,16,-745,575,795,16,-745,-575,795,16,-615,-705,795,16,615,-705,795,16,670,470,6770,3,550,590,6770,3,550,590,6850,3,670,470,6850,3,550,590,6770,3,-550,590,6770,3,-550,590,6850,3,550,590,6850,3,-550,590,6770,3,-670,470,6770,3,-670,470,6850,3,-550,590,6850,3,-670,470,6770,3,-670,-470,6770,3,-670,-470,6850,3,-670,470,6850,3,-670,-470,6770,3,-550,-590,6770,3,-550,-590,6850,3,-670,-470,6850,3,-550,-590,6770,3,550,-590,6770,3,550,-590,6850,3,-550,-590,6850,3,550,-590,6770,3,670,-470,6770,3,670,-470,6850,3,550,-590,6850,3,670,-470,6770,3,670,470,6770,3,670,470,6850,3,670,-470,6850,3,670,470,6770,3,670,-470,6770,3,550,-590,6770,3,-550,-590,6770,3,-670,-470,6770,3,-670,470,6770,3,-550,590,6770,3,550,590,6770,3,670,-470,6850,3,670,470,6850,3,550,590,6850,3,-550,590,6850,3,-670,470,6850,3,-670,-470,6850,3,-550,-590,6850,3,550,-590,6850,3,445,-570,8890,4,365,-570,8970,4,370,-620,8960,4,440,-620,8890,4,365,-570,8970,4,-365,-570,8970,4,-370,-620,8960,4,370,-620,8960,4,-365,-570,8970,4,-445,-570,8890,4,-440,-620,8890,4,-370,-620,8960,4,-445,-570,8890,4,-445,-570,7450,4,-440,-620,7450,4,-440,-620,8890,4,-445,-570,7450,4,-365,-570,7370,4,-370,-620,7380,4,-440,-620,7450,4,-365,-570,7370,4,365,-570,7370,4,370,-620,7380,4,-370,-620,7380,4,365,-570,7370,4,445,-570,7450,4,440,-620,7450,4,370,-620,7380,4,445,-570,7450,4,445,-570,8890,4,440,-620,8890,4,440,-620,7450,4,440,-620,8890,2,370,-620,8960,2,340,-650,8930,2,400,-650,8870,2,370,-620,8960,2,-370,-620,8960,2,-340,-650,8930,2,340,-650,8930,2,-370,-620,8960,2,-440,-620,8890,2,-400,-650,8870,2,-340,-650,8930,2,-440,-620,8890,2,-440,-620,7450,2,-400,-650,7470,2,-400,-650,8870,2,-440,-620,7450,2,-370,-620,7380,2,-340,-650,7410,2,-400,-650,7470,2,-370,-620,7380,2,370,-620,7380,2,340,-650,7410,2,-340,-650,7410,2,370,-620,7380,2,440,-620,7450,2,400,-650,7470,2,340,-650,7410,2,440,-620,7450,2,440,-620,8890,2,400,-650,8870,2,400,-650,7470,2,400,-650,7470,2,400,-650,8870,2,340,-650,8930,2,-340,-650,8930,2,-400,-650,8870,2,-400,-650,7470,2,-340,-650,7410,2,340,-650,7410,2,370,-610,8850,7,320,-610,8900,7,320,-680,8900,7,370,-680,8850,7,320,-610,8900,7,-320,-610,8900,7,-320,-680,8900,7,320,-680,8900,7,-320,-610,8900,7,-370,-610,8850,7,-370,-680,8850,7,-320,-680,8900,7,-370,-610,8850,7,-370,-610,7490,7,-370,-680,7490,7,-370,-680,8850,7,-370,-610,7490,7,-320,-610,7440,7,-320,-680,7440,7,-370,-680,7490,7,-320,-610,7440,7,320,-610,7440,7,320,-680,7440,7,-320,-680,7440,7,320,-610,7440,7,370,-610,7490,7,370,-680,7490,7,320,-680,7440,7,370,-610,7490,7,370,-610,8850,7,370,-680,8850,7,370,-680,7490,7,370,-680,8850,7,320,-680,8900,7,295,-710,8875,7,345,-710,8825,7,320,-680,8900,7,-320,-680,8900,7,-295,-710,8875,7,295,-710,8875,7,-320,-680,8900,7,-370,-680,8850,7,-345,-710,8825,7,-295,-710,8875,7,-370,-680,8850,7,-370,-680,7490,7,-345,-710,7515,7,-345,-710,8825,7,-370,-680,7490,7,-320,-680,7440,7,-295,-710,7465,7,-345,-710,7515,7,-320,-680,7440,7,320,-680,7440,7,295,-710,7465,7,-295,-710,7465,7,320,-680,7440,7,370,-680,7490,7,345,-710,7515,7,295,-710,7465,7,370,-680,7490,7,370,-680,8850,7,345,-710,8825,7,345,-710,7515,7,345,-710,7515,7,345,-710,8825,7,295,-710,8875,7,-295,-710,8875,7,-345,-710,8825,7,-345,-710,7515,7,-295,-710,7465,7,295,-710,7465,7,235,650,8725,2,175,650,8785,2,205,620,8815,2,275,620,8745,2,175,650,8785,2,-175,650,8785,2,-205,620,8815,2,205,620,8815,2,-175,650,8785,2,-235,650,8725,2,-275,620,8745,2,-205,620,8815,2,-235,650,8725,2,-235,650,7615,2,-275,620,7595,2,-275,620,8745,2,-235,650,7615,2,-175,650,7555,2,-205,620,7525,2,-275,620,7595,2,-175,650,7555,2,175,650,7555,2,205,620,7525,2,-205,620,7525,2,175,650,7555,2,235,650,7615,2,275,620,7595,2,205,620,7525,2,235,650,7615,2,235,650,8725,2,275,620,8745,2,275,620,7595,2,275,620,8745,4,205,620,8815,4,200,570,8825,4,280,570,8745,4,205,620,8815,4,-205,620,8815,4,-200,570,8825,4,200,570,8825,4,-205,620,8815,4,-275,620,8745,4,-280,570,8745,4,-200,570,8825,4,-275,620,8745,4,-275,620,7595,4,-280,570,7595,4,-280,570,8745,4,-275,620,7595,4,-205,620,7525,4,-200,570,7515,4,-280,570,7595,4,-205,620,7525,4,205,620,7525,4,200,570,7515,4,-200,570,7515,4,205,620,7525,4,275,620,7595,4,280,570,7595,4,200,570,7515,4,275,620,7595,4,275,620,8745,4,280,570,8745,4,280,570,7595,4,235,650,8725,2,235,650,7615,2,175,650,7555,2,-175,650,7555,2,-235,650,7615,2,-235,650,8725,2,-175,650,8785,2,175,650,8785,2,180,710,8680,8,130,710,8730,8,155,680,8755,8,205,680,8705,8,130,710,8730,8,-130,710,8730,8,-155,680,8755,8,155,680,8755,8,-130,710,8730,8,-180,710,8680,8,-205,680,8705,8,-155,680,8755,8,-180,710,8680,8,-180,710,7660,8,-205,680,7635,8,-205,680,8705,8,-180,710,7660,8,-130,710,7610,8,-155,680,7585,8,-205,680,7635,8,-130,710,7610,8,130,710,7610,8,155,680,7585,8,-155,680,7585,8,130,710,7610,8,180,710,7660,8,205,680,7635,8,155,680,7585,8,180,710,7660,8,180,710,8680,8,205,680,8705,8,205,680,7635,8,205,680,8705,8,155,680,8755,8,155,610,8755,8,205,610,8705,8,155,680,8755,8,-155,680,8755,8,-155,610,8755,8,155,610,8755,8,-155,680,8755,8,-205,680,8705,8,-205,610,8705,8,-155,610,8755,8,-205,680,8705,8,-205,680,7635,8,-205,610,7635,8,-205,610,8705,8,-205,680,7635,8,-155,680,7585,8,-155,610,7585,8,-205,610,7635,8,-155,680,7585,8,155,680,7585,8,155,610,7585,8,-155,610,7585,8,155,680,7585,8,205,680,7635,8,205,610,7635,8,155,610,7585,8,205,680,7635,8,205,680,8705,8,205,610,8705,8,205,610,7635,8,180,710,8680,8,180,710,7660,8,130,710,7610,8,-130,710,7610,8,-180,710,7660,8,-180,710,8680,8,-130,710,8730,8,130,710,8730,8,50,-550,7090,3,25,-550,7133,3,25,-577,7133,3,50,-577,7090,3,25,-550,7133,3,-25,-550,7133,3,-25,-577,7133,3,25,-577,7133,3,-25,-550,7133,3,-50,-550,7090,3,-50,-577,7090,3,-25,-577,7133,3,-50,-550,7090,3,-25,-550,7047,3,-25,-577,7047,3,-50,-577,7090,3,-25,-550,7047,3,25,-550,7047,3,25,-577,7047,3,-25,-577,7047,3,25,-550,7047,3,50,-550,7090,3,50,-577,7090,3,25,-577,7047,3,50,-577,7090,3,25,-577,7133,3,19,-585,7122,3,37,-585,7090,3,25,-577,7133,3,-25,-577,7133,3,-19,-585,7122,3,19,-585,7122,3,-25,-577,7133,3,-50,-577,7090,3,-37,-585,7090,3,-19,-585,7122,3,-50,-577,7090,3,-25,-577,7047,3,-19,-585,7058,3,-37,-585,7090,3,-25,-577,7047,3,25,-577,7047,3,19,-585,7058,3,-19,-585,7058,3,25,-577,7047,3,50,-577,7090,3,37,-585,7090,3,19,-585,7058,3,19,-585,7058,3,37,-585,7090,3,19,-585,7122,3,-19,-585,7122,3,-37,-585,7090,3,-19,-585,7058,3,50,-550,9240,3,25,-550,9283,3,25,-577,9283,3,50,-577,9240,3,25,-550,9283,3,-25,-550,9283,3,-25,-577,9283,3,25,-577,9283,3,-25,-550,9283,3,-50,-550,9240,3,-50,-577,9240,3,-25,-577,9283,3,-50,-550,9240,3,-25,-550,9197,3,-25,-577,9197,3,-50,-577,9240,3,-25,-550,9197,3,25,-550,9197,3,25,-577,9197,3,-25,-577,9197,3,25,-550,9197,3,50,-550,9240,3,50,-577,9240,3,25,-577,9197,3,50,-577,9240,3,25,-577,9283,3,19,-585,9272,3,37,-585,9240,3,25,-577,9283,3,-25,-577,9283,3,-19,-585,9272,3,19,-585,9272,3,-25,-577,9283,3,-50,-577,9240,3,-37,-585,9240,3,-19,-585,9272,3,-50,-577,9240,3,-25,-577,9197,3,-19,-585,9208,3,-37,-585,9240,3,-25,-577,9197,3,25,-577,9197,3,19,-585,9208,3,-19,-585,9208,3,25,-577,9197,3,50,-577,9240,3,37,-585,9240,3,19,-585,9208,3,19,-585,9208,3,37,-585,9240,3,19,-585,9272,3,-19,-585,9272,3,-37,-585,9240,3,-19,-585,9208,3,-710,-180,1190,5,-710,180,1190,5,-670,180,1190,5,-670,-180,1190,5,-710,180,1190,5,-710,180,5670,5,-670,180,5670,5,-670,180,1190,5,-710,180,5670,5,-710,-180,5670,5,-670,-180,5670,5,-670,180,5670,5,-710,-180,5670,5,-710,-180,1190,5,-670,-180,1190,5,-670,-180,5670,5,-710,-180,5670,5,-710,180,5670,5,-710,180,1190,5,-710,-180,1190,5,-670,-180,1190,5,-670,180,1190,5,-670,180,5670,5,-670,-180,5670,5,670,-180,1190,5,670,180,1190,5,710,180,1190,5,710,-180,1190,5,670,180,1190,5,670,180,5670,5,710,180,5670,5,710,180,1190,5,670,180,5670,5,670,-180,5670,5,710,-180,5670,5,710,180,5670,5,670,-180,5670,5,670,-180,1190,5,710,-180,1190,5,710,-180,5670,5,670,-180,5670,5,670,180,5670,5,670,180,1190,5,670,-180,1190,5,710,-180,1190,5,710,180,1190,5,710,180,5670,5,710,-180,5670,5],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,112,114,115,116,117,118,116,118,119,120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,202,203,204,204,205,206,206,207,200,200,202,204,204,206,200,368,369,370,368,370,371,372,373,374,372,374,375,376,377,378,376,378,379,380,381,382,380,382,383,384,385,386,384,386,387,388,389,390,388,390,391,392,393,394,392,394,395,396,397,398,396,398,399,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,424,426,427,428,429,430,428,430,431,432,433,434,434,435,436,436,437,438,438,439,432,432,434,436,436,438,432],d:[208,209,210,208,210,211,212,213,214,212,214,215,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,242,243,244,244,245,246,246,247,240,240,242,244,244,246,240,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,272,274,275,276,277,278,276,278,279,280,281,282,282,283,284,284,285,286,286,287,280,280,282,284,284,286,280,288,289,290,290,291,292,292,293,294,294,295,288,288,290,292,292,294,288,296,297,298,296,298,299,300,301,302,300,302,303,304,305,306,304,306,307,308,309,310,308,310,311,312,313,314,312,314,315,316,317,318,316,318,319,320,321,322,320,322,323,324,325,326,324,326,327,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,352,354,355,356,357,358,356,358,359,360,361,362,362,363,364,364,365,366,366,367,360,360,362,364,364,366,360,440,441,442,440,442,443,444,445,446,444,446,447,448,449,450,448,450,451,452,453,454,452,454,455,456,457,458,456,458,459,460,461,462,460,462,463,464,465,466,464,466,467,468,469,470,468,470,471,472,473,474,472,474,475,476,477,478,476,478,479,480,481,482,480,482,483,484,485,486,484,486,487,488,489,490,488,490,491,492,493,494,492,494,495,496,497,498,496,498,499,500,501,502,500,502,503,504,505,506,506,507,508,508,509,510,510,511,504,504,506,508,508,510,504,512,513,514,512,514,515,516,517,518,516,518,519,520,521,522,520,522,523,524,525,526,524,526,527,528,529,530,528,530,531,532,533,534,532,534,535,536,537,538,536,538,539,540,541,542,540,542,543,544,545,546,544,546,547,548,549,550,548,550,551,552,553,554,552,554,555,556,557,558,556,558,559,560,561,562,560,562,563,564,565,566,564,566,567,568,569,570,568,570,571,572,573,574,572,574,575,576,577,578,578,579,580,580,581,582,582,583,576,576,578,580,580,582,576,584,585,586,584,586,587,588,589,590,588,590,591,592,593,594,592,594,595,596,597,598,596,598,599,600,601,602,600,602,603,604,605,606,604,606,607,608,609,610,608,610,611,612,613,614,612,614,615,616,617,618,616,618,619,620,621,622,620,622,623,624,625,626,624,626,627,628,629,630,628,630,631,632,633,634,634,635,636,636,637,632,634,636,632,638,639,640,638,640,641,642,643,644,642,644,645,646,647,648,646,648,649,650,651,652,650,652,653,654,655,656,654,656,657,658,659,660,658,660,661,662,663,664,662,664,665,666,667,668,666,668,669,670,671,672,670,672,673,674,675,676,674,676,677,678,679,680,678,680,681,682,683,684,682,684,685,686,687,688,688,689,690,690,691,686,688,690,686,692,693,694,692,694,695,696,697,698,696,698,699,700,701,702,700,702,703,704,705,706,704,706,707,708,709,710,708,710,711,712,713,714,712,714,715,716,717,718,716,718,719,720,721,722,720,722,723,724,725,726,724,726,727,728,729,730,728,730,731,732,733,734,732,734,735,736,737,738,736,738,739]},cat:{v:[560,410,7950,1,500,470,7950,1,500,470,8070,1,560,410,8070,1,500,470,7950,1,-500,470,7950,1,-500,470,8070,1,500,470,8070,1,-500,470,7950,1,-560,410,7950,1,-560,410,8070,1,-500,470,8070,1,-560,410,7950,1,-560,-410,7950,1,-560,-410,8070,1,-560,410,8070,1,-560,-410,7950,1,-500,-470,7950,1,-500,-470,8070,1,-560,-410,8070,1,-500,-470,7950,1,500,-470,7950,1,500,-470,8070,1,-500,-470,8070,1,500,-470,7950,1,560,-410,7950,1,560,-410,8070,1,500,-470,8070,1,560,-410,7950,1,560,410,7950,1,560,410,8070,1,560,-410,8070,1,560,-410,8070,1,560,410,8070,1,500,470,8070,1,-500,470,8070,1,-560,410,8070,1,-560,-410,8070,1,-500,-470,8070,1,500,-470,8070,1,520,250,7970,2,400,370,7970,2,385,355,8250,2,495,245,8250,2,400,370,7970,2,-400,370,7970,2,-385,355,8250,2,385,355,8250,2,-400,370,7970,2,-520,250,7970,2,-495,245,8250,2,-385,355,8250,2,-520,250,7970,2,-520,-250,7970,2,-495,-245,8250,2,-495,245,8250,2,-520,-250,7970,2,-400,-370,7970,2,-385,-355,8250,2,-495,-245,8250,2,-400,-370,7970,2,400,-370,7970,2,385,-355,8250,2,-385,-355,8250,2,400,-370,7970,2,520,-250,7970,2,495,-245,8250,2,385,-355,8250,2,520,-250,7970,2,520,250,7970,2,495,245,8250,2,495,-245,8250,2,495,245,8250,6,385,355,8250,6,360,320,9630,6,480,200,9630,6,385,355,8250,6,-385,355,8250,6,-360,320,9630,6,360,320,9630,6,-385,355,8250,6,-495,245,8250,6,-480,200,9630,6,-360,320,9630,6,-495,245,8250,6,-495,-245,8250,6,-480,-200,9630,6,-480,200,9630,6,-495,-245,8250,6,-385,-355,8250,6,-360,-320,9630,6,-480,-200,9630,6,-385,-355,8250,6,385,-355,8250,6,360,-320,9630,6,-360,-320,9630,6,385,-355,8250,6,495,-245,8250,6,480,-200,9630,6,360,-320,9630,6,495,-245,8250,6,495,245,8250,6,480,200,9630,6,480,-200,9630,6,480,200,9630,6,360,320,9630,6,315,285,9790,6,425,175,9790,6,360,320,9630,6,-360,320,9630,6,-315,285,9790,6,315,285,9790,6,-360,320,9630,6,-480,200,9630,6,-425,175,9790,6,-315,285,9790,6,-480,200,9630,6,-480,-200,9630,6,-425,-175,9790,6,-425,175,9790,6,-480,-200,9630,6,-360,-320,9630,6,-315,-285,9790,6,-425,-175,9790,6,-360,-320,9630,6,360,-320,9630,6,315,-285,9790,6,-315,-285,9790,6,360,-320,9630,6,480,-200,9630,6,425,-175,9790,6,315,-285,9790,6,480,-200,9630,6,480,200,9630,6,425,175,9790,6,425,-175,9790,6,425,-175,9790,6,425,175,9790,6,315,285,9790,6,-315,285,9790,6,-425,175,9790,6,-425,-175,9790,6,-315,-285,9790,6,315,-285,9790,6,425,-350,9515,4,345,-350,9595,4,350,-400,9585,4,420,-400,9515,4,345,-350,9595,4,-345,-350,9595,4,-350,-400,9585,4,350,-400,9585,4,-345,-350,9595,4,-425,-350,9515,4,-420,-400,9515,4,-350,-400,9585,4,-425,-350,9515,4,-425,-350,8425,4,-420,-400,8425,4,-420,-400,9515,4,-425,-350,8425,4,-345,-350,8345,4,-350,-400,8355,4,-420,-400,8425,4,-345,-350,8345,4,345,-350,8345,4,350,-400,8355,4,-350,-400,8355,4,345,-350,8345,4,425,-350,8425,4,420,-400,8425,4,350,-400,8355,4,425,-350,8425,4,425,-350,9515,4,420,-400,9515,4,420,-400,8425,4,420,-400,9515,2,350,-400,9585,2,320,-430,9555,2,380,-430,9495,2,350,-400,9585,2,-350,-400,9585,2,-320,-430,9555,2,320,-430,9555,2,-350,-400,9585,2,-420,-400,9515,2,-380,-430,9495,2,-320,-430,9555,2,-420,-400,9515,2,-420,-400,8425,2,-380,-430,8445,2,-380,-430,9495,2,-420,-400,8425,2,-350,-400,8355,2,-320,-430,8385,2,-380,-430,8445,2,-350,-400,8355,2,350,-400,8355,2,320,-430,8385,2,-320,-430,8385,2,350,-400,8355,2,420,-400,8425,2,380,-430,8445,2,320,-430,8385,2,420,-400,8425,2,420,-400,9515,2,380,-430,9495,2,380,-430,8445,2,380,-430,8445,2,380,-430,9495,2,320,-430,9555,2,-320,-430,9555,2,-380,-430,9495,2,-380,-430,8445,2,-320,-430,8385,2,320,-430,8385,2,350,-390,9475,7,300,-390,9525,7,300,-460,9525,7,350,-460,9475,7,300,-390,9525,7,-300,-390,9525,7,-300,-460,9525,7,300,-460,9525,7,-300,-390,9525,7,-350,-390,9475,7,-350,-460,9475,7,-300,-460,9525,7,-350,-390,9475,7,-350,-390,8465,7,-350,-460,8465,7,-350,-460,9475,7,-350,-390,8465,7,-300,-390,8415,7,-300,-460,8415,7,-350,-460,8465,7,-300,-390,8415,7,300,-390,8415,7,300,-460,8415,7,-300,-460,8415,7,300,-390,8415,7,350,-390,8465,7,350,-460,8465,7,300,-460,8415,7,350,-390,8465,7,350,-390,9475,7,350,-460,9475,7,350,-460,8465,7,350,-460,9475,7,300,-460,9525,7,275,-490,9500,7,325,-490,9450,7,300,-460,9525,7,-300,-460,9525,7,-275,-490,9500,7,275,-490,9500,7,-300,-460,9525,7,-350,-460,9475,7,-325,-490,9450,7,-275,-490,9500,7,-350,-460,9475,7,-350,-460,8465,7,-325,-490,8490,7,-325,-490,9450,7,-350,-460,8465,7,-300,-460,8415,7,-275,-490,8440,7,-325,-490,8490,7,-300,-460,8415,7,300,-460,8415,7,275,-490,8440,7,-275,-490,8440,7,300,-460,8415,7,350,-460,8465,7,325,-490,8490,7,275,-490,8440,7,350,-460,8465,7,350,-460,9475,7,325,-490,9450,7,325,-490,8490,7,325,-490,8490,7,325,-490,9450,7,275,-490,9500,7,-275,-490,9500,7,-325,-490,9450,7,-325,-490,8490,7,-275,-490,8440,7,275,-490,8440,7,275,430,9405,2,215,430,9465,2,245,400,9495,2,315,400,9425,2,215,430,9465,2,-215,430,9465,2,-245,400,9495,2,245,400,9495,2,-215,430,9465,2,-275,430,9405,2,-315,400,9425,2,-245,400,9495,2,-275,430,9405,2,-275,430,8535,2,-315,400,8515,2,-315,400,9425,2,-275,430,8535,2,-215,430,8475,2,-245,400,8445,2,-315,400,8515,2,-215,430,8475,2,215,430,8475,2,245,400,8445,2,-245,400,8445,2,215,430,8475,2,275,430,8535,2,315,400,8515,2,245,400,8445,2,275,430,8535,2,275,430,9405,2,315,400,9425,2,315,400,8515,2,315,400,9425,4,245,400,9495,4,240,350,9505,4,320,350,9425,4,245,400,9495,4,-245,400,9495,4,-240,350,9505,4,240,350,9505,4,-245,400,9495,4,-315,400,9425,4,-320,350,9425,4,-240,350,9505,4,-315,400,9425,4,-315,400,8515,4,-320,350,8515,4,-320,350,9425,4,-315,400,8515,4,-245,400,8445,4,-240,350,8435,4,-320,350,8515,4,-245,400,8445,4,245,400,8445,4,240,350,8435,4,-240,350,8435,4,245,400,8445,4,315,400,8515,4,320,350,8515,4,240,350,8435,4,315,400,8515,4,315,400,9425,4,320,350,9425,4,320,350,8515,4,275,430,9405,2,275,430,8535,2,215,430,8475,2,-215,430,8475,2,-275,430,8535,2,-275,430,9405,2,-215,430,9465,2,215,430,9465,2,220,490,9360,8,170,490,9410,8,195,460,9435,8,245,460,9385,8,170,490,9410,8,-170,490,9410,8,-195,460,9435,8,195,460,9435,8,-170,490,9410,8,-220,490,9360,8,-245,460,9385,8,-195,460,9435,8,-220,490,9360,8,-220,490,8580,8,-245,460,8555,8,-245,460,9385,8,-220,490,8580,8,-170,490,8530,8,-195,460,8505,8,-245,460,8555,8,-170,490,8530,8,170,490,8530,8,195,460,8505,8,-195,460,8505,8,170,490,8530,8,220,490,8580,8,245,460,8555,8,195,460,8505,8,220,490,8580,8,220,490,9360,8,245,460,9385,8,245,460,8555,8,245,460,9385,8,195,460,9435,8,195,390,9435,8,245,390,9385,8,195,460,9435,8,-195,460,9435,8,-195,390,9435,8,195,390,9435,8,-195,460,9435,8,-245,460,9385,8,-245,390,9385,8,-195,390,9435,8,-245,460,9385,8,-245,460,8555,8,-245,390,8555,8,-245,390,9385,8,-245,460,8555,8,-195,460,8505,8,-195,390,8505,8,-245,390,8555,8,-195,460,8505,8,195,460,8505,8,195,390,8505,8,-195,390,8505,8,195,460,8505,8,245,460,8555,8,245,390,8555,8,195,390,8505,8,245,460,8555,8,245,460,9385,8,245,390,9385,8,245,390,8555,8,220,490,9360,8,220,490,8580,8,170,490,8530,8,-170,490,8530,8,-220,490,8580,8,-220,490,9360,8,-170,490,9410,8,170,490,9410,8,515,340,9730,0,465,390,9730,0,465,390,9830,0,515,340,9830,0,465,390,9730,0,-465,390,9730,0,-465,390,9830,0,465,390,9830,0,-465,390,9730,0,-515,340,9730,0,-515,340,9830,0,-465,390,9830,0,-515,340,9730,0,-515,-340,9730,0,-515,-340,9830,0,-515,340,9830,0,-515,-340,9730,0,-465,-390,9730,0,-465,-390,9830,0,-515,-340,9830,0,-465,-390,9730,0,465,-390,9730,0,465,-390,9830,0,-465,-390,9830,0,465,-390,9730,0,515,-340,9730,0,515,-340,9830,0,465,-390,9830,0,515,-340,9730,0,515,340,9730,0,515,340,9830,0,515,-340,9830,0,515,340,9730,0,515,-340,9730,0,465,-390,9730,0,-465,-390,9730,0,-515,-340,9730,0,-515,340,9730,0,-465,390,9730,0,465,390,9730,0,515,-340,9830,0,515,340,9830,0,465,390,9830,0,-465,390,9830,0,-515,340,9830,0,-515,-340,9830,0,-465,-390,9830,0,465,-390,9830,0],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,34,35,36,36,37,38,38,39,32,32,34,36,36,38,32,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,64,66,67,68,69,70,68,70,71,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,112,114,115,116,117,118,116,118,119,120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,138,139,140,140,141,142,142,143,136,136,138,140,140,142,136,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,272,274,275,276,277,278,276,278,279,280,281,282,282,283,284,284,285,286,286,287,280,280,282,284,284,286,280],d:[144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,210,211,212,212,213,214,214,215,208,208,210,212,212,214,208,288,289,290,288,290,291,292,293,294,292,294,295,296,297,298,296,298,299,300,301,302,300,302,303,304,305,306,304,306,307,308,309,310,308,310,311,312,313,314,312,314,315,316,317,318,316,318,319,320,321,322,320,322,323,324,325,326,324,326,327,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,354,355,356,356,357,358,358,359,352,352,354,356,356,358,352,360,361,362,360,362,363,364,365,366,364,366,367,368,369,370,368,370,371,372,373,374,372,374,375,376,377,378,376,378,379,380,381,382,380,382,383,384,385,386,384,386,387,388,389,390,388,390,391,392,393,394,392,394,395,396,397,398,396,398,399,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,426,427,428,428,429,430,430,431,424,424,426,428,428,430,424,432,433,434,432,434,435,436,437,438,436,438,439,440,441,442,440,442,443,444,445,446,444,446,447,448,449,450,448,450,451,452,453,454,452,454,455,456,457,458,456,458,459,460,461,462,460,462,463,464,465,466,466,467,468,468,469,470,470,471,464,464,466,468,468,470,464,472,473,474,474,475,476,476,477,478,478,479,472,472,474,476,476,478,472]},terminal:{v:[1210,0,4520,0,520,0,4510,0,506,248,4516,0,1142,145,4526,0,539,531,4527,0,1099,333,4537,0,625,810,4540,0,1096,540,4549,0,763,1075,4554,0,1140,758,4564,0,940,1303,4570,0,1227,964,4579,0,1158,1502,4586,0,1359,1160,4596,0,1461,1687,4607,0,1571,1366,4616,0,1892,1831,4634,0,1913,1563,4643,0,2434,1858,4668,0,2396,1675,4677,0,3033,1698,4708,0,2984,1615,4717,0,3616,1177,4760,0,3539,1120,4769,0,3963,413,4821,0,3869,393,4829,0,4007,0,4852,0,3911,0,4860,0,60,0,4770,0,81,316,4775,0,165,663,4784,0,311,990,4795,0,512,1287,4808,0,749,1530,4821,0,1025,1730,4835,0,1387,1901,4852,0,1877,2010,4876,0,2460,1980,4905,0,3066,1754,4939,0,3668,1216,4984,0,4026,427,5035,0,4072,0,5062,0,-80,0,5370,0,-48,337,5373,0,52,703,5379,0,215,1045,5385,0,436,1351,5393,0,691,1599,5401,0,984,1799,5409,0,1365,1967,5420,0,1873,2064,5434,0,2468,2017,5452,0,3076,1771,5472,0,3683,1228,5499,0,4045,431,5531,0,4091,0,5547,0,-30,0,5510,0,-2,329,5513,0,92,689,5517,0,249,1025,5523,0,463,1328,5529,0,712,1574,5536,0,999,1774,5543,0,1373,1943,5552,0,1874,2045,5564,0,2465,2003,5579,0,3072,1765,5597,0,3678,1223,5620,0,4039,429,5646,0,4084,0,5660,0,460,0,6020,0,450,257,6021,0,490,548,6023,0,584,834,6024,0,731,1103,6027,0,915,1333,6029,0,1141,1532,6032,0,1451,1715,6035,0,1890,1855,6039,0,2438,1874,6044,0,3037,1705,6050,0,3623,1182,6058,0,3972,415,6067,0,4016,0,6072,0,460,0,6020,2,460,0,6430,2,450,257,6430,2,450,257,6021,2,490,548,6429,2,490,548,6023,2,584,834,6428,2,584,834,6024,2,731,1103,6427,2,731,1103,6027,2,915,1333,6425,2,915,1333,6029,2,1141,1532,6424,2,1141,1532,6032,2,1451,1715,6422,2,1451,1715,6035,2,1890,1855,6420,2,1890,1855,6039,2,2438,1874,6418,2,2438,1874,6044,2,3037,1705,6414,2,3037,1705,6050,2,3623,1182,6410,2,3623,1182,6058,2,3972,415,6406,2,3972,415,6067,2,4016,0,6403,2,4016,0,6072,2,460,0,6430,0,-70,0,7060,0,-39,335,7057,0,450,257,6430,0,60,700,7053,0,490,548,6429,0,222,1041,7047,0,584,834,6428,0,442,1346,7041,0,731,1103,6427,0,695,1594,7034,0,915,1333,6425,0,987,1794,7027,0,1141,1532,6424,0,1366,1962,7018,0,1451,1715,6422,0,1873,2061,7006,0,1890,1855,6420,0,2468,2014,6992,0,2438,1874,6418,0,3075,1769,6975,0,3037,1705,6414,0,3682,1227,6952,0,3623,1182,6410,0,4044,430,6926,0,3972,415,6406,0,4090,0,6912,0,4016,0,6403,0,-90,0,7540,0,-57,338,7536,0,44,706,7528,0,208,1049,7519,0,431,1356,7509,0,687,1604,7498,0,981,1804,7487,0,1363,1971,7472,0,1873,2068,7453,0,2469,2019,7429,0,3076,1772,7401,0,3684,1228,7364,0,4047,431,7322,0,4093,0,7300,0,0,0,7710,0,26,325,7705,0,117,680,7697,0,270,1014,7686,0,480,1314,7675,0,725,1559,7662,0,1007,1759,7649,0,1377,1929,7633,0,1875,2033,7611,0,2464,1996,7584,0,3070,1761,7552,0,3674,1221,7510,0,4035,428,7462,0,4080,0,7437,0,560,0,8060,0,543,242,8054,0,571,520,8043,0,652,795,8031,0,785,1057,8016,0,957,1284,8001,0,1170,1482,7984,0,1467,1669,7964,0,1893,1816,7937,0,2432,1847,7903,0,3030,1693,7863,0,3612,1174,7811,0,3958,412,7751,0,4002,0,7720,0,560,0,8060,1,1070,0,8060,1,1013,166,8054,1,543,242,8054,1,985,373,8043,1,571,520,8043,1,1e3,595,8031,1,652,795,8031,1,1064,822,8016,1,785,1057,8016,1,1169,1033,8001,1,957,1284,8001,1,1318,1230,7984,1,1170,1482,7984,1,1548,1431,7964,1,1467,1669,7964,1,1909,1618,7937,1,1893,1816,7937,1,2403,1712,7903,1,2432,1847,7903,1,2994,1632,7863,1,3030,1693,7863,1,3554,1131,7811,1,3612,1174,7811,1,3888,397,7751,1,3958,412,7751,1,3930,0,7720,1,4002,0,7720,1,1070,0,8060,0,1360,0,7920,0,1281,123,7915,0,1013,166,8054,0,1220,290,7905,0,985,373,8043,0,1199,482,7893,0,1e3,595,8031,0,1222,689,7879,0,1064,822,8016,0,1289,890,7865,0,1169,1033,8001,0,1403,1086,7850,0,1318,1230,7984,0,1595,1296,7832,0,1548,1431,7964,0,1918,1505,7807,0,1909,1618,7937,0,2387,1635,7775,0,2403,1712,7903,0,2974,1597,7739,0,2994,1632,7863,0,3522,1107,7691,0,3554,1131,7811,0,3848,388,7635,0,3888,397,7751,0,3890,0,7607,0,3930,0,7720,0,3870,55,7670,2,3870,-25,7750,2,4090,-25,7750,2,4090,55,7670,2,3870,-25,7750,2,3870,-1235,7750,2,4090,-1235,7750,2,4090,-25,7750,2,3870,-1235,7750,2,3870,-1315,7670,2,4090,-1315,7670,2,4090,-1235,7750,2,3870,-1315,7670,2,3870,-1315,4930,2,4090,-1315,4930,2,4090,-1315,7670,2,3870,-1315,4930,2,3870,-1235,4850,2,4090,-1235,4850,2,4090,-1315,4930,2,3870,-1235,4850,2,3870,-25,4850,2,4090,-25,4850,2,4090,-1235,4850,2,3870,-25,4850,2,3870,55,4930,2,4090,55,4930,2,4090,-25,4850,2,3870,55,4930,2,3870,55,7670,2,4090,55,7670,2,4090,55,4930,2,3870,55,7670,2,3870,55,4930,2,3870,-25,4850,2,3870,-1235,4850,2,3870,-1315,4930,2,3870,-1315,7670,2,3870,-1235,7750,2,3870,-25,7750,2,4090,55,4930,2,4090,55,7670,2,4090,-25,7750,2,4090,-1235,7750,2,4090,-1315,7670,2,4090,-1315,4930,2,4090,-1235,4850,2,4090,-25,4850,2,550,-820,6540,3,550,-880,6600,3,4030,-880,6600,3,4030,-820,6540,3,550,-880,6600,3,550,-1120,6600,3,4030,-1120,6600,3,4030,-880,6600,3,550,-1120,6600,3,550,-1180,6540,3,4030,-1180,6540,3,4030,-1120,6600,3,550,-1180,6540,3,550,-1180,6160,3,4030,-1180,6160,3,4030,-1180,6540,3,550,-1180,6160,3,550,-1120,6100,3,4030,-1120,6100,3,4030,-1180,6160,3,550,-1120,6100,3,550,-880,6100,3,4030,-880,6100,3,4030,-1120,6100,3,550,-880,6100,3,550,-820,6160,3,4030,-820,6160,3,4030,-880,6100,3,550,-820,6160,3,550,-820,6540,3,4030,-820,6540,3,4030,-820,6160,3,550,-820,6540,3,550,-820,6160,3,550,-880,6100,3,550,-1120,6100,3,550,-1180,6160,3,550,-1180,6540,3,550,-1120,6600,3,550,-880,6600,3,4030,-820,6160,3,4030,-820,6540,3,4030,-880,6600,3,4030,-1120,6600,3,4030,-1180,6540,3,4030,-1180,6160,3,4030,-1120,6100,3,4030,-880,6100,3,1450,1870,5160,10,1403,1870,5273,10,1403,1801,5273,10,1450,1801,5160,10,1403,1870,5273,10,1290,1870,5320,10,1290,1801,5320,10,1403,1801,5273,10,1290,1870,5320,10,1177,1870,5273,10,1177,1801,5273,10,1290,1801,5320,10,1177,1870,5273,10,1130,1870,5160,10,1130,1801,5160,10,1177,1801,5273,10,1130,1870,5160,10,1177,1870,5047,10,1177,1801,5047,10,1130,1801,5160,10,1177,1870,5047,10,1290,1870,5e3,10,1290,1801,5e3,10,1177,1801,5047,10,1290,1870,5e3,10,1403,1870,5047,10,1403,1801,5047,10,1290,1801,5e3,10,1403,1870,5047,10,1450,1870,5160,10,1450,1801,5160,10,1403,1801,5047,10,1450,1801,5160,10,1403,1801,5273,10,1374,1780,5244,10,1408,1780,5160,10,1403,1801,5273,10,1290,1801,5320,10,1290,1780,5278,10,1374,1780,5244,10,1290,1801,5320,10,1177,1801,5273,10,1206,1780,5244,10,1290,1780,5278,10,1177,1801,5273,10,1130,1801,5160,10,1172,1780,5160,10,1206,1780,5244,10,1130,1801,5160,10,1177,1801,5047,10,1206,1780,5076,10,1172,1780,5160,10,1177,1801,5047,10,1290,1801,5e3,10,1290,1780,5042,10,1206,1780,5076,10,1290,1801,5e3,10,1403,1801,5047,10,1374,1780,5076,10,1290,1780,5042,10,1403,1801,5047,10,1450,1801,5160,10,1408,1780,5160,10,1374,1780,5076,10,1374,1780,5076,10,1408,1780,5160,10,1374,1780,5244,10,1290,1780,5278,10,1206,1780,5244,10,1172,1780,5160,10,1206,1780,5076,10,1290,1780,5042,10,1450,1870,7370,10,1403,1870,7483,10,1403,1801,7483,10,1450,1801,7370,10,1403,1870,7483,10,1290,1870,7530,10,1290,1801,7530,10,1403,1801,7483,10,1290,1870,7530,10,1177,1870,7483,10,1177,1801,7483,10,1290,1801,7530,10,1177,1870,7483,10,1130,1870,7370,10,1130,1801,7370,10,1177,1801,7483,10,1130,1870,7370,10,1177,1870,7257,10,1177,1801,7257,10,1130,1801,7370,10,1177,1870,7257,10,1290,1870,7210,10,1290,1801,7210,10,1177,1801,7257,10,1290,1870,7210,10,1403,1870,7257,10,1403,1801,7257,10,1290,1801,7210,10,1403,1870,7257,10,1450,1870,7370,10,1450,1801,7370,10,1403,1801,7257,10,1450,1801,7370,10,1403,1801,7483,10,1374,1780,7454,10,1408,1780,7370,10,1403,1801,7483,10,1290,1801,7530,10,1290,1780,7488,10,1374,1780,7454,10,1290,1801,7530,10,1177,1801,7483,10,1206,1780,7454,10,1290,1780,7488,10,1177,1801,7483,10,1130,1801,7370,10,1172,1780,7370,10,1206,1780,7454,10,1130,1801,7370,10,1177,1801,7257,10,1206,1780,7286,10,1172,1780,7370,10,1177,1801,7257,10,1290,1801,7210,10,1290,1780,7252,10,1206,1780,7286,10,1290,1801,7210,10,1403,1801,7257,10,1374,1780,7286,10,1290,1780,7252,10,1403,1801,7257,10,1450,1801,7370,10,1408,1780,7370,10,1374,1780,7286,10,1374,1780,7286,10,1408,1780,7370,10,1374,1780,7454,10,1290,1780,7488,10,1206,1780,7454,10,1172,1780,7370,10,1206,1780,7286,10,1290,1780,7252,10],i:[0,1,2,0,2,3,3,2,4,3,4,5,5,4,6,5,6,7,7,6,8,7,8,9,9,8,10,9,10,11,11,10,12,11,12,13,13,12,14,13,14,15,15,14,16,15,16,17,17,16,18,17,18,19,19,18,20,19,20,21,21,20,22,21,22,23,23,22,24,23,24,25,25,24,26,25,26,27,1,28,29,1,29,2,2,29,30,2,30,4,4,30,31,4,31,6,6,31,32,6,32,8,8,32,33,8,33,10,10,33,34,10,34,12,12,34,35,12,35,14,14,35,36,14,36,16,16,36,37,16,37,18,18,37,38,18,38,20,20,38,39,20,39,22,22,39,40,22,40,24,24,40,41,24,41,26,28,42,43,28,43,29,29,43,44,29,44,30,30,44,45,30,45,31,31,45,46,31,46,32,32,46,47,32,47,33,33,47,48,33,48,34,34,48,49,34,49,35,35,49,50,35,50,36,36,50,51,36,51,37,37,51,52,37,52,38,38,52,53,38,53,39,39,53,54,39,54,40,40,54,55,40,55,41,42,56,57,42,57,43,43,57,58,43,58,44,44,58,59,44,59,45,45,59,60,45,60,46,46,60,61,46,61,47,47,61,62,47,62,48,48,62,63,48,63,49,49,63,64,49,64,50,50,64,65,50,65,51,51,65,66,51,66,52,52,66,67,52,67,53,53,67,68,53,68,54,54,68,69,54,69,55,56,70,71,56,71,57,57,71,72,57,72,58,58,72,73,58,73,59,59,73,74,59,74,60,60,74,75,60,75,61,61,75,76,61,76,62,62,76,77,62,77,63,63,77,78,63,78,64,64,78,79,64,79,65,65,79,80,65,80,66,66,80,81,66,81,67,67,81,82,67,82,68,68,82,83,68,83,69,84,85,86,84,86,87,87,86,88,87,88,89,89,88,90,89,90,91,91,90,92,91,92,93,93,92,94,93,94,95,95,94,96,95,96,97,97,96,98,97,98,99,99,98,100,99,100,101,101,100,102,101,102,103,103,102,104,103,104,105,105,104,106,105,106,107,107,106,108,107,108,109,109,108,110,109,110,111,112,113,114,112,114,115,115,114,116,115,116,117,117,116,118,117,118,119,119,118,120,119,120,121,121,120,122,121,122,123,123,122,124,123,124,125,125,124,126,125,126,127,127,126,128,127,128,129,129,128,130,129,130,131,131,130,132,131,132,133,133,132,134,133,134,135,135,134,136,135,136,137,137,136,138,137,138,139,113,140,141,113,141,114,114,141,142,114,142,116,116,142,143,116,143,118,118,143,144,118,144,120,120,144,145,120,145,122,122,145,146,122,146,124,124,146,147,124,147,126,126,147,148,126,148,128,128,148,149,128,149,130,130,149,150,130,150,132,132,150,151,132,151,134,134,151,152,134,152,136,136,152,153,136,153,138,140,154,155,140,155,141,141,155,156,141,156,142,142,156,157,142,157,143,143,157,158,143,158,144,144,158,159,144,159,145,145,159,160,145,160,146,146,160,161,146,161,147,147,161,162,147,162,148,148,162,163,148,163,149,149,163,164,149,164,150,150,164,165,150,165,151,151,165,166,151,166,152,152,166,167,152,167,153,154,168,169,154,169,155,155,169,170,155,170,156,156,170,171,156,171,157,157,171,172,157,172,158,158,172,173,158,173,159,159,173,174,159,174,160,160,174,175,160,175,161,161,175,176,161,176,162,162,176,177,162,177,163,163,177,178,163,178,164,164,178,179,164,179,165,165,179,180,165,180,166,166,180,181,166,181,167,182,183,184,182,184,185,185,184,186,185,186,187,187,186,188,187,188,189,189,188,190,189,190,191,191,190,192,191,192,193,193,192,194,193,194,195,195,194,196,195,196,197,197,196,198,197,198,199,199,198,200,199,200,201,201,200,202,201,202,203,203,202,204,203,204,205,205,204,206,205,206,207,207,206,208,207,208,209,210,211,212,210,212,213,213,212,214,213,214,215,215,214,216,215,216,217,217,216,218,217,218,219,219,218,220,219,220,221,221,220,222,221,222,223,223,222,224,223,224,225,225,224,226,225,226,227,227,226,228,227,228,229,229,228,230,229,230,231,231,230,232,231,232,233,233,232,234,233,234,235,235,234,236,235,236,237],d:[238,239,240,238,240,241,242,243,244,242,244,245,246,247,248,246,248,249,250,251,252,250,252,253,254,255,256,254,256,257,258,259,260,258,260,261,262,263,264,262,264,265,266,267,268,266,268,269,270,271,272,272,273,274,274,275,276,276,277,270,270,272,274,274,276,270,278,279,280,280,281,282,282,283,284,284,285,278,278,280,282,282,284,278,286,287,288,286,288,289,290,291,292,290,292,293,294,295,296,294,296,297,298,299,300,298,300,301,302,303,304,302,304,305,306,307,308,306,308,309,310,311,312,310,312,313,314,315,316,314,316,317,318,319,320,320,321,322,322,323,324,324,325,318,318,320,322,322,324,318,326,327,328,328,329,330,330,331,332,332,333,326,326,328,330,330,332,326,334,335,336,334,336,337,338,339,340,338,340,341,342,343,344,342,344,345,346,347,348,346,348,349,350,351,352,350,352,353,354,355,356,354,356,357,358,359,360,358,360,361,362,363,364,362,364,365,366,367,368,366,368,369,370,371,372,370,372,373,374,375,376,374,376,377,378,379,380,378,380,381,382,383,384,382,384,385,386,387,388,386,388,389,390,391,392,390,392,393,394,395,396,394,396,397,398,399,400,400,401,402,402,403,404,404,405,398,398,400,402,402,404,398,406,407,408,406,408,409,410,411,412,410,412,413,414,415,416,414,416,417,418,419,420,418,420,421,422,423,424,422,424,425,426,427,428,426,428,429,430,431,432,430,432,433,434,435,436,434,436,437,438,439,440,438,440,441,442,443,444,442,444,445,446,447,448,446,448,449,450,451,452,450,452,453,454,455,456,454,456,457,458,459,460,458,460,461,462,463,464,462,464,465,466,467,468,466,468,469,470,471,472,472,473,474,474,475,476,476,477,470,470,472,474,474,476,470]},brace:{v:[1065,-560,-2905,2,2195,-560,-2905,2,2195,-560,7785,2,1065,-560,7785,2,2195,-560,-2905,2,2195,-440,-2905,2,2195,-440,7785,2,2195,-560,7785,2,2195,-440,-2905,2,1065,-440,-2905,2,1065,-440,7785,2,2195,-440,7785,2,1065,-440,-2905,2,1065,-560,-2905,2,1065,-560,7785,2,1065,-440,7785,2,1065,-440,-2905,2,2195,-440,-2905,2,2195,-560,-2905,2,1065,-560,-2905,2,1065,-560,7785,2,2195,-560,7785,2,2195,-440,7785,2,1065,-440,7785,2,1065,440,-2905,2,2195,440,-2905,2,2195,440,7785,2,1065,440,7785,2,2195,440,-2905,2,2195,560,-2905,2,2195,560,7785,2,2195,440,7785,2,2195,560,-2905,2,1065,560,-2905,2,1065,560,7785,2,2195,560,7785,2,1065,560,-2905,2,1065,440,-2905,2,1065,440,7785,2,1065,560,7785,2,1065,560,-2905,2,2195,560,-2905,2,2195,440,-2905,2,1065,440,-2905,2,1065,440,7785,2,2195,440,7785,2,2195,560,7785,2,1065,560,7785,2,1530,-445,-2900,0,1710,-445,-2900,0,1710,-445,7780,0,1530,-445,7780,0,1710,-445,-2900,0,1710,445,-2900,0,1710,445,7780,0,1710,-445,7780,0,1710,445,-2900,0,1530,445,-2900,0,1530,445,7780,0,1710,445,7780,0,1530,445,-2900,0,1530,-445,-2900,0,1530,-445,7780,0,1530,445,7780,0,1530,445,-2900,0,1710,445,-2900,0,1710,-445,-2900,0,1530,-445,-2900,0,1530,-445,7780,0,1710,-445,7780,0,1710,445,7780,0,1530,445,7780,0,2285,530,7710,1,2195,620,7710,1,2195,620,7990,1,2285,530,7990,1,2195,620,7710,1,285,620,7710,1,285,620,7990,1,2195,620,7990,1,285,620,7710,1,195,530,7710,1,195,530,7990,1,285,620,7990,1,195,530,7710,1,195,-530,7710,1,195,-530,7990,1,195,530,7990,1,195,-530,7710,1,285,-620,7710,1,285,-620,7990,1,195,-530,7990,1,285,-620,7710,1,2195,-620,7710,1,2195,-620,7990,1,285,-620,7990,1,2195,-620,7710,1,2285,-530,7710,1,2285,-530,7990,1,2195,-620,7990,1,2285,-530,7710,1,2285,530,7710,1,2285,530,7990,1,2285,-530,7990,1,2285,530,7710,1,2285,-530,7710,1,2195,-620,7710,1,285,-620,7710,1,195,-530,7710,1,195,530,7710,1,285,620,7710,1,2195,620,7710,1,2285,-530,7990,1,2285,530,7990,1,2195,620,7990,1,285,620,7990,1,195,530,7990,1,195,-530,7990,1,285,-620,7990,1,2195,-620,7990,1,435,445,7210,3,435,395,7260,3,1445,395,7260,3,1445,445,7210,3,435,395,7260,3,435,-395,7260,3,1445,-395,7260,3,1445,395,7260,3,435,-395,7260,3,435,-445,7210,3,1445,-445,7210,3,1445,-395,7260,3,435,-445,7210,3,435,-445,4890,3,1445,-445,4890,3,1445,-445,7210,3,435,-445,4890,3,435,-395,4840,3,1445,-395,4840,3,1445,-445,4890,3,435,-395,4840,3,435,395,4840,3,1445,395,4840,3,1445,-395,4840,3,435,395,4840,3,435,445,4890,3,1445,445,4890,3,1445,395,4840,3,435,445,4890,3,435,445,7210,3,1445,445,7210,3,1445,445,4890,3,435,445,7210,3,435,445,4890,3,435,395,4840,3,435,-395,4840,3,435,-445,4890,3,435,-445,7210,3,435,-395,7260,3,435,395,7260,3,1445,445,4890,3,1445,445,7210,3,1445,395,7260,3,1445,-395,7260,3,1445,-445,7210,3,1445,-445,4890,3,1445,-395,4840,3,1445,395,4840,3,-70,-180,5250,0,-70,-90,5406,0,-162,-90,5406,0,-162,-180,5250,0,-70,-90,5406,0,-70,90,5406,0,-162,90,5406,0,-162,-90,5406,0,-70,90,5406,0,-70,180,5250,0,-162,180,5250,0,-162,90,5406,0,-70,180,5250,0,-70,90,5094,0,-162,90,5094,0,-162,180,5250,0,-70,90,5094,0,-70,-90,5094,0,-162,-90,5094,0,-162,90,5094,0,-70,-90,5094,0,-70,-180,5250,0,-162,-180,5250,0,-162,-90,5094,0,-162,-180,5250,0,-162,-90,5406,0,-190,-67,5365,0,-190,-133,5250,0,-162,-90,5406,0,-162,90,5406,0,-190,67,5365,0,-190,-67,5365,0,-162,90,5406,0,-162,180,5250,0,-190,133,5250,0,-190,67,5365,0,-162,180,5250,0,-162,90,5094,0,-190,67,5135,0,-190,133,5250,0,-162,90,5094,0,-162,-90,5094,0,-190,-67,5135,0,-190,67,5135,0,-162,-90,5094,0,-162,-180,5250,0,-190,-133,5250,0,-190,-67,5135,0,-190,-67,5135,0,-190,-133,5250,0,-190,-67,5365,0,-190,67,5365,0,-190,133,5250,0,-190,67,5135,0,-70,-180,7350,0,-70,-90,7506,0,-162,-90,7506,0,-162,-180,7350,0,-70,-90,7506,0,-70,90,7506,0,-162,90,7506,0,-162,-90,7506,0,-70,90,7506,0,-70,180,7350,0,-162,180,7350,0,-162,90,7506,0,-70,180,7350,0,-70,90,7194,0,-162,90,7194,0,-162,180,7350,0,-70,90,7194,0,-70,-90,7194,0,-162,-90,7194,0,-162,90,7194,0,-70,-90,7194,0,-70,-180,7350,0,-162,-180,7350,0,-162,-90,7194,0,-162,-180,7350,0,-162,-90,7506,0,-190,-67,7465,0,-190,-133,7350,0,-162,-90,7506,0,-162,90,7506,0,-190,67,7465,0,-190,-67,7465,0,-162,90,7506,0,-162,180,7350,0,-190,133,7350,0,-190,67,7465,0,-162,180,7350,0,-162,90,7194,0,-190,67,7235,0,-190,133,7350,0,-162,90,7194,0,-162,-90,7194,0,-190,-67,7235,0,-190,67,7235,0,-162,-90,7194,0,-162,-180,7350,0,-190,-133,7350,0,-190,-67,7235,0,-190,-67,7235,0,-190,-133,7350,0,-190,-67,7465,0,-190,67,7465,0,-190,133,7350,0,-190,67,7235,0],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,64,66,67,68,69,70,68,70,71,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,106,107,108,108,109,110,110,111,104,104,106,108,108,110,104,112,113,114,114,115,116,116,117,118,118,119,112,112,114,116,116,118,112],d:[120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,154,155,156,156,157,158,158,159,152,152,154,156,156,158,152,160,161,162,162,163,164,164,165,166,166,167,160,160,162,164,164,166,160,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,208,210,211,212,213,214,212,214,215,216,217,218,218,219,220,220,221,216,218,220,216,222,223,224,222,224,225,226,227,228,226,228,229,230,231,232,230,232,233,234,235,236,234,236,237,238,239,240,238,240,241,242,243,244,242,244,245,246,247,248,246,248,249,250,251,252,250,252,253,254,255,256,254,256,257,258,259,260,258,260,261,262,263,264,262,264,265,266,267,268,266,268,269,270,271,272,272,273,274,274,275,270,272,274,270]},timber:{v:[755,480,5280,3,635,480,5400,3,635,-100,5400,3,755,-100,5280,3,635,480,5400,3,-635,480,5400,3,-635,-100,5400,3,635,-100,5400,3,-635,480,5400,3,-755,480,5280,3,-755,-100,5280,3,-635,-100,5400,3,-755,480,5280,3,-755,480,3860,3,-755,-100,3860,3,-755,-100,5280,3,-755,480,3860,3,-635,480,3740,3,-635,-100,3740,3,-755,-100,3860,3,-635,480,3740,3,635,480,3740,3,635,-100,3740,3,-635,-100,3740,3,635,480,3740,3,755,480,3860,3,755,-100,3860,3,635,-100,3740,3,755,480,3860,3,755,480,5280,3,755,-100,5280,3,755,-100,3860,3,755,-100,5280,14,635,-100,5400,14,530,-210,5290,14,650,-210,5170,14,635,-100,5400,14,-635,-100,5400,14,-530,-210,5290,14,530,-210,5290,14,-635,-100,5400,14,-755,-100,5280,14,-650,-210,5170,14,-530,-210,5290,14,-755,-100,5280,14,-755,-100,3860,14,-650,-210,3970,14,-650,-210,5170,14,-755,-100,3860,14,-635,-100,3740,14,-530,-210,3850,14,-650,-210,3970,14,-635,-100,3740,14,635,-100,3740,14,530,-210,3850,14,-530,-210,3850,14,635,-100,3740,14,755,-100,3860,14,650,-210,3970,14,530,-210,3850,14,755,-100,3860,14,755,-100,5280,14,650,-210,5170,14,650,-210,3970,14,755,480,5280,3,755,480,3860,3,635,480,3740,3,-635,480,3740,3,-755,480,3860,3,-755,480,5280,3,-635,480,5400,3,635,480,5400,3,650,-210,3970,14,650,-210,5170,14,530,-210,5290,14,-530,-210,5290,14,-650,-210,5170,14,-650,-210,3970,14,-530,-210,3850,14,530,-210,3850,14,1880,655,-2105,14,1760,775,-2105,14,1760,775,6185,14,1880,655,6185,14,1760,775,-2105,14,600,775,-2105,14,600,775,6185,14,1760,775,6185,14,600,775,-2105,14,480,655,-2105,14,480,655,6185,14,600,775,6185,14,480,655,-2105,14,480,-655,-2105,14,480,-655,6185,14,480,655,6185,14,480,-655,-2105,14,600,-775,-2105,14,600,-775,6185,14,480,-655,6185,14,600,-775,-2105,14,1760,-775,-2105,14,1760,-775,6185,14,600,-775,6185,14,1760,-775,-2105,14,1880,-655,-2105,14,1880,-655,6185,14,1760,-775,6185,14,1880,-655,-2105,14,1880,655,-2105,14,1880,655,6185,14,1880,-655,6185,14,1880,655,-2105,14,1880,-655,-2105,14,1760,-775,-2105,14,600,-775,-2105,14,480,-655,-2105,14,480,655,-2105,14,600,775,-2105,14,1760,775,-2105,14,1880,-655,6185,14,1880,655,6185,14,1760,775,6185,14,600,775,6185,14,480,655,6185,14,480,-655,6185,14,600,-775,6185,14,1760,-775,6185,14,1955,725,295,3,1835,845,295,3,1835,845,1545,3,1955,725,1545,3,1835,845,295,3,525,845,295,3,525,845,1545,3,1835,845,1545,3,525,845,295,3,405,725,295,3,405,725,1545,3,525,845,1545,3,405,725,295,3,405,-725,295,3,405,-725,1545,3,405,725,1545,3,405,-725,295,3,525,-845,295,3,525,-845,1545,3,405,-725,1545,3,525,-845,295,3,1835,-845,295,3,1835,-845,1545,3,525,-845,1545,3,1835,-845,295,3,1955,-725,295,3,1955,-725,1545,3,1835,-845,1545,3,1955,-725,295,3,1955,725,295,3,1955,725,1545,3,1955,-725,1545,3,1955,725,295,3,1955,-725,295,3,1835,-845,295,3,525,-845,295,3,405,-725,295,3,405,725,295,3,525,845,295,3,1835,845,295,3,1955,-725,1545,3,1955,725,1545,3,1835,845,1545,3,525,845,1545,3,405,725,1545,3,405,-725,1545,3,525,-845,1545,3,1835,-845,1545,3,1970,780,6150,1,1870,880,6150,1,1870,880,6370,1,1970,780,6370,1,1870,880,6150,1,490,880,6150,1,490,880,6370,1,1870,880,6370,1,490,880,6150,1,390,780,6150,1,390,780,6370,1,490,880,6370,1,390,780,6150,1,390,-780,6150,1,390,-780,6370,1,390,780,6370,1,390,-780,6150,1,490,-880,6150,1,490,-880,6370,1,390,-780,6370,1,490,-880,6150,1,1870,-880,6150,1,1870,-880,6370,1,490,-880,6370,1,1870,-880,6150,1,1970,-780,6150,1,1970,-780,6370,1,1870,-880,6370,1,1970,-780,6150,1,1970,780,6150,1,1970,780,6370,1,1970,-780,6370,1,1970,780,6150,1,1970,-780,6150,1,1870,-880,6150,1,490,-880,6150,1,390,-780,6150,1,390,780,6150,1,490,880,6150,1,1870,880,6150,1,1970,-780,6370,1,1970,780,6370,1,1870,880,6370,1,490,880,6370,1,390,780,6370,1,390,-780,6370,1,490,-880,6370,1,1870,-880,6370,1,-780,-170,4600,1,-780,-85,4747,1,-872,-85,4747,1,-872,-170,4600,1,-780,-85,4747,1,-780,85,4747,1,-872,85,4747,1,-872,-85,4747,1,-780,85,4747,1,-780,170,4600,1,-872,170,4600,1,-872,85,4747,1,-780,170,4600,1,-780,85,4453,1,-872,85,4453,1,-872,170,4600,1,-780,85,4453,1,-780,-85,4453,1,-872,-85,4453,1,-872,85,4453,1,-780,-85,4453,1,-780,-170,4600,1,-872,-170,4600,1,-872,-85,4453,1,-872,-170,4600,1,-872,-85,4747,1,-900,-63,4709,1,-900,-126,4600,1,-872,-85,4747,1,-872,85,4747,1,-900,63,4709,1,-900,-63,4709,1,-872,85,4747,1,-872,170,4600,1,-900,126,4600,1,-900,63,4709,1,-872,170,4600,1,-872,85,4453,1,-900,63,4491,1,-900,126,4600,1,-872,85,4453,1,-872,-85,4453,1,-900,-63,4491,1,-900,63,4491,1,-872,-85,4453,1,-872,-170,4600,1,-900,-126,4600,1,-900,-63,4491,1,-900,-63,4491,1,-900,-126,4600,1,-900,-63,4709,1,-900,63,4709,1,-900,126,4600,1,-900,63,4491,1],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64,72,73,74,74,75,76,76,77,78,78,79,72,72,74,76,76,78,72,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,114,115,116,116,117,118,118,119,112,112,114,116,116,118,112,120,121,122,122,123,124,124,125,126,126,127,120,120,122,124,124,126,120,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,210,211,212,212,213,214,214,215,208,208,210,212,212,214,208,216,217,218,218,219,220,220,221,222,222,223,216,216,218,220,220,222,216],d:[128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,162,163,164,164,165,166,166,167,160,160,162,164,164,166,160,168,169,170,170,171,172,172,173,174,174,175,168,168,170,172,172,174,168,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,274,275,276,276,277,272,274,276,272]},drain:{v:[1425,2630,-120,11,1215,2840,-120,11,1215,2840,90,11,1425,2630,90,11,1215,2840,-120,11,-1215,2840,-120,11,-1215,2840,90,11,1215,2840,90,11,-1215,2840,-120,11,-1425,2630,-120,11,-1425,2630,90,11,-1215,2840,90,11,-1425,2630,-120,11,-1425,-2630,-120,11,-1425,-2630,90,11,-1425,2630,90,11,-1425,-2630,-120,11,-1215,-2840,-120,11,-1215,-2840,90,11,-1425,-2630,90,11,-1215,-2840,-120,11,1215,-2840,-120,11,1215,-2840,90,11,-1215,-2840,90,11,1215,-2840,-120,11,1425,-2630,-120,11,1425,-2630,90,11,1215,-2840,90,11,1425,-2630,-120,11,1425,2630,-120,11,1425,2630,90,11,1425,-2630,90,11,1425,2630,90,13,1215,2840,90,13,1195,2765,130,13,1365,2595,130,13,1215,2840,90,13,-1215,2840,90,13,-1195,2765,130,13,1195,2765,130,13,-1215,2840,90,13,-1425,2630,90,13,-1365,2595,130,13,-1195,2765,130,13,-1425,2630,90,13,-1425,-2630,90,13,-1365,-2595,130,13,-1365,2595,130,13,-1425,-2630,90,13,-1215,-2840,90,13,-1195,-2765,130,13,-1365,-2595,130,13,-1215,-2840,90,13,1215,-2840,90,13,1195,-2765,130,13,-1195,-2765,130,13,1215,-2840,90,13,1425,-2630,90,13,1365,-2595,130,13,1195,-2765,130,13,1425,-2630,90,13,1425,2630,90,13,1365,2595,130,13,1365,-2595,130,13,1365,-2595,130,13,1365,2595,130,13,1195,2765,130,13,-1195,2765,130,13,-1365,2595,130,13,-1365,-2595,130,13,-1195,-2765,130,13,1195,-2765,130,13,1190,2455,120,12,1050,2595,120,12,1050,2595,160,12,1190,2455,160,12,1050,2595,120,12,-1050,2595,120,12,-1050,2595,160,12,1050,2595,160,12,-1050,2595,120,12,-1190,2455,120,12,-1190,2455,160,12,-1050,2595,160,12,-1190,2455,120,12,-1190,-2455,120,12,-1190,-2455,160,12,-1190,2455,160,12,-1190,-2455,120,12,-1050,-2595,120,12,-1050,-2595,160,12,-1190,-2455,160,12,-1050,-2595,120,12,1050,-2595,120,12,1050,-2595,160,12,-1050,-2595,160,12,1050,-2595,120,12,1190,-2455,120,12,1190,-2455,160,12,1050,-2595,160,12,1190,-2455,120,12,1190,2455,120,12,1190,2455,160,12,1190,-2455,160,12,1190,-2455,160,12,1190,2455,160,12,1050,2595,160,12,-1050,2595,160,12,-1190,2455,160,12,-1190,-2455,160,12,-1050,-2595,160,12,1050,-2595,160,12,1210,-2175,140,11,1170,-2135,140,11,1160,-2135,190,11,1200,-2175,190,11,1170,-2135,140,11,-1170,-2135,140,11,-1160,-2135,190,11,1160,-2135,190,11,-1170,-2135,140,11,-1210,-2175,140,11,-1200,-2175,190,11,-1160,-2135,190,11,-1210,-2175,140,11,-1210,-2385,140,11,-1200,-2385,190,11,-1200,-2175,190,11,-1210,-2385,140,11,-1170,-2425,140,11,-1160,-2425,190,11,-1200,-2385,190,11,-1170,-2425,140,11,1170,-2425,140,11,1160,-2425,190,11,-1160,-2425,190,11,1170,-2425,140,11,1210,-2385,140,11,1200,-2385,190,11,1160,-2425,190,11,1210,-2385,140,11,1210,-2175,140,11,1200,-2175,190,11,1200,-2385,190,11,1200,-2175,190,13,1160,-2135,190,13,1105,-2165,210,13,1145,-2205,210,13,1160,-2135,190,13,-1160,-2135,190,13,-1105,-2165,210,13,1105,-2165,210,13,-1160,-2135,190,13,-1200,-2175,190,13,-1145,-2205,210,13,-1105,-2165,210,13,-1200,-2175,190,13,-1200,-2385,190,13,-1145,-2355,210,13,-1145,-2205,210,13,-1200,-2385,190,13,-1160,-2425,190,13,-1105,-2395,210,13,-1145,-2355,210,13,-1160,-2425,190,13,1160,-2425,190,13,1105,-2395,210,13,-1105,-2395,210,13,1160,-2425,190,13,1200,-2385,190,13,1145,-2355,210,13,1105,-2395,210,13,1200,-2385,190,13,1200,-2175,190,13,1145,-2205,210,13,1145,-2355,210,13,1145,-2355,210,11,1145,-2205,210,11,1105,-2165,210,11,-1105,-2165,210,11,-1145,-2205,210,11,-1145,-2355,210,11,-1105,-2395,210,11,1105,-2395,210,11,1210,-1605,140,11,1170,-1565,140,11,1160,-1565,190,11,1200,-1605,190,11,1170,-1565,140,11,-1170,-1565,140,11,-1160,-1565,190,11,1160,-1565,190,11,-1170,-1565,140,11,-1210,-1605,140,11,-1200,-1605,190,11,-1160,-1565,190,11,-1210,-1605,140,11,-1210,-1815,140,11,-1200,-1815,190,11,-1200,-1605,190,11,-1210,-1815,140,11,-1170,-1855,140,11,-1160,-1855,190,11,-1200,-1815,190,11,-1170,-1855,140,11,1170,-1855,140,11,1160,-1855,190,11,-1160,-1855,190,11,1170,-1855,140,11,1210,-1815,140,11,1200,-1815,190,11,1160,-1855,190,11,1210,-1815,140,11,1210,-1605,140,11,1200,-1605,190,11,1200,-1815,190,11,1200,-1605,190,13,1160,-1565,190,13,1105,-1595,210,13,1145,-1635,210,13,1160,-1565,190,13,-1160,-1565,190,13,-1105,-1595,210,13,1105,-1595,210,13,-1160,-1565,190,13,-1200,-1605,190,13,-1145,-1635,210,13,-1105,-1595,210,13,-1200,-1605,190,13,-1200,-1815,190,13,-1145,-1785,210,13,-1145,-1635,210,13,-1200,-1815,190,13,-1160,-1855,190,13,-1105,-1825,210,13,-1145,-1785,210,13,-1160,-1855,190,13,1160,-1855,190,13,1105,-1825,210,13,-1105,-1825,210,13,1160,-1855,190,13,1200,-1815,190,13,1145,-1785,210,13,1105,-1825,210,13,1200,-1815,190,13,1200,-1605,190,13,1145,-1635,210,13,1145,-1785,210,13,1145,-1785,210,11,1145,-1635,210,11,1105,-1595,210,11,-1105,-1595,210,11,-1145,-1635,210,11,-1145,-1785,210,11,-1105,-1825,210,11,1105,-1825,210,11,1210,-1035,140,11,1170,-995,140,11,1160,-995,190,11,1200,-1035,190,11,1170,-995,140,11,-1170,-995,140,11,-1160,-995,190,11,1160,-995,190,11,-1170,-995,140,11,-1210,-1035,140,11,-1200,-1035,190,11,-1160,-995,190,11,-1210,-1035,140,11,-1210,-1245,140,11,-1200,-1245,190,11,-1200,-1035,190,11,-1210,-1245,140,11,-1170,-1285,140,11,-1160,-1285,190,11,-1200,-1245,190,11,-1170,-1285,140,11,1170,-1285,140,11,1160,-1285,190,11,-1160,-1285,190,11,1170,-1285,140,11,1210,-1245,140,11,1200,-1245,190,11,1160,-1285,190,11,1210,-1245,140,11,1210,-1035,140,11,1200,-1035,190,11,1200,-1245,190,11,1200,-1035,190,13,1160,-995,190,13,1105,-1025,210,13,1145,-1065,210,13,1160,-995,190,13,-1160,-995,190,13,-1105,-1025,210,13,1105,-1025,210,13,-1160,-995,190,13,-1200,-1035,190,13,-1145,-1065,210,13,-1105,-1025,210,13,-1200,-1035,190,13,-1200,-1245,190,13,-1145,-1215,210,13,-1145,-1065,210,13,-1200,-1245,190,13,-1160,-1285,190,13,-1105,-1255,210,13,-1145,-1215,210,13,-1160,-1285,190,13,1160,-1285,190,13,1105,-1255,210,13,-1105,-1255,210,13,1160,-1285,190,13,1200,-1245,190,13,1145,-1215,210,13,1105,-1255,210,13,1200,-1245,190,13,1200,-1035,190,13,1145,-1065,210,13,1145,-1215,210,13,1145,-1215,210,11,1145,-1065,210,11,1105,-1025,210,11,-1105,-1025,210,11,-1145,-1065,210,11,-1145,-1215,210,11,-1105,-1255,210,11,1105,-1255,210,11,1210,-465,140,11,1170,-425,140,11,1160,-425,190,11,1200,-465,190,11,1170,-425,140,11,-1170,-425,140,11,-1160,-425,190,11,1160,-425,190,11,-1170,-425,140,11,-1210,-465,140,11,-1200,-465,190,11,-1160,-425,190,11,-1210,-465,140,11,-1210,-675,140,11,-1200,-675,190,11,-1200,-465,190,11,-1210,-675,140,11,-1170,-715,140,11,-1160,-715,190,11,-1200,-675,190,11,-1170,-715,140,11,1170,-715,140,11,1160,-715,190,11,-1160,-715,190,11,1170,-715,140,11,1210,-675,140,11,1200,-675,190,11,1160,-715,190,11,1210,-675,140,11,1210,-465,140,11,1200,-465,190,11,1200,-675,190,11,1200,-465,190,13,1160,-425,190,13,1105,-455,210,13,1145,-495,210,13,1160,-425,190,13,-1160,-425,190,13,-1105,-455,210,13,1105,-455,210,13,-1160,-425,190,13,-1200,-465,190,13,-1145,-495,210,13,-1105,-455,210,13,-1200,-465,190,13,-1200,-675,190,13,-1145,-645,210,13,-1145,-495,210,13,-1200,-675,190,13,-1160,-715,190,13,-1105,-685,210,13,-1145,-645,210,13,-1160,-715,190,13,1160,-715,190,13,1105,-685,210,13,-1105,-685,210,13,1160,-715,190,13,1200,-675,190,13,1145,-645,210,13,1105,-685,210,13,1200,-675,190,13,1200,-465,190,13,1145,-495,210,13,1145,-645,210,13,1145,-645,210,11,1145,-495,210,11,1105,-455,210,11,-1105,-455,210,11,-1145,-495,210,11,-1145,-645,210,11,-1105,-685,210,11,1105,-685,210,11,1210,105,140,11,1170,145,140,11,1160,145,190,11,1200,105,190,11,1170,145,140,11,-1170,145,140,11,-1160,145,190,11,1160,145,190,11,-1170,145,140,11,-1210,105,140,11,-1200,105,190,11,-1160,145,190,11,-1210,105,140,11,-1210,-105,140,11,-1200,-105,190,11,-1200,105,190,11,-1210,-105,140,11,-1170,-145,140,11,-1160,-145,190,11,-1200,-105,190,11,-1170,-145,140,11,1170,-145,140,11,1160,-145,190,11,-1160,-145,190,11,1170,-145,140,11,1210,-105,140,11,1200,-105,190,11,1160,-145,190,11,1210,-105,140,11,1210,105,140,11,1200,105,190,11,1200,-105,190,11,1200,105,190,13,1160,145,190,13,1105,115,210,13,1145,75,210,13,1160,145,190,13,-1160,145,190,13,-1105,115,210,13,1105,115,210,13,-1160,145,190,13,-1200,105,190,13,-1145,75,210,13,-1105,115,210,13,-1200,105,190,13,-1200,-105,190,13,-1145,-75,210,13,-1145,75,210,13,-1200,-105,190,13,-1160,-145,190,13,-1105,-115,210,13,-1145,-75,210,13,-1160,-145,190,13,1160,-145,190,13,1105,-115,210,13,-1105,-115,210,13,1160,-145,190,13,1200,-105,190,13,1145,-75,210,13,1105,-115,210,13,1200,-105,190,13,1200,105,190,13,1145,75,210,13,1145,-75,210,13,1145,-75,210,11,1145,75,210,11,1105,115,210,11,-1105,115,210,11,-1145,75,210,11,-1145,-75,210,11,-1105,-115,210,11,1105,-115,210,11,1210,675,140,11,1170,715,140,11,1160,715,190,11,1200,675,190,11,1170,715,140,11,-1170,715,140,11,-1160,715,190,11,1160,715,190,11,-1170,715,140,11,-1210,675,140,11,-1200,675,190,11,-1160,715,190,11,-1210,675,140,11,-1210,465,140,11,-1200,465,190,11,-1200,675,190,11,-1210,465,140,11,-1170,425,140,11,-1160,425,190,11,-1200,465,190,11,-1170,425,140,11,1170,425,140,11,1160,425,190,11,-1160,425,190,11,1170,425,140,11,1210,465,140,11,1200,465,190,11,1160,425,190,11,1210,465,140,11,1210,675,140,11,1200,675,190,11,1200,465,190,11,1200,675,190,13,1160,715,190,13,1105,685,210,13,1145,645,210,13,1160,715,190,13,-1160,715,190,13,-1105,685,210,13,1105,685,210,13,-1160,715,190,13,-1200,675,190,13,-1145,645,210,13,-1105,685,210,13,-1200,675,190,13,-1200,465,190,13,-1145,495,210,13,-1145,645,210,13,-1200,465,190,13,-1160,425,190,13,-1105,455,210,13,-1145,495,210,13,-1160,425,190,13,1160,425,190,13,1105,455,210,13,-1105,455,210,13,1160,425,190,13,1200,465,190,13,1145,495,210,13,1105,455,210,13,1200,465,190,13,1200,675,190,13,1145,645,210,13,1145,495,210,13,1145,495,210,11,1145,645,210,11,1105,685,210,11,-1105,685,210,11,-1145,645,210,11,-1145,495,210,11,-1105,455,210,11,1105,455,210,11,1210,1245,140,11,1170,1285,140,11,1160,1285,190,11,1200,1245,190,11,1170,1285,140,11,-1170,1285,140,11,-1160,1285,190,11,1160,1285,190,11,-1170,1285,140,11,-1210,1245,140,11,-1200,1245,190,11,-1160,1285,190,11,-1210,1245,140,11,-1210,1035,140,11,-1200,1035,190,11,-1200,1245,190,11,-1210,1035,140,11,-1170,995,140,11,-1160,995,190,11,-1200,1035,190,11,-1170,995,140,11,1170,995,140,11,1160,995,190,11,-1160,995,190,11,1170,995,140,11,1210,1035,140,11,1200,1035,190,11,1160,995,190,11,1210,1035,140,11,1210,1245,140,11,1200,1245,190,11,1200,1035,190,11,1200,1245,190,13,1160,1285,190,13,1105,1255,210,13,1145,1215,210,13,1160,1285,190,13,-1160,1285,190,13,-1105,1255,210,13,1105,1255,210,13,-1160,1285,190,13,-1200,1245,190,13,-1145,1215,210,13,-1105,1255,210,13,-1200,1245,190,13,-1200,1035,190,13,-1145,1065,210,13,-1145,1215,210,13,-1200,1035,190,13,-1160,995,190,13,-1105,1025,210,13,-1145,1065,210,13,-1160,995,190,13,1160,995,190,13,1105,1025,210,13,-1105,1025,210,13,1160,995,190,13,1200,1035,190,13,1145,1065,210,13,1105,1025,210,13,1200,1035,190,13,1200,1245,190,13,1145,1215,210,13,1145,1065,210,13,1145,1065,210,11,1145,1215,210,11,1105,1255,210,11,-1105,1255,210,11,-1145,1215,210,11,-1145,1065,210,11,-1105,1025,210,11,1105,1025,210,11,1210,1815,140,11,1170,1855,140,11,1160,1855,190,11,1200,1815,190,11,1170,1855,140,11,-1170,1855,140,11,-1160,1855,190,11,1160,1855,190,11,-1170,1855,140,11,-1210,1815,140,11,-1200,1815,190,11,-1160,1855,190,11,-1210,1815,140,11,-1210,1605,140,11,-1200,1605,190,11,-1200,1815,190,11,-1210,1605,140,11,-1170,1565,140,11,-1160,1565,190,11,-1200,1605,190,11,-1170,1565,140,11,1170,1565,140,11,1160,1565,190,11,-1160,1565,190,11,1170,1565,140,11,1210,1605,140,11,1200,1605,190,11,1160,1565,190,11,1210,1605,140,11,1210,1815,140,11,1200,1815,190,11,1200,1605,190,11,1200,1815,190,13,1160,1855,190,13,1105,1825,210,13,1145,1785,210,13,1160,1855,190,13,-1160,1855,190,13,-1105,1825,210,13,1105,1825,210,13,-1160,1855,190,13,-1200,1815,190,13,-1145,1785,210,13,-1105,1825,210,13,-1200,1815,190,13,-1200,1605,190,13,-1145,1635,210,13,-1145,1785,210,13,-1200,1605,190,13,-1160,1565,190,13,-1105,1595,210,13,-1145,1635,210,13,-1160,1565,190,13,1160,1565,190,13,1105,1595,210,13,-1105,1595,210,13,1160,1565,190,13,1200,1605,190,13,1145,1635,210,13,1105,1595,210,13,1200,1605,190,13,1200,1815,190,13,1145,1785,210,13,1145,1635,210,13,1145,1635,210,11,1145,1785,210,11,1105,1825,210,11,-1105,1825,210,11,-1145,1785,210,11,-1145,1635,210,11,-1105,1595,210,11,1105,1595,210,11,1210,2385,140,11,1170,2425,140,11,1160,2425,190,11,1200,2385,190,11,1170,2425,140,11,-1170,2425,140,11,-1160,2425,190,11,1160,2425,190,11,-1170,2425,140,11,-1210,2385,140,11,-1200,2385,190,11,-1160,2425,190,11,-1210,2385,140,11,-1210,2175,140,11,-1200,2175,190,11,-1200,2385,190,11,-1210,2175,140,11,-1170,2135,140,11,-1160,2135,190,11,-1200,2175,190,11,-1170,2135,140,11,1170,2135,140,11,1160,2135,190,11,-1160,2135,190,11,1170,2135,140,11,1210,2175,140,11,1200,2175,190,11,1160,2135,190,11,1210,2175,140,11,1210,2385,140,11,1200,2385,190,11,1200,2175,190,11,1200,2385,190,13,1160,2425,190,13,1105,2395,210,13,1145,2355,210,13,1160,2425,190,13,-1160,2425,190,13,-1105,2395,210,13,1105,2395,210,13,-1160,2425,190,13,-1200,2385,190,13,-1145,2355,210,13,-1105,2395,210,13,-1200,2385,190,13,-1200,2175,190,13,-1145,2205,210,13,-1145,2355,210,13,-1200,2175,190,13,-1160,2135,190,13,-1105,2165,210,13,-1145,2205,210,13,-1160,2135,190,13,1160,2135,190,13,1105,2165,210,13,-1105,2165,210,13,1160,2135,190,13,1200,2175,190,13,1145,2205,210,13,1105,2165,210,13,1200,2175,190,13,1200,2385,190,13,1145,2355,210,13,1145,2205,210,13,1145,2205,210,11,1145,2355,210,11,1105,2395,210,11,-1105,2395,210,11,-1145,2355,210,11,-1145,2205,210,11,-1105,2165,210,11,1105,2165,210,11,-110,-2600,135,11,110,-2600,135,11,110,-2600,205,11,-110,-2600,205,11,110,-2600,135,11,110,2600,135,11,110,2600,205,11,110,-2600,205,11,110,2600,135,11,-110,2600,135,11,-110,2600,205,11,110,2600,205,11,-110,2600,135,11,-110,-2600,135,11,-110,-2600,205,11,-110,2600,205,11,-110,-2600,205,11,110,-2600,205,11,110,2600,205,11,-110,2600,205,11,-1190,-2240,130,2,-1230,-2171,130,2,-1230,-2171,153,2,-1190,-2240,153,2,-1230,-2171,130,2,-1310,-2171,130,2,-1310,-2171,153,2,-1230,-2171,153,2,-1310,-2171,130,2,-1350,-2240,130,2,-1350,-2240,153,2,-1310,-2171,153,2,-1350,-2240,130,2,-1310,-2309,130,2,-1310,-2309,153,2,-1350,-2240,153,2,-1310,-2309,130,2,-1230,-2309,130,2,-1230,-2309,153,2,-1310,-2309,153,2,-1230,-2309,130,2,-1190,-2240,130,2,-1190,-2240,153,2,-1230,-2309,153,2,-1190,-2240,153,2,-1230,-2171,153,2,-1240,-2189,160,2,-1211,-2240,160,2,-1230,-2171,153,2,-1310,-2171,153,2,-1300,-2189,160,2,-1240,-2189,160,2,-1310,-2171,153,2,-1350,-2240,153,2,-1329,-2240,160,2,-1300,-2189,160,2,-1350,-2240,153,2,-1310,-2309,153,2,-1300,-2291,160,2,-1329,-2240,160,2,-1310,-2309,153,2,-1230,-2309,153,2,-1240,-2291,160,2,-1300,-2291,160,2,-1230,-2309,153,2,-1190,-2240,153,2,-1211,-2240,160,2,-1240,-2291,160,2,-1240,-2291,160,2,-1211,-2240,160,2,-1240,-2189,160,2,-1300,-2189,160,2,-1329,-2240,160,2,-1300,-2291,160,2,1350,2240,130,2,1310,2309,130,2,1310,2309,153,2,1350,2240,153,2,1310,2309,130,2,1230,2309,130,2,1230,2309,153,2,1310,2309,153,2,1230,2309,130,2,1190,2240,130,2,1190,2240,153,2,1230,2309,153,2,1190,2240,130,2,1230,2171,130,2,1230,2171,153,2,1190,2240,153,2,1230,2171,130,2,1310,2171,130,2,1310,2171,153,2,1230,2171,153,2,1310,2171,130,2,1350,2240,130,2,1350,2240,153,2,1310,2171,153,2,1350,2240,153,2,1310,2309,153,2,1300,2291,160,2,1329,2240,160,2,1310,2309,153,2,1230,2309,153,2,1240,2291,160,2,1300,2291,160,2,1230,2309,153,2,1190,2240,153,2,1211,2240,160,2,1240,2291,160,2,1190,2240,153,2,1230,2171,153,2,1240,2189,160,2,1211,2240,160,2,1230,2171,153,2,1310,2171,153,2,1300,2189,160,2,1240,2189,160,2,1310,2171,153,2,1350,2240,153,2,1329,2240,160,2,1300,2189,160,2,1300,2189,160,2,1329,2240,160,2,1300,2291,160,2,1240,2291,160,2,1211,2240,160,2,1240,2189,160,2],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64],d:[72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,106,107,108,108,109,110,110,111,104,104,106,108,108,110,104,112,113,114,112,114,115,116,117,118,116,118,119,120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,178,179,180,180,181,182,182,183,176,176,178,180,180,182,176,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,208,210,211,212,213,214,212,214,215,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,250,251,252,252,253,254,254,255,248,248,250,252,252,254,248,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,272,274,275,276,277,278,276,278,279,280,281,282,280,282,283,284,285,286,284,286,287,288,289,290,288,290,291,292,293,294,292,294,295,296,297,298,296,298,299,300,301,302,300,302,303,304,305,306,304,306,307,308,309,310,308,310,311,312,313,314,312,314,315,316,317,318,316,318,319,320,321,322,322,323,324,324,325,326,326,327,320,320,322,324,324,326,320,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,352,354,355,356,357,358,356,358,359,360,361,362,360,362,363,364,365,366,364,366,367,368,369,370,368,370,371,372,373,374,372,374,375,376,377,378,376,378,379,380,381,382,380,382,383,384,385,386,384,386,387,388,389,390,388,390,391,392,393,394,394,395,396,396,397,398,398,399,392,392,394,396,396,398,392,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,424,426,427,428,429,430,428,430,431,432,433,434,432,434,435,436,437,438,436,438,439,440,441,442,440,442,443,444,445,446,444,446,447,448,449,450,448,450,451,452,453,454,452,454,455,456,457,458,456,458,459,460,461,462,460,462,463,464,465,466,466,467,468,468,469,470,470,471,464,464,466,468,468,470,464,472,473,474,472,474,475,476,477,478,476,478,479,480,481,482,480,482,483,484,485,486,484,486,487,488,489,490,488,490,491,492,493,494,492,494,495,496,497,498,496,498,499,500,501,502,500,502,503,504,505,506,504,506,507,508,509,510,508,510,511,512,513,514,512,514,515,516,517,518,516,518,519,520,521,522,520,522,523,524,525,526,524,526,527,528,529,530,528,530,531,532,533,534,532,534,535,536,537,538,538,539,540,540,541,542,542,543,536,536,538,540,540,542,536,544,545,546,544,546,547,548,549,550,548,550,551,552,553,554,552,554,555,556,557,558,556,558,559,560,561,562,560,562,563,564,565,566,564,566,567,568,569,570,568,570,571,572,573,574,572,574,575,576,577,578,576,578,579,580,581,582,580,582,583,584,585,586,584,586,587,588,589,590,588,590,591,592,593,594,592,594,595,596,597,598,596,598,599,600,601,602,600,602,603,604,605,606,604,606,607,608,609,610,610,611,612,612,613,614,614,615,608,608,610,612,612,614,608,616,617,618,616,618,619,620,621,622,620,622,623,624,625,626,624,626,627,628,629,630,628,630,631,632,633,634,632,634,635,636,637,638,636,638,639,640,641,642,640,642,643,644,645,646,644,646,647,648,649,650,648,650,651,652,653,654,652,654,655,656,657,658,656,658,659,660,661,662,660,662,663,664,665,666,664,666,667,668,669,670,668,670,671,672,673,674,672,674,675,676,677,678,676,678,679,680,681,682,682,683,684,684,685,686,686,687,680,680,682,684,684,686,680,688,689,690,688,690,691,692,693,694,692,694,695,696,697,698,696,698,699,700,701,702,700,702,703,704,705,706,704,706,707,708,709,710,708,710,711,712,713,714,712,714,715,716,717,718,716,718,719,720,721,722,720,722,723,724,725,726,724,726,727,728,729,730,728,730,731,732,733,734,732,734,735,736,737,738,736,738,739,740,741,742,740,742,743,744,745,746,744,746,747,748,749,750,748,750,751,752,753,754,754,755,756,756,757,758,758,759,752,752,754,756,756,758,752,760,761,762,760,762,763,764,765,766,764,766,767,768,769,770,768,770,771,772,773,774,772,774,775,776,777,778,776,778,779,780,781,782,780,782,783,784,785,786,784,786,787,788,789,790,788,790,791,792,793,794,792,794,795,796,797,798,796,798,799,800,801,802,800,802,803,804,805,806,804,806,807,808,809,810,808,810,811,812,813,814,812,814,815,816,817,818,816,818,819,820,821,822,820,822,823,824,825,826,824,826,827,828,829,830,830,831,832,832,833,828,830,832,828,834,835,836,834,836,837,838,839,840,838,840,841,842,843,844,842,844,845,846,847,848,846,848,849,850,851,852,850,852,853,854,855,856,854,856,857,858,859,860,858,860,861,862,863,864,862,864,865,866,867,868,866,868,869,870,871,872,870,872,873,874,875,876,874,876,877,878,879,880,878,880,881,882,883,884,884,885,886,886,887,882,884,886,882]},button:{v:[685,385,-30,4,525,545,-30,4,525,545,60,4,685,385,60,4,525,545,-30,4,-525,545,-30,4,-525,545,60,4,525,545,60,4,-525,545,-30,4,-685,385,-30,4,-685,385,60,4,-525,545,60,4,-685,385,-30,4,-685,-385,-30,4,-685,-385,60,4,-685,385,60,4,-685,-385,-30,4,-525,-545,-30,4,-525,-545,60,4,-685,-385,60,4,-525,-545,-30,4,525,-545,-30,4,525,-545,60,4,-525,-545,60,4,525,-545,-30,4,685,-385,-30,4,685,-385,60,4,525,-545,60,4,685,-385,-30,4,685,385,-30,4,685,385,60,4,685,-385,60,4,685,385,60,15,525,545,60,15,425,320,180,15,565,180,180,15,525,545,60,15,-525,545,60,15,-425,320,180,15,425,320,180,15,-525,545,60,15,-685,385,60,15,-565,180,180,15,-425,320,180,15,-685,385,60,15,-685,-385,60,15,-565,-180,180,15,-565,180,180,15,-685,-385,60,15,-525,-545,60,15,-425,-320,180,15,-565,-180,180,15,-525,-545,60,15,525,-545,60,15,425,-320,180,15,-425,-320,180,15,525,-545,60,15,685,-385,60,15,565,-180,180,15,425,-320,180,15,685,-385,60,15,685,385,60,15,565,180,180,15,565,-180,180,15,565,-180,180,15,565,180,180,15,425,320,180,15,-425,320,180,15,-565,180,180,15,-565,-180,180,15,-425,-320,180,15,425,-320,180,15,335,-365,155,8,305,-365,185,8,305,-455,185,8,335,-455,155,8,305,-365,185,8,-305,-365,185,8,-305,-455,185,8,305,-455,185,8,-305,-365,185,8,-335,-365,155,8,-335,-455,155,8,-305,-455,185,8,-335,-365,155,8,-335,-365,125,8,-335,-455,125,8,-335,-455,155,8,-335,-365,125,8,-305,-365,95,8,-305,-455,95,8,-335,-455,125,8,-305,-365,95,8,305,-365,95,8,305,-455,95,8,-305,-455,95,8,305,-365,95,8,335,-365,125,8,335,-455,125,8,305,-455,95,8,335,-365,125,8,335,-365,155,8,335,-455,155,8,335,-455,125,8,335,-365,155,8,335,-365,125,8,305,-365,95,8,-305,-365,95,8,-335,-365,125,8,-335,-365,155,8,-305,-365,185,8,305,-365,185,8,335,-455,125,8,335,-455,155,8,305,-455,185,8,-305,-455,185,8,-335,-455,155,8,-335,-455,125,8,-305,-455,95,8,305,-455,95,8,335,455,155,8,305,455,185,8,305,365,185,8,335,365,155,8,305,455,185,8,-305,455,185,8,-305,365,185,8,305,365,185,8,-305,455,185,8,-335,455,155,8,-335,365,155,8,-305,365,185,8,-335,455,155,8,-335,455,125,8,-335,365,125,8,-335,365,155,8,-335,455,125,8,-305,455,95,8,-305,365,95,8,-335,365,125,8,-305,455,95,8,305,455,95,8,305,365,95,8,-305,365,95,8,305,455,95,8,335,455,125,8,335,365,125,8,305,365,95,8,335,455,125,8,335,455,155,8,335,365,155,8,335,365,125,8,335,455,155,8,335,455,125,8,305,455,95,8,-305,455,95,8,-335,455,125,8,-335,455,155,8,-305,455,185,8,305,455,185,8,335,365,125,8,335,365,155,8,305,365,185,8,-305,365,185,8,-335,365,155,8,-335,365,125,8,-305,365,95,8,305,365,95,8,-415,285,150,1,-445,315,150,1,-445,315,230,1,-415,285,230,1,-445,315,150,1,-495,315,150,1,-495,315,230,1,-445,315,230,1,-495,315,150,1,-525,285,150,1,-525,285,230,1,-495,315,230,1,-525,285,150,1,-525,-285,150,1,-525,-285,230,1,-525,285,230,1,-525,-285,150,1,-495,-315,150,1,-495,-315,230,1,-525,-285,230,1,-495,-315,150,1,-445,-315,150,1,-445,-315,230,1,-495,-315,230,1,-445,-315,150,1,-415,-285,150,1,-415,-285,230,1,-445,-315,230,1,-415,-285,150,1,-415,285,150,1,-415,285,230,1,-415,-285,230,1,-415,285,150,1,-415,-285,150,1,-445,-315,150,1,-495,-315,150,1,-525,-285,150,1,-525,285,150,1,-495,315,150,1,-445,315,150,1,-415,-285,230,1,-415,285,230,1,-445,315,230,1,-495,315,230,1,-525,285,230,1,-525,-285,230,1,-495,-315,230,1,-445,-315,230,1,525,285,150,1,495,315,150,1,495,315,230,1,525,285,230,1,495,315,150,1,445,315,150,1,445,315,230,1,495,315,230,1,445,315,150,1,415,285,150,1,415,285,230,1,445,315,230,1,415,285,150,1,415,-285,150,1,415,-285,230,1,415,285,230,1,415,-285,150,1,445,-315,150,1,445,-315,230,1,415,-285,230,1,445,-315,150,1,495,-315,150,1,495,-315,230,1,445,-315,230,1,495,-315,150,1,525,-285,150,1,525,-285,230,1,495,-315,230,1,525,-285,150,1,525,285,150,1,525,285,230,1,525,-285,230,1,525,285,150,1,525,-285,150,1,495,-315,150,1,445,-315,150,1,415,-285,150,1,415,285,150,1,445,315,150,1,495,315,150,1,525,-285,230,1,525,285,230,1,495,315,230,1,445,315,230,1,415,285,230,1,415,-285,230,1,445,-315,230,1,495,-315,230,1],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,106,107,108,108,109,110,110,111,104,104,106,108,108,110,104,112,113,114,114,115,116,116,117,118,118,119,112,112,114,116,116,118,112],d:[120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,154,155,156,156,157,158,158,159,152,152,154,156,156,158,152,160,161,162,162,163,164,164,165,166,166,167,160,160,162,164,164,166,160,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,202,203,204,204,205,206,206,207,200,200,202,204,204,206,200,208,209,210,210,211,212,212,213,214,214,215,208,208,210,212,212,214,208,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,250,251,252,252,253,254,254,255,248,248,250,252,252,254,248,256,257,258,258,259,260,260,261,262,262,263,256,256,258,260,260,262,256]}};var $i=4.187,Ki=4.056,v0=46,y0=16,M0=22,S0=10;function Qi(r){return r>=0&&(r-M0)%v0===0&&r<23920&&!P(r,z,6)&&!P(r,Y,6)&&!P(r,V,6)}function or(r){return r>=0&&(r-S0)%y0===0&&r<23914&&!Qi(r)&&!P(r,z,5)&&!P(r,Y,4)&&!P(r,V,6)}var fn=new w,{cos:b0,sin:E0,abs:T0}=Math,w0=un.map(r=>r.slice(0,3));function ye(r,t,e,n,i=1,s=1,o=0,a=!1){let{v:l,i:c,d:h}=rr[t],u=D(e,n,o),f=G(e),d=b0(f),p=E0(f),m=r.pos.length/3,v=i*s<0,y=r.fittings??=[],T=a?.5*(D(e+2,n,o,fn).y-u.y):0,g=a?.5*(u.y-D(e-2,n,o,fn).y):0,x=a?Ot(e)-Math.sign(n)*.00117*(3.96+4.585):t==="terminal"?Ot(e):0;for(let M=0;M<l.length;M+=4){let b=l[M]*1e-4*i,E=l[M+1]*1e-4*s,A=l[M+2]*1e-4,C=l[M+3];i<0&&(C===7||C===8)&&(C=15-C);let I=u.y+A+x*b+E*(E<0?g:T);fn.set(u.x+d*b+p*E,I,u.z+p*b-d*E),r.vertex(fn,un[C][3],un[C][4],w0[C])}let _=r.contour,S=t==="terminal"||t==="timber"||t==="bollard";for(let M of[c,h]){let b=M===c?r.idx:y;for(let E=0;E<M.length;E+=3){let A=m+M[E],C=m+M[E+(v?2:1)],I=m+M[E+(v?1:2)];b.push(A,C,I),_&&(S&&M===c||t==="cat"&&un[l[M[E]*4+3]][4]>.1)&&_.push(A,C,I)}}}function cr(r,t,e){ye(r,"cat",t,e*(ze+.061),e)}function lr(r,t,e,n){let i=(o,a)=>{n===1?(ye(r,"terminal",o,e*ze,e,a),(a===1||o%4!==0)&&ye(r,"brace",o,e*ze,e)):ye(r,"timber",o,4.675,1,-a)};le(t-2,e)!==n&&i(t,-1);let s=r.pos.length/3;return le(t+2,e)!==n&&i(t+2,1),s}function ar(r){let t=T0(r);return-.00117*(3.96*3.96+(t-3.96)*(3.96+4.585))}function hr(r,t){if(Qi(t)&&ye(r,"drain",t,$i,1,1,ar($i),!0),or(t))for(let o of[-1,1])ye(r,"button",t,o*Ki,1,1,ar(Ki),!0);if(t%44||t>=23938||le(t,1)||le(t-2,1)||P(t,V,26))return;for(let o of[-2,0,2])if(He(t+o)?.side>0)return;let e=4.854,n=Bt(t,4.54),i=Bt(t,4.97),s=n+(i-n)*((e-4.54)/.43)-D(t,e,0,fn).y;ye(r,"bollard",t,e,1,1,s)}function ur(r){let t=r.idx.length;if(r.fittings)for(let n of r.fittings)r.idx.push(n);let e=r.packet();return e&&(e.far=t,r.contour?.length&&r.contour.length<t&&(e.contour=new e.index.constructor(r.contour)),r.rails&&(e.rails=new Int32Array(r.rails),e.endNodes=new Int32Array(r.endNodes))),e}function fr(r,t){let e=r[0]+18,n=e+32*Math.round((t-e)/32);return n>=e&&n<r[1]-3&&Math.abs(t-n)<Math.min(Math.abs(t-r[0]),Math.abs(t-r[1]))?n:t<(r[0]+r[1])*.5?r[0]:r[1]}function A0(r){if(r<16040||r>18336||r%34!==8||P(r,z,14)||P(r,V,21)||P(r,Y,6)||r%44===0)return!1;for(let t=r-6;t<=r+6;t+=2)if(He(t))return!1;return!0}function dr(r,t){if(!A0(t))return;let e=[.89,.217,.036],n=[.082,.071,.061],i=[.867,.868,.826],s=[.381,.389,.405],o=vt(t+3741);for(let a of[-1,1]){let l=(o()-.5)*.043,c=a*(a===1?4.803:4.963);if(gt(t,c,0,.025))continue;let h=D(t,c),u=[[-.331,.039],[.213,.039,n],[.23,.035,s],[.27,.035,s],[.296,.023,n],[.947,.023,e],[1.17,.023,i],[1.417,.023,e],[1.504,.023,i],[1.746,.023,e],[1.759,.025,n],[1.787,.025,n],[1.802,.004,n]],f=(p,m,v)=>h.clone().set(h.x+Math.cos(p)*v+m*l,h.y+m,h.z+Math.sin(p)*v),d=6;for(let p=1;p<u.length;p++){let[m,v]=u[p-1],[y,T,g]=u[p];for(let x=0;x<d;x++){let _=x*Math.PI*2/d,S=(x+1)*Math.PI*2/d;r.face(f(_,m,v),f(_,y,T),f(S,y,T),f(S,m,v),g,g===s?.57:.069,g===i?.37:0)}}}}var pr={chevron:{w:.654,h:.802,r:.039,v:[0,0,0,0,-3230,-3620,0,0,-3183,-3795,0,0,-3055,-3923,0,0,-2880,-3970,0,0,2880,-3970,0,0,3055,-3923,0,0,3183,-3795,0,0,3230,-3620,0,0,3230,3620,0,0,3183,3795,0,0,3055,3923,0,0,2880,3970,0,0,-2880,3970,0,0,-3055,3923,0,0,-3183,3795,0,0,-3230,3620,0,0,-3230,-3620,0,2,-3270,-3620,30,2,-3218,-3815,30,2,-3183,-3795,0,2,-3075,-3958,30,2,-3055,-3923,0,2,-2880,-4010,30,2,-2880,-3970,0,2,2880,-4010,30,2,2880,-3970,0,2,3075,-3958,30,2,3055,-3923,0,2,3218,-3815,30,2,3183,-3795,0,2,3270,-3620,30,2,3230,-3620,0,2,3270,3620,30,2,3230,3620,0,2,3218,3815,30,2,3183,3795,0,2,3075,3958,30,2,3055,3923,0,2,2880,4010,30,2,2880,3970,0,2,-2880,4010,30,2,-2880,3970,0,2,-3075,3958,30,2,-3055,3923,0,2,-3218,3815,30,2,-3183,3795,0,2,-3270,3620,30,2,-3230,3620,0,2,-3270,-3620,180,2,-3218,-3815,180,2,-3075,-3958,180,2,-2880,-4010,180,2,2880,-4010,180,2,3075,-3958,180,2,3218,-3815,180,2,3270,-3620,180,2,3270,3620,180,2,3218,3815,180,2,3075,3958,180,2,2880,4010,180,2,-2880,4010,180,2,-3075,3958,180,2,-3218,3815,180,2,-3270,3620,180,2,-3240,-3620,210,2,-3192,-3800,210,2,-3060,-3932,210,2,-2880,-3980,210,2,2880,-3980,210,2,3060,-3932,210,2,3192,-3800,210,2,3240,-3620,210,2,3240,3620,210,2,3192,3800,210,2,3060,3932,210,2,2880,3980,210,2,-2880,3980,210,2,-3060,3932,210,2,-3192,3800,210,2,-3240,3620,210,2,-3240,-3620,210,1,-3130,-3620,210,1,-3097,-3745,210,1,-3192,-3800,210,1,-3005,-3837,210,1,-3060,-3932,210,1,-2880,-3870,210,1,-2880,-3980,210,1,2880,-3870,210,1,2880,-3980,210,1,3005,-3837,210,1,3060,-3932,210,1,3097,-3745,210,1,3192,-3800,210,1,3130,-3620,210,1,3240,-3620,210,1,3130,3620,210,1,3240,3620,210,1,3097,3745,210,1,3192,3800,210,1,3005,3837,210,1,3060,3932,210,1,2880,3870,210,1,2880,3980,210,1,-2880,3870,210,1,-2880,3980,210,1,-3005,3837,210,1,-3060,3932,210,1,-3097,3745,210,1,-3192,3800,210,1,-3130,3620,210,1,-3240,3620,210,1,-3130,-3620,210,4,-3090,-3620,80,4,-3062,-3725,80,4,-3097,-3745,210,4,-2985,-3802,80,4,-3005,-3837,210,4,-2880,-3830,80,4,-2880,-3870,210,4,2880,-3830,80,4,2880,-3870,210,4,2985,-3802,80,4,3005,-3837,210,4,3062,-3725,80,4,3097,-3745,210,4,3090,-3620,80,4,3130,-3620,210,4,3090,3620,80,4,3130,3620,210,4,3062,3725,80,4,3097,3745,210,4,2985,3802,80,4,3005,3837,210,4,2880,3830,80,4,2880,3870,210,4,-2880,3830,80,4,-2880,3870,210,4,-2985,3802,80,4,-3005,3837,210,4,-3062,3725,80,4,-3097,3745,210,4,-3090,3620,80,4,-3130,3620,210,4,-3062,-3725,80,3,-3090,-3620,80,3,0,0,80,3,-2985,-3802,80,3,-2880,-3830,80,3,2880,-3830,80,3,2985,-3802,80,3,3062,-3725,80,3,3090,-3620,80,3,3090,3620,80,3,3062,3725,80,3,2985,3802,80,3,2880,3830,80,3,-2880,3830,80,3,-2985,3802,80,3,-3062,3725,80,3,-3090,3620,80,3,-1756,-2015,70,1,-1756,-2085,130,1,1756,-2085,130,1,1756,-2015,70,1,-1756,-2085,340,1,1756,-2085,340,1,-1756,-2015,410,1,1756,-2015,410,1,-1756,-1594,410,1,1756,-1594,410,1,-1756,-1524,340,1,1756,-1524,340,1,-1756,-1524,130,1,1756,-1524,130,1,-1756,-1594,70,1,1756,-1594,70,1,-1756,-2015,70,4,-1756,-1594,70,4,-1756,-1524,130,4,-1756,-1524,340,4,-1756,-1594,410,4,-1756,-2015,410,4,-1756,-2085,340,4,-1756,-2085,130,4,1756,-1594,70,4,1756,-2015,70,4,1756,-2085,130,4,1756,-2085,340,4,1756,-2015,410,4,1756,-1594,410,4,1756,-1524,340,4,1756,-1524,130,4,-655,-2089,400,4,-655,-2089,680,4,655,-2089,680,4,655,-2089,400,4,-655,-1520,400,4,655,-1520,400,4,655,-1520,680,4,-655,-1520,680,4,-630,-2019,1320,5,-630,-2019,1460,5,630,-2019,1460,5,630,-2019,1320,5,-630,-1590,1320,5,630,-1590,1320,5,630,-1590,1460,5,-630,-1590,1460,5,-420,-1805,625,4,-480,-1865,625,4,-480,-1865,1495,4,-420,-1805,1495,4,-540,-1805,625,4,-540,-1805,1495,4,-480,-1744,625,4,-480,-1744,1495,4,-380,-1805,1455,2,-430,-1891,1455,2,-430,-1891,1565,2,-380,-1805,1565,2,-530,-1891,1455,2,-530,-1891,1565,2,-580,-1805,1455,2,-580,-1805,1565,2,-530,-1718,1455,2,-530,-1718,1565,2,-430,-1718,1455,2,-430,-1718,1565,2,540,-1805,625,4,480,-1865,625,4,480,-1865,1495,4,540,-1805,1495,4,420,-1805,625,4,420,-1805,1495,4,480,-1744,625,4,480,-1744,1495,4,580,-1805,1455,2,530,-1891,1455,2,530,-1891,1565,2,580,-1805,1565,2,430,-1891,1455,2,430,-1891,1565,2,380,-1805,1455,2,380,-1805,1565,2,430,-1718,1455,2,430,-1718,1565,2,530,-1718,1455,2,530,-1718,1565,2,-1756,1594,70,1,-1756,1524,130,1,1756,1524,130,1,1756,1594,70,1,-1756,1524,340,1,1756,1524,340,1,-1756,1594,410,1,1756,1594,410,1,-1756,2015,410,1,1756,2015,410,1,-1756,2085,340,1,1756,2085,340,1,-1756,2085,130,1,1756,2085,130,1,-1756,2015,70,1,1756,2015,70,1,-1756,1594,70,4,-1756,2015,70,4,-1756,2085,130,4,-1756,2085,340,4,-1756,2015,410,4,-1756,1594,410,4,-1756,1524,340,4,-1756,1524,130,4,1756,2015,70,4,1756,1594,70,4,1756,1524,130,4,1756,1524,340,4,1756,1594,410,4,1756,2015,410,4,1756,2085,340,4,1756,2085,130,4,-655,1520,400,4,-655,1520,680,4,655,1520,680,4,655,1520,400,4,-655,2089,400,4,655,2089,400,4,655,2089,680,4,-655,2089,680,4,-630,1590,1320,5,-630,1590,1460,5,630,1590,1460,5,630,1590,1320,5,-630,2019,1320,5,630,2019,1320,5,630,2019,1460,5,-630,2019,1460,5,-420,1805,625,4,-480,1744,625,4,-480,1744,1495,4,-420,1805,1495,4,-540,1805,625,4,-540,1805,1495,4,-480,1865,625,4,-480,1865,1495,4,-380,1805,1455,2,-430,1718,1455,2,-430,1718,1565,2,-380,1805,1565,2,-530,1718,1455,2,-530,1718,1565,2,-580,1805,1455,2,-580,1805,1565,2,-530,1891,1455,2,-530,1891,1565,2,-430,1891,1455,2,-430,1891,1565,2,540,1805,625,4,480,1744,625,4,480,1744,1495,4,540,1805,1495,4,420,1805,625,4,420,1805,1495,4,480,1865,625,4,480,1865,1495,4,580,1805,1455,2,530,1718,1455,2,530,1718,1565,2,580,1805,1565,2,430,1718,1455,2,430,1718,1565,2,380,1805,1455,2,380,1805,1565,2,430,1891,1455,2,430,1891,1565,2,530,1891,1455,2,530,1891,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249,250,251,252,250,252,253,251,254,255,251,255,252,254,256,257,254,257,255,256,258,259,256,259,257,258,260,261,258,261,259,260,262,263,260,263,261,262,264,265,262,265,263,264,250,253,264,253,265,266,267,268,268,269,270,270,271,272,272,273,266,266,268,270,270,272,266,274,275,276,276,277,278,278,279,280,280,281,274,274,276,278,278,280,274,282,283,284,282,284,285,286,287,288,286,288,289,282,285,287,282,287,286,285,284,288,285,288,287,284,283,289,284,289,288,283,282,286,283,286,289,290,291,292,290,292,293,294,295,296,294,296,297,290,293,295,290,295,294,293,292,296,293,296,295,292,291,297,292,297,296,291,290,294,291,294,297,298,299,300,298,300,301,299,302,303,299,303,300,302,304,305,302,305,303,304,298,301,304,301,305,306,307,308,306,308,309,307,310,311,307,311,308,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,306,309,316,309,317,317,309,308,308,311,313,313,315,317,308,313,317,318,319,320,318,320,321,319,322,323,319,323,320,322,324,325,322,325,323,324,318,321,324,321,325,326,327,328,326,328,329,327,330,331,327,331,328,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,326,329,336,329,337,337,329,328,328,331,333,333,335,337,328,333,337],far:96},warning:{w:1.064,h:.9214510296266427,r:.059,v:[0,0,0,0,-4774,-3742,0,0,-4840,-3922,0,0,-4840,-4113,0,0,-4774,-4292,0,0,-4652,-4439,0,0,-4486,-4534,0,0,-4298,-4567,0,0,4298,-4567,0,0,4486,-4534,0,0,4652,-4439,0,0,4774,-4292,0,0,4840,-4113,0,0,4840,-3922,0,0,4774,-3742,0,0,476,3702,0,0,354,3849,0,0,188,3944,0,0,0,3977,0,0,-188,3944,0,0,-354,3849,0,0,-476,3702,0,0,-4774,-3742,0,2,-4809,-3722,30,2,-4879,-3915,30,2,-4840,-3922,0,2,-4879,-4120,30,2,-4840,-4113,0,2,-4809,-4312,30,2,-4774,-4292,0,2,-4677,-4469,30,2,-4652,-4439,0,2,-4500,-4572,30,2,-4486,-4534,0,2,-4298,-4607,30,2,-4298,-4567,0,2,4298,-4607,30,2,4298,-4567,0,2,4500,-4572,30,2,4486,-4534,0,2,4677,-4469,30,2,4652,-4439,0,2,4809,-4312,30,2,4774,-4292,0,2,4879,-4120,30,2,4840,-4113,0,2,4879,-3915,30,2,4840,-3922,0,2,4809,-3722,30,2,4774,-3742,0,2,511,3722,30,2,476,3702,0,2,379,3879,30,2,354,3849,0,2,202,3982,30,2,188,3944,0,2,0,4017,30,2,0,3977,0,2,-202,3982,30,2,-188,3944,0,2,-379,3879,30,2,-354,3849,0,2,-511,3722,30,2,-476,3702,0,2,-4809,-3722,180,2,-4879,-3915,180,2,-4879,-4120,180,2,-4809,-4312,180,2,-4677,-4469,180,2,-4500,-4572,180,2,-4298,-4607,180,2,4298,-4607,180,2,4500,-4572,180,2,4677,-4469,180,2,4809,-4312,180,2,4879,-4120,180,2,4879,-3915,180,2,4809,-3722,180,2,511,3722,180,2,379,3879,180,2,202,3982,180,2,0,4017,180,2,-202,3982,180,2,-379,3879,180,2,-511,3722,180,2,-4783,-3737,210,2,-4850,-3920,210,2,-4850,-4114,210,2,-4783,-4297,210,2,-4658,-4446,210,2,-4490,-4543,210,2,-4298,-4577,210,2,4298,-4577,210,2,4490,-4543,210,2,4658,-4446,210,2,4783,-4297,210,2,4850,-4114,210,2,4850,-3920,210,2,4783,-3737,210,2,485,3707,210,2,360,3856,210,2,192,3953,210,2,0,3987,210,2,-192,3953,210,2,-360,3856,210,2,-485,3707,210,2,-4783,-3737,210,1,-4688,-3792,210,1,-4741,-3939,210,1,-4850,-3920,210,1,-4741,-4095,210,1,-4850,-4114,210,1,-4688,-4242,210,1,-4783,-4297,210,1,-4587,-4362,210,1,-4658,-4446,210,1,-4452,-4440,210,1,-4490,-4543,210,1,-4298,-4467,210,1,-4298,-4577,210,1,4298,-4467,210,1,4298,-4577,210,1,4452,-4440,210,1,4490,-4543,210,1,4587,-4362,210,1,4658,-4446,210,1,4688,-4242,210,1,4783,-4297,210,1,4741,-4095,210,1,4850,-4114,210,1,4741,-3939,210,1,4850,-3920,210,1,4688,-3792,210,1,4783,-3737,210,1,390,3652,210,1,485,3707,210,1,289,3772,210,1,360,3856,210,1,154,3850,210,1,192,3953,210,1,0,3877,210,1,0,3987,210,1,-154,3850,210,1,-192,3953,210,1,-289,3772,210,1,-360,3856,210,1,-390,3652,210,1,-485,3707,210,1,-4688,-3792,210,4,-4653,-3812,80,4,-4702,-3946,80,4,-4741,-3939,210,4,-4702,-4088,80,4,-4741,-4095,210,4,-4653,-4222,80,4,-4688,-4242,210,4,-4562,-4331,80,4,-4587,-4362,210,4,-4438,-4403,80,4,-4452,-4440,210,4,-4298,-4427,80,4,-4298,-4467,210,4,4298,-4427,80,4,4298,-4467,210,4,4438,-4403,80,4,4452,-4440,210,4,4562,-4331,80,4,4587,-4362,210,4,4653,-4222,80,4,4688,-4242,210,4,4702,-4088,80,4,4741,-4095,210,4,4702,-3946,80,4,4741,-3939,210,4,4653,-3812,80,4,4688,-3792,210,4,355,3632,80,4,390,3652,210,4,264,3741,80,4,289,3772,210,4,140,3813,80,4,154,3850,210,4,0,3837,80,4,0,3877,210,4,-140,3813,80,4,-154,3850,210,4,-264,3741,80,4,-289,3772,210,4,-355,3632,80,4,-390,3652,210,4,-4702,-3946,80,3,-4653,-3812,80,3,0,0,80,3,-4702,-4088,80,3,-4653,-4222,80,3,-4562,-4331,80,3,-4438,-4403,80,3,-4298,-4427,80,3,4298,-4427,80,3,4438,-4403,80,3,4562,-4331,80,3,4653,-4222,80,3,4702,-4088,80,3,4702,-3946,80,3,4653,-3812,80,3,355,3632,80,3,264,3741,80,3,140,3813,80,3,0,3837,80,3,-140,3813,80,3,-264,3741,80,3,-355,3632,80,3,-2830,-2440,70,1,-2830,-2510,130,1,2830,-2510,130,1,2830,-2440,70,1,-2830,-2510,340,1,2830,-2510,340,1,-2830,-2440,410,1,2830,-2440,410,1,-2830,-2020,410,1,2830,-2020,410,1,-2830,-1950,340,1,2830,-1950,340,1,-2830,-1950,130,1,2830,-1950,130,1,-2830,-2020,70,1,2830,-2020,70,1,-2830,-2440,70,4,-2830,-2020,70,4,-2830,-1950,130,4,-2830,-1950,340,4,-2830,-2020,410,4,-2830,-2440,410,4,-2830,-2510,340,4,-2830,-2510,130,4,2830,-2020,70,4,2830,-2440,70,4,2830,-2510,130,4,2830,-2510,340,4,2830,-2440,410,4,2830,-2020,410,4,2830,-1950,340,4,2830,-1950,130,4,-655,-2515,400,4,-655,-2515,680,4,655,-2515,680,4,655,-2515,400,4,-655,-1945,400,4,655,-1945,400,4,655,-1945,680,4,-655,-1945,680,4,-630,-2445,1320,5,-630,-2445,1460,5,630,-2445,1460,5,630,-2445,1320,5,-630,-2015,1320,5,630,-2015,1320,5,630,-2015,1460,5,-630,-2015,1460,5,-420,-2230,625,4,-480,-2290,625,4,-480,-2290,1495,4,-420,-2230,1495,4,-540,-2230,625,4,-540,-2230,1495,4,-480,-2170,625,4,-480,-2170,1495,4,-380,-2230,1455,2,-430,-2317,1455,2,-430,-2317,1565,2,-380,-2230,1565,2,-530,-2317,1455,2,-530,-2317,1565,2,-580,-2230,1455,2,-580,-2230,1565,2,-530,-2143,1455,2,-530,-2143,1565,2,-430,-2143,1455,2,-430,-2143,1565,2,540,-2230,625,4,480,-2290,625,4,480,-2290,1495,4,540,-2230,1495,4,420,-2230,625,4,420,-2230,1495,4,480,-2170,625,4,480,-2170,1495,4,580,-2230,1455,2,530,-2317,1455,2,530,-2317,1565,2,580,-2230,1565,2,430,-2317,1455,2,430,-2317,1565,2,380,-2230,1455,2,380,-2230,1565,2,430,-2143,1455,2,430,-2143,1565,2,530,-2143,1455,2,530,-2143,1565,2,-1035,758,70,1,-1035,688,130,1,1035,688,130,1,1035,758,70,1,-1035,688,340,1,1035,688,340,1,-1035,758,410,1,1035,758,410,1,-1035,1178,410,1,1035,1178,410,1,-1035,1248,340,1,1035,1248,340,1,-1035,1248,130,1,1035,1248,130,1,-1035,1178,70,1,1035,1178,70,1,-1035,758,70,4,-1035,1178,70,4,-1035,1248,130,4,-1035,1248,340,4,-1035,1178,410,4,-1035,758,410,4,-1035,688,340,4,-1035,688,130,4,1035,1178,70,4,1035,758,70,4,1035,688,130,4,1035,688,340,4,1035,758,410,4,1035,1178,410,4,1035,1248,340,4,1035,1248,130,4,-655,683,400,4,-655,683,680,4,655,683,680,4,655,683,400,4,-655,1253,400,4,655,1253,400,4,655,1253,680,4,-655,1253,680,4,-630,753,1320,5,-630,753,1460,5,630,753,1460,5,630,753,1320,5,-630,1183,1320,5,630,1183,1320,5,630,1183,1460,5,-630,1183,1460,5,-420,968,625,4,-480,908,625,4,-480,908,1495,4,-420,968,1495,4,-540,968,625,4,-540,968,1495,4,-480,1028,625,4,-480,1028,1495,4,-380,968,1455,2,-430,881,1455,2,-430,881,1565,2,-380,968,1565,2,-530,881,1455,2,-530,881,1565,2,-580,968,1455,2,-580,968,1565,2,-530,1054,1455,2,-530,1054,1565,2,-430,1054,1455,2,-430,1054,1565,2,540,968,625,4,480,908,625,4,480,908,1495,4,540,968,1495,4,420,968,625,4,420,968,1495,4,480,1028,625,4,480,1028,1495,4,580,968,1455,2,530,881,1455,2,530,881,1565,2,580,968,1565,2,430,881,1455,2,430,881,1565,2,380,968,1455,2,380,968,1565,2,430,1054,1455,2,430,1054,1565,2,530,1054,1455,2,530,1054,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,17,0,17,18,0,18,19,0,19,20,0,20,21,0,21,1,190,191,192,193,190,192,194,193,192,195,194,192,196,195,192,197,196,192,198,197,192,199,198,192,200,199,192,201,200,192,202,201,192,203,202,192,204,203,192,205,204,192,206,205,192,207,206,192,208,207,192,209,208,192,210,209,192,211,210,192,191,211,192,22,23,24,22,24,25,25,24,26,25,26,27,27,26,28,27,28,29,29,28,30,29,30,31,31,30,32,31,32,33,33,32,34,33,34,35,35,34,36,35,36,37,37,36,38,37,38,39,39,38,40,39,40,41,41,40,42,41,42,43,43,42,44,43,44,45,45,44,46,45,46,47,47,46,48,47,48,49,49,48,50,49,50,51,51,50,52,51,52,53,53,52,54,53,54,55,55,54,56,55,56,57,57,56,58,57,58,59,59,58,60,59,60,61,61,60,62,61,62,63,63,62,23,63,23,22,23,64,65,23,65,24,24,65,66,24,66,26,26,66,67,26,67,28,28,67,68,28,68,30,30,68,69,30,69,32,32,69,70,32,70,34,34,70,71,34,71,36,36,71,72,36,72,38,38,72,73,38,73,40,40,73,74,40,74,42,42,74,75,42,75,44,44,75,76,44,76,46,46,76,77,46,77,48,48,77,78,48,78,50,50,78,79,50,79,52,52,79,80,52,80,54,54,80,81,54,81,56,56,81,82,56,82,58,58,82,83,58,83,60,60,83,84,60,84,62,62,84,64,62,64,23,64,85,86,64,86,65,65,86,87,65,87,66,66,87,88,66,88,67,67,88,89,67,89,68,68,89,90,68,90,69,69,90,91,69,91,70,70,91,92,70,92,71,71,92,93,71,93,72,72,93,94,72,94,73,73,94,95,73,95,74,74,95,96,74,96,75,75,96,97,75,97,76,76,97,98,76,98,77,77,98,99,77,99,78,78,99,100,78,100,79,79,100,101,79,101,80,80,101,102,80,102,81,81,102,103,81,103,82,82,103,104,82,104,83,83,104,105,83,105,84,84,105,85,84,85,64,106,107,108,106,108,109,109,108,110,109,110,111,111,110,112,111,112,113,113,112,114,113,114,115,115,114,116,115,116,117,117,116,118,117,118,119,119,118,120,119,120,121,121,120,122,121,122,123,123,122,124,123,124,125,125,124,126,125,126,127,127,126,128,127,128,129,129,128,130,129,130,131,131,130,132,131,132,133,133,132,134,133,134,135,135,134,136,135,136,137,137,136,138,137,138,139,139,138,140,139,140,141,141,140,142,141,142,143,143,142,144,143,144,145,145,144,146,145,146,147,147,146,107,147,107,106,148,149,150,148,150,151,151,150,152,151,152,153,153,152,154,153,154,155,155,154,156,155,156,157,157,156,158,157,158,159,159,158,160,159,160,161,161,160,162,161,162,163,163,162,164,163,164,165,165,164,166,165,166,167,167,166,168,167,168,169,169,168,170,169,170,171,171,170,172,171,172,173,173,172,174,173,174,175,175,174,176,175,176,177,177,176,178,177,178,179,179,178,180,179,180,181,181,180,182,181,182,183,183,182,184,183,184,185,185,184,186,185,186,187,187,186,188,187,188,189,189,188,149,189,149,148,212,213,214,212,214,215,213,216,217,213,217,214,216,218,219,216,219,217,218,220,221,218,221,219,220,222,223,220,223,221,222,224,225,222,225,223,224,226,227,224,227,225,226,212,215,226,215,227,228,229,230,230,231,232,232,233,234,234,235,228,228,230,232,232,234,228,236,237,238,238,239,240,240,241,242,242,243,236,236,238,240,240,242,236,244,245,246,244,246,247,248,249,250,248,250,251,244,247,249,244,249,248,247,246,250,247,250,249,246,245,251,246,251,250,245,244,248,245,248,251,252,253,254,252,254,255,256,257,258,256,258,259,252,255,257,252,257,256,255,254,258,255,258,257,254,253,259,254,259,258,253,252,256,253,256,259,260,261,262,260,262,263,261,264,265,261,265,262,264,266,267,264,267,265,266,260,263,266,263,267,268,269,270,268,270,271,269,272,273,269,273,270,272,274,275,272,275,273,274,276,277,274,277,275,276,278,279,276,279,277,278,268,271,278,271,279,279,271,270,270,273,275,275,277,279,270,275,279,280,281,282,280,282,283,281,284,285,281,285,282,284,286,287,284,287,285,286,280,283,286,283,287,288,289,290,288,290,291,289,292,293,289,293,290,292,294,295,292,295,293,294,296,297,294,297,295,296,298,299,296,299,297,298,288,291,298,291,299,299,291,290,290,293,295,295,297,299,290,295,299,300,301,302,300,302,303,301,304,305,301,305,302,304,306,307,304,307,305,306,308,309,306,309,307,308,310,311,308,311,309,310,312,313,310,313,311,312,314,315,312,315,313,314,300,303,314,303,315,316,317,318,318,319,320,320,321,322,322,323,316,316,318,320,320,322,316,324,325,326,326,327,328,328,329,330,330,331,324,324,326,328,328,330,324,332,333,334,332,334,335,336,337,338,336,338,339,332,335,337,332,337,336,335,334,338,335,338,337,334,333,339,334,339,338,333,332,336,333,336,339,340,341,342,340,342,343,344,345,346,344,346,347,340,343,345,340,345,344,343,342,346,343,346,345,342,341,347,342,347,346,341,340,344,341,344,347,348,349,350,348,350,351,349,352,353,349,353,350,352,354,355,352,355,353,354,348,351,354,351,355,356,357,358,356,358,359,357,360,361,357,361,358,360,362,363,360,363,361,362,364,365,362,365,363,364,366,367,364,367,365,366,356,359,366,359,367,367,359,358,358,361,363,363,365,367,358,363,367,368,369,370,368,370,371,369,372,373,369,373,370,372,374,375,372,375,373,374,368,371,374,371,375,376,377,378,376,378,379,377,380,381,377,381,378,380,382,383,380,383,381,382,384,385,382,385,383,384,386,387,384,387,385,386,376,379,386,379,387,387,379,378,378,381,383,383,385,387,378,383,387],far:126},speed:{w:.712,h:.712,r:.356,v:[0,0,0,0,3520,0,0,0,3490,459,0,0,3400,911,0,0,3252,1347,0,0,3048,1760,0,0,2793,2143,0,0,2489,2489,0,0,2143,2793,0,0,1760,3048,0,0,1347,3252,0,0,911,3400,0,0,459,3490,0,0,0,3520,0,0,-459,3490,0,0,-911,3400,0,0,-1347,3252,0,0,-1760,3048,0,0,-2143,2793,0,0,-2489,2489,0,0,-2793,2143,0,0,-3048,1760,0,0,-3252,1347,0,0,-3400,911,0,0,-3490,459,0,0,-3520,0,0,0,-3490,-459,0,0,-3400,-911,0,0,-3252,-1347,0,0,-3048,-1760,0,0,-2793,-2143,0,0,-2489,-2489,0,0,-2143,-2793,0,0,-1760,-3048,0,0,-1347,-3252,0,0,-911,-3400,0,0,-459,-3490,0,0,0,-3520,0,0,459,-3490,0,0,911,-3400,0,0,1347,-3252,0,0,1760,-3048,0,0,2143,-2793,0,0,2489,-2489,0,0,2793,-2143,0,0,3048,-1760,0,0,3252,-1347,0,0,3400,-911,0,0,3490,-459,0,0,3520,0,0,2,3560,0,30,2,3530,465,30,2,3490,459,0,2,3439,921,30,2,3400,911,0,2,3289,1362,30,2,3252,1347,0,2,3083,1780,30,2,3048,1760,0,2,2824,2167,30,2,2793,2143,0,2,2517,2517,30,2,2489,2489,0,2,2167,2824,30,2,2143,2793,0,2,1780,3083,30,2,1760,3048,0,2,1362,3289,30,2,1347,3252,0,2,921,3439,30,2,911,3400,0,2,465,3530,30,2,459,3490,0,2,0,3560,30,2,0,3520,0,2,-465,3530,30,2,-459,3490,0,2,-921,3439,30,2,-911,3400,0,2,-1362,3289,30,2,-1347,3252,0,2,-1780,3083,30,2,-1760,3048,0,2,-2167,2824,30,2,-2143,2793,0,2,-2517,2517,30,2,-2489,2489,0,2,-2824,2167,30,2,-2793,2143,0,2,-3083,1780,30,2,-3048,1760,0,2,-3289,1362,30,2,-3252,1347,0,2,-3439,921,30,2,-3400,911,0,2,-3530,465,30,2,-3490,459,0,2,-3560,0,30,2,-3520,0,0,2,-3530,-465,30,2,-3490,-459,0,2,-3439,-921,30,2,-3400,-911,0,2,-3289,-1362,30,2,-3252,-1347,0,2,-3083,-1780,30,2,-3048,-1760,0,2,-2824,-2167,30,2,-2793,-2143,0,2,-2517,-2517,30,2,-2489,-2489,0,2,-2167,-2824,30,2,-2143,-2793,0,2,-1780,-3083,30,2,-1760,-3048,0,2,-1362,-3289,30,2,-1347,-3252,0,2,-921,-3439,30,2,-911,-3400,0,2,-465,-3530,30,2,-459,-3490,0,2,0,-3560,30,2,0,-3520,0,2,465,-3530,30,2,459,-3490,0,2,921,-3439,30,2,911,-3400,0,2,1362,-3289,30,2,1347,-3252,0,2,1780,-3083,30,2,1760,-3048,0,2,2167,-2824,30,2,2143,-2793,0,2,2517,-2517,30,2,2489,-2489,0,2,2824,-2167,30,2,2793,-2143,0,2,3083,-1780,30,2,3048,-1760,0,2,3289,-1362,30,2,3252,-1347,0,2,3439,-921,30,2,3400,-911,0,2,3530,-465,30,2,3490,-459,0,2,3560,0,180,2,3530,465,180,2,3439,921,180,2,3289,1362,180,2,3083,1780,180,2,2824,2167,180,2,2517,2517,180,2,2167,2824,180,2,1780,3083,180,2,1362,3289,180,2,921,3439,180,2,465,3530,180,2,0,3560,180,2,-465,3530,180,2,-921,3439,180,2,-1362,3289,180,2,-1780,3083,180,2,-2167,2824,180,2,-2517,2517,180,2,-2824,2167,180,2,-3083,1780,180,2,-3289,1362,180,2,-3439,921,180,2,-3530,465,180,2,-3560,0,180,2,-3530,-465,180,2,-3439,-921,180,2,-3289,-1362,180,2,-3083,-1780,180,2,-2824,-2167,180,2,-2517,-2517,180,2,-2167,-2824,180,2,-1780,-3083,180,2,-1362,-3289,180,2,-921,-3439,180,2,-465,-3530,180,2,0,-3560,180,2,465,-3530,180,2,921,-3439,180,2,1362,-3289,180,2,1780,-3083,180,2,2167,-2824,180,2,2517,-2517,180,2,2824,-2167,180,2,3083,-1780,180,2,3289,-1362,180,2,3439,-921,180,2,3530,-465,180,2,3530,0,210,2,3500,461,210,2,3410,914,210,2,3261,1351,210,2,3057,1765,210,2,2801,2149,210,2,2496,2496,210,2,2149,2801,210,2,1765,3057,210,2,1351,3261,210,2,914,3410,210,2,461,3500,210,2,0,3530,210,2,-461,3500,210,2,-914,3410,210,2,-1351,3261,210,2,-1765,3057,210,2,-2149,2801,210,2,-2496,2496,210,2,-2801,2149,210,2,-3057,1765,210,2,-3261,1351,210,2,-3410,914,210,2,-3500,461,210,2,-3530,0,210,2,-3500,-461,210,2,-3410,-914,210,2,-3261,-1351,210,2,-3057,-1765,210,2,-2801,-2149,210,2,-2496,-2496,210,2,-2149,-2801,210,2,-1765,-3057,210,2,-1351,-3261,210,2,-914,-3410,210,2,-461,-3500,210,2,0,-3530,210,2,461,-3500,210,2,914,-3410,210,2,1351,-3261,210,2,1765,-3057,210,2,2149,-2801,210,2,2496,-2496,210,2,2801,-2149,210,2,3057,-1765,210,2,3261,-1351,210,2,3410,-914,210,2,3500,-461,210,2,3530,0,210,1,3420,0,210,1,3391,446,210,1,3500,461,210,1,3303,885,210,1,3410,914,210,1,3160,1309,210,1,3261,1351,210,1,2962,1710,210,1,3057,1765,210,1,2713,2082,210,1,2801,2149,210,1,2418,2418,210,1,2496,2496,210,1,2082,2713,210,1,2149,2801,210,1,1710,2962,210,1,1765,3057,210,1,1309,3160,210,1,1351,3261,210,1,885,3303,210,1,914,3410,210,1,446,3391,210,1,461,3500,210,1,0,3420,210,1,0,3530,210,1,-446,3391,210,1,-461,3500,210,1,-885,3303,210,1,-914,3410,210,1,-1309,3160,210,1,-1351,3261,210,1,-1710,2962,210,1,-1765,3057,210,1,-2082,2713,210,1,-2149,2801,210,1,-2418,2418,210,1,-2496,2496,210,1,-2713,2082,210,1,-2801,2149,210,1,-2962,1710,210,1,-3057,1765,210,1,-3160,1309,210,1,-3261,1351,210,1,-3303,885,210,1,-3410,914,210,1,-3391,446,210,1,-3500,461,210,1,-3420,0,210,1,-3530,0,210,1,-3391,-446,210,1,-3500,-461,210,1,-3303,-885,210,1,-3410,-914,210,1,-3160,-1309,210,1,-3261,-1351,210,1,-2962,-1710,210,1,-3057,-1765,210,1,-2713,-2082,210,1,-2801,-2149,210,1,-2418,-2418,210,1,-2496,-2496,210,1,-2082,-2713,210,1,-2149,-2801,210,1,-1710,-2962,210,1,-1765,-3057,210,1,-1309,-3160,210,1,-1351,-3261,210,1,-885,-3303,210,1,-914,-3410,210,1,-446,-3391,210,1,-461,-3500,210,1,0,-3420,210,1,0,-3530,210,1,446,-3391,210,1,461,-3500,210,1,885,-3303,210,1,914,-3410,210,1,1309,-3160,210,1,1351,-3261,210,1,1710,-2962,210,1,1765,-3057,210,1,2082,-2713,210,1,2149,-2801,210,1,2418,-2418,210,1,2496,-2496,210,1,2713,-2082,210,1,2801,-2149,210,1,2962,-1710,210,1,3057,-1765,210,1,3160,-1309,210,1,3261,-1351,210,1,3303,-885,210,1,3410,-914,210,1,3391,-446,210,1,3500,-461,210,1,3420,0,210,4,3380,0,80,4,3351,441,80,4,3391,446,210,4,3265,875,80,4,3303,885,210,4,3123,1293,80,4,3160,1309,210,4,2927,1690,80,4,2962,1710,210,4,2682,2058,80,4,2713,2082,210,4,2390,2390,80,4,2418,2418,210,4,2058,2682,80,4,2082,2713,210,4,1690,2927,80,4,1710,2962,210,4,1293,3123,80,4,1309,3160,210,4,875,3265,80,4,885,3303,210,4,441,3351,80,4,446,3391,210,4,0,3380,80,4,0,3420,210,4,-441,3351,80,4,-446,3391,210,4,-875,3265,80,4,-885,3303,210,4,-1293,3123,80,4,-1309,3160,210,4,-1690,2927,80,4,-1710,2962,210,4,-2058,2682,80,4,-2082,2713,210,4,-2390,2390,80,4,-2418,2418,210,4,-2682,2058,80,4,-2713,2082,210,4,-2927,1690,80,4,-2962,1710,210,4,-3123,1293,80,4,-3160,1309,210,4,-3265,875,80,4,-3303,885,210,4,-3351,441,80,4,-3391,446,210,4,-3380,0,80,4,-3420,0,210,4,-3351,-441,80,4,-3391,-446,210,4,-3265,-875,80,4,-3303,-885,210,4,-3123,-1293,80,4,-3160,-1309,210,4,-2927,-1690,80,4,-2962,-1710,210,4,-2682,-2058,80,4,-2713,-2082,210,4,-2390,-2390,80,4,-2418,-2418,210,4,-2058,-2682,80,4,-2082,-2713,210,4,-1690,-2927,80,4,-1710,-2962,210,4,-1293,-3123,80,4,-1309,-3160,210,4,-875,-3265,80,4,-885,-3303,210,4,-441,-3351,80,4,-446,-3391,210,4,0,-3380,80,4,0,-3420,210,4,441,-3351,80,4,446,-3391,210,4,875,-3265,80,4,885,-3303,210,4,1293,-3123,80,4,1309,-3160,210,4,1690,-2927,80,4,1710,-2962,210,4,2058,-2682,80,4,2082,-2713,210,4,2390,-2390,80,4,2418,-2418,210,4,2682,-2058,80,4,2713,-2082,210,4,2927,-1690,80,4,2962,-1710,210,4,3123,-1293,80,4,3160,-1309,210,4,3265,-875,80,4,3303,-885,210,4,3351,-441,80,4,3391,-446,210,4,3351,441,80,3,3380,0,80,3,0,0,80,3,3265,875,80,3,3123,1293,80,3,2927,1690,80,3,2682,2058,80,3,2390,2390,80,3,2058,2682,80,3,1690,2927,80,3,1293,3123,80,3,875,3265,80,3,441,3351,80,3,0,3380,80,3,-441,3351,80,3,-875,3265,80,3,-1293,3123,80,3,-1690,2927,80,3,-2058,2682,80,3,-2390,2390,80,3,-2682,2058,80,3,-2927,1690,80,3,-3123,1293,80,3,-3265,875,80,3,-3351,441,80,3,-3380,0,80,3,-3351,-441,80,3,-3265,-875,80,3,-3123,-1293,80,3,-2927,-1690,80,3,-2682,-2058,80,3,-2390,-2390,80,3,-2058,-2682,80,3,-1690,-2927,80,3,-1293,-3123,80,3,-875,-3265,80,3,-441,-3351,80,3,0,-3380,80,3,441,-3351,80,3,875,-3265,80,3,1293,-3123,80,3,1690,-2927,80,3,2058,-2682,80,3,2390,-2390,80,3,2682,-2058,80,3,2927,-1690,80,3,3123,-1293,80,3,3265,-875,80,3,3351,-441,80,3,-1912,-1812,70,1,-1912,-1882,130,1,1912,-1882,130,1,1912,-1812,70,1,-1912,-1882,340,1,1912,-1882,340,1,-1912,-1812,410,1,1912,-1812,410,1,-1912,-1392,410,1,1912,-1392,410,1,-1912,-1322,340,1,1912,-1322,340,1,-1912,-1322,130,1,1912,-1322,130,1,-1912,-1392,70,1,1912,-1392,70,1,-1912,-1812,70,4,-1912,-1392,70,4,-1912,-1322,130,4,-1912,-1322,340,4,-1912,-1392,410,4,-1912,-1812,410,4,-1912,-1882,340,4,-1912,-1882,130,4,1912,-1392,70,4,1912,-1812,70,4,1912,-1882,130,4,1912,-1882,340,4,1912,-1812,410,4,1912,-1392,410,4,1912,-1322,340,4,1912,-1322,130,4,-655,-1887,400,4,-655,-1887,680,4,655,-1887,680,4,655,-1887,400,4,-655,-1317,400,4,655,-1317,400,4,655,-1317,680,4,-655,-1317,680,4,-630,-1817,1320,5,-630,-1817,1460,5,630,-1817,1460,5,630,-1817,1320,5,-630,-1387,1320,5,630,-1387,1320,5,630,-1387,1460,5,-630,-1387,1460,5,-420,-1602,625,4,-480,-1662,625,4,-480,-1662,1495,4,-420,-1602,1495,4,-540,-1602,625,4,-540,-1602,1495,4,-480,-1542,625,4,-480,-1542,1495,4,-380,-1602,1455,2,-430,-1689,1455,2,-430,-1689,1565,2,-380,-1602,1565,2,-530,-1689,1455,2,-530,-1689,1565,2,-580,-1602,1455,2,-580,-1602,1565,2,-530,-1515,1455,2,-530,-1515,1565,2,-430,-1515,1455,2,-430,-1515,1565,2,540,-1602,625,4,480,-1662,625,4,480,-1662,1495,4,540,-1602,1495,4,420,-1602,625,4,420,-1602,1495,4,480,-1542,625,4,480,-1542,1495,4,580,-1602,1455,2,530,-1689,1455,2,530,-1689,1565,2,580,-1602,1565,2,430,-1689,1455,2,430,-1689,1565,2,380,-1602,1455,2,380,-1602,1565,2,430,-1515,1455,2,430,-1515,1565,2,530,-1515,1455,2,530,-1515,1565,2,-1912,1392,70,1,-1912,1322,130,1,1912,1322,130,1,1912,1392,70,1,-1912,1322,340,1,1912,1322,340,1,-1912,1392,410,1,1912,1392,410,1,-1912,1812,410,1,1912,1812,410,1,-1912,1882,340,1,1912,1882,340,1,-1912,1882,130,1,1912,1882,130,1,-1912,1812,70,1,1912,1812,70,1,-1912,1392,70,4,-1912,1812,70,4,-1912,1882,130,4,-1912,1882,340,4,-1912,1812,410,4,-1912,1392,410,4,-1912,1322,340,4,-1912,1322,130,4,1912,1812,70,4,1912,1392,70,4,1912,1322,130,4,1912,1322,340,4,1912,1392,410,4,1912,1812,410,4,1912,1882,340,4,1912,1882,130,4,-655,1317,400,4,-655,1317,680,4,655,1317,680,4,655,1317,400,4,-655,1887,400,4,655,1887,400,4,655,1887,680,4,-655,1887,680,4,-630,1387,1320,5,-630,1387,1460,5,630,1387,1460,5,630,1387,1320,5,-630,1817,1320,5,630,1817,1320,5,630,1817,1460,5,-630,1817,1460,5,-420,1602,625,4,-480,1542,625,4,-480,1542,1495,4,-420,1602,1495,4,-540,1602,625,4,-540,1602,1495,4,-480,1662,625,4,-480,1662,1495,4,-380,1602,1455,2,-430,1515,1455,2,-430,1515,1565,2,-380,1602,1565,2,-530,1515,1455,2,-530,1515,1565,2,-580,1602,1455,2,-580,1602,1565,2,-530,1689,1455,2,-530,1689,1565,2,-430,1689,1455,2,-430,1689,1565,2,540,1602,625,4,480,1542,625,4,480,1542,1495,4,540,1602,1495,4,420,1602,625,4,420,1602,1495,4,480,1662,625,4,480,1662,1495,4,580,1602,1455,2,530,1515,1455,2,530,1515,1565,2,580,1602,1565,2,430,1515,1455,2,430,1515,1565,2,380,1602,1455,2,380,1602,1565,2,430,1689,1455,2,430,1689,1565,2,530,1689,1455,2,530,1689,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,17,0,17,18,0,18,19,0,19,20,0,20,21,0,21,22,0,22,23,0,23,24,0,24,25,0,25,26,0,26,27,0,27,28,0,28,29,0,29,30,0,30,31,0,31,32,0,32,33,0,33,34,0,34,35,0,35,36,0,36,37,0,37,38,0,38,39,0,39,40,0,40,41,0,41,42,0,42,43,0,43,44,0,44,45,0,45,46,0,46,47,0,47,48,0,48,1,433,434,435,436,433,435,437,436,435,438,437,435,439,438,435,440,439,435,441,440,435,442,441,435,443,442,435,444,443,435,445,444,435,446,445,435,447,446,435,448,447,435,449,448,435,450,449,435,451,450,435,452,451,435,453,452,435,454,453,435,455,454,435,456,455,435,457,456,435,458,457,435,459,458,435,460,459,435,461,460,435,462,461,435,463,462,435,464,463,435,465,464,435,466,465,435,467,466,435,468,467,435,469,468,435,470,469,435,471,470,435,472,471,435,473,472,435,474,473,435,475,474,435,476,475,435,477,476,435,478,477,435,479,478,435,480,479,435,481,480,435,434,481,435,49,50,51,49,51,52,52,51,53,52,53,54,54,53,55,54,55,56,56,55,57,56,57,58,58,57,59,58,59,60,60,59,61,60,61,62,62,61,63,62,63,64,64,63,65,64,65,66,66,65,67,66,67,68,68,67,69,68,69,70,70,69,71,70,71,72,72,71,73,72,73,74,74,73,75,74,75,76,76,75,77,76,77,78,78,77,79,78,79,80,80,79,81,80,81,82,82,81,83,82,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,113,112,113,114,114,113,115,114,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,50,144,50,49,50,145,146,50,146,51,51,146,147,51,147,53,53,147,148,53,148,55,55,148,149,55,149,57,57,149,150,57,150,59,59,150,151,59,151,61,61,151,152,61,152,63,63,152,153,63,153,65,65,153,154,65,154,67,67,154,155,67,155,69,69,155,156,69,156,71,71,156,157,71,157,73,73,157,158,73,158,75,75,158,159,75,159,77,77,159,160,77,160,79,79,160,161,79,161,81,81,161,162,81,162,83,83,162,163,83,163,85,85,163,164,85,164,87,87,164,165,87,165,89,89,165,166,89,166,91,91,166,167,91,167,93,93,167,168,93,168,95,95,168,169,95,169,97,97,169,170,97,170,99,99,170,171,99,171,101,101,171,172,101,172,103,103,172,173,103,173,105,105,173,174,105,174,107,107,174,175,107,175,109,109,175,176,109,176,111,111,176,177,111,177,113,113,177,178,113,178,115,115,178,179,115,179,117,117,179,180,117,180,119,119,180,181,119,181,121,121,181,182,121,182,123,123,182,183,123,183,125,125,183,184,125,184,127,127,184,185,127,185,129,129,185,186,129,186,131,131,186,187,131,187,133,133,187,188,133,188,135,135,188,189,135,189,137,137,189,190,137,190,139,139,190,191,139,191,141,141,191,192,141,192,143,143,192,145,143,145,50,145,193,194,145,194,146,146,194,195,146,195,147,147,195,196,147,196,148,148,196,197,148,197,149,149,197,198,149,198,150,150,198,199,150,199,151,151,199,200,151,200,152,152,200,201,152,201,153,153,201,202,153,202,154,154,202,203,154,203,155,155,203,204,155,204,156,156,204,205,156,205,157,157,205,206,157,206,158,158,206,207,158,207,159,159,207,208,159,208,160,160,208,209,160,209,161,161,209,210,161,210,162,162,210,211,162,211,163,163,211,212,163,212,164,164,212,213,164,213,165,165,213,214,165,214,166,166,214,215,166,215,167,167,215,216,167,216,168,168,216,217,168,217,169,169,217,218,169,218,170,170,218,219,170,219,171,171,219,220,171,220,172,172,220,221,172,221,173,173,221,222,173,222,174,174,222,223,174,223,175,175,223,224,175,224,176,176,224,225,176,225,177,177,225,226,177,226,178,178,226,227,178,227,179,179,227,228,179,228,180,180,228,229,180,229,181,181,229,230,181,230,182,182,230,231,182,231,183,183,231,232,183,232,184,184,232,233,184,233,185,185,233,234,185,234,186,186,234,235,186,235,187,187,235,236,187,236,188,188,236,237,188,237,189,189,237,238,189,238,190,190,238,239,190,239,191,191,239,240,191,240,192,192,240,193,192,193,145,241,242,243,241,243,244,244,243,245,244,245,246,246,245,247,246,247,248,248,247,249,248,249,250,250,249,251,250,251,252,252,251,253,252,253,254,254,253,255,254,255,256,256,255,257,256,257,258,258,257,259,258,259,260,260,259,261,260,261,262,262,261,263,262,263,264,264,263,265,264,265,266,266,265,267,266,267,268,268,267,269,268,269,270,270,269,271,270,271,272,272,271,273,272,273,274,274,273,275,274,275,276,276,275,277,276,277,278,278,277,279,278,279,280,280,279,281,280,281,282,282,281,283,282,283,284,284,283,285,284,285,286,286,285,287,286,287,288,288,287,289,288,289,290,290,289,291,290,291,292,292,291,293,292,293,294,294,293,295,294,295,296,296,295,297,296,297,298,298,297,299,298,299,300,300,299,301,300,301,302,302,301,303,302,303,304,304,303,305,304,305,306,306,305,307,306,307,308,308,307,309,308,309,310,310,309,311,310,311,312,312,311,313,312,313,314,314,313,315,314,315,316,316,315,317,316,317,318,318,317,319,318,319,320,320,319,321,320,321,322,322,321,323,322,323,324,324,323,325,324,325,326,326,325,327,326,327,328,328,327,329,328,329,330,330,329,331,330,331,332,332,331,333,332,333,334,334,333,335,334,335,336,336,335,242,336,242,241,337,338,339,337,339,340,340,339,341,340,341,342,342,341,343,342,343,344,344,343,345,344,345,346,346,345,347,346,347,348,348,347,349,348,349,350,350,349,351,350,351,352,352,351,353,352,353,354,354,353,355,354,355,356,356,355,357,356,357,358,358,357,359,358,359,360,360,359,361,360,361,362,362,361,363,362,363,364,364,363,365,364,365,366,366,365,367,366,367,368,368,367,369,368,369,370,370,369,371,370,371,372,372,371,373,372,373,374,374,373,375,374,375,376,376,375,377,376,377,378,378,377,379,378,379,380,380,379,381,380,381,382,382,381,383,382,383,384,384,383,385,384,385,386,386,385,387,386,387,388,388,387,389,388,389,390,390,389,391,390,391,392,392,391,393,392,393,394,394,393,395,394,395,396,396,395,397,396,397,398,398,397,399,398,399,400,400,399,401,400,401,402,402,401,403,402,403,404,404,403,405,404,405,406,406,405,407,406,407,408,408,407,409,408,409,410,410,409,411,410,411,412,412,411,413,412,413,414,414,413,415,414,415,416,416,415,417,416,417,418,418,417,419,418,419,420,420,419,421,420,421,422,422,421,423,422,423,424,424,423,425,424,425,426,426,425,427,426,427,428,428,427,429,428,429,430,430,429,431,430,431,432,432,431,338,432,338,337,482,483,484,482,484,485,483,486,487,483,487,484,486,488,489,486,489,487,488,490,491,488,491,489,490,492,493,490,493,491,492,494,495,492,495,493,494,496,497,494,497,495,496,482,485,496,485,497,498,499,500,500,501,502,502,503,504,504,505,498,498,500,502,502,504,498,506,507,508,508,509,510,510,511,512,512,513,506,506,508,510,510,512,506,514,515,516,514,516,517,518,519,520,518,520,521,514,517,519,514,519,518,517,516,520,517,520,519,516,515,521,516,521,520,515,514,518,515,518,521,522,523,524,522,524,525,526,527,528,526,528,529,522,525,527,522,527,526,525,524,528,525,528,527,524,523,529,524,529,528,523,522,526,523,526,529,530,531,532,530,532,533,531,534,535,531,535,532,534,536,537,534,537,535,536,530,533,536,533,537,538,539,540,538,540,541,539,542,543,539,543,540,542,544,545,542,545,543,544,546,547,544,547,545,546,548,549,546,549,547,548,538,541,548,541,549,549,541,540,540,543,545,545,547,549,540,545,549,550,551,552,550,552,553,551,554,555,551,555,552,554,556,557,554,557,555,556,550,553,556,553,557,558,559,560,558,560,561,559,562,563,559,563,560,562,564,565,562,565,563,564,566,567,564,567,565,566,568,569,566,569,567,568,558,561,568,561,569,569,561,560,560,563,565,565,567,569,560,565,569,570,571,572,570,572,573,571,574,575,571,575,572,574,576,577,574,577,575,576,578,579,576,579,577,578,580,581,578,581,579,580,582,583,580,583,581,582,584,585,582,585,583,584,570,573,584,573,585,586,587,588,588,589,590,590,591,592,592,593,586,586,588,590,590,592,586,594,595,596,596,597,598,598,599,600,600,601,594,594,596,598,598,600,594,602,603,604,602,604,605,606,607,608,606,608,609,602,605,607,602,607,606,605,604,608,605,608,607,604,603,609,604,609,608,603,602,606,603,606,609,610,611,612,610,612,613,614,615,616,614,616,617,610,613,615,610,615,614,613,612,616,613,616,615,612,611,617,612,617,616,611,610,614,611,614,617,618,619,620,618,620,621,619,622,623,619,623,620,622,624,625,622,625,623,624,618,621,624,621,625,626,627,628,626,628,629,627,630,631,627,631,628,630,632,633,630,633,631,632,634,635,632,635,633,634,636,637,634,637,635,636,626,629,636,629,637,637,629,628,628,631,633,633,635,637,628,633,637,638,639,640,638,640,641,639,642,643,639,643,640,642,644,645,642,645,643,644,638,641,644,641,645,646,647,648,646,648,649,647,650,651,647,651,648,650,652,653,650,653,651,652,654,655,652,655,653,654,656,657,654,657,655,656,646,649,656,649,657,657,649,648,648,651,653,653,655,657,648,653,657],far:288},distance:{w:.818,h:.299,r:.042,v:[0,0,0,0,-4050,-1075,0,0,-3999,-1265,0,0,-3860,-1404,0,0,-3670,-1455,0,0,3670,-1455,0,0,3860,-1404,0,0,3999,-1265,0,0,4050,-1075,0,0,4050,1075,0,0,3999,1265,0,0,3860,1404,0,0,3670,1455,0,0,-3670,1455,0,0,-3860,1404,0,0,-3999,1265,0,0,-4050,1075,0,0,-4050,-1075,0,2,-4090,-1075,30,2,-4034,-1285,30,2,-3999,-1265,0,2,-3880,-1439,30,2,-3860,-1404,0,2,-3670,-1495,30,2,-3670,-1455,0,2,3670,-1495,30,2,3670,-1455,0,2,3880,-1439,30,2,3860,-1404,0,2,4034,-1285,30,2,3999,-1265,0,2,4090,-1075,30,2,4050,-1075,0,2,4090,1075,30,2,4050,1075,0,2,4034,1285,30,2,3999,1265,0,2,3880,1439,30,2,3860,1404,0,2,3670,1495,30,2,3670,1455,0,2,-3670,1495,30,2,-3670,1455,0,2,-3880,1439,30,2,-3860,1404,0,2,-4034,1285,30,2,-3999,1265,0,2,-4090,1075,30,2,-4050,1075,0,2,-4090,-1075,180,2,-4034,-1285,180,2,-3880,-1439,180,2,-3670,-1495,180,2,3670,-1495,180,2,3880,-1439,180,2,4034,-1285,180,2,4090,-1075,180,2,4090,1075,180,2,4034,1285,180,2,3880,1439,180,2,3670,1495,180,2,-3670,1495,180,2,-3880,1439,180,2,-4034,1285,180,2,-4090,1075,180,2,-4060,-1075,210,2,-4008,-1270,210,2,-3865,-1413,210,2,-3670,-1465,210,2,3670,-1465,210,2,3865,-1413,210,2,4008,-1270,210,2,4060,-1075,210,2,4060,1075,210,2,4008,1270,210,2,3865,1413,210,2,3670,1465,210,2,-3670,1465,210,2,-3865,1413,210,2,-4008,1270,210,2,-4060,1075,210,2,-4060,-1075,210,1,-3950,-1075,210,1,-3912,-1215,210,1,-4008,-1270,210,1,-3810,-1317,210,1,-3865,-1413,210,1,-3670,-1355,210,1,-3670,-1465,210,1,3670,-1355,210,1,3670,-1465,210,1,3810,-1317,210,1,3865,-1413,210,1,3912,-1215,210,1,4008,-1270,210,1,3950,-1075,210,1,4060,-1075,210,1,3950,1075,210,1,4060,1075,210,1,3912,1215,210,1,4008,1270,210,1,3810,1317,210,1,3865,1413,210,1,3670,1355,210,1,3670,1465,210,1,-3670,1355,210,1,-3670,1465,210,1,-3810,1317,210,1,-3865,1413,210,1,-3912,1215,210,1,-4008,1270,210,1,-3950,1075,210,1,-4060,1075,210,1,-3950,-1075,210,4,-3910,-1075,80,4,-3878,-1195,80,4,-3912,-1215,210,4,-3790,-1283,80,4,-3810,-1317,210,4,-3670,-1315,80,4,-3670,-1355,210,4,3670,-1315,80,4,3670,-1355,210,4,3790,-1283,80,4,3810,-1317,210,4,3878,-1195,80,4,3912,-1215,210,4,3910,-1075,80,4,3950,-1075,210,4,3910,1075,80,4,3950,1075,210,4,3878,1195,80,4,3912,1215,210,4,3790,1283,80,4,3810,1317,210,4,3670,1315,80,4,3670,1355,210,4,-3670,1315,80,4,-3670,1355,210,4,-3790,1283,80,4,-3810,1317,210,4,-3878,1195,80,4,-3912,1215,210,4,-3910,1075,80,4,-3950,1075,210,4,-3878,-1195,80,3,-3910,-1075,80,3,0,0,80,3,-3790,-1283,80,3,-3670,-1315,80,3,3670,-1315,80,3,3790,-1283,80,3,3878,-1195,80,3,3910,-1075,80,3,3910,1075,80,3,3878,1195,80,3,3790,1283,80,3,3670,1315,80,3,-3670,1315,80,3,-3790,1283,80,3,-3878,1195,80,3,-3910,1075,80,3,-2195,-210,70,1,-2195,-280,130,1,2195,-280,130,1,2195,-210,70,1,-2195,-280,340,1,2195,-280,340,1,-2195,-210,410,1,2195,-210,410,1,-2195,210,410,1,2195,210,410,1,-2195,280,340,1,2195,280,340,1,-2195,280,130,1,2195,280,130,1,-2195,210,70,1,2195,210,70,1,-2195,-210,70,4,-2195,210,70,4,-2195,280,130,4,-2195,280,340,4,-2195,210,410,4,-2195,-210,410,4,-2195,-280,340,4,-2195,-280,130,4,2195,210,70,4,2195,-210,70,4,2195,-280,130,4,2195,-280,340,4,2195,-210,410,4,2195,210,410,4,2195,280,340,4,2195,280,130,4,-655,-285,400,4,-655,-285,680,4,655,-285,680,4,655,-285,400,4,-655,285,400,4,655,285,400,4,655,285,680,4,-655,285,680,4,-630,-215,1320,5,-630,-215,1460,5,630,-215,1460,5,630,-215,1320,5,-630,215,1320,5,630,215,1320,5,630,215,1460,5,-630,215,1460,5,-420,0,625,4,-480,-60,625,4,-480,-60,1495,4,-420,0,1495,4,-540,0,625,4,-540,0,1495,4,-480,60,625,4,-480,60,1495,4,-380,0,1455,2,-430,-87,1455,2,-430,-87,1565,2,-380,0,1565,2,-530,-87,1455,2,-530,-87,1565,2,-580,0,1455,2,-580,0,1565,2,-530,87,1455,2,-530,87,1565,2,-430,87,1455,2,-430,87,1565,2,540,0,625,4,480,-60,625,4,480,-60,1495,4,540,0,1495,4,420,0,625,4,420,0,1495,4,480,60,625,4,480,60,1495,4,580,0,1455,2,530,-87,1455,2,530,-87,1565,2,580,0,1565,2,430,-87,1455,2,430,-87,1565,2,380,0,1455,2,380,0,1565,2,430,87,1455,2,430,87,1565,2,530,87,1455,2,530,87,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249],far:96},tunnel:{w:.872,h:.926,r:.054,v:[0,0,0,0,-4320,-4090,0,0,-4253,-4340,0,0,-4070,-4523,0,0,-3820,-4590,0,0,3820,-4590,0,0,4070,-4523,0,0,4253,-4340,0,0,4320,-4090,0,0,4320,4090,0,0,4253,4340,0,0,4070,4523,0,0,3820,4590,0,0,-3820,4590,0,0,-4070,4523,0,0,-4253,4340,0,0,-4320,4090,0,0,-4320,-4090,0,2,-4360,-4090,30,2,-4288,-4360,30,2,-4253,-4340,0,2,-4090,-4558,30,2,-4070,-4523,0,2,-3820,-4630,30,2,-3820,-4590,0,2,3820,-4630,30,2,3820,-4590,0,2,4090,-4558,30,2,4070,-4523,0,2,4288,-4360,30,2,4253,-4340,0,2,4360,-4090,30,2,4320,-4090,0,2,4360,4090,30,2,4320,4090,0,2,4288,4360,30,2,4253,4340,0,2,4090,4558,30,2,4070,4523,0,2,3820,4630,30,2,3820,4590,0,2,-3820,4630,30,2,-3820,4590,0,2,-4090,4558,30,2,-4070,4523,0,2,-4288,4360,30,2,-4253,4340,0,2,-4360,4090,30,2,-4320,4090,0,2,-4360,-4090,180,2,-4288,-4360,180,2,-4090,-4558,180,2,-3820,-4630,180,2,3820,-4630,180,2,4090,-4558,180,2,4288,-4360,180,2,4360,-4090,180,2,4360,4090,180,2,4288,4360,180,2,4090,4558,180,2,3820,4630,180,2,-3820,4630,180,2,-4090,4558,180,2,-4288,4360,180,2,-4360,4090,180,2,-4330,-4090,210,2,-4262,-4345,210,2,-4075,-4532,210,2,-3820,-4600,210,2,3820,-4600,210,2,4075,-4532,210,2,4262,-4345,210,2,4330,-4090,210,2,4330,4090,210,2,4262,4345,210,2,4075,4532,210,2,3820,4600,210,2,-3820,4600,210,2,-4075,4532,210,2,-4262,4345,210,2,-4330,4090,210,2,-4330,-4090,210,1,-4220,-4090,210,1,-4166,-4290,210,1,-4262,-4345,210,1,-4020,-4436,210,1,-4075,-4532,210,1,-3820,-4490,210,1,-3820,-4600,210,1,3820,-4490,210,1,3820,-4600,210,1,4020,-4436,210,1,4075,-4532,210,1,4166,-4290,210,1,4262,-4345,210,1,4220,-4090,210,1,4330,-4090,210,1,4220,4090,210,1,4330,4090,210,1,4166,4290,210,1,4262,4345,210,1,4020,4436,210,1,4075,4532,210,1,3820,4490,210,1,3820,4600,210,1,-3820,4490,210,1,-3820,4600,210,1,-4020,4436,210,1,-4075,4532,210,1,-4166,4290,210,1,-4262,4345,210,1,-4220,4090,210,1,-4330,4090,210,1,-4220,-4090,210,4,-4180,-4090,80,4,-4132,-4270,80,4,-4166,-4290,210,4,-4e3,-4402,80,4,-4020,-4436,210,4,-3820,-4450,80,4,-3820,-4490,210,4,3820,-4450,80,4,3820,-4490,210,4,4e3,-4402,80,4,4020,-4436,210,4,4132,-4270,80,4,4166,-4290,210,4,4180,-4090,80,4,4220,-4090,210,4,4180,4090,80,4,4220,4090,210,4,4132,4270,80,4,4166,4290,210,4,4e3,4402,80,4,4020,4436,210,4,3820,4450,80,4,3820,4490,210,4,-3820,4450,80,4,-3820,4490,210,4,-4e3,4402,80,4,-4020,4436,210,4,-4132,4270,80,4,-4166,4290,210,4,-4180,4090,80,4,-4220,4090,210,4,-4132,-4270,80,3,-4180,-4090,80,3,0,0,80,3,-4e3,-4402,80,3,-3820,-4450,80,3,3820,-4450,80,3,4e3,-4402,80,3,4132,-4270,80,3,4180,-4090,80,3,4180,4090,80,3,4132,4270,80,3,4e3,4402,80,3,3820,4450,80,3,-3820,4450,80,3,-4e3,4402,80,3,-4132,4270,80,3,-4180,4090,80,3,-2341,-2294,70,1,-2341,-2363,130,1,2341,-2363,130,1,2341,-2294,70,1,-2341,-2363,340,1,2341,-2363,340,1,-2341,-2294,410,1,2341,-2294,410,1,-2341,-1874,410,1,2341,-1874,410,1,-2341,-1804,340,1,2341,-1804,340,1,-2341,-1804,130,1,2341,-1804,130,1,-2341,-1874,70,1,2341,-1874,70,1,-2341,-2294,70,4,-2341,-1874,70,4,-2341,-1804,130,4,-2341,-1804,340,4,-2341,-1874,410,4,-2341,-2294,410,4,-2341,-2363,340,4,-2341,-2363,130,4,2341,-1874,70,4,2341,-2294,70,4,2341,-2363,130,4,2341,-2363,340,4,2341,-2294,410,4,2341,-1874,410,4,2341,-1804,340,4,2341,-1804,130,4,-655,-2368,400,4,-655,-2368,680,4,655,-2368,680,4,655,-2368,400,4,-655,-1798,400,4,655,-1798,400,4,655,-1798,680,4,-655,-1798,680,4,-630,-2298,1320,5,-630,-2298,1460,5,630,-2298,1460,5,630,-2298,1320,5,-630,-1868,1320,5,630,-1868,1320,5,630,-1868,1460,5,-630,-1868,1460,5,-420,-2084,625,4,-480,-2144,625,4,-480,-2144,1495,4,-420,-2084,1495,4,-540,-2084,625,4,-540,-2084,1495,4,-480,-2024,625,4,-480,-2024,1495,4,-380,-2084,1455,2,-430,-2170,1455,2,-430,-2170,1565,2,-380,-2084,1565,2,-530,-2170,1455,2,-530,-2170,1565,2,-580,-2084,1455,2,-580,-2084,1565,2,-530,-1997,1455,2,-530,-1997,1565,2,-430,-1997,1455,2,-430,-1997,1565,2,540,-2084,625,4,480,-2144,625,4,480,-2144,1495,4,540,-2084,1495,4,420,-2084,625,4,420,-2084,1495,4,480,-2024,625,4,480,-2024,1495,4,580,-2084,1455,2,530,-2170,1455,2,530,-2170,1565,2,580,-2084,1565,2,430,-2170,1455,2,430,-2170,1565,2,380,-2084,1455,2,380,-2084,1565,2,430,-1997,1455,2,430,-1997,1565,2,530,-1997,1455,2,530,-1997,1565,2,-2341,1874,70,1,-2341,1804,130,1,2341,1804,130,1,2341,1874,70,1,-2341,1804,340,1,2341,1804,340,1,-2341,1874,410,1,2341,1874,410,1,-2341,2294,410,1,2341,2294,410,1,-2341,2363,340,1,2341,2363,340,1,-2341,2363,130,1,2341,2363,130,1,-2341,2294,70,1,2341,2294,70,1,-2341,1874,70,4,-2341,2294,70,4,-2341,2363,130,4,-2341,2363,340,4,-2341,2294,410,4,-2341,1874,410,4,-2341,1804,340,4,-2341,1804,130,4,2341,2294,70,4,2341,1874,70,4,2341,1804,130,4,2341,1804,340,4,2341,1874,410,4,2341,2294,410,4,2341,2363,340,4,2341,2363,130,4,-655,1798,400,4,-655,1798,680,4,655,1798,680,4,655,1798,400,4,-655,2368,400,4,655,2368,400,4,655,2368,680,4,-655,2368,680,4,-630,1868,1320,5,-630,1868,1460,5,630,1868,1460,5,630,1868,1320,5,-630,2298,1320,5,630,2298,1320,5,630,2298,1460,5,-630,2298,1460,5,-420,2084,625,4,-480,2024,625,4,-480,2024,1495,4,-420,2084,1495,4,-540,2084,625,4,-540,2084,1495,4,-480,2144,625,4,-480,2144,1495,4,-380,2084,1455,2,-430,1997,1455,2,-430,1997,1565,2,-380,2084,1565,2,-530,1997,1455,2,-530,1997,1565,2,-580,2084,1455,2,-580,2084,1565,2,-530,2170,1455,2,-530,2170,1565,2,-430,2170,1455,2,-430,2170,1565,2,540,2084,625,4,480,2024,625,4,480,2024,1495,4,540,2084,1495,4,420,2084,625,4,420,2084,1495,4,480,2144,625,4,480,2144,1495,4,580,2084,1455,2,530,1997,1455,2,530,1997,1565,2,580,2084,1565,2,430,1997,1455,2,430,1997,1565,2,380,2084,1455,2,380,2084,1565,2,430,2170,1455,2,430,2170,1565,2,530,2170,1455,2,530,2170,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249,250,251,252,250,252,253,251,254,255,251,255,252,254,256,257,254,257,255,256,258,259,256,259,257,258,260,261,258,261,259,260,262,263,260,263,261,262,264,265,262,265,263,264,250,253,264,253,265,266,267,268,268,269,270,270,271,272,272,273,266,266,268,270,270,272,266,274,275,276,276,277,278,278,279,280,280,281,274,274,276,278,278,280,274,282,283,284,282,284,285,286,287,288,286,288,289,282,285,287,282,287,286,285,284,288,285,288,287,284,283,289,284,289,288,283,282,286,283,286,289,290,291,292,290,292,293,294,295,296,294,296,297,290,293,295,290,295,294,293,292,296,293,296,295,292,291,297,292,297,296,291,290,294,291,294,297,298,299,300,298,300,301,299,302,303,299,303,300,302,304,305,302,305,303,304,298,301,304,301,305,306,307,308,306,308,309,307,310,311,307,311,308,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,306,309,316,309,317,317,309,308,308,311,313,313,315,317,308,313,317,318,319,320,318,320,321,319,322,323,319,323,320,322,324,325,322,325,323,324,318,321,324,321,325,326,327,328,326,328,329,327,330,331,327,331,328,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,326,329,336,329,337,337,329,328,328,331,333,333,335,337,328,333,337],far:96},direction:{w:2.815,h:.864,r:.064,v:[0,0,0,0,-14035,-3680,0,0,-13955,-3980,0,0,-13735,-4200,0,0,-13435,-4280,0,0,13435,-4280,0,0,13735,-4200,0,0,13955,-3980,0,0,14035,-3680,0,0,14035,3680,0,0,13955,3980,0,0,13735,4200,0,0,13435,4280,0,0,-13435,4280,0,0,-13735,4200,0,0,-13955,3980,0,0,-14035,3680,0,0,-14035,-3680,0,2,-14075,-3680,30,2,-13989,-4e3,30,2,-13955,-3980,0,2,-13755,-4234,30,2,-13735,-4200,0,2,-13435,-4320,30,2,-13435,-4280,0,2,13435,-4320,30,2,13435,-4280,0,2,13755,-4234,30,2,13735,-4200,0,2,13989,-4e3,30,2,13955,-3980,0,2,14075,-3680,30,2,14035,-3680,0,2,14075,3680,30,2,14035,3680,0,2,13989,4e3,30,2,13955,3980,0,2,13755,4234,30,2,13735,4200,0,2,13435,4320,30,2,13435,4280,0,2,-13435,4320,30,2,-13435,4280,0,2,-13755,4234,30,2,-13735,4200,0,2,-13989,4e3,30,2,-13955,3980,0,2,-14075,3680,30,2,-14035,3680,0,2,-14075,-3680,180,2,-13989,-4e3,180,2,-13755,-4234,180,2,-13435,-4320,180,2,13435,-4320,180,2,13755,-4234,180,2,13989,-4e3,180,2,14075,-3680,180,2,14075,3680,180,2,13989,4e3,180,2,13755,4234,180,2,13435,4320,180,2,-13435,4320,180,2,-13755,4234,180,2,-13989,4e3,180,2,-14075,3680,180,2,-14045,-3680,210,2,-13963,-3985,210,2,-13740,-4208,210,2,-13435,-4290,210,2,13435,-4290,210,2,13740,-4208,210,2,13963,-3985,210,2,14045,-3680,210,2,14045,3680,210,2,13963,3985,210,2,13740,4208,210,2,13435,4290,210,2,-13435,4290,210,2,-13740,4208,210,2,-13963,3985,210,2,-14045,3680,210,2,-14045,-3680,210,1,-13935,-3680,210,1,-13868,-3930,210,1,-13963,-3985,210,1,-13685,-4113,210,1,-13740,-4208,210,1,-13435,-4180,210,1,-13435,-4290,210,1,13435,-4180,210,1,13435,-4290,210,1,13685,-4113,210,1,13740,-4208,210,1,13868,-3930,210,1,13963,-3985,210,1,13935,-3680,210,1,14045,-3680,210,1,13935,3680,210,1,14045,3680,210,1,13868,3930,210,1,13963,3985,210,1,13685,4113,210,1,13740,4208,210,1,13435,4180,210,1,13435,4290,210,1,-13435,4180,210,1,-13435,4290,210,1,-13685,4113,210,1,-13740,4208,210,1,-13868,3930,210,1,-13963,3985,210,1,-13935,3680,210,1,-14045,3680,210,1,-13935,-3680,210,4,-13895,-3680,80,4,-13833,-3910,80,4,-13868,-3930,210,4,-13665,-4078,80,4,-13685,-4113,210,4,-13435,-4140,80,4,-13435,-4180,210,4,13435,-4140,80,4,13435,-4180,210,4,13665,-4078,80,4,13685,-4113,210,4,13833,-3910,80,4,13868,-3930,210,4,13895,-3680,80,4,13935,-3680,210,4,13895,3680,80,4,13935,3680,210,4,13833,3910,80,4,13868,3930,210,4,13665,4078,80,4,13685,4113,210,4,13435,4140,80,4,13435,4180,210,4,-13435,4140,80,4,-13435,4180,210,4,-13665,4078,80,4,-13685,4113,210,4,-13833,3910,80,4,-13868,3930,210,4,-13895,3680,80,4,-13935,3680,210,4,-13833,-3910,80,3,-13895,-3680,80,3,0,0,80,3,-13665,-4078,80,3,-13435,-4140,80,3,13435,-4140,80,3,13665,-4078,80,3,13833,-3910,80,3,13895,-3680,80,3,13895,3680,80,3,13833,3910,80,3,13665,4078,80,3,13435,4140,80,3,-13435,4140,80,3,-13665,4078,80,3,-13833,3910,80,3,-13895,3680,80,3,-12875,-2154,70,1,-12875,-2224,130,1,-4725,-2224,130,1,-4725,-2154,70,1,-12875,-2224,340,1,-4725,-2224,340,1,-12875,-2154,410,1,-4725,-2154,410,1,-12875,-1734,410,1,-4725,-1734,410,1,-12875,-1664,340,1,-4725,-1664,340,1,-12875,-1664,130,1,-4725,-1664,130,1,-12875,-1734,70,1,-4725,-1734,70,1,-12875,-2154,70,4,-12875,-1734,70,4,-12875,-1664,130,4,-12875,-1664,340,4,-12875,-1734,410,4,-12875,-2154,410,4,-12875,-2224,340,4,-12875,-2224,130,4,-4725,-1734,70,4,-4725,-2154,70,4,-4725,-2224,130,4,-4725,-2224,340,4,-4725,-2154,410,4,-4725,-1734,410,4,-4725,-1664,340,4,-4725,-1664,130,4,-9455,-2229,400,4,-9455,-2229,680,4,-8145,-2229,680,4,-8145,-2229,400,4,-9455,-1659,400,4,-8145,-1659,400,4,-8145,-1659,680,4,-9455,-1659,680,4,-9430,-2159,1320,5,-9430,-2159,1460,5,-8170,-2159,1460,5,-8170,-2159,1320,5,-9430,-1729,1320,5,-8170,-1729,1320,5,-8170,-1729,1460,5,-9430,-1729,1460,5,-9220,-1944,625,4,-9280,-2004,625,4,-9280,-2004,1495,4,-9220,-1944,1495,4,-9340,-1944,625,4,-9340,-1944,1495,4,-9280,-1884,625,4,-9280,-1884,1495,4,-9180,-1944,1455,2,-9230,-2031,1455,2,-9230,-2031,1565,2,-9180,-1944,1565,2,-9330,-2031,1455,2,-9330,-2031,1565,2,-9380,-1944,1455,2,-9380,-1944,1565,2,-9330,-1857,1455,2,-9330,-1857,1565,2,-9230,-1857,1455,2,-9230,-1857,1565,2,-8260,-1944,625,4,-8320,-2004,625,4,-8320,-2004,1495,4,-8260,-1944,1495,4,-8380,-1944,625,4,-8380,-1944,1495,4,-8320,-1884,625,4,-8320,-1884,1495,4,-8220,-1944,1455,2,-8270,-2031,1455,2,-8270,-2031,1565,2,-8220,-1944,1565,2,-8370,-2031,1455,2,-8370,-2031,1565,2,-8420,-1944,1455,2,-8420,-1944,1565,2,-8370,-1857,1455,2,-8370,-1857,1565,2,-8270,-1857,1455,2,-8270,-1857,1565,2,4725,-2154,70,1,4725,-2224,130,1,12875,-2224,130,1,12875,-2154,70,1,4725,-2224,340,1,12875,-2224,340,1,4725,-2154,410,1,12875,-2154,410,1,4725,-1734,410,1,12875,-1734,410,1,4725,-1664,340,1,12875,-1664,340,1,4725,-1664,130,1,12875,-1664,130,1,4725,-1734,70,1,12875,-1734,70,1,4725,-2154,70,4,4725,-1734,70,4,4725,-1664,130,4,4725,-1664,340,4,4725,-1734,410,4,4725,-2154,410,4,4725,-2224,340,4,4725,-2224,130,4,12875,-1734,70,4,12875,-2154,70,4,12875,-2224,130,4,12875,-2224,340,4,12875,-2154,410,4,12875,-1734,410,4,12875,-1664,340,4,12875,-1664,130,4,8145,-2229,400,4,8145,-2229,680,4,9455,-2229,680,4,9455,-2229,400,4,8145,-1659,400,4,9455,-1659,400,4,9455,-1659,680,4,8145,-1659,680,4,8170,-2159,1320,5,8170,-2159,1460,5,9430,-2159,1460,5,9430,-2159,1320,5,8170,-1729,1320,5,9430,-1729,1320,5,9430,-1729,1460,5,8170,-1729,1460,5,8380,-1944,625,4,8320,-2004,625,4,8320,-2004,1495,4,8380,-1944,1495,4,8260,-1944,625,4,8260,-1944,1495,4,8320,-1884,625,4,8320,-1884,1495,4,8420,-1944,1455,2,8370,-2031,1455,2,8370,-2031,1565,2,8420,-1944,1565,2,8270,-2031,1455,2,8270,-2031,1565,2,8220,-1944,1455,2,8220,-1944,1565,2,8270,-1857,1455,2,8270,-1857,1565,2,8370,-1857,1455,2,8370,-1857,1565,2,9340,-1944,625,4,9280,-2004,625,4,9280,-2004,1495,4,9340,-1944,1495,4,9220,-1944,625,4,9220,-1944,1495,4,9280,-1884,625,4,9280,-1884,1495,4,9380,-1944,1455,2,9330,-2031,1455,2,9330,-2031,1565,2,9380,-1944,1565,2,9230,-2031,1455,2,9230,-2031,1565,2,9180,-1944,1455,2,9180,-1944,1565,2,9230,-1857,1455,2,9230,-1857,1565,2,9330,-1857,1455,2,9330,-1857,1565,2,-12875,1734,70,1,-12875,1664,130,1,-4725,1664,130,1,-4725,1734,70,1,-12875,1664,340,1,-4725,1664,340,1,-12875,1734,410,1,-4725,1734,410,1,-12875,2154,410,1,-4725,2154,410,1,-12875,2224,340,1,-4725,2224,340,1,-12875,2224,130,1,-4725,2224,130,1,-12875,2154,70,1,-4725,2154,70,1,-12875,1734,70,4,-12875,2154,70,4,-12875,2224,130,4,-12875,2224,340,4,-12875,2154,410,4,-12875,1734,410,4,-12875,1664,340,4,-12875,1664,130,4,-4725,2154,70,4,-4725,1734,70,4,-4725,1664,130,4,-4725,1664,340,4,-4725,1734,410,4,-4725,2154,410,4,-4725,2224,340,4,-4725,2224,130,4,-9455,1659,400,4,-9455,1659,680,4,-8145,1659,680,4,-8145,1659,400,4,-9455,2229,400,4,-8145,2229,400,4,-8145,2229,680,4,-9455,2229,680,4,-9430,1729,1320,5,-9430,1729,1460,5,-8170,1729,1460,5,-8170,1729,1320,5,-9430,2159,1320,5,-8170,2159,1320,5,-8170,2159,1460,5,-9430,2159,1460,5,-9220,1944,625,4,-9280,1884,625,4,-9280,1884,1495,4,-9220,1944,1495,4,-9340,1944,625,4,-9340,1944,1495,4,-9280,2004,625,4,-9280,2004,1495,4,-9180,1944,1455,2,-9230,1857,1455,2,-9230,1857,1565,2,-9180,1944,1565,2,-9330,1857,1455,2,-9330,1857,1565,2,-9380,1944,1455,2,-9380,1944,1565,2,-9330,2031,1455,2,-9330,2031,1565,2,-9230,2031,1455,2,-9230,2031,1565,2,-8260,1944,625,4,-8320,1884,625,4,-8320,1884,1495,4,-8260,1944,1495,4,-8380,1944,625,4,-8380,1944,1495,4,-8320,2004,625,4,-8320,2004,1495,4,-8220,1944,1455,2,-8270,1857,1455,2,-8270,1857,1565,2,-8220,1944,1565,2,-8370,1857,1455,2,-8370,1857,1565,2,-8420,1944,1455,2,-8420,1944,1565,2,-8370,2031,1455,2,-8370,2031,1565,2,-8270,2031,1455,2,-8270,2031,1565,2,4725,1734,70,1,4725,1664,130,1,12875,1664,130,1,12875,1734,70,1,4725,1664,340,1,12875,1664,340,1,4725,1734,410,1,12875,1734,410,1,4725,2154,410,1,12875,2154,410,1,4725,2224,340,1,12875,2224,340,1,4725,2224,130,1,12875,2224,130,1,4725,2154,70,1,12875,2154,70,1,4725,1734,70,4,4725,2154,70,4,4725,2224,130,4,4725,2224,340,4,4725,2154,410,4,4725,1734,410,4,4725,1664,340,4,4725,1664,130,4,12875,2154,70,4,12875,1734,70,4,12875,1664,130,4,12875,1664,340,4,12875,1734,410,4,12875,2154,410,4,12875,2224,340,4,12875,2224,130,4,8145,1659,400,4,8145,1659,680,4,9455,1659,680,4,9455,1659,400,4,8145,2229,400,4,9455,2229,400,4,9455,2229,680,4,8145,2229,680,4,8170,1729,1320,5,8170,1729,1460,5,9430,1729,1460,5,9430,1729,1320,5,8170,2159,1320,5,9430,2159,1320,5,9430,2159,1460,5,8170,2159,1460,5,8380,1944,625,4,8320,1884,625,4,8320,1884,1495,4,8380,1944,1495,4,8260,1944,625,4,8260,1944,1495,4,8320,2004,625,4,8320,2004,1495,4,8420,1944,1455,2,8370,1857,1455,2,8370,1857,1565,2,8420,1944,1565,2,8270,1857,1455,2,8270,1857,1565,2,8220,1944,1455,2,8220,1944,1565,2,8270,2031,1455,2,8270,2031,1565,2,8370,2031,1455,2,8370,2031,1565,2,9340,1944,625,4,9280,1884,625,4,9280,1884,1495,4,9340,1944,1495,4,9220,1944,625,4,9220,1944,1495,4,9280,2004,625,4,9280,2004,1495,4,9380,1944,1455,2,9330,1857,1455,2,9330,1857,1565,2,9380,1944,1565,2,9230,1857,1455,2,9230,1857,1565,2,9180,1944,1455,2,9180,1944,1565,2,9230,2031,1455,2,9230,2031,1565,2,9330,2031,1455,2,9330,2031,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249,250,251,252,250,252,253,251,254,255,251,255,252,254,256,257,254,257,255,256,258,259,256,259,257,258,260,261,258,261,259,260,262,263,260,263,261,262,264,265,262,265,263,264,250,253,264,253,265,266,267,268,268,269,270,270,271,272,272,273,266,266,268,270,270,272,266,274,275,276,276,277,278,278,279,280,280,281,274,274,276,278,278,280,274,282,283,284,282,284,285,286,287,288,286,288,289,282,285,287,282,287,286,285,284,288,285,288,287,284,283,289,284,289,288,283,282,286,283,286,289,290,291,292,290,292,293,294,295,296,294,296,297,290,293,295,290,295,294,293,292,296,293,296,295,292,291,297,292,297,296,291,290,294,291,294,297,298,299,300,298,300,301,299,302,303,299,303,300,302,304,305,302,305,303,304,298,301,304,301,305,306,307,308,306,308,309,307,310,311,307,311,308,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,306,309,316,309,317,317,309,308,308,311,313,313,315,317,308,313,317,318,319,320,318,320,321,319,322,323,319,323,320,322,324,325,322,325,323,324,318,321,324,321,325,326,327,328,326,328,329,327,330,331,327,331,328,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,326,329,336,329,337,337,329,328,328,331,333,333,335,337,328,333,337,338,339,340,338,340,341,339,342,343,339,343,340,342,344,345,342,345,343,344,346,347,344,347,345,346,348,349,346,349,347,348,350,351,348,351,349,350,352,353,350,353,351,352,338,341,352,341,353,354,355,356,356,357,358,358,359,360,360,361,354,354,356,358,358,360,354,362,363,364,364,365,366,366,367,368,368,369,362,362,364,366,366,368,362,370,371,372,370,372,373,374,375,376,374,376,377,370,373,375,370,375,374,373,372,376,373,376,375,372,371,377,372,377,376,371,370,374,371,374,377,378,379,380,378,380,381,382,383,384,382,384,385,378,381,383,378,383,382,381,380,384,381,384,383,380,379,385,380,385,384,379,378,382,379,382,385,386,387,388,386,388,389,387,390,391,387,391,388,390,392,393,390,393,391,392,386,389,392,389,393,394,395,396,394,396,397,395,398,399,395,399,396,398,400,401,398,401,399,400,402,403,400,403,401,402,404,405,402,405,403,404,394,397,404,397,405,405,397,396,396,399,401,401,403,405,396,401,405,406,407,408,406,408,409,407,410,411,407,411,408,410,412,413,410,413,411,412,406,409,412,409,413,414,415,416,414,416,417,415,418,419,415,419,416,418,420,421,418,421,419,420,422,423,420,423,421,422,424,425,422,425,423,424,414,417,424,417,425,425,417,416,416,419,421,421,423,425,416,421,425,426,427,428,426,428,429,427,430,431,427,431,428,430,432,433,430,433,431,432,434,435,432,435,433,434,436,437,434,437,435,436,438,439,436,439,437,438,440,441,438,441,439,440,426,429,440,429,441,442,443,444,444,445,446,446,447,448,448,449,442,442,444,446,446,448,442,450,451,452,452,453,454,454,455,456,456,457,450,450,452,454,454,456,450,458,459,460,458,460,461,462,463,464,462,464,465,458,461,463,458,463,462,461,460,464,461,464,463,460,459,465,460,465,464,459,458,462,459,462,465,466,467,468,466,468,469,470,471,472,470,472,473,466,469,471,466,471,470,469,468,472,469,472,471,468,467,473,468,473,472,467,466,470,467,470,473,474,475,476,474,476,477,475,478,479,475,479,476,478,480,481,478,481,479,480,474,477,480,477,481,482,483,484,482,484,485,483,486,487,483,487,484,486,488,489,486,489,487,488,490,491,488,491,489,490,492,493,490,493,491,492,482,485,492,485,493,493,485,484,484,487,489,489,491,493,484,489,493,494,495,496,494,496,497,495,498,499,495,499,496,498,500,501,498,501,499,500,494,497,500,497,501,502,503,504,502,504,505,503,506,507,503,507,504,506,508,509,506,509,507,508,510,511,508,511,509,510,512,513,510,513,511,512,502,505,512,505,513,513,505,504,504,507,509,509,511,513,504,509,513],far:96},post:{w:.07,h:1,r:0,v:[350,-1e4,1e3,1,283,-1e4,1206,1,283,0,1206,1,350,0,1e3,1,108,-1e4,1333,1,108,0,1333,1,-108,-1e4,1333,1,-108,0,1333,1,-283,-1e4,1206,1,-283,0,1206,1,-350,-1e4,1e3,1,-350,0,1e3,1,-283,-1e4,794,1,-283,0,794,1,-108,-1e4,667,1,-108,0,667,1,108,-1e4,667,1,108,0,667,1,283,-1e4,794,1,283,0,794,1,370,-180,1e3,6,262,-180,1262,6,262,0,1262,6,370,0,1e3,6,0,-180,1370,6,0,0,1370,6,-262,-180,1262,6,-262,0,1262,6,-370,-180,1e3,6,-370,0,1e3,6,-262,-180,738,6,-262,0,738,6,0,-180,630,6,0,0,630,6,262,-180,738,6,262,0,738,6,380,-10,1e3,2,269,-10,1269,2,269,50,1269,2,380,50,1e3,2,0,-10,1380,2,0,50,1380,2,-269,-10,1269,2,-269,50,1269,2,-380,-10,1e3,2,-380,50,1e3,2,-269,-10,731,2,-269,50,731,2,0,-10,620,2,0,50,620,2,269,-10,731,2,269,50,731,2],i:[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,0,3,18,3,19,19,3,2,2,5,7,7,9,11,11,13,15,15,17,19,19,2,7,7,11,15,7,15,19,20,21,22,20,22,23,21,24,25,21,25,22,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,32,33,30,33,31,32,34,35,32,35,33,34,20,23,34,23,35,20,34,32,32,30,28,28,26,24,24,21,20,20,32,28,28,24,20,36,37,38,36,38,39,37,40,41,37,41,38,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,36,39,50,39,51,51,39,38,38,41,43,43,45,47,47,49,51,51,38,43,43,47,51],far:84},base:{w:.122,h:.169,r:0,v:[580,-670,1e3,3,469,-670,1341,3,469,1230,1341,3,580,1230,1e3,3,179,-670,1552,3,179,1230,1552,3,-179,-670,1552,3,-179,1230,1552,3,-469,-670,1341,3,-469,1230,1341,3,-580,-670,1e3,3,-580,1230,1e3,3,-469,-670,659,3,-469,1230,659,3,-179,-670,448,3,-179,1230,448,3,179,-670,448,3,179,1230,448,3,469,-670,659,3,469,1230,659,3,610,1215,1e3,2,431,1215,1431,2,431,1405,1431,2,610,1405,1e3,2,0,1215,1610,2,0,1405,1610,2,-431,1215,1431,2,-431,1405,1431,2,-610,1215,1e3,2,-610,1405,1e3,2,-431,1215,569,2,-431,1405,569,2,0,1215,390,2,0,1405,390,2,431,1215,569,2,431,1405,569,2,440,1390,1e3,4,311,1390,1311,4,311,1690,1311,4,440,1690,1e3,4,0,1390,1440,4,0,1690,1440,4,-311,1390,1311,4,-311,1690,1311,4,-440,1390,1e3,4,-440,1690,1e3,4,-311,1390,689,4,-311,1690,689,4,0,1390,560,4,0,1690,560,4,311,1390,689,4,311,1690,689,4,110,670,295,5,55,575,295,5,55,575,1705,5,110,670,1705,5,-55,575,295,5,-55,575,1705,5,-110,670,295,5,-110,670,1705,5,-55,765,295,5,-55,765,1705,5,55,765,295,5,55,765,1705,5],i:[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,0,3,18,3,19,20,21,22,20,22,23,21,24,25,21,25,22,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,32,33,30,33,31,32,34,35,32,35,33,34,20,23,34,23,35,20,34,32,32,30,28,28,26,24,24,21,20,20,32,28,28,24,20,35,23,22,22,25,27,27,29,31,31,33,35,35,22,27,27,31,35,36,37,38,36,38,39,37,40,41,37,41,38,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,36,39,50,39,51,51,39,38,38,41,43,43,45,47,47,49,51,51,38,43,43,47,51,52,53,54,52,54,55,53,56,57,53,57,54,56,58,59,56,59,57,58,60,61,58,61,59,60,62,63,60,63,61,62,52,55,62,55,63,52,62,60,60,58,56,56,53,52,60,56,52,63,55,54,54,57,59,59,61,63,54,59,63],far:0}};var mr=new w,ji=new Map;function C0(r){if(ji.has(r))return ji.get(r);let{v:t,i:e,w:n,h:i,far:s}=pr[r],o=[];for(let l=0;l<t.length;l+=4){let c=t[l]*1e-4,h=t[l+1]*1e-4,u=t[l+2]*1e-4,f=t[l+3];o.push({x:c,y:h,z:u,u:.5+c/n,t:.5+h/i,tone:[c,h,f]})}let a={vertices:o,main:e.slice(0,s),detail:e.slice(s)};return ji.set(r,a),a}function gr(r,t){let{d:e,x:n,yaw:i,boards:s,h:o}=t,a=D(e,n),l=Math.cos(i),c=Math.sin(i),h=r.detail??=[],u=(d,p,m,v=null,y=1)=>{let{vertices:T,main:g,detail:x}=C0(d),_=r.pos.length/3,S=0,M=0,b=0,E=0;if(v){let{x:A,y:C,width:I,height:L,pad:O}=cn[v.cell];S=(A+O)/ln,M=1-(C+L-O)/ln,b=(I-2*O)/ln,E=(L-2*O)/ln,v.mirror&&(S+=b,b=-b),(r.planes??=[]).push(r.idx.length,g.length,c,l)}for(let A of T){let C=p+A.x,I=d==="post"&&A.y<-.95?-y:A.y;mr.set(a.x+l*C+c*A.z,a.y+m+I,a.z+c*C-l*A.z),r.vertex(mr,S+A.u*b,M+A.t*E,A.tone)}for(let A=0;A<g.length;A++)r.idx.push(g[A]+_);for(let A=0;A<x.length;A++)h.push(x[A]+_)};for(let d of s)u(d.kind,0,d.h,d);let f=o+(s[0].kind==="warning"?.185:.257);for(let d of s[0].kind==="direction"?[-.88,.88]:[0]){let p=Os(t,d);u("post",d,f,null,f-p+.178),u("base",d,p)}}function _r(r){let t=r.idx.length;if(r.detail)for(let n of r.detail)r.idx.push(n);let e=r.packet();if(e){e.far=t;let n=r.planes,i=e.normal;for(let s=0;s<n.length;s+=4){let o=n[s],a=n[s+1],l=n[s+2],c=n[s+3];for(let h=o;h<o+a;h++){let u=e.index[h],f=e.tone[3*u+2]===0?1:-1;i[u*3]=-f*l,i[u*3+1]=0,i[u*3+2]=f*c}}}return e}var xr=[[.98,.9,.76],[1,.69,.38],[.81,.925,1],[1,.805,.535],[.884,.954,1],[1,.73,.426],[.829,.938,1],[1,.688,.391],[1,.888,.73],[.85,.942,1]];var Xe=w,We=[.302,.314,.322],yr=[.071,.068,.064],ts=[.507,.478,.421],R0=[.137,.148,.157],I0=[.291,.253,.207],Me=class{constructor(){Ee(this,"pos",[]);Ee(this,"idx",[]);Ee(this,"uv",[]);Ee(this,"tone",[])}vertex(t,e=0,n=0,i=null){let s=this.pos.length/3;return this.pos.push(t.x,t.y,t.z),this.uv.push(e,n),i&&this.tone.push(i[0],i[1],i[2]),s}quad(t,e,n,i,s=!1){s?this.idx.push(i,n,t,n,e,t):this.idx.push(t,e,i,e,n,i)}face(t,e,n,i,s,o=0,a=0){let l=this.vertex(t,o,a,s);this.vertex(e,o,a,s),this.vertex(n,o,a,s),this.vertex(i,o,a,s),this.quad(l,l+1,l+2,l+3)}box(t,e,n,i,s,o,a=0,l=0){let c=Math.cos(s),h=Math.sin(s),u=(x,_,S)=>new Xe(t.x+c*x*e*.5+h*S*i*.5,t.y+n*.5*_,t.z+h*x*e*.5-c*S*i*.5),f=u(-1,-1,-1),d=u(1,-1,-1),p=u(1,-1,1),m=u(-1,-1,1),v=u(-1,1,-1),y=u(1,1,-1),T=u(1,1,1),g=u(-1,1,1);this.face(f,d,y,v,o,a,l),this.face(d,p,T,y,o,a,l),this.face(p,m,g,T,o,a,l),this.face(m,f,v,g,o,a,l),this.face(v,y,T,g,o,a,l),this.face(m,p,d,f,o,a,l)}packet(){if(!this.pos.length)return null;let t=new sn;t.setAttribute("position",new ne(this.pos,3)),t.setAttribute("uv",new ne(this.uv,2)),this.tone.length&&t.setAttribute("tone",new ne(this.tone,3)),t.setIndex(this.idx),t.computeVertexNormals(),t.computeBoundingSphere();let e=t.boundingSphere;return{position:t.attributes.position.array,normal:t.attributes.normal.array,uv:t.attributes.uv.array,tone:t.attributes.tone?.array,index:t.index.array,center:e.center.toArray(),radius:e.radius}}};function vr(r,t,e,n,i,s){let o=t.length;for(let a=e;a<=n;a+=i)for(let l=0;l<o;l++){let c=r.vertex(s(a,t[l]),t[l],a);l&&a>e&&r.quad(c-o-1,c-o,c,c-1)}}function $t(r,t,e,n,i,s,o,a=0,l=0,c=2){let h=a>.8?1:a===0?-1:0;if(h){let u=r.vertex(D(t,e,n),h*(2048+t),n,o);r.vertex(D(t,i,s),h*(2048+t),s,o),r.vertex(D(t+c,i,s),h*(2048+t+c),s,o),r.vertex(D(t+c,e,n),h*(2048+t+c),n,o),r.quad(u,u+1,u+2,u+3)}else r.face(D(t,e,n),D(t,i,s),D(t+c,i,s),D(t+c,e,n),o,a,l)}function Se(r,t,e,n){let i=t+4*e,s=t+4*n;r.contour.push(i,s+1,i+3,s+1,s+2,i+3)}function Qn(r){let t=r.pos.length/3-24;r.contour.push(t,t+1,t+3,t+1,t+2,t+3,t+4,t+5,t+7,t+5,t+6,t+7)}function P0(r,t,e){let n=r.pos.length/3,i=e*ze,s=sr;for(let o=1;o<s.length;o++){let[a,l]=s[o-1],[c,h]=s[o];$t(r,t,i+e*a,l,i+e*c,h,o===6?[.178,.177,.167]:o===11?[.436,.438,.433]:We,.89)}if(Se(r,n,1,3),Se(r,n,4,7),Se(r,n,8,10),t%4===0){let o=G(t);r.box(D(t,i+e*.134,.344),.128,.971,.096,o,We,.31),Qn(r),r.box(D(t,i+e*.108,.792),.192,.042,.125,o,We,.74);for(let a of[.512,.748])r.box(D(t,i-e*.014,a),.022,.031,.039,o,We,.88);t%12===0&&cr(r,t,e)}}function L0(r,t){let e=r.pos.length/3,n=[.337,.243,.164],i=4.675;if($t(r,t,i-.07,.384,i-.07,.519,n,-1),$t(r,t,i-.07,.519,i-.057,.533,n,-1),$t(r,t,i-.057,.533,i+.059,.533,n,-1),$t(r,t,i+.059,.533,i+.066,.381,n,-1),Se(r,e,0,0),Se(r,e,1,2),t%4===0&&le(t-2,1)===2){let s=G(t),o=(a,l,c=0)=>D(t+c,i+a,l);r.box(o(.118,.283),.141,.674,.143,s,n,-1),Qn(r),r.box(o(.118,.138),.16,.104,.167,s,R0,.587),r.box(o(.118,.616),.152,.026,.153,s,We,.88),r.box(o(-.08,.46),.018,.034,.034,s,We,.7),t%8===0&&(r.box(o(.117,.635,-.089),.091,.191,.025,s,yr,.186),Qn(r),r.box(o(.117,.656,-.109),.066,.117,.012,s,[.86,.072,.044],.4,.603),Qn(r))}}function D0(r,t,e){let n=P(e,z,4),i=P(e,V,3),s=P(e,Y);if(!n){let o=r.idx.length;dr(r,e);for(let l=o;l<r.idx.length;l++)r.contour.push(r.idx[l]);for(let l of[-1,1]){let c=le(e,l);if(!c)continue;let h=r.pos.length/3;c===2?L0(r,e):P0(r,e,l),r.rails??=[],r.endNodes??=[],r.endNodes.push(lr(r,e,l,c)),r.rails.push(e,c===2?2:l,h,r.pos.length/3)}if(!i){let l=r.pos.length/3;$t(r,e,4.35,-.061,4.35,.086,ts),$t(r,e,4.35,.086,4.368,.107,ts),$t(r,e,4.368,.107,4.616,.124,ts),$t(r,e,4.616,.124,4.625,-.05,I0),Se(r,l,0,0),Se(r,l,1,2)}let a=He(e);a&&gr(t,a),!s&&!i&&hr(r,e)}}function U0(r){let t=new Xe,e=new Xe,n=new Xe,{uv:i,normal:s}=r;for(let o=0;o<i.length;o+=2){let a=i[o],l=i[o+1],c=G(l);D(l-1,a,0,t),D(l+1,a,0,e),e.sub(t),n.set(Math.cos(c),Ot(l)-.00234*a,Math.sin(c)),n.cross(e).normalize().toArray(s,o*1.5)}}function jn(r,t){let e=Rt(r,t);return Math.abs(t)<=6.25&&P(r,z,4)&&(e.y=Math.min(e.y,D(r,t,-.068).y)),e}function N0(r,t,e){let n=new Xe,i=new Xe,s=Q.length,o=(1+J/2)*s;for(let a of[-1,1])for(let l of[t,e]){let c=(a<0?0:o)+(l===t?0:o-s),h=Q.map(u=>jn(l,a*u));for(let u=0;u<s;u++){let f=Math.max(0,u-1),d=Math.min(s-1,u+1),p=a*Q[u];n.subVectors(h[d],h[f]).multiplyScalar(a),i.subVectors(jn(l+2,p),jn(l-2,p)),n.cross(i).normalize().toArray(r.normal,3*(c+(a<0?s-1-u:u)))}}}function Mr(r){let t=r+J,e=[],n=new Me,i=new Me,s=new Me,o=new Me;n.contour=[],vr(s,[-4.585,-3.96,-3.4,0,3.4,3.96,4.585],r,t,2,(a,l)=>D(a,l,-.00117*l*l));for(let a=r;a<=t;a+=2){let l=P(a,z,3),c=P(a,V),h=c&&fr(c,a)===a,u=l?xr[z.indexOf(l)]:yr,f=l?N(-3,4,Math.min(a-l[0],l[1]-a)):0;for(let d=0;d<7;d++)s.tone.push(h?-1:u[0]*f,u[1]*f,u[2]*f)}for(let a of[-1,1]){let l=Q.slice();a<0&&l.reverse(),vr(i,l.map(c=>a*c),r,t,2,(c,h)=>(i.tone.push(kt(c,h)*3.2258,0,0),jn(c,h)))}for(let a=r;a<t;a+=2)D0(n,o,a);if(ke&&r<5296&&t>3688){let a=new Me;zs(a,r,t);let l=a.packet();l&&e.push({name:"stream",packet:ks(l,r,t)})}for(let[a,l]of[[s,"road"],[i,"hill"],[n,"hard"],[o,"sign"]]){let c=l==="sign"?_r(a):l==="hard"?ur(a):a.packet();l==="road"&&U0(c),l==="hill"&&N0(c,r,t),c&&e.push({name:l,packet:c})}return e}var F0=432,O0=3,{round:qe,floor:ti,ceil:ei,abs:B0,min:he,max:Pt,sqrt:es}=Math,yt=F0,It=O0;function ns(r){let t=new Float32Array(r.length),e=0;for(let n=0;n<r.length;n+=Ht){let i=r[n+19];if(!(i>10&&i!==14&&(i<24||i>33)))for(let s=0;s<Ht;s++)t[e++]=r[n+s]}return t.slice(0,e)}function Sr(r,t,e,n){let i=e.x-t.x,s=e.z-t.z,o=n.x-t.x,a=n.z-t.z,l=i*a-o*s;if(B0(l)<1e-7)return;let c=Pt(0,ei(he(t.x,e.x,n.x))),h=he(yt-1,ti(Pt(t.x,e.x,n.x))),u=Pt(0,ei(he(t.z,e.z,n.z))),f=he(yt-1,ti(Pt(t.z,e.z,n.z)));if(c>h||u>f)return;let d=a/l,p=-s/l,m=-o/l,v=i/l,y=e.y-t.y,T=n.y-t.y;for(let g=u;g<=f;g++){let x=g*yt+c,_=d*(c-t.x)+m*(g-t.z),S=p*(c-t.x)+v*(g-t.z);for(let M=c;M<=h;M++,x++,_+=d,S+=p){if(_<-1e-6||S<-1e-6||_+S>1.000001)continue;let b=t.y+_*y+S*T;b>r[x]&&(r[x]=b)}}}function z0(r,t,e){let n=new Float32Array(yt*yt).fill(-64);for(let i of[-1,1]){let s=[];for(let o=e-102;o<=e+102;o+=2){let a=[];for(let l=0;l<14;l++){let c=i*Q[i===1?l:13-l],h=Rt(o,c);h.x=h.x*It-r,h.z=h.z*It-t,a.push(h),s.length&&l&&(Sr(n,s[l-1],s[l],a[l-1]),Sr(n,s[l],h,a[l-1]))}s=a}}return n}function k0(r,t,e,n,i){for(let s=0;s<e.length;s+=Ht){let o=e[s+19],a=e[s+12]*It-n,l=e[s+13],c=e[s+14]*It-i,h=e[s],u=e[s+1],f=e[s+2],d=e[s+4],p=e[s+5],m=e[s+6],v=e[s+8],y=e[s+9],T=e[s+10],g=h*h+u*u+f*f,x=d*d+p*p+m*m,_=v*v+y*y+T*T;if(he(g,x,_)<1e-5)continue;let S=o>=31,M=o<=4,b=o>=5&&o<=10||o>26&&o<=30,E=M?o===2?1.32:o>2?.96:1.75:.86,A=es(g),C=S?.616*es(Pt(g,_))+.22:b?1.65*es(Pt(g,x,_))+.91:o===24?.53*A+.28:o===25?.54*A+.347:o===26?.34*A+.22:E*A+.79,I=Pt(0,ei(a-C*It)),L=he(yt-1,ti(a+C*It)),O=Pt(0,ei(c-C*It)),H=he(yt-1,ti(c+C*It));if(L<I||H<O)continue;let k=(o===9||o===10||o>=29)&&b,X=1/g,Z=1/x,K=1/_,at=C*C;for(let nt=O;nt<=H;nt++){let ut=nt*yt+I,_t=(nt-c)/It;for(let ue=I;ue<=L;ue++,ut++){let dn=r[ut];if(dn<=-63.99)continue;let fe=(ue-a)/It,pn=fe*fe+_t*_t;if(pn>at)continue;let ft=dn-l,Gt=ut*4;if(b){let Tt=(h*fe+u*ft+f*_t)*X,be=(d*fe+p*ft+m*_t)*Z,mn=(v*fe+y*ft+T*_t)*K,ni=Tt*Tt+.87*be*be+.94*mn*mn;if(ni>2.91)continue;let Tr=1-N(.522,k?2.91:2.08,ni),wr=(1-N(.78,2.7,ni))*(k?.73:1),Ar=(k?129:o>=27?193:217)*Tr;t[Gt+2]=Pt(t[Gt+2],qe(Ar)),t[Gt+3]=Pt(t[Gt+3],qe(wr*255))}else{let Tt=1-N(0,1,pn/at),be=M?184*Tt*Tt:S?78*Tt:o===14?92*Tt*Tt:123*Tt*Tt;t[Gt+2]=Pt(t[Gt+2],qe(be))}}}}}function br(r,t=e=>ns(hn(e))){let e=r*J+J*.5,n=D(e),i=qe(n.x*It)-yt/2,s=qe(n.z*It)-yt/2,o=z0(i,s,e),a=new Uint8Array(yt*yt*4);for(let l=0;l<yt*yt;l++){let c=Pt(0,he(65535,qe((o[l]+64)*128)));a[l*4]=c>>8,a[l*4+1]=c&255}for(let l=r-1;l<=r+1;l++)k0(o,a,t(l),i,s);return{x:i,z:s,pixels:a}}var Ye=new Map;function Er(r,t){return Ye.has(r)||Ye.set(r,ns(t)),Ye.get(r)}typeof self<"u"&&(self.onmessage=({data:{kind:r,index:t}})=>{if(r==="soil"){let e=br(t,n=>Ye.get(n)??Er(n,hn(n)));self.postMessage({kind:r,index:t,data:e},[e.pixels.buffer])}else if(r==="grove"){let e=hn(t);for(let n of Ye.keys())Math.abs(n-t)>12&&Ye.delete(n);Er(t,e),self.postMessage({kind:r,index:t,data:e},[e.buffer])}else{let e=Mr(t*J),n=[];for(let{packet:i}of e)for(let s of Object.values(i))ArrayBuffer.isView(s)&&n.push(s.buffer);self.postMessage({kind:r,index:t,data:e},n)}});})();
`,me=class{constructor(){let e=URL.createObjectURL(new Blob(["self.STRIP_LANES="+(globalThis.STRIP_LANES||0)+";",Cn],{type:"text/javascript"})),t=new Worker(e);return URL.revokeObjectURL(e),t}};var o1=F(I(),1);function M0(e,t){if(L(e,G,4))return 0;let n=L(e,j,3),r=L(e,Y);return t<0?(!r||n)&&(e<23920||e>=24104)?1:0:m1(e)>.413?2:n||!r&&r1(e,s1,28)>.61?1:0}var q5=F(I(),1);var G5=[[.121,.452],[.052,.451],[.006,.477],[-.008,.537],[-.003,.551],[.046,.602],[.046,.643],[-.007,.706],[-.009,.754],[0,.771],[.056,.806],[.107,.806],[.136,.792]],_t=[[.308,.308,.32,.79,0],[.436,.438,.433,.87,0],[.178,.177,.167,.73,0],[.117,.128,.136,.56,0],[.032,.034,.033,.132,0],[.74,.725,.678,.39,0],[.04,.04,.038,.34,0],[.81,.045,.02,2.08,.385],[.932,.874,.718,2.09,.436],[.22,.216,.19,.24,0],[.594,.59,.56,.86,0],[.166,.152,.135,.59,0],[.033,.032,.03,.26,0],[.321,.29,.232,.78,0],[.298,.188,.128,-1,0],[.264,.241,.205,.285,0],[.061,.06,.053,.05,0]],W5={bollard:{v:[935,720,-2430,9,765,890,-2430,9,765,890,360,9,935,720,360,9,765,890,-2430,9,-765,890,-2430,9,-765,890,360,9,765,890,360,9,-765,890,-2430,9,-935,720,-2430,9,-935,720,360,9,-765,890,360,9,-935,720,-2430,9,-935,-720,-2430,9,-935,-720,360,9,-935,720,360,9,-935,-720,-2430,9,-765,-890,-2430,9,-765,-890,360,9,-935,-720,360,9,-765,-890,-2430,9,765,-890,-2430,9,765,-890,360,9,-765,-890,360,9,765,-890,-2430,9,935,-720,-2430,9,935,-720,360,9,765,-890,360,9,935,-720,-2430,9,935,720,-2430,9,935,720,360,9,935,-720,360,9,935,720,360,2,765,890,360,2,560,710,520,2,750,520,520,2,765,890,360,2,-765,890,360,2,-560,710,520,2,560,710,520,2,-765,890,360,2,-935,720,360,2,-750,520,520,2,-560,710,520,2,-935,720,360,2,-935,-720,360,2,-750,-520,520,2,-750,520,520,2,-935,-720,360,2,-765,-890,360,2,-560,-710,520,2,-750,-520,520,2,-765,-890,360,2,765,-890,360,2,560,-710,520,2,-560,-710,520,2,765,-890,360,2,935,-720,360,2,750,-520,520,2,560,-710,520,2,935,-720,360,2,935,720,360,2,750,520,520,2,750,-520,520,2,750,-520,520,2,750,520,520,2,560,710,520,2,-560,710,520,2,-750,520,520,2,-750,-520,520,2,-560,-710,520,2,560,-710,520,2,695,495,450,5,545,645,450,5,505,570,6840,5,655,420,6840,5,545,645,450,5,-545,645,450,5,-505,570,6840,5,505,570,6840,5,-545,645,450,5,-695,495,450,5,-655,420,6840,5,-505,570,6840,5,-695,495,450,5,-695,-495,450,5,-655,-420,6840,5,-655,420,6840,5,-695,-495,450,5,-545,-645,450,5,-505,-570,6840,5,-655,-420,6840,5,-545,-645,450,5,545,-645,450,5,505,-570,6840,5,-505,-570,6840,5,545,-645,450,5,695,-495,450,5,655,-420,6840,5,505,-570,6840,5,695,-495,450,5,695,495,450,5,655,420,6840,5,655,-420,6840,5,655,420,6840,6,505,570,6840,6,500,535,9380,6,650,385,9380,6,505,570,6840,6,-505,570,6840,6,-500,535,9380,6,500,535,9380,6,-505,570,6840,6,-655,420,6840,6,-650,385,9380,6,-500,535,9380,6,-655,420,6840,6,-655,-420,6840,6,-650,-385,9380,6,-650,385,9380,6,-655,-420,6840,6,-505,-570,6840,6,-500,-535,9380,6,-650,-385,9380,6,-505,-570,6840,6,505,-570,6840,6,500,-535,9380,6,-500,-535,9380,6,505,-570,6840,6,655,-420,6840,6,650,-385,9380,6,500,-535,9380,6,655,-420,6840,6,655,420,6840,6,650,385,9380,6,650,-385,9380,6,650,385,9380,5,500,535,9380,5,470,530,9560,5,630,370,9560,5,500,535,9380,5,-500,535,9380,5,-470,530,9560,5,470,530,9560,5,-500,535,9380,5,-650,385,9380,5,-630,370,9560,5,-470,530,9560,5,-650,385,9380,5,-650,-385,9380,5,-630,-370,9560,5,-630,370,9560,5,-650,-385,9380,5,-500,-535,9380,5,-470,-530,9560,5,-630,-370,9560,5,-500,-535,9380,5,500,-535,9380,5,470,-530,9560,5,-470,-530,9560,5,500,-535,9380,5,650,-385,9380,5,630,-370,9560,5,470,-530,9560,5,650,-385,9380,5,650,385,9380,5,630,370,9560,5,630,-370,9560,5,630,370,9560,5,470,530,9560,5,385,480,9690,5,565,300,9690,5,470,530,9560,5,-470,530,9560,5,-385,480,9690,5,385,480,9690,5,-470,530,9560,5,-630,370,9560,5,-565,300,9690,5,-385,480,9690,5,-630,370,9560,5,-630,-370,9560,5,-565,-300,9690,5,-565,300,9690,5,-630,-370,9560,5,-470,-530,9560,5,-385,-480,9690,5,-565,-300,9690,5,-470,-530,9560,5,470,-530,9560,5,385,-480,9690,5,-385,-480,9690,5,470,-530,9560,5,630,-370,9560,5,565,-300,9690,5,385,-480,9690,5,630,-370,9560,5,630,370,9560,5,565,300,9690,5,565,-300,9690,5,565,-300,9690,5,565,300,9690,5,385,480,9690,5,-385,480,9690,5,-565,300,9690,5,-565,-300,9690,5,-385,-480,9690,5,385,-480,9690,5,745,575,505,16,615,705,505,16,615,705,795,16,745,575,795,16,615,705,505,16,-615,705,505,16,-615,705,795,16,615,705,795,16,-615,705,505,16,-745,575,505,16,-745,575,795,16,-615,705,795,16,-745,575,505,16,-745,-575,505,16,-745,-575,795,16,-745,575,795,16,-745,-575,505,16,-615,-705,505,16,-615,-705,795,16,-745,-575,795,16,-615,-705,505,16,615,-705,505,16,615,-705,795,16,-615,-705,795,16,615,-705,505,16,745,-575,505,16,745,-575,795,16,615,-705,795,16,745,-575,505,16,745,575,505,16,745,575,795,16,745,-575,795,16,745,-575,795,16,745,575,795,16,615,705,795,16,-615,705,795,16,-745,575,795,16,-745,-575,795,16,-615,-705,795,16,615,-705,795,16,670,470,6770,3,550,590,6770,3,550,590,6850,3,670,470,6850,3,550,590,6770,3,-550,590,6770,3,-550,590,6850,3,550,590,6850,3,-550,590,6770,3,-670,470,6770,3,-670,470,6850,3,-550,590,6850,3,-670,470,6770,3,-670,-470,6770,3,-670,-470,6850,3,-670,470,6850,3,-670,-470,6770,3,-550,-590,6770,3,-550,-590,6850,3,-670,-470,6850,3,-550,-590,6770,3,550,-590,6770,3,550,-590,6850,3,-550,-590,6850,3,550,-590,6770,3,670,-470,6770,3,670,-470,6850,3,550,-590,6850,3,670,-470,6770,3,670,470,6770,3,670,470,6850,3,670,-470,6850,3,670,470,6770,3,670,-470,6770,3,550,-590,6770,3,-550,-590,6770,3,-670,-470,6770,3,-670,470,6770,3,-550,590,6770,3,550,590,6770,3,670,-470,6850,3,670,470,6850,3,550,590,6850,3,-550,590,6850,3,-670,470,6850,3,-670,-470,6850,3,-550,-590,6850,3,550,-590,6850,3,445,-570,8890,4,365,-570,8970,4,370,-620,8960,4,440,-620,8890,4,365,-570,8970,4,-365,-570,8970,4,-370,-620,8960,4,370,-620,8960,4,-365,-570,8970,4,-445,-570,8890,4,-440,-620,8890,4,-370,-620,8960,4,-445,-570,8890,4,-445,-570,7450,4,-440,-620,7450,4,-440,-620,8890,4,-445,-570,7450,4,-365,-570,7370,4,-370,-620,7380,4,-440,-620,7450,4,-365,-570,7370,4,365,-570,7370,4,370,-620,7380,4,-370,-620,7380,4,365,-570,7370,4,445,-570,7450,4,440,-620,7450,4,370,-620,7380,4,445,-570,7450,4,445,-570,8890,4,440,-620,8890,4,440,-620,7450,4,440,-620,8890,2,370,-620,8960,2,340,-650,8930,2,400,-650,8870,2,370,-620,8960,2,-370,-620,8960,2,-340,-650,8930,2,340,-650,8930,2,-370,-620,8960,2,-440,-620,8890,2,-400,-650,8870,2,-340,-650,8930,2,-440,-620,8890,2,-440,-620,7450,2,-400,-650,7470,2,-400,-650,8870,2,-440,-620,7450,2,-370,-620,7380,2,-340,-650,7410,2,-400,-650,7470,2,-370,-620,7380,2,370,-620,7380,2,340,-650,7410,2,-340,-650,7410,2,370,-620,7380,2,440,-620,7450,2,400,-650,7470,2,340,-650,7410,2,440,-620,7450,2,440,-620,8890,2,400,-650,8870,2,400,-650,7470,2,400,-650,7470,2,400,-650,8870,2,340,-650,8930,2,-340,-650,8930,2,-400,-650,8870,2,-400,-650,7470,2,-340,-650,7410,2,340,-650,7410,2,370,-610,8850,7,320,-610,8900,7,320,-680,8900,7,370,-680,8850,7,320,-610,8900,7,-320,-610,8900,7,-320,-680,8900,7,320,-680,8900,7,-320,-610,8900,7,-370,-610,8850,7,-370,-680,8850,7,-320,-680,8900,7,-370,-610,8850,7,-370,-610,7490,7,-370,-680,7490,7,-370,-680,8850,7,-370,-610,7490,7,-320,-610,7440,7,-320,-680,7440,7,-370,-680,7490,7,-320,-610,7440,7,320,-610,7440,7,320,-680,7440,7,-320,-680,7440,7,320,-610,7440,7,370,-610,7490,7,370,-680,7490,7,320,-680,7440,7,370,-610,7490,7,370,-610,8850,7,370,-680,8850,7,370,-680,7490,7,370,-680,8850,7,320,-680,8900,7,295,-710,8875,7,345,-710,8825,7,320,-680,8900,7,-320,-680,8900,7,-295,-710,8875,7,295,-710,8875,7,-320,-680,8900,7,-370,-680,8850,7,-345,-710,8825,7,-295,-710,8875,7,-370,-680,8850,7,-370,-680,7490,7,-345,-710,7515,7,-345,-710,8825,7,-370,-680,7490,7,-320,-680,7440,7,-295,-710,7465,7,-345,-710,7515,7,-320,-680,7440,7,320,-680,7440,7,295,-710,7465,7,-295,-710,7465,7,320,-680,7440,7,370,-680,7490,7,345,-710,7515,7,295,-710,7465,7,370,-680,7490,7,370,-680,8850,7,345,-710,8825,7,345,-710,7515,7,345,-710,7515,7,345,-710,8825,7,295,-710,8875,7,-295,-710,8875,7,-345,-710,8825,7,-345,-710,7515,7,-295,-710,7465,7,295,-710,7465,7,235,650,8725,2,175,650,8785,2,205,620,8815,2,275,620,8745,2,175,650,8785,2,-175,650,8785,2,-205,620,8815,2,205,620,8815,2,-175,650,8785,2,-235,650,8725,2,-275,620,8745,2,-205,620,8815,2,-235,650,8725,2,-235,650,7615,2,-275,620,7595,2,-275,620,8745,2,-235,650,7615,2,-175,650,7555,2,-205,620,7525,2,-275,620,7595,2,-175,650,7555,2,175,650,7555,2,205,620,7525,2,-205,620,7525,2,175,650,7555,2,235,650,7615,2,275,620,7595,2,205,620,7525,2,235,650,7615,2,235,650,8725,2,275,620,8745,2,275,620,7595,2,275,620,8745,4,205,620,8815,4,200,570,8825,4,280,570,8745,4,205,620,8815,4,-205,620,8815,4,-200,570,8825,4,200,570,8825,4,-205,620,8815,4,-275,620,8745,4,-280,570,8745,4,-200,570,8825,4,-275,620,8745,4,-275,620,7595,4,-280,570,7595,4,-280,570,8745,4,-275,620,7595,4,-205,620,7525,4,-200,570,7515,4,-280,570,7595,4,-205,620,7525,4,205,620,7525,4,200,570,7515,4,-200,570,7515,4,205,620,7525,4,275,620,7595,4,280,570,7595,4,200,570,7515,4,275,620,7595,4,275,620,8745,4,280,570,8745,4,280,570,7595,4,235,650,8725,2,235,650,7615,2,175,650,7555,2,-175,650,7555,2,-235,650,7615,2,-235,650,8725,2,-175,650,8785,2,175,650,8785,2,180,710,8680,8,130,710,8730,8,155,680,8755,8,205,680,8705,8,130,710,8730,8,-130,710,8730,8,-155,680,8755,8,155,680,8755,8,-130,710,8730,8,-180,710,8680,8,-205,680,8705,8,-155,680,8755,8,-180,710,8680,8,-180,710,7660,8,-205,680,7635,8,-205,680,8705,8,-180,710,7660,8,-130,710,7610,8,-155,680,7585,8,-205,680,7635,8,-130,710,7610,8,130,710,7610,8,155,680,7585,8,-155,680,7585,8,130,710,7610,8,180,710,7660,8,205,680,7635,8,155,680,7585,8,180,710,7660,8,180,710,8680,8,205,680,8705,8,205,680,7635,8,205,680,8705,8,155,680,8755,8,155,610,8755,8,205,610,8705,8,155,680,8755,8,-155,680,8755,8,-155,610,8755,8,155,610,8755,8,-155,680,8755,8,-205,680,8705,8,-205,610,8705,8,-155,610,8755,8,-205,680,8705,8,-205,680,7635,8,-205,610,7635,8,-205,610,8705,8,-205,680,7635,8,-155,680,7585,8,-155,610,7585,8,-205,610,7635,8,-155,680,7585,8,155,680,7585,8,155,610,7585,8,-155,610,7585,8,155,680,7585,8,205,680,7635,8,205,610,7635,8,155,610,7585,8,205,680,7635,8,205,680,8705,8,205,610,8705,8,205,610,7635,8,180,710,8680,8,180,710,7660,8,130,710,7610,8,-130,710,7610,8,-180,710,7660,8,-180,710,8680,8,-130,710,8730,8,130,710,8730,8,50,-550,7090,3,25,-550,7133,3,25,-577,7133,3,50,-577,7090,3,25,-550,7133,3,-25,-550,7133,3,-25,-577,7133,3,25,-577,7133,3,-25,-550,7133,3,-50,-550,7090,3,-50,-577,7090,3,-25,-577,7133,3,-50,-550,7090,3,-25,-550,7047,3,-25,-577,7047,3,-50,-577,7090,3,-25,-550,7047,3,25,-550,7047,3,25,-577,7047,3,-25,-577,7047,3,25,-550,7047,3,50,-550,7090,3,50,-577,7090,3,25,-577,7047,3,50,-577,7090,3,25,-577,7133,3,19,-585,7122,3,37,-585,7090,3,25,-577,7133,3,-25,-577,7133,3,-19,-585,7122,3,19,-585,7122,3,-25,-577,7133,3,-50,-577,7090,3,-37,-585,7090,3,-19,-585,7122,3,-50,-577,7090,3,-25,-577,7047,3,-19,-585,7058,3,-37,-585,7090,3,-25,-577,7047,3,25,-577,7047,3,19,-585,7058,3,-19,-585,7058,3,25,-577,7047,3,50,-577,7090,3,37,-585,7090,3,19,-585,7058,3,19,-585,7058,3,37,-585,7090,3,19,-585,7122,3,-19,-585,7122,3,-37,-585,7090,3,-19,-585,7058,3,50,-550,9240,3,25,-550,9283,3,25,-577,9283,3,50,-577,9240,3,25,-550,9283,3,-25,-550,9283,3,-25,-577,9283,3,25,-577,9283,3,-25,-550,9283,3,-50,-550,9240,3,-50,-577,9240,3,-25,-577,9283,3,-50,-550,9240,3,-25,-550,9197,3,-25,-577,9197,3,-50,-577,9240,3,-25,-550,9197,3,25,-550,9197,3,25,-577,9197,3,-25,-577,9197,3,25,-550,9197,3,50,-550,9240,3,50,-577,9240,3,25,-577,9197,3,50,-577,9240,3,25,-577,9283,3,19,-585,9272,3,37,-585,9240,3,25,-577,9283,3,-25,-577,9283,3,-19,-585,9272,3,19,-585,9272,3,-25,-577,9283,3,-50,-577,9240,3,-37,-585,9240,3,-19,-585,9272,3,-50,-577,9240,3,-25,-577,9197,3,-19,-585,9208,3,-37,-585,9240,3,-25,-577,9197,3,25,-577,9197,3,19,-585,9208,3,-19,-585,9208,3,25,-577,9197,3,50,-577,9240,3,37,-585,9240,3,19,-585,9208,3,19,-585,9208,3,37,-585,9240,3,19,-585,9272,3,-19,-585,9272,3,-37,-585,9240,3,-19,-585,9208,3,-710,-180,1190,5,-710,180,1190,5,-670,180,1190,5,-670,-180,1190,5,-710,180,1190,5,-710,180,5670,5,-670,180,5670,5,-670,180,1190,5,-710,180,5670,5,-710,-180,5670,5,-670,-180,5670,5,-670,180,5670,5,-710,-180,5670,5,-710,-180,1190,5,-670,-180,1190,5,-670,-180,5670,5,-710,-180,5670,5,-710,180,5670,5,-710,180,1190,5,-710,-180,1190,5,-670,-180,1190,5,-670,180,1190,5,-670,180,5670,5,-670,-180,5670,5,670,-180,1190,5,670,180,1190,5,710,180,1190,5,710,-180,1190,5,670,180,1190,5,670,180,5670,5,710,180,5670,5,710,180,1190,5,670,180,5670,5,670,-180,5670,5,710,-180,5670,5,710,180,5670,5,670,-180,5670,5,670,-180,1190,5,710,-180,1190,5,710,-180,5670,5,670,-180,5670,5,670,180,5670,5,670,180,1190,5,670,-180,1190,5,710,-180,1190,5,710,180,1190,5,710,180,5670,5,710,-180,5670,5],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,112,114,115,116,117,118,116,118,119,120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,202,203,204,204,205,206,206,207,200,200,202,204,204,206,200,368,369,370,368,370,371,372,373,374,372,374,375,376,377,378,376,378,379,380,381,382,380,382,383,384,385,386,384,386,387,388,389,390,388,390,391,392,393,394,392,394,395,396,397,398,396,398,399,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,424,426,427,428,429,430,428,430,431,432,433,434,434,435,436,436,437,438,438,439,432,432,434,436,436,438,432],d:[208,209,210,208,210,211,212,213,214,212,214,215,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,242,243,244,244,245,246,246,247,240,240,242,244,244,246,240,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,272,274,275,276,277,278,276,278,279,280,281,282,282,283,284,284,285,286,286,287,280,280,282,284,284,286,280,288,289,290,290,291,292,292,293,294,294,295,288,288,290,292,292,294,288,296,297,298,296,298,299,300,301,302,300,302,303,304,305,306,304,306,307,308,309,310,308,310,311,312,313,314,312,314,315,316,317,318,316,318,319,320,321,322,320,322,323,324,325,326,324,326,327,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,352,354,355,356,357,358,356,358,359,360,361,362,362,363,364,364,365,366,366,367,360,360,362,364,364,366,360,440,441,442,440,442,443,444,445,446,444,446,447,448,449,450,448,450,451,452,453,454,452,454,455,456,457,458,456,458,459,460,461,462,460,462,463,464,465,466,464,466,467,468,469,470,468,470,471,472,473,474,472,474,475,476,477,478,476,478,479,480,481,482,480,482,483,484,485,486,484,486,487,488,489,490,488,490,491,492,493,494,492,494,495,496,497,498,496,498,499,500,501,502,500,502,503,504,505,506,506,507,508,508,509,510,510,511,504,504,506,508,508,510,504,512,513,514,512,514,515,516,517,518,516,518,519,520,521,522,520,522,523,524,525,526,524,526,527,528,529,530,528,530,531,532,533,534,532,534,535,536,537,538,536,538,539,540,541,542,540,542,543,544,545,546,544,546,547,548,549,550,548,550,551,552,553,554,552,554,555,556,557,558,556,558,559,560,561,562,560,562,563,564,565,566,564,566,567,568,569,570,568,570,571,572,573,574,572,574,575,576,577,578,578,579,580,580,581,582,582,583,576,576,578,580,580,582,576,584,585,586,584,586,587,588,589,590,588,590,591,592,593,594,592,594,595,596,597,598,596,598,599,600,601,602,600,602,603,604,605,606,604,606,607,608,609,610,608,610,611,612,613,614,612,614,615,616,617,618,616,618,619,620,621,622,620,622,623,624,625,626,624,626,627,628,629,630,628,630,631,632,633,634,634,635,636,636,637,632,634,636,632,638,639,640,638,640,641,642,643,644,642,644,645,646,647,648,646,648,649,650,651,652,650,652,653,654,655,656,654,656,657,658,659,660,658,660,661,662,663,664,662,664,665,666,667,668,666,668,669,670,671,672,670,672,673,674,675,676,674,676,677,678,679,680,678,680,681,682,683,684,682,684,685,686,687,688,688,689,690,690,691,686,688,690,686,692,693,694,692,694,695,696,697,698,696,698,699,700,701,702,700,702,703,704,705,706,704,706,707,708,709,710,708,710,711,712,713,714,712,714,715,716,717,718,716,718,719,720,721,722,720,722,723,724,725,726,724,726,727,728,729,730,728,730,731,732,733,734,732,734,735,736,737,738,736,738,739]},cat:{v:[560,410,7950,1,500,470,7950,1,500,470,8070,1,560,410,8070,1,500,470,7950,1,-500,470,7950,1,-500,470,8070,1,500,470,8070,1,-500,470,7950,1,-560,410,7950,1,-560,410,8070,1,-500,470,8070,1,-560,410,7950,1,-560,-410,7950,1,-560,-410,8070,1,-560,410,8070,1,-560,-410,7950,1,-500,-470,7950,1,-500,-470,8070,1,-560,-410,8070,1,-500,-470,7950,1,500,-470,7950,1,500,-470,8070,1,-500,-470,8070,1,500,-470,7950,1,560,-410,7950,1,560,-410,8070,1,500,-470,8070,1,560,-410,7950,1,560,410,7950,1,560,410,8070,1,560,-410,8070,1,560,-410,8070,1,560,410,8070,1,500,470,8070,1,-500,470,8070,1,-560,410,8070,1,-560,-410,8070,1,-500,-470,8070,1,500,-470,8070,1,520,250,7970,2,400,370,7970,2,385,355,8250,2,495,245,8250,2,400,370,7970,2,-400,370,7970,2,-385,355,8250,2,385,355,8250,2,-400,370,7970,2,-520,250,7970,2,-495,245,8250,2,-385,355,8250,2,-520,250,7970,2,-520,-250,7970,2,-495,-245,8250,2,-495,245,8250,2,-520,-250,7970,2,-400,-370,7970,2,-385,-355,8250,2,-495,-245,8250,2,-400,-370,7970,2,400,-370,7970,2,385,-355,8250,2,-385,-355,8250,2,400,-370,7970,2,520,-250,7970,2,495,-245,8250,2,385,-355,8250,2,520,-250,7970,2,520,250,7970,2,495,245,8250,2,495,-245,8250,2,495,245,8250,6,385,355,8250,6,360,320,9630,6,480,200,9630,6,385,355,8250,6,-385,355,8250,6,-360,320,9630,6,360,320,9630,6,-385,355,8250,6,-495,245,8250,6,-480,200,9630,6,-360,320,9630,6,-495,245,8250,6,-495,-245,8250,6,-480,-200,9630,6,-480,200,9630,6,-495,-245,8250,6,-385,-355,8250,6,-360,-320,9630,6,-480,-200,9630,6,-385,-355,8250,6,385,-355,8250,6,360,-320,9630,6,-360,-320,9630,6,385,-355,8250,6,495,-245,8250,6,480,-200,9630,6,360,-320,9630,6,495,-245,8250,6,495,245,8250,6,480,200,9630,6,480,-200,9630,6,480,200,9630,6,360,320,9630,6,315,285,9790,6,425,175,9790,6,360,320,9630,6,-360,320,9630,6,-315,285,9790,6,315,285,9790,6,-360,320,9630,6,-480,200,9630,6,-425,175,9790,6,-315,285,9790,6,-480,200,9630,6,-480,-200,9630,6,-425,-175,9790,6,-425,175,9790,6,-480,-200,9630,6,-360,-320,9630,6,-315,-285,9790,6,-425,-175,9790,6,-360,-320,9630,6,360,-320,9630,6,315,-285,9790,6,-315,-285,9790,6,360,-320,9630,6,480,-200,9630,6,425,-175,9790,6,315,-285,9790,6,480,-200,9630,6,480,200,9630,6,425,175,9790,6,425,-175,9790,6,425,-175,9790,6,425,175,9790,6,315,285,9790,6,-315,285,9790,6,-425,175,9790,6,-425,-175,9790,6,-315,-285,9790,6,315,-285,9790,6,425,-350,9515,4,345,-350,9595,4,350,-400,9585,4,420,-400,9515,4,345,-350,9595,4,-345,-350,9595,4,-350,-400,9585,4,350,-400,9585,4,-345,-350,9595,4,-425,-350,9515,4,-420,-400,9515,4,-350,-400,9585,4,-425,-350,9515,4,-425,-350,8425,4,-420,-400,8425,4,-420,-400,9515,4,-425,-350,8425,4,-345,-350,8345,4,-350,-400,8355,4,-420,-400,8425,4,-345,-350,8345,4,345,-350,8345,4,350,-400,8355,4,-350,-400,8355,4,345,-350,8345,4,425,-350,8425,4,420,-400,8425,4,350,-400,8355,4,425,-350,8425,4,425,-350,9515,4,420,-400,9515,4,420,-400,8425,4,420,-400,9515,2,350,-400,9585,2,320,-430,9555,2,380,-430,9495,2,350,-400,9585,2,-350,-400,9585,2,-320,-430,9555,2,320,-430,9555,2,-350,-400,9585,2,-420,-400,9515,2,-380,-430,9495,2,-320,-430,9555,2,-420,-400,9515,2,-420,-400,8425,2,-380,-430,8445,2,-380,-430,9495,2,-420,-400,8425,2,-350,-400,8355,2,-320,-430,8385,2,-380,-430,8445,2,-350,-400,8355,2,350,-400,8355,2,320,-430,8385,2,-320,-430,8385,2,350,-400,8355,2,420,-400,8425,2,380,-430,8445,2,320,-430,8385,2,420,-400,8425,2,420,-400,9515,2,380,-430,9495,2,380,-430,8445,2,380,-430,8445,2,380,-430,9495,2,320,-430,9555,2,-320,-430,9555,2,-380,-430,9495,2,-380,-430,8445,2,-320,-430,8385,2,320,-430,8385,2,350,-390,9475,7,300,-390,9525,7,300,-460,9525,7,350,-460,9475,7,300,-390,9525,7,-300,-390,9525,7,-300,-460,9525,7,300,-460,9525,7,-300,-390,9525,7,-350,-390,9475,7,-350,-460,9475,7,-300,-460,9525,7,-350,-390,9475,7,-350,-390,8465,7,-350,-460,8465,7,-350,-460,9475,7,-350,-390,8465,7,-300,-390,8415,7,-300,-460,8415,7,-350,-460,8465,7,-300,-390,8415,7,300,-390,8415,7,300,-460,8415,7,-300,-460,8415,7,300,-390,8415,7,350,-390,8465,7,350,-460,8465,7,300,-460,8415,7,350,-390,8465,7,350,-390,9475,7,350,-460,9475,7,350,-460,8465,7,350,-460,9475,7,300,-460,9525,7,275,-490,9500,7,325,-490,9450,7,300,-460,9525,7,-300,-460,9525,7,-275,-490,9500,7,275,-490,9500,7,-300,-460,9525,7,-350,-460,9475,7,-325,-490,9450,7,-275,-490,9500,7,-350,-460,9475,7,-350,-460,8465,7,-325,-490,8490,7,-325,-490,9450,7,-350,-460,8465,7,-300,-460,8415,7,-275,-490,8440,7,-325,-490,8490,7,-300,-460,8415,7,300,-460,8415,7,275,-490,8440,7,-275,-490,8440,7,300,-460,8415,7,350,-460,8465,7,325,-490,8490,7,275,-490,8440,7,350,-460,8465,7,350,-460,9475,7,325,-490,9450,7,325,-490,8490,7,325,-490,8490,7,325,-490,9450,7,275,-490,9500,7,-275,-490,9500,7,-325,-490,9450,7,-325,-490,8490,7,-275,-490,8440,7,275,-490,8440,7,275,430,9405,2,215,430,9465,2,245,400,9495,2,315,400,9425,2,215,430,9465,2,-215,430,9465,2,-245,400,9495,2,245,400,9495,2,-215,430,9465,2,-275,430,9405,2,-315,400,9425,2,-245,400,9495,2,-275,430,9405,2,-275,430,8535,2,-315,400,8515,2,-315,400,9425,2,-275,430,8535,2,-215,430,8475,2,-245,400,8445,2,-315,400,8515,2,-215,430,8475,2,215,430,8475,2,245,400,8445,2,-245,400,8445,2,215,430,8475,2,275,430,8535,2,315,400,8515,2,245,400,8445,2,275,430,8535,2,275,430,9405,2,315,400,9425,2,315,400,8515,2,315,400,9425,4,245,400,9495,4,240,350,9505,4,320,350,9425,4,245,400,9495,4,-245,400,9495,4,-240,350,9505,4,240,350,9505,4,-245,400,9495,4,-315,400,9425,4,-320,350,9425,4,-240,350,9505,4,-315,400,9425,4,-315,400,8515,4,-320,350,8515,4,-320,350,9425,4,-315,400,8515,4,-245,400,8445,4,-240,350,8435,4,-320,350,8515,4,-245,400,8445,4,245,400,8445,4,240,350,8435,4,-240,350,8435,4,245,400,8445,4,315,400,8515,4,320,350,8515,4,240,350,8435,4,315,400,8515,4,315,400,9425,4,320,350,9425,4,320,350,8515,4,275,430,9405,2,275,430,8535,2,215,430,8475,2,-215,430,8475,2,-275,430,8535,2,-275,430,9405,2,-215,430,9465,2,215,430,9465,2,220,490,9360,8,170,490,9410,8,195,460,9435,8,245,460,9385,8,170,490,9410,8,-170,490,9410,8,-195,460,9435,8,195,460,9435,8,-170,490,9410,8,-220,490,9360,8,-245,460,9385,8,-195,460,9435,8,-220,490,9360,8,-220,490,8580,8,-245,460,8555,8,-245,460,9385,8,-220,490,8580,8,-170,490,8530,8,-195,460,8505,8,-245,460,8555,8,-170,490,8530,8,170,490,8530,8,195,460,8505,8,-195,460,8505,8,170,490,8530,8,220,490,8580,8,245,460,8555,8,195,460,8505,8,220,490,8580,8,220,490,9360,8,245,460,9385,8,245,460,8555,8,245,460,9385,8,195,460,9435,8,195,390,9435,8,245,390,9385,8,195,460,9435,8,-195,460,9435,8,-195,390,9435,8,195,390,9435,8,-195,460,9435,8,-245,460,9385,8,-245,390,9385,8,-195,390,9435,8,-245,460,9385,8,-245,460,8555,8,-245,390,8555,8,-245,390,9385,8,-245,460,8555,8,-195,460,8505,8,-195,390,8505,8,-245,390,8555,8,-195,460,8505,8,195,460,8505,8,195,390,8505,8,-195,390,8505,8,195,460,8505,8,245,460,8555,8,245,390,8555,8,195,390,8505,8,245,460,8555,8,245,460,9385,8,245,390,9385,8,245,390,8555,8,220,490,9360,8,220,490,8580,8,170,490,8530,8,-170,490,8530,8,-220,490,8580,8,-220,490,9360,8,-170,490,9410,8,170,490,9410,8,515,340,9730,0,465,390,9730,0,465,390,9830,0,515,340,9830,0,465,390,9730,0,-465,390,9730,0,-465,390,9830,0,465,390,9830,0,-465,390,9730,0,-515,340,9730,0,-515,340,9830,0,-465,390,9830,0,-515,340,9730,0,-515,-340,9730,0,-515,-340,9830,0,-515,340,9830,0,-515,-340,9730,0,-465,-390,9730,0,-465,-390,9830,0,-515,-340,9830,0,-465,-390,9730,0,465,-390,9730,0,465,-390,9830,0,-465,-390,9830,0,465,-390,9730,0,515,-340,9730,0,515,-340,9830,0,465,-390,9830,0,515,-340,9730,0,515,340,9730,0,515,340,9830,0,515,-340,9830,0,515,340,9730,0,515,-340,9730,0,465,-390,9730,0,-465,-390,9730,0,-515,-340,9730,0,-515,340,9730,0,-465,390,9730,0,465,390,9730,0,515,-340,9830,0,515,340,9830,0,465,390,9830,0,-465,390,9830,0,-515,340,9830,0,-515,-340,9830,0,-465,-390,9830,0,465,-390,9830,0],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,34,35,36,36,37,38,38,39,32,32,34,36,36,38,32,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,64,66,67,68,69,70,68,70,71,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,112,114,115,116,117,118,116,118,119,120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,138,139,140,140,141,142,142,143,136,136,138,140,140,142,136,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,272,274,275,276,277,278,276,278,279,280,281,282,282,283,284,284,285,286,286,287,280,280,282,284,284,286,280],d:[144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,210,211,212,212,213,214,214,215,208,208,210,212,212,214,208,288,289,290,288,290,291,292,293,294,292,294,295,296,297,298,296,298,299,300,301,302,300,302,303,304,305,306,304,306,307,308,309,310,308,310,311,312,313,314,312,314,315,316,317,318,316,318,319,320,321,322,320,322,323,324,325,326,324,326,327,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,354,355,356,356,357,358,358,359,352,352,354,356,356,358,352,360,361,362,360,362,363,364,365,366,364,366,367,368,369,370,368,370,371,372,373,374,372,374,375,376,377,378,376,378,379,380,381,382,380,382,383,384,385,386,384,386,387,388,389,390,388,390,391,392,393,394,392,394,395,396,397,398,396,398,399,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,426,427,428,428,429,430,430,431,424,424,426,428,428,430,424,432,433,434,432,434,435,436,437,438,436,438,439,440,441,442,440,442,443,444,445,446,444,446,447,448,449,450,448,450,451,452,453,454,452,454,455,456,457,458,456,458,459,460,461,462,460,462,463,464,465,466,466,467,468,468,469,470,470,471,464,464,466,468,468,470,464,472,473,474,474,475,476,476,477,478,478,479,472,472,474,476,476,478,472]},terminal:{v:[1210,0,4520,0,520,0,4510,0,506,248,4516,0,1142,145,4526,0,539,531,4527,0,1099,333,4537,0,625,810,4540,0,1096,540,4549,0,763,1075,4554,0,1140,758,4564,0,940,1303,4570,0,1227,964,4579,0,1158,1502,4586,0,1359,1160,4596,0,1461,1687,4607,0,1571,1366,4616,0,1892,1831,4634,0,1913,1563,4643,0,2434,1858,4668,0,2396,1675,4677,0,3033,1698,4708,0,2984,1615,4717,0,3616,1177,4760,0,3539,1120,4769,0,3963,413,4821,0,3869,393,4829,0,4007,0,4852,0,3911,0,4860,0,60,0,4770,0,81,316,4775,0,165,663,4784,0,311,990,4795,0,512,1287,4808,0,749,1530,4821,0,1025,1730,4835,0,1387,1901,4852,0,1877,2010,4876,0,2460,1980,4905,0,3066,1754,4939,0,3668,1216,4984,0,4026,427,5035,0,4072,0,5062,0,-80,0,5370,0,-48,337,5373,0,52,703,5379,0,215,1045,5385,0,436,1351,5393,0,691,1599,5401,0,984,1799,5409,0,1365,1967,5420,0,1873,2064,5434,0,2468,2017,5452,0,3076,1771,5472,0,3683,1228,5499,0,4045,431,5531,0,4091,0,5547,0,-30,0,5510,0,-2,329,5513,0,92,689,5517,0,249,1025,5523,0,463,1328,5529,0,712,1574,5536,0,999,1774,5543,0,1373,1943,5552,0,1874,2045,5564,0,2465,2003,5579,0,3072,1765,5597,0,3678,1223,5620,0,4039,429,5646,0,4084,0,5660,0,460,0,6020,0,450,257,6021,0,490,548,6023,0,584,834,6024,0,731,1103,6027,0,915,1333,6029,0,1141,1532,6032,0,1451,1715,6035,0,1890,1855,6039,0,2438,1874,6044,0,3037,1705,6050,0,3623,1182,6058,0,3972,415,6067,0,4016,0,6072,0,460,0,6020,2,460,0,6430,2,450,257,6430,2,450,257,6021,2,490,548,6429,2,490,548,6023,2,584,834,6428,2,584,834,6024,2,731,1103,6427,2,731,1103,6027,2,915,1333,6425,2,915,1333,6029,2,1141,1532,6424,2,1141,1532,6032,2,1451,1715,6422,2,1451,1715,6035,2,1890,1855,6420,2,1890,1855,6039,2,2438,1874,6418,2,2438,1874,6044,2,3037,1705,6414,2,3037,1705,6050,2,3623,1182,6410,2,3623,1182,6058,2,3972,415,6406,2,3972,415,6067,2,4016,0,6403,2,4016,0,6072,2,460,0,6430,0,-70,0,7060,0,-39,335,7057,0,450,257,6430,0,60,700,7053,0,490,548,6429,0,222,1041,7047,0,584,834,6428,0,442,1346,7041,0,731,1103,6427,0,695,1594,7034,0,915,1333,6425,0,987,1794,7027,0,1141,1532,6424,0,1366,1962,7018,0,1451,1715,6422,0,1873,2061,7006,0,1890,1855,6420,0,2468,2014,6992,0,2438,1874,6418,0,3075,1769,6975,0,3037,1705,6414,0,3682,1227,6952,0,3623,1182,6410,0,4044,430,6926,0,3972,415,6406,0,4090,0,6912,0,4016,0,6403,0,-90,0,7540,0,-57,338,7536,0,44,706,7528,0,208,1049,7519,0,431,1356,7509,0,687,1604,7498,0,981,1804,7487,0,1363,1971,7472,0,1873,2068,7453,0,2469,2019,7429,0,3076,1772,7401,0,3684,1228,7364,0,4047,431,7322,0,4093,0,7300,0,0,0,7710,0,26,325,7705,0,117,680,7697,0,270,1014,7686,0,480,1314,7675,0,725,1559,7662,0,1007,1759,7649,0,1377,1929,7633,0,1875,2033,7611,0,2464,1996,7584,0,3070,1761,7552,0,3674,1221,7510,0,4035,428,7462,0,4080,0,7437,0,560,0,8060,0,543,242,8054,0,571,520,8043,0,652,795,8031,0,785,1057,8016,0,957,1284,8001,0,1170,1482,7984,0,1467,1669,7964,0,1893,1816,7937,0,2432,1847,7903,0,3030,1693,7863,0,3612,1174,7811,0,3958,412,7751,0,4002,0,7720,0,560,0,8060,1,1070,0,8060,1,1013,166,8054,1,543,242,8054,1,985,373,8043,1,571,520,8043,1,1e3,595,8031,1,652,795,8031,1,1064,822,8016,1,785,1057,8016,1,1169,1033,8001,1,957,1284,8001,1,1318,1230,7984,1,1170,1482,7984,1,1548,1431,7964,1,1467,1669,7964,1,1909,1618,7937,1,1893,1816,7937,1,2403,1712,7903,1,2432,1847,7903,1,2994,1632,7863,1,3030,1693,7863,1,3554,1131,7811,1,3612,1174,7811,1,3888,397,7751,1,3958,412,7751,1,3930,0,7720,1,4002,0,7720,1,1070,0,8060,0,1360,0,7920,0,1281,123,7915,0,1013,166,8054,0,1220,290,7905,0,985,373,8043,0,1199,482,7893,0,1e3,595,8031,0,1222,689,7879,0,1064,822,8016,0,1289,890,7865,0,1169,1033,8001,0,1403,1086,7850,0,1318,1230,7984,0,1595,1296,7832,0,1548,1431,7964,0,1918,1505,7807,0,1909,1618,7937,0,2387,1635,7775,0,2403,1712,7903,0,2974,1597,7739,0,2994,1632,7863,0,3522,1107,7691,0,3554,1131,7811,0,3848,388,7635,0,3888,397,7751,0,3890,0,7607,0,3930,0,7720,0,3870,55,7670,2,3870,-25,7750,2,4090,-25,7750,2,4090,55,7670,2,3870,-25,7750,2,3870,-1235,7750,2,4090,-1235,7750,2,4090,-25,7750,2,3870,-1235,7750,2,3870,-1315,7670,2,4090,-1315,7670,2,4090,-1235,7750,2,3870,-1315,7670,2,3870,-1315,4930,2,4090,-1315,4930,2,4090,-1315,7670,2,3870,-1315,4930,2,3870,-1235,4850,2,4090,-1235,4850,2,4090,-1315,4930,2,3870,-1235,4850,2,3870,-25,4850,2,4090,-25,4850,2,4090,-1235,4850,2,3870,-25,4850,2,3870,55,4930,2,4090,55,4930,2,4090,-25,4850,2,3870,55,4930,2,3870,55,7670,2,4090,55,7670,2,4090,55,4930,2,3870,55,7670,2,3870,55,4930,2,3870,-25,4850,2,3870,-1235,4850,2,3870,-1315,4930,2,3870,-1315,7670,2,3870,-1235,7750,2,3870,-25,7750,2,4090,55,4930,2,4090,55,7670,2,4090,-25,7750,2,4090,-1235,7750,2,4090,-1315,7670,2,4090,-1315,4930,2,4090,-1235,4850,2,4090,-25,4850,2,550,-820,6540,3,550,-880,6600,3,4030,-880,6600,3,4030,-820,6540,3,550,-880,6600,3,550,-1120,6600,3,4030,-1120,6600,3,4030,-880,6600,3,550,-1120,6600,3,550,-1180,6540,3,4030,-1180,6540,3,4030,-1120,6600,3,550,-1180,6540,3,550,-1180,6160,3,4030,-1180,6160,3,4030,-1180,6540,3,550,-1180,6160,3,550,-1120,6100,3,4030,-1120,6100,3,4030,-1180,6160,3,550,-1120,6100,3,550,-880,6100,3,4030,-880,6100,3,4030,-1120,6100,3,550,-880,6100,3,550,-820,6160,3,4030,-820,6160,3,4030,-880,6100,3,550,-820,6160,3,550,-820,6540,3,4030,-820,6540,3,4030,-820,6160,3,550,-820,6540,3,550,-820,6160,3,550,-880,6100,3,550,-1120,6100,3,550,-1180,6160,3,550,-1180,6540,3,550,-1120,6600,3,550,-880,6600,3,4030,-820,6160,3,4030,-820,6540,3,4030,-880,6600,3,4030,-1120,6600,3,4030,-1180,6540,3,4030,-1180,6160,3,4030,-1120,6100,3,4030,-880,6100,3,1450,1870,5160,10,1403,1870,5273,10,1403,1801,5273,10,1450,1801,5160,10,1403,1870,5273,10,1290,1870,5320,10,1290,1801,5320,10,1403,1801,5273,10,1290,1870,5320,10,1177,1870,5273,10,1177,1801,5273,10,1290,1801,5320,10,1177,1870,5273,10,1130,1870,5160,10,1130,1801,5160,10,1177,1801,5273,10,1130,1870,5160,10,1177,1870,5047,10,1177,1801,5047,10,1130,1801,5160,10,1177,1870,5047,10,1290,1870,5e3,10,1290,1801,5e3,10,1177,1801,5047,10,1290,1870,5e3,10,1403,1870,5047,10,1403,1801,5047,10,1290,1801,5e3,10,1403,1870,5047,10,1450,1870,5160,10,1450,1801,5160,10,1403,1801,5047,10,1450,1801,5160,10,1403,1801,5273,10,1374,1780,5244,10,1408,1780,5160,10,1403,1801,5273,10,1290,1801,5320,10,1290,1780,5278,10,1374,1780,5244,10,1290,1801,5320,10,1177,1801,5273,10,1206,1780,5244,10,1290,1780,5278,10,1177,1801,5273,10,1130,1801,5160,10,1172,1780,5160,10,1206,1780,5244,10,1130,1801,5160,10,1177,1801,5047,10,1206,1780,5076,10,1172,1780,5160,10,1177,1801,5047,10,1290,1801,5e3,10,1290,1780,5042,10,1206,1780,5076,10,1290,1801,5e3,10,1403,1801,5047,10,1374,1780,5076,10,1290,1780,5042,10,1403,1801,5047,10,1450,1801,5160,10,1408,1780,5160,10,1374,1780,5076,10,1374,1780,5076,10,1408,1780,5160,10,1374,1780,5244,10,1290,1780,5278,10,1206,1780,5244,10,1172,1780,5160,10,1206,1780,5076,10,1290,1780,5042,10,1450,1870,7370,10,1403,1870,7483,10,1403,1801,7483,10,1450,1801,7370,10,1403,1870,7483,10,1290,1870,7530,10,1290,1801,7530,10,1403,1801,7483,10,1290,1870,7530,10,1177,1870,7483,10,1177,1801,7483,10,1290,1801,7530,10,1177,1870,7483,10,1130,1870,7370,10,1130,1801,7370,10,1177,1801,7483,10,1130,1870,7370,10,1177,1870,7257,10,1177,1801,7257,10,1130,1801,7370,10,1177,1870,7257,10,1290,1870,7210,10,1290,1801,7210,10,1177,1801,7257,10,1290,1870,7210,10,1403,1870,7257,10,1403,1801,7257,10,1290,1801,7210,10,1403,1870,7257,10,1450,1870,7370,10,1450,1801,7370,10,1403,1801,7257,10,1450,1801,7370,10,1403,1801,7483,10,1374,1780,7454,10,1408,1780,7370,10,1403,1801,7483,10,1290,1801,7530,10,1290,1780,7488,10,1374,1780,7454,10,1290,1801,7530,10,1177,1801,7483,10,1206,1780,7454,10,1290,1780,7488,10,1177,1801,7483,10,1130,1801,7370,10,1172,1780,7370,10,1206,1780,7454,10,1130,1801,7370,10,1177,1801,7257,10,1206,1780,7286,10,1172,1780,7370,10,1177,1801,7257,10,1290,1801,7210,10,1290,1780,7252,10,1206,1780,7286,10,1290,1801,7210,10,1403,1801,7257,10,1374,1780,7286,10,1290,1780,7252,10,1403,1801,7257,10,1450,1801,7370,10,1408,1780,7370,10,1374,1780,7286,10,1374,1780,7286,10,1408,1780,7370,10,1374,1780,7454,10,1290,1780,7488,10,1206,1780,7454,10,1172,1780,7370,10,1206,1780,7286,10,1290,1780,7252,10],i:[0,1,2,0,2,3,3,2,4,3,4,5,5,4,6,5,6,7,7,6,8,7,8,9,9,8,10,9,10,11,11,10,12,11,12,13,13,12,14,13,14,15,15,14,16,15,16,17,17,16,18,17,18,19,19,18,20,19,20,21,21,20,22,21,22,23,23,22,24,23,24,25,25,24,26,25,26,27,1,28,29,1,29,2,2,29,30,2,30,4,4,30,31,4,31,6,6,31,32,6,32,8,8,32,33,8,33,10,10,33,34,10,34,12,12,34,35,12,35,14,14,35,36,14,36,16,16,36,37,16,37,18,18,37,38,18,38,20,20,38,39,20,39,22,22,39,40,22,40,24,24,40,41,24,41,26,28,42,43,28,43,29,29,43,44,29,44,30,30,44,45,30,45,31,31,45,46,31,46,32,32,46,47,32,47,33,33,47,48,33,48,34,34,48,49,34,49,35,35,49,50,35,50,36,36,50,51,36,51,37,37,51,52,37,52,38,38,52,53,38,53,39,39,53,54,39,54,40,40,54,55,40,55,41,42,56,57,42,57,43,43,57,58,43,58,44,44,58,59,44,59,45,45,59,60,45,60,46,46,60,61,46,61,47,47,61,62,47,62,48,48,62,63,48,63,49,49,63,64,49,64,50,50,64,65,50,65,51,51,65,66,51,66,52,52,66,67,52,67,53,53,67,68,53,68,54,54,68,69,54,69,55,56,70,71,56,71,57,57,71,72,57,72,58,58,72,73,58,73,59,59,73,74,59,74,60,60,74,75,60,75,61,61,75,76,61,76,62,62,76,77,62,77,63,63,77,78,63,78,64,64,78,79,64,79,65,65,79,80,65,80,66,66,80,81,66,81,67,67,81,82,67,82,68,68,82,83,68,83,69,84,85,86,84,86,87,87,86,88,87,88,89,89,88,90,89,90,91,91,90,92,91,92,93,93,92,94,93,94,95,95,94,96,95,96,97,97,96,98,97,98,99,99,98,100,99,100,101,101,100,102,101,102,103,103,102,104,103,104,105,105,104,106,105,106,107,107,106,108,107,108,109,109,108,110,109,110,111,112,113,114,112,114,115,115,114,116,115,116,117,117,116,118,117,118,119,119,118,120,119,120,121,121,120,122,121,122,123,123,122,124,123,124,125,125,124,126,125,126,127,127,126,128,127,128,129,129,128,130,129,130,131,131,130,132,131,132,133,133,132,134,133,134,135,135,134,136,135,136,137,137,136,138,137,138,139,113,140,141,113,141,114,114,141,142,114,142,116,116,142,143,116,143,118,118,143,144,118,144,120,120,144,145,120,145,122,122,145,146,122,146,124,124,146,147,124,147,126,126,147,148,126,148,128,128,148,149,128,149,130,130,149,150,130,150,132,132,150,151,132,151,134,134,151,152,134,152,136,136,152,153,136,153,138,140,154,155,140,155,141,141,155,156,141,156,142,142,156,157,142,157,143,143,157,158,143,158,144,144,158,159,144,159,145,145,159,160,145,160,146,146,160,161,146,161,147,147,161,162,147,162,148,148,162,163,148,163,149,149,163,164,149,164,150,150,164,165,150,165,151,151,165,166,151,166,152,152,166,167,152,167,153,154,168,169,154,169,155,155,169,170,155,170,156,156,170,171,156,171,157,157,171,172,157,172,158,158,172,173,158,173,159,159,173,174,159,174,160,160,174,175,160,175,161,161,175,176,161,176,162,162,176,177,162,177,163,163,177,178,163,178,164,164,178,179,164,179,165,165,179,180,165,180,166,166,180,181,166,181,167,182,183,184,182,184,185,185,184,186,185,186,187,187,186,188,187,188,189,189,188,190,189,190,191,191,190,192,191,192,193,193,192,194,193,194,195,195,194,196,195,196,197,197,196,198,197,198,199,199,198,200,199,200,201,201,200,202,201,202,203,203,202,204,203,204,205,205,204,206,205,206,207,207,206,208,207,208,209,210,211,212,210,212,213,213,212,214,213,214,215,215,214,216,215,216,217,217,216,218,217,218,219,219,218,220,219,220,221,221,220,222,221,222,223,223,222,224,223,224,225,225,224,226,225,226,227,227,226,228,227,228,229,229,228,230,229,230,231,231,230,232,231,232,233,233,232,234,233,234,235,235,234,236,235,236,237],d:[238,239,240,238,240,241,242,243,244,242,244,245,246,247,248,246,248,249,250,251,252,250,252,253,254,255,256,254,256,257,258,259,260,258,260,261,262,263,264,262,264,265,266,267,268,266,268,269,270,271,272,272,273,274,274,275,276,276,277,270,270,272,274,274,276,270,278,279,280,280,281,282,282,283,284,284,285,278,278,280,282,282,284,278,286,287,288,286,288,289,290,291,292,290,292,293,294,295,296,294,296,297,298,299,300,298,300,301,302,303,304,302,304,305,306,307,308,306,308,309,310,311,312,310,312,313,314,315,316,314,316,317,318,319,320,320,321,322,322,323,324,324,325,318,318,320,322,322,324,318,326,327,328,328,329,330,330,331,332,332,333,326,326,328,330,330,332,326,334,335,336,334,336,337,338,339,340,338,340,341,342,343,344,342,344,345,346,347,348,346,348,349,350,351,352,350,352,353,354,355,356,354,356,357,358,359,360,358,360,361,362,363,364,362,364,365,366,367,368,366,368,369,370,371,372,370,372,373,374,375,376,374,376,377,378,379,380,378,380,381,382,383,384,382,384,385,386,387,388,386,388,389,390,391,392,390,392,393,394,395,396,394,396,397,398,399,400,400,401,402,402,403,404,404,405,398,398,400,402,402,404,398,406,407,408,406,408,409,410,411,412,410,412,413,414,415,416,414,416,417,418,419,420,418,420,421,422,423,424,422,424,425,426,427,428,426,428,429,430,431,432,430,432,433,434,435,436,434,436,437,438,439,440,438,440,441,442,443,444,442,444,445,446,447,448,446,448,449,450,451,452,450,452,453,454,455,456,454,456,457,458,459,460,458,460,461,462,463,464,462,464,465,466,467,468,466,468,469,470,471,472,472,473,474,474,475,476,476,477,470,470,472,474,474,476,470]},brace:{v:[1065,-560,-2905,2,2195,-560,-2905,2,2195,-560,7785,2,1065,-560,7785,2,2195,-560,-2905,2,2195,-440,-2905,2,2195,-440,7785,2,2195,-560,7785,2,2195,-440,-2905,2,1065,-440,-2905,2,1065,-440,7785,2,2195,-440,7785,2,1065,-440,-2905,2,1065,-560,-2905,2,1065,-560,7785,2,1065,-440,7785,2,1065,-440,-2905,2,2195,-440,-2905,2,2195,-560,-2905,2,1065,-560,-2905,2,1065,-560,7785,2,2195,-560,7785,2,2195,-440,7785,2,1065,-440,7785,2,1065,440,-2905,2,2195,440,-2905,2,2195,440,7785,2,1065,440,7785,2,2195,440,-2905,2,2195,560,-2905,2,2195,560,7785,2,2195,440,7785,2,2195,560,-2905,2,1065,560,-2905,2,1065,560,7785,2,2195,560,7785,2,1065,560,-2905,2,1065,440,-2905,2,1065,440,7785,2,1065,560,7785,2,1065,560,-2905,2,2195,560,-2905,2,2195,440,-2905,2,1065,440,-2905,2,1065,440,7785,2,2195,440,7785,2,2195,560,7785,2,1065,560,7785,2,1530,-445,-2900,0,1710,-445,-2900,0,1710,-445,7780,0,1530,-445,7780,0,1710,-445,-2900,0,1710,445,-2900,0,1710,445,7780,0,1710,-445,7780,0,1710,445,-2900,0,1530,445,-2900,0,1530,445,7780,0,1710,445,7780,0,1530,445,-2900,0,1530,-445,-2900,0,1530,-445,7780,0,1530,445,7780,0,1530,445,-2900,0,1710,445,-2900,0,1710,-445,-2900,0,1530,-445,-2900,0,1530,-445,7780,0,1710,-445,7780,0,1710,445,7780,0,1530,445,7780,0,2285,530,7710,1,2195,620,7710,1,2195,620,7990,1,2285,530,7990,1,2195,620,7710,1,285,620,7710,1,285,620,7990,1,2195,620,7990,1,285,620,7710,1,195,530,7710,1,195,530,7990,1,285,620,7990,1,195,530,7710,1,195,-530,7710,1,195,-530,7990,1,195,530,7990,1,195,-530,7710,1,285,-620,7710,1,285,-620,7990,1,195,-530,7990,1,285,-620,7710,1,2195,-620,7710,1,2195,-620,7990,1,285,-620,7990,1,2195,-620,7710,1,2285,-530,7710,1,2285,-530,7990,1,2195,-620,7990,1,2285,-530,7710,1,2285,530,7710,1,2285,530,7990,1,2285,-530,7990,1,2285,530,7710,1,2285,-530,7710,1,2195,-620,7710,1,285,-620,7710,1,195,-530,7710,1,195,530,7710,1,285,620,7710,1,2195,620,7710,1,2285,-530,7990,1,2285,530,7990,1,2195,620,7990,1,285,620,7990,1,195,530,7990,1,195,-530,7990,1,285,-620,7990,1,2195,-620,7990,1,435,445,7210,3,435,395,7260,3,1445,395,7260,3,1445,445,7210,3,435,395,7260,3,435,-395,7260,3,1445,-395,7260,3,1445,395,7260,3,435,-395,7260,3,435,-445,7210,3,1445,-445,7210,3,1445,-395,7260,3,435,-445,7210,3,435,-445,4890,3,1445,-445,4890,3,1445,-445,7210,3,435,-445,4890,3,435,-395,4840,3,1445,-395,4840,3,1445,-445,4890,3,435,-395,4840,3,435,395,4840,3,1445,395,4840,3,1445,-395,4840,3,435,395,4840,3,435,445,4890,3,1445,445,4890,3,1445,395,4840,3,435,445,4890,3,435,445,7210,3,1445,445,7210,3,1445,445,4890,3,435,445,7210,3,435,445,4890,3,435,395,4840,3,435,-395,4840,3,435,-445,4890,3,435,-445,7210,3,435,-395,7260,3,435,395,7260,3,1445,445,4890,3,1445,445,7210,3,1445,395,7260,3,1445,-395,7260,3,1445,-445,7210,3,1445,-445,4890,3,1445,-395,4840,3,1445,395,4840,3,-70,-180,5250,0,-70,-90,5406,0,-162,-90,5406,0,-162,-180,5250,0,-70,-90,5406,0,-70,90,5406,0,-162,90,5406,0,-162,-90,5406,0,-70,90,5406,0,-70,180,5250,0,-162,180,5250,0,-162,90,5406,0,-70,180,5250,0,-70,90,5094,0,-162,90,5094,0,-162,180,5250,0,-70,90,5094,0,-70,-90,5094,0,-162,-90,5094,0,-162,90,5094,0,-70,-90,5094,0,-70,-180,5250,0,-162,-180,5250,0,-162,-90,5094,0,-162,-180,5250,0,-162,-90,5406,0,-190,-67,5365,0,-190,-133,5250,0,-162,-90,5406,0,-162,90,5406,0,-190,67,5365,0,-190,-67,5365,0,-162,90,5406,0,-162,180,5250,0,-190,133,5250,0,-190,67,5365,0,-162,180,5250,0,-162,90,5094,0,-190,67,5135,0,-190,133,5250,0,-162,90,5094,0,-162,-90,5094,0,-190,-67,5135,0,-190,67,5135,0,-162,-90,5094,0,-162,-180,5250,0,-190,-133,5250,0,-190,-67,5135,0,-190,-67,5135,0,-190,-133,5250,0,-190,-67,5365,0,-190,67,5365,0,-190,133,5250,0,-190,67,5135,0,-70,-180,7350,0,-70,-90,7506,0,-162,-90,7506,0,-162,-180,7350,0,-70,-90,7506,0,-70,90,7506,0,-162,90,7506,0,-162,-90,7506,0,-70,90,7506,0,-70,180,7350,0,-162,180,7350,0,-162,90,7506,0,-70,180,7350,0,-70,90,7194,0,-162,90,7194,0,-162,180,7350,0,-70,90,7194,0,-70,-90,7194,0,-162,-90,7194,0,-162,90,7194,0,-70,-90,7194,0,-70,-180,7350,0,-162,-180,7350,0,-162,-90,7194,0,-162,-180,7350,0,-162,-90,7506,0,-190,-67,7465,0,-190,-133,7350,0,-162,-90,7506,0,-162,90,7506,0,-190,67,7465,0,-190,-67,7465,0,-162,90,7506,0,-162,180,7350,0,-190,133,7350,0,-190,67,7465,0,-162,180,7350,0,-162,90,7194,0,-190,67,7235,0,-190,133,7350,0,-162,90,7194,0,-162,-90,7194,0,-190,-67,7235,0,-190,67,7235,0,-162,-90,7194,0,-162,-180,7350,0,-190,-133,7350,0,-190,-67,7235,0,-190,-67,7235,0,-190,-133,7350,0,-190,-67,7465,0,-190,67,7465,0,-190,133,7350,0,-190,67,7235,0],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,64,66,67,68,69,70,68,70,71,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,106,107,108,108,109,110,110,111,104,104,106,108,108,110,104,112,113,114,114,115,116,116,117,118,118,119,112,112,114,116,116,118,112],d:[120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,154,155,156,156,157,158,158,159,152,152,154,156,156,158,152,160,161,162,162,163,164,164,165,166,166,167,160,160,162,164,164,166,160,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,208,210,211,212,213,214,212,214,215,216,217,218,218,219,220,220,221,216,218,220,216,222,223,224,222,224,225,226,227,228,226,228,229,230,231,232,230,232,233,234,235,236,234,236,237,238,239,240,238,240,241,242,243,244,242,244,245,246,247,248,246,248,249,250,251,252,250,252,253,254,255,256,254,256,257,258,259,260,258,260,261,262,263,264,262,264,265,266,267,268,266,268,269,270,271,272,272,273,274,274,275,270,272,274,270]},timber:{v:[755,480,5280,3,635,480,5400,3,635,-100,5400,3,755,-100,5280,3,635,480,5400,3,-635,480,5400,3,-635,-100,5400,3,635,-100,5400,3,-635,480,5400,3,-755,480,5280,3,-755,-100,5280,3,-635,-100,5400,3,-755,480,5280,3,-755,480,3860,3,-755,-100,3860,3,-755,-100,5280,3,-755,480,3860,3,-635,480,3740,3,-635,-100,3740,3,-755,-100,3860,3,-635,480,3740,3,635,480,3740,3,635,-100,3740,3,-635,-100,3740,3,635,480,3740,3,755,480,3860,3,755,-100,3860,3,635,-100,3740,3,755,480,3860,3,755,480,5280,3,755,-100,5280,3,755,-100,3860,3,755,-100,5280,14,635,-100,5400,14,530,-210,5290,14,650,-210,5170,14,635,-100,5400,14,-635,-100,5400,14,-530,-210,5290,14,530,-210,5290,14,-635,-100,5400,14,-755,-100,5280,14,-650,-210,5170,14,-530,-210,5290,14,-755,-100,5280,14,-755,-100,3860,14,-650,-210,3970,14,-650,-210,5170,14,-755,-100,3860,14,-635,-100,3740,14,-530,-210,3850,14,-650,-210,3970,14,-635,-100,3740,14,635,-100,3740,14,530,-210,3850,14,-530,-210,3850,14,635,-100,3740,14,755,-100,3860,14,650,-210,3970,14,530,-210,3850,14,755,-100,3860,14,755,-100,5280,14,650,-210,5170,14,650,-210,3970,14,755,480,5280,3,755,480,3860,3,635,480,3740,3,-635,480,3740,3,-755,480,3860,3,-755,480,5280,3,-635,480,5400,3,635,480,5400,3,650,-210,3970,14,650,-210,5170,14,530,-210,5290,14,-530,-210,5290,14,-650,-210,5170,14,-650,-210,3970,14,-530,-210,3850,14,530,-210,3850,14,1880,655,-2105,14,1760,775,-2105,14,1760,775,6185,14,1880,655,6185,14,1760,775,-2105,14,600,775,-2105,14,600,775,6185,14,1760,775,6185,14,600,775,-2105,14,480,655,-2105,14,480,655,6185,14,600,775,6185,14,480,655,-2105,14,480,-655,-2105,14,480,-655,6185,14,480,655,6185,14,480,-655,-2105,14,600,-775,-2105,14,600,-775,6185,14,480,-655,6185,14,600,-775,-2105,14,1760,-775,-2105,14,1760,-775,6185,14,600,-775,6185,14,1760,-775,-2105,14,1880,-655,-2105,14,1880,-655,6185,14,1760,-775,6185,14,1880,-655,-2105,14,1880,655,-2105,14,1880,655,6185,14,1880,-655,6185,14,1880,655,-2105,14,1880,-655,-2105,14,1760,-775,-2105,14,600,-775,-2105,14,480,-655,-2105,14,480,655,-2105,14,600,775,-2105,14,1760,775,-2105,14,1880,-655,6185,14,1880,655,6185,14,1760,775,6185,14,600,775,6185,14,480,655,6185,14,480,-655,6185,14,600,-775,6185,14,1760,-775,6185,14,1955,725,295,3,1835,845,295,3,1835,845,1545,3,1955,725,1545,3,1835,845,295,3,525,845,295,3,525,845,1545,3,1835,845,1545,3,525,845,295,3,405,725,295,3,405,725,1545,3,525,845,1545,3,405,725,295,3,405,-725,295,3,405,-725,1545,3,405,725,1545,3,405,-725,295,3,525,-845,295,3,525,-845,1545,3,405,-725,1545,3,525,-845,295,3,1835,-845,295,3,1835,-845,1545,3,525,-845,1545,3,1835,-845,295,3,1955,-725,295,3,1955,-725,1545,3,1835,-845,1545,3,1955,-725,295,3,1955,725,295,3,1955,725,1545,3,1955,-725,1545,3,1955,725,295,3,1955,-725,295,3,1835,-845,295,3,525,-845,295,3,405,-725,295,3,405,725,295,3,525,845,295,3,1835,845,295,3,1955,-725,1545,3,1955,725,1545,3,1835,845,1545,3,525,845,1545,3,405,725,1545,3,405,-725,1545,3,525,-845,1545,3,1835,-845,1545,3,1970,780,6150,1,1870,880,6150,1,1870,880,6370,1,1970,780,6370,1,1870,880,6150,1,490,880,6150,1,490,880,6370,1,1870,880,6370,1,490,880,6150,1,390,780,6150,1,390,780,6370,1,490,880,6370,1,390,780,6150,1,390,-780,6150,1,390,-780,6370,1,390,780,6370,1,390,-780,6150,1,490,-880,6150,1,490,-880,6370,1,390,-780,6370,1,490,-880,6150,1,1870,-880,6150,1,1870,-880,6370,1,490,-880,6370,1,1870,-880,6150,1,1970,-780,6150,1,1970,-780,6370,1,1870,-880,6370,1,1970,-780,6150,1,1970,780,6150,1,1970,780,6370,1,1970,-780,6370,1,1970,780,6150,1,1970,-780,6150,1,1870,-880,6150,1,490,-880,6150,1,390,-780,6150,1,390,780,6150,1,490,880,6150,1,1870,880,6150,1,1970,-780,6370,1,1970,780,6370,1,1870,880,6370,1,490,880,6370,1,390,780,6370,1,390,-780,6370,1,490,-880,6370,1,1870,-880,6370,1,-780,-170,4600,1,-780,-85,4747,1,-872,-85,4747,1,-872,-170,4600,1,-780,-85,4747,1,-780,85,4747,1,-872,85,4747,1,-872,-85,4747,1,-780,85,4747,1,-780,170,4600,1,-872,170,4600,1,-872,85,4747,1,-780,170,4600,1,-780,85,4453,1,-872,85,4453,1,-872,170,4600,1,-780,85,4453,1,-780,-85,4453,1,-872,-85,4453,1,-872,85,4453,1,-780,-85,4453,1,-780,-170,4600,1,-872,-170,4600,1,-872,-85,4453,1,-872,-170,4600,1,-872,-85,4747,1,-900,-63,4709,1,-900,-126,4600,1,-872,-85,4747,1,-872,85,4747,1,-900,63,4709,1,-900,-63,4709,1,-872,85,4747,1,-872,170,4600,1,-900,126,4600,1,-900,63,4709,1,-872,170,4600,1,-872,85,4453,1,-900,63,4491,1,-900,126,4600,1,-872,85,4453,1,-872,-85,4453,1,-900,-63,4491,1,-900,63,4491,1,-872,-85,4453,1,-872,-170,4600,1,-900,-126,4600,1,-900,-63,4491,1,-900,-63,4491,1,-900,-126,4600,1,-900,-63,4709,1,-900,63,4709,1,-900,126,4600,1,-900,63,4491,1],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64,72,73,74,74,75,76,76,77,78,78,79,72,72,74,76,76,78,72,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,104,106,107,108,109,110,108,110,111,112,113,114,114,115,116,116,117,118,118,119,112,112,114,116,116,118,112,120,121,122,122,123,124,124,125,126,126,127,120,120,122,124,124,126,120,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,210,211,212,212,213,214,214,215,208,208,210,212,212,214,208,216,217,218,218,219,220,220,221,222,222,223,216,216,218,220,220,222,216],d:[128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,162,163,164,164,165,166,166,167,160,160,162,164,164,166,160,168,169,170,170,171,172,172,173,174,174,175,168,168,170,172,172,174,168,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,248,250,251,252,253,254,252,254,255,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,274,275,276,276,277,272,274,276,272]},drain:{v:[1425,2630,-120,11,1215,2840,-120,11,1215,2840,90,11,1425,2630,90,11,1215,2840,-120,11,-1215,2840,-120,11,-1215,2840,90,11,1215,2840,90,11,-1215,2840,-120,11,-1425,2630,-120,11,-1425,2630,90,11,-1215,2840,90,11,-1425,2630,-120,11,-1425,-2630,-120,11,-1425,-2630,90,11,-1425,2630,90,11,-1425,-2630,-120,11,-1215,-2840,-120,11,-1215,-2840,90,11,-1425,-2630,90,11,-1215,-2840,-120,11,1215,-2840,-120,11,1215,-2840,90,11,-1215,-2840,90,11,1215,-2840,-120,11,1425,-2630,-120,11,1425,-2630,90,11,1215,-2840,90,11,1425,-2630,-120,11,1425,2630,-120,11,1425,2630,90,11,1425,-2630,90,11,1425,2630,90,13,1215,2840,90,13,1195,2765,130,13,1365,2595,130,13,1215,2840,90,13,-1215,2840,90,13,-1195,2765,130,13,1195,2765,130,13,-1215,2840,90,13,-1425,2630,90,13,-1365,2595,130,13,-1195,2765,130,13,-1425,2630,90,13,-1425,-2630,90,13,-1365,-2595,130,13,-1365,2595,130,13,-1425,-2630,90,13,-1215,-2840,90,13,-1195,-2765,130,13,-1365,-2595,130,13,-1215,-2840,90,13,1215,-2840,90,13,1195,-2765,130,13,-1195,-2765,130,13,1215,-2840,90,13,1425,-2630,90,13,1365,-2595,130,13,1195,-2765,130,13,1425,-2630,90,13,1425,2630,90,13,1365,2595,130,13,1365,-2595,130,13,1365,-2595,130,13,1365,2595,130,13,1195,2765,130,13,-1195,2765,130,13,-1365,2595,130,13,-1365,-2595,130,13,-1195,-2765,130,13,1195,-2765,130,13,1190,2455,120,12,1050,2595,120,12,1050,2595,160,12,1190,2455,160,12,1050,2595,120,12,-1050,2595,120,12,-1050,2595,160,12,1050,2595,160,12,-1050,2595,120,12,-1190,2455,120,12,-1190,2455,160,12,-1050,2595,160,12,-1190,2455,120,12,-1190,-2455,120,12,-1190,-2455,160,12,-1190,2455,160,12,-1190,-2455,120,12,-1050,-2595,120,12,-1050,-2595,160,12,-1190,-2455,160,12,-1050,-2595,120,12,1050,-2595,120,12,1050,-2595,160,12,-1050,-2595,160,12,1050,-2595,120,12,1190,-2455,120,12,1190,-2455,160,12,1050,-2595,160,12,1190,-2455,120,12,1190,2455,120,12,1190,2455,160,12,1190,-2455,160,12,1190,-2455,160,12,1190,2455,160,12,1050,2595,160,12,-1050,2595,160,12,-1190,2455,160,12,-1190,-2455,160,12,-1050,-2595,160,12,1050,-2595,160,12,1210,-2175,140,11,1170,-2135,140,11,1160,-2135,190,11,1200,-2175,190,11,1170,-2135,140,11,-1170,-2135,140,11,-1160,-2135,190,11,1160,-2135,190,11,-1170,-2135,140,11,-1210,-2175,140,11,-1200,-2175,190,11,-1160,-2135,190,11,-1210,-2175,140,11,-1210,-2385,140,11,-1200,-2385,190,11,-1200,-2175,190,11,-1210,-2385,140,11,-1170,-2425,140,11,-1160,-2425,190,11,-1200,-2385,190,11,-1170,-2425,140,11,1170,-2425,140,11,1160,-2425,190,11,-1160,-2425,190,11,1170,-2425,140,11,1210,-2385,140,11,1200,-2385,190,11,1160,-2425,190,11,1210,-2385,140,11,1210,-2175,140,11,1200,-2175,190,11,1200,-2385,190,11,1200,-2175,190,13,1160,-2135,190,13,1105,-2165,210,13,1145,-2205,210,13,1160,-2135,190,13,-1160,-2135,190,13,-1105,-2165,210,13,1105,-2165,210,13,-1160,-2135,190,13,-1200,-2175,190,13,-1145,-2205,210,13,-1105,-2165,210,13,-1200,-2175,190,13,-1200,-2385,190,13,-1145,-2355,210,13,-1145,-2205,210,13,-1200,-2385,190,13,-1160,-2425,190,13,-1105,-2395,210,13,-1145,-2355,210,13,-1160,-2425,190,13,1160,-2425,190,13,1105,-2395,210,13,-1105,-2395,210,13,1160,-2425,190,13,1200,-2385,190,13,1145,-2355,210,13,1105,-2395,210,13,1200,-2385,190,13,1200,-2175,190,13,1145,-2205,210,13,1145,-2355,210,13,1145,-2355,210,11,1145,-2205,210,11,1105,-2165,210,11,-1105,-2165,210,11,-1145,-2205,210,11,-1145,-2355,210,11,-1105,-2395,210,11,1105,-2395,210,11,1210,-1605,140,11,1170,-1565,140,11,1160,-1565,190,11,1200,-1605,190,11,1170,-1565,140,11,-1170,-1565,140,11,-1160,-1565,190,11,1160,-1565,190,11,-1170,-1565,140,11,-1210,-1605,140,11,-1200,-1605,190,11,-1160,-1565,190,11,-1210,-1605,140,11,-1210,-1815,140,11,-1200,-1815,190,11,-1200,-1605,190,11,-1210,-1815,140,11,-1170,-1855,140,11,-1160,-1855,190,11,-1200,-1815,190,11,-1170,-1855,140,11,1170,-1855,140,11,1160,-1855,190,11,-1160,-1855,190,11,1170,-1855,140,11,1210,-1815,140,11,1200,-1815,190,11,1160,-1855,190,11,1210,-1815,140,11,1210,-1605,140,11,1200,-1605,190,11,1200,-1815,190,11,1200,-1605,190,13,1160,-1565,190,13,1105,-1595,210,13,1145,-1635,210,13,1160,-1565,190,13,-1160,-1565,190,13,-1105,-1595,210,13,1105,-1595,210,13,-1160,-1565,190,13,-1200,-1605,190,13,-1145,-1635,210,13,-1105,-1595,210,13,-1200,-1605,190,13,-1200,-1815,190,13,-1145,-1785,210,13,-1145,-1635,210,13,-1200,-1815,190,13,-1160,-1855,190,13,-1105,-1825,210,13,-1145,-1785,210,13,-1160,-1855,190,13,1160,-1855,190,13,1105,-1825,210,13,-1105,-1825,210,13,1160,-1855,190,13,1200,-1815,190,13,1145,-1785,210,13,1105,-1825,210,13,1200,-1815,190,13,1200,-1605,190,13,1145,-1635,210,13,1145,-1785,210,13,1145,-1785,210,11,1145,-1635,210,11,1105,-1595,210,11,-1105,-1595,210,11,-1145,-1635,210,11,-1145,-1785,210,11,-1105,-1825,210,11,1105,-1825,210,11,1210,-1035,140,11,1170,-995,140,11,1160,-995,190,11,1200,-1035,190,11,1170,-995,140,11,-1170,-995,140,11,-1160,-995,190,11,1160,-995,190,11,-1170,-995,140,11,-1210,-1035,140,11,-1200,-1035,190,11,-1160,-995,190,11,-1210,-1035,140,11,-1210,-1245,140,11,-1200,-1245,190,11,-1200,-1035,190,11,-1210,-1245,140,11,-1170,-1285,140,11,-1160,-1285,190,11,-1200,-1245,190,11,-1170,-1285,140,11,1170,-1285,140,11,1160,-1285,190,11,-1160,-1285,190,11,1170,-1285,140,11,1210,-1245,140,11,1200,-1245,190,11,1160,-1285,190,11,1210,-1245,140,11,1210,-1035,140,11,1200,-1035,190,11,1200,-1245,190,11,1200,-1035,190,13,1160,-995,190,13,1105,-1025,210,13,1145,-1065,210,13,1160,-995,190,13,-1160,-995,190,13,-1105,-1025,210,13,1105,-1025,210,13,-1160,-995,190,13,-1200,-1035,190,13,-1145,-1065,210,13,-1105,-1025,210,13,-1200,-1035,190,13,-1200,-1245,190,13,-1145,-1215,210,13,-1145,-1065,210,13,-1200,-1245,190,13,-1160,-1285,190,13,-1105,-1255,210,13,-1145,-1215,210,13,-1160,-1285,190,13,1160,-1285,190,13,1105,-1255,210,13,-1105,-1255,210,13,1160,-1285,190,13,1200,-1245,190,13,1145,-1215,210,13,1105,-1255,210,13,1200,-1245,190,13,1200,-1035,190,13,1145,-1065,210,13,1145,-1215,210,13,1145,-1215,210,11,1145,-1065,210,11,1105,-1025,210,11,-1105,-1025,210,11,-1145,-1065,210,11,-1145,-1215,210,11,-1105,-1255,210,11,1105,-1255,210,11,1210,-465,140,11,1170,-425,140,11,1160,-425,190,11,1200,-465,190,11,1170,-425,140,11,-1170,-425,140,11,-1160,-425,190,11,1160,-425,190,11,-1170,-425,140,11,-1210,-465,140,11,-1200,-465,190,11,-1160,-425,190,11,-1210,-465,140,11,-1210,-675,140,11,-1200,-675,190,11,-1200,-465,190,11,-1210,-675,140,11,-1170,-715,140,11,-1160,-715,190,11,-1200,-675,190,11,-1170,-715,140,11,1170,-715,140,11,1160,-715,190,11,-1160,-715,190,11,1170,-715,140,11,1210,-675,140,11,1200,-675,190,11,1160,-715,190,11,1210,-675,140,11,1210,-465,140,11,1200,-465,190,11,1200,-675,190,11,1200,-465,190,13,1160,-425,190,13,1105,-455,210,13,1145,-495,210,13,1160,-425,190,13,-1160,-425,190,13,-1105,-455,210,13,1105,-455,210,13,-1160,-425,190,13,-1200,-465,190,13,-1145,-495,210,13,-1105,-455,210,13,-1200,-465,190,13,-1200,-675,190,13,-1145,-645,210,13,-1145,-495,210,13,-1200,-675,190,13,-1160,-715,190,13,-1105,-685,210,13,-1145,-645,210,13,-1160,-715,190,13,1160,-715,190,13,1105,-685,210,13,-1105,-685,210,13,1160,-715,190,13,1200,-675,190,13,1145,-645,210,13,1105,-685,210,13,1200,-675,190,13,1200,-465,190,13,1145,-495,210,13,1145,-645,210,13,1145,-645,210,11,1145,-495,210,11,1105,-455,210,11,-1105,-455,210,11,-1145,-495,210,11,-1145,-645,210,11,-1105,-685,210,11,1105,-685,210,11,1210,105,140,11,1170,145,140,11,1160,145,190,11,1200,105,190,11,1170,145,140,11,-1170,145,140,11,-1160,145,190,11,1160,145,190,11,-1170,145,140,11,-1210,105,140,11,-1200,105,190,11,-1160,145,190,11,-1210,105,140,11,-1210,-105,140,11,-1200,-105,190,11,-1200,105,190,11,-1210,-105,140,11,-1170,-145,140,11,-1160,-145,190,11,-1200,-105,190,11,-1170,-145,140,11,1170,-145,140,11,1160,-145,190,11,-1160,-145,190,11,1170,-145,140,11,1210,-105,140,11,1200,-105,190,11,1160,-145,190,11,1210,-105,140,11,1210,105,140,11,1200,105,190,11,1200,-105,190,11,1200,105,190,13,1160,145,190,13,1105,115,210,13,1145,75,210,13,1160,145,190,13,-1160,145,190,13,-1105,115,210,13,1105,115,210,13,-1160,145,190,13,-1200,105,190,13,-1145,75,210,13,-1105,115,210,13,-1200,105,190,13,-1200,-105,190,13,-1145,-75,210,13,-1145,75,210,13,-1200,-105,190,13,-1160,-145,190,13,-1105,-115,210,13,-1145,-75,210,13,-1160,-145,190,13,1160,-145,190,13,1105,-115,210,13,-1105,-115,210,13,1160,-145,190,13,1200,-105,190,13,1145,-75,210,13,1105,-115,210,13,1200,-105,190,13,1200,105,190,13,1145,75,210,13,1145,-75,210,13,1145,-75,210,11,1145,75,210,11,1105,115,210,11,-1105,115,210,11,-1145,75,210,11,-1145,-75,210,11,-1105,-115,210,11,1105,-115,210,11,1210,675,140,11,1170,715,140,11,1160,715,190,11,1200,675,190,11,1170,715,140,11,-1170,715,140,11,-1160,715,190,11,1160,715,190,11,-1170,715,140,11,-1210,675,140,11,-1200,675,190,11,-1160,715,190,11,-1210,675,140,11,-1210,465,140,11,-1200,465,190,11,-1200,675,190,11,-1210,465,140,11,-1170,425,140,11,-1160,425,190,11,-1200,465,190,11,-1170,425,140,11,1170,425,140,11,1160,425,190,11,-1160,425,190,11,1170,425,140,11,1210,465,140,11,1200,465,190,11,1160,425,190,11,1210,465,140,11,1210,675,140,11,1200,675,190,11,1200,465,190,11,1200,675,190,13,1160,715,190,13,1105,685,210,13,1145,645,210,13,1160,715,190,13,-1160,715,190,13,-1105,685,210,13,1105,685,210,13,-1160,715,190,13,-1200,675,190,13,-1145,645,210,13,-1105,685,210,13,-1200,675,190,13,-1200,465,190,13,-1145,495,210,13,-1145,645,210,13,-1200,465,190,13,-1160,425,190,13,-1105,455,210,13,-1145,495,210,13,-1160,425,190,13,1160,425,190,13,1105,455,210,13,-1105,455,210,13,1160,425,190,13,1200,465,190,13,1145,495,210,13,1105,455,210,13,1200,465,190,13,1200,675,190,13,1145,645,210,13,1145,495,210,13,1145,495,210,11,1145,645,210,11,1105,685,210,11,-1105,685,210,11,-1145,645,210,11,-1145,495,210,11,-1105,455,210,11,1105,455,210,11,1210,1245,140,11,1170,1285,140,11,1160,1285,190,11,1200,1245,190,11,1170,1285,140,11,-1170,1285,140,11,-1160,1285,190,11,1160,1285,190,11,-1170,1285,140,11,-1210,1245,140,11,-1200,1245,190,11,-1160,1285,190,11,-1210,1245,140,11,-1210,1035,140,11,-1200,1035,190,11,-1200,1245,190,11,-1210,1035,140,11,-1170,995,140,11,-1160,995,190,11,-1200,1035,190,11,-1170,995,140,11,1170,995,140,11,1160,995,190,11,-1160,995,190,11,1170,995,140,11,1210,1035,140,11,1200,1035,190,11,1160,995,190,11,1210,1035,140,11,1210,1245,140,11,1200,1245,190,11,1200,1035,190,11,1200,1245,190,13,1160,1285,190,13,1105,1255,210,13,1145,1215,210,13,1160,1285,190,13,-1160,1285,190,13,-1105,1255,210,13,1105,1255,210,13,-1160,1285,190,13,-1200,1245,190,13,-1145,1215,210,13,-1105,1255,210,13,-1200,1245,190,13,-1200,1035,190,13,-1145,1065,210,13,-1145,1215,210,13,-1200,1035,190,13,-1160,995,190,13,-1105,1025,210,13,-1145,1065,210,13,-1160,995,190,13,1160,995,190,13,1105,1025,210,13,-1105,1025,210,13,1160,995,190,13,1200,1035,190,13,1145,1065,210,13,1105,1025,210,13,1200,1035,190,13,1200,1245,190,13,1145,1215,210,13,1145,1065,210,13,1145,1065,210,11,1145,1215,210,11,1105,1255,210,11,-1105,1255,210,11,-1145,1215,210,11,-1145,1065,210,11,-1105,1025,210,11,1105,1025,210,11,1210,1815,140,11,1170,1855,140,11,1160,1855,190,11,1200,1815,190,11,1170,1855,140,11,-1170,1855,140,11,-1160,1855,190,11,1160,1855,190,11,-1170,1855,140,11,-1210,1815,140,11,-1200,1815,190,11,-1160,1855,190,11,-1210,1815,140,11,-1210,1605,140,11,-1200,1605,190,11,-1200,1815,190,11,-1210,1605,140,11,-1170,1565,140,11,-1160,1565,190,11,-1200,1605,190,11,-1170,1565,140,11,1170,1565,140,11,1160,1565,190,11,-1160,1565,190,11,1170,1565,140,11,1210,1605,140,11,1200,1605,190,11,1160,1565,190,11,1210,1605,140,11,1210,1815,140,11,1200,1815,190,11,1200,1605,190,11,1200,1815,190,13,1160,1855,190,13,1105,1825,210,13,1145,1785,210,13,1160,1855,190,13,-1160,1855,190,13,-1105,1825,210,13,1105,1825,210,13,-1160,1855,190,13,-1200,1815,190,13,-1145,1785,210,13,-1105,1825,210,13,-1200,1815,190,13,-1200,1605,190,13,-1145,1635,210,13,-1145,1785,210,13,-1200,1605,190,13,-1160,1565,190,13,-1105,1595,210,13,-1145,1635,210,13,-1160,1565,190,13,1160,1565,190,13,1105,1595,210,13,-1105,1595,210,13,1160,1565,190,13,1200,1605,190,13,1145,1635,210,13,1105,1595,210,13,1200,1605,190,13,1200,1815,190,13,1145,1785,210,13,1145,1635,210,13,1145,1635,210,11,1145,1785,210,11,1105,1825,210,11,-1105,1825,210,11,-1145,1785,210,11,-1145,1635,210,11,-1105,1595,210,11,1105,1595,210,11,1210,2385,140,11,1170,2425,140,11,1160,2425,190,11,1200,2385,190,11,1170,2425,140,11,-1170,2425,140,11,-1160,2425,190,11,1160,2425,190,11,-1170,2425,140,11,-1210,2385,140,11,-1200,2385,190,11,-1160,2425,190,11,-1210,2385,140,11,-1210,2175,140,11,-1200,2175,190,11,-1200,2385,190,11,-1210,2175,140,11,-1170,2135,140,11,-1160,2135,190,11,-1200,2175,190,11,-1170,2135,140,11,1170,2135,140,11,1160,2135,190,11,-1160,2135,190,11,1170,2135,140,11,1210,2175,140,11,1200,2175,190,11,1160,2135,190,11,1210,2175,140,11,1210,2385,140,11,1200,2385,190,11,1200,2175,190,11,1200,2385,190,13,1160,2425,190,13,1105,2395,210,13,1145,2355,210,13,1160,2425,190,13,-1160,2425,190,13,-1105,2395,210,13,1105,2395,210,13,-1160,2425,190,13,-1200,2385,190,13,-1145,2355,210,13,-1105,2395,210,13,-1200,2385,190,13,-1200,2175,190,13,-1145,2205,210,13,-1145,2355,210,13,-1200,2175,190,13,-1160,2135,190,13,-1105,2165,210,13,-1145,2205,210,13,-1160,2135,190,13,1160,2135,190,13,1105,2165,210,13,-1105,2165,210,13,1160,2135,190,13,1200,2175,190,13,1145,2205,210,13,1105,2165,210,13,1200,2175,190,13,1200,2385,190,13,1145,2355,210,13,1145,2205,210,13,1145,2205,210,11,1145,2355,210,11,1105,2395,210,11,-1105,2395,210,11,-1145,2355,210,11,-1145,2205,210,11,-1105,2165,210,11,1105,2165,210,11,-110,-2600,135,11,110,-2600,135,11,110,-2600,205,11,-110,-2600,205,11,110,-2600,135,11,110,2600,135,11,110,2600,205,11,110,-2600,205,11,110,2600,135,11,-110,2600,135,11,-110,2600,205,11,110,2600,205,11,-110,2600,135,11,-110,-2600,135,11,-110,-2600,205,11,-110,2600,205,11,-110,-2600,205,11,110,-2600,205,11,110,2600,205,11,-110,2600,205,11,-1190,-2240,130,2,-1230,-2171,130,2,-1230,-2171,153,2,-1190,-2240,153,2,-1230,-2171,130,2,-1310,-2171,130,2,-1310,-2171,153,2,-1230,-2171,153,2,-1310,-2171,130,2,-1350,-2240,130,2,-1350,-2240,153,2,-1310,-2171,153,2,-1350,-2240,130,2,-1310,-2309,130,2,-1310,-2309,153,2,-1350,-2240,153,2,-1310,-2309,130,2,-1230,-2309,130,2,-1230,-2309,153,2,-1310,-2309,153,2,-1230,-2309,130,2,-1190,-2240,130,2,-1190,-2240,153,2,-1230,-2309,153,2,-1190,-2240,153,2,-1230,-2171,153,2,-1240,-2189,160,2,-1211,-2240,160,2,-1230,-2171,153,2,-1310,-2171,153,2,-1300,-2189,160,2,-1240,-2189,160,2,-1310,-2171,153,2,-1350,-2240,153,2,-1329,-2240,160,2,-1300,-2189,160,2,-1350,-2240,153,2,-1310,-2309,153,2,-1300,-2291,160,2,-1329,-2240,160,2,-1310,-2309,153,2,-1230,-2309,153,2,-1240,-2291,160,2,-1300,-2291,160,2,-1230,-2309,153,2,-1190,-2240,153,2,-1211,-2240,160,2,-1240,-2291,160,2,-1240,-2291,160,2,-1211,-2240,160,2,-1240,-2189,160,2,-1300,-2189,160,2,-1329,-2240,160,2,-1300,-2291,160,2,1350,2240,130,2,1310,2309,130,2,1310,2309,153,2,1350,2240,153,2,1310,2309,130,2,1230,2309,130,2,1230,2309,153,2,1310,2309,153,2,1230,2309,130,2,1190,2240,130,2,1190,2240,153,2,1230,2309,153,2,1190,2240,130,2,1230,2171,130,2,1230,2171,153,2,1190,2240,153,2,1230,2171,130,2,1310,2171,130,2,1310,2171,153,2,1230,2171,153,2,1310,2171,130,2,1350,2240,130,2,1350,2240,153,2,1310,2171,153,2,1350,2240,153,2,1310,2309,153,2,1300,2291,160,2,1329,2240,160,2,1310,2309,153,2,1230,2309,153,2,1240,2291,160,2,1300,2291,160,2,1230,2309,153,2,1190,2240,153,2,1211,2240,160,2,1240,2291,160,2,1190,2240,153,2,1230,2171,153,2,1240,2189,160,2,1211,2240,160,2,1230,2171,153,2,1310,2171,153,2,1300,2189,160,2,1240,2189,160,2,1310,2171,153,2,1350,2240,153,2,1329,2240,160,2,1300,2189,160,2,1300,2189,160,2,1329,2240,160,2,1300,2291,160,2,1240,2291,160,2,1211,2240,160,2,1240,2189,160,2],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64],d:[72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,106,107,108,108,109,110,110,111,104,104,106,108,108,110,104,112,113,114,112,114,115,116,117,118,116,118,119,120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,152,154,155,156,157,158,156,158,159,160,161,162,160,162,163,164,165,166,164,166,167,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,178,179,180,180,181,182,182,183,176,176,178,180,180,182,176,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,200,202,203,204,205,206,204,206,207,208,209,210,208,210,211,212,213,214,212,214,215,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,250,251,252,252,253,254,254,255,248,248,250,252,252,254,248,256,257,258,256,258,259,260,261,262,260,262,263,264,265,266,264,266,267,268,269,270,268,270,271,272,273,274,272,274,275,276,277,278,276,278,279,280,281,282,280,282,283,284,285,286,284,286,287,288,289,290,288,290,291,292,293,294,292,294,295,296,297,298,296,298,299,300,301,302,300,302,303,304,305,306,304,306,307,308,309,310,308,310,311,312,313,314,312,314,315,316,317,318,316,318,319,320,321,322,322,323,324,324,325,326,326,327,320,320,322,324,324,326,320,328,329,330,328,330,331,332,333,334,332,334,335,336,337,338,336,338,339,340,341,342,340,342,343,344,345,346,344,346,347,348,349,350,348,350,351,352,353,354,352,354,355,356,357,358,356,358,359,360,361,362,360,362,363,364,365,366,364,366,367,368,369,370,368,370,371,372,373,374,372,374,375,376,377,378,376,378,379,380,381,382,380,382,383,384,385,386,384,386,387,388,389,390,388,390,391,392,393,394,394,395,396,396,397,398,398,399,392,392,394,396,396,398,392,400,401,402,400,402,403,404,405,406,404,406,407,408,409,410,408,410,411,412,413,414,412,414,415,416,417,418,416,418,419,420,421,422,420,422,423,424,425,426,424,426,427,428,429,430,428,430,431,432,433,434,432,434,435,436,437,438,436,438,439,440,441,442,440,442,443,444,445,446,444,446,447,448,449,450,448,450,451,452,453,454,452,454,455,456,457,458,456,458,459,460,461,462,460,462,463,464,465,466,466,467,468,468,469,470,470,471,464,464,466,468,468,470,464,472,473,474,472,474,475,476,477,478,476,478,479,480,481,482,480,482,483,484,485,486,484,486,487,488,489,490,488,490,491,492,493,494,492,494,495,496,497,498,496,498,499,500,501,502,500,502,503,504,505,506,504,506,507,508,509,510,508,510,511,512,513,514,512,514,515,516,517,518,516,518,519,520,521,522,520,522,523,524,525,526,524,526,527,528,529,530,528,530,531,532,533,534,532,534,535,536,537,538,538,539,540,540,541,542,542,543,536,536,538,540,540,542,536,544,545,546,544,546,547,548,549,550,548,550,551,552,553,554,552,554,555,556,557,558,556,558,559,560,561,562,560,562,563,564,565,566,564,566,567,568,569,570,568,570,571,572,573,574,572,574,575,576,577,578,576,578,579,580,581,582,580,582,583,584,585,586,584,586,587,588,589,590,588,590,591,592,593,594,592,594,595,596,597,598,596,598,599,600,601,602,600,602,603,604,605,606,604,606,607,608,609,610,610,611,612,612,613,614,614,615,608,608,610,612,612,614,608,616,617,618,616,618,619,620,621,622,620,622,623,624,625,626,624,626,627,628,629,630,628,630,631,632,633,634,632,634,635,636,637,638,636,638,639,640,641,642,640,642,643,644,645,646,644,646,647,648,649,650,648,650,651,652,653,654,652,654,655,656,657,658,656,658,659,660,661,662,660,662,663,664,665,666,664,666,667,668,669,670,668,670,671,672,673,674,672,674,675,676,677,678,676,678,679,680,681,682,682,683,684,684,685,686,686,687,680,680,682,684,684,686,680,688,689,690,688,690,691,692,693,694,692,694,695,696,697,698,696,698,699,700,701,702,700,702,703,704,705,706,704,706,707,708,709,710,708,710,711,712,713,714,712,714,715,716,717,718,716,718,719,720,721,722,720,722,723,724,725,726,724,726,727,728,729,730,728,730,731,732,733,734,732,734,735,736,737,738,736,738,739,740,741,742,740,742,743,744,745,746,744,746,747,748,749,750,748,750,751,752,753,754,754,755,756,756,757,758,758,759,752,752,754,756,756,758,752,760,761,762,760,762,763,764,765,766,764,766,767,768,769,770,768,770,771,772,773,774,772,774,775,776,777,778,776,778,779,780,781,782,780,782,783,784,785,786,784,786,787,788,789,790,788,790,791,792,793,794,792,794,795,796,797,798,796,798,799,800,801,802,800,802,803,804,805,806,804,806,807,808,809,810,808,810,811,812,813,814,812,814,815,816,817,818,816,818,819,820,821,822,820,822,823,824,825,826,824,826,827,828,829,830,830,831,832,832,833,828,830,832,828,834,835,836,834,836,837,838,839,840,838,840,841,842,843,844,842,844,845,846,847,848,846,848,849,850,851,852,850,852,853,854,855,856,854,856,857,858,859,860,858,860,861,862,863,864,862,864,865,866,867,868,866,868,869,870,871,872,870,872,873,874,875,876,874,876,877,878,879,880,878,880,881,882,883,884,884,885,886,886,887,882,884,886,882]},button:{v:[685,385,-30,4,525,545,-30,4,525,545,60,4,685,385,60,4,525,545,-30,4,-525,545,-30,4,-525,545,60,4,525,545,60,4,-525,545,-30,4,-685,385,-30,4,-685,385,60,4,-525,545,60,4,-685,385,-30,4,-685,-385,-30,4,-685,-385,60,4,-685,385,60,4,-685,-385,-30,4,-525,-545,-30,4,-525,-545,60,4,-685,-385,60,4,-525,-545,-30,4,525,-545,-30,4,525,-545,60,4,-525,-545,60,4,525,-545,-30,4,685,-385,-30,4,685,-385,60,4,525,-545,60,4,685,-385,-30,4,685,385,-30,4,685,385,60,4,685,-385,60,4,685,385,60,15,525,545,60,15,425,320,180,15,565,180,180,15,525,545,60,15,-525,545,60,15,-425,320,180,15,425,320,180,15,-525,545,60,15,-685,385,60,15,-565,180,180,15,-425,320,180,15,-685,385,60,15,-685,-385,60,15,-565,-180,180,15,-565,180,180,15,-685,-385,60,15,-525,-545,60,15,-425,-320,180,15,-565,-180,180,15,-525,-545,60,15,525,-545,60,15,425,-320,180,15,-425,-320,180,15,525,-545,60,15,685,-385,60,15,565,-180,180,15,425,-320,180,15,685,-385,60,15,685,385,60,15,565,180,180,15,565,-180,180,15,565,-180,180,15,565,180,180,15,425,320,180,15,-425,320,180,15,-565,180,180,15,-565,-180,180,15,-425,-320,180,15,425,-320,180,15,335,-365,155,8,305,-365,185,8,305,-455,185,8,335,-455,155,8,305,-365,185,8,-305,-365,185,8,-305,-455,185,8,305,-455,185,8,-305,-365,185,8,-335,-365,155,8,-335,-455,155,8,-305,-455,185,8,-335,-365,155,8,-335,-365,125,8,-335,-455,125,8,-335,-455,155,8,-335,-365,125,8,-305,-365,95,8,-305,-455,95,8,-335,-455,125,8,-305,-365,95,8,305,-365,95,8,305,-455,95,8,-305,-455,95,8,305,-365,95,8,335,-365,125,8,335,-455,125,8,305,-455,95,8,335,-365,125,8,335,-365,155,8,335,-455,155,8,335,-455,125,8,335,-365,155,8,335,-365,125,8,305,-365,95,8,-305,-365,95,8,-335,-365,125,8,-335,-365,155,8,-305,-365,185,8,305,-365,185,8,335,-455,125,8,335,-455,155,8,305,-455,185,8,-305,-455,185,8,-335,-455,155,8,-335,-455,125,8,-305,-455,95,8,305,-455,95,8,335,455,155,8,305,455,185,8,305,365,185,8,335,365,155,8,305,455,185,8,-305,455,185,8,-305,365,185,8,305,365,185,8,-305,455,185,8,-335,455,155,8,-335,365,155,8,-305,365,185,8,-335,455,155,8,-335,455,125,8,-335,365,125,8,-335,365,155,8,-335,455,125,8,-305,455,95,8,-305,365,95,8,-335,365,125,8,-305,455,95,8,305,455,95,8,305,365,95,8,-305,365,95,8,305,455,95,8,335,455,125,8,335,365,125,8,305,365,95,8,335,455,125,8,335,455,155,8,335,365,155,8,335,365,125,8,335,455,155,8,335,455,125,8,305,455,95,8,-305,455,95,8,-335,455,125,8,-335,455,155,8,-305,455,185,8,305,455,185,8,335,365,125,8,335,365,155,8,305,365,185,8,-305,365,185,8,-335,365,155,8,-335,365,125,8,-305,365,95,8,305,365,95,8,-415,285,150,1,-445,315,150,1,-445,315,230,1,-415,285,230,1,-445,315,150,1,-495,315,150,1,-495,315,230,1,-445,315,230,1,-495,315,150,1,-525,285,150,1,-525,285,230,1,-495,315,230,1,-525,285,150,1,-525,-285,150,1,-525,-285,230,1,-525,285,230,1,-525,-285,150,1,-495,-315,150,1,-495,-315,230,1,-525,-285,230,1,-495,-315,150,1,-445,-315,150,1,-445,-315,230,1,-495,-315,230,1,-445,-315,150,1,-415,-285,150,1,-415,-285,230,1,-445,-315,230,1,-415,-285,150,1,-415,285,150,1,-415,285,230,1,-415,-285,230,1,-415,285,150,1,-415,-285,150,1,-445,-315,150,1,-495,-315,150,1,-525,-285,150,1,-525,285,150,1,-495,315,150,1,-445,315,150,1,-415,-285,230,1,-415,285,230,1,-445,315,230,1,-495,315,230,1,-525,285,230,1,-525,-285,230,1,-495,-315,230,1,-445,-315,230,1,525,285,150,1,495,315,150,1,495,315,230,1,525,285,230,1,495,315,150,1,445,315,150,1,445,315,230,1,495,315,230,1,445,315,150,1,415,285,150,1,415,285,230,1,445,315,230,1,415,285,150,1,415,-285,150,1,415,-285,230,1,415,285,230,1,415,-285,150,1,445,-315,150,1,445,-315,230,1,415,-285,230,1,445,-315,150,1,495,-315,150,1,495,-315,230,1,445,-315,230,1,495,-315,150,1,525,-285,150,1,525,-285,230,1,495,-315,230,1,525,-285,150,1,525,285,150,1,525,285,230,1,525,-285,230,1,525,285,150,1,525,-285,150,1,495,-315,150,1,445,-315,150,1,415,-285,150,1,415,285,150,1,445,315,150,1,495,315,150,1,525,-285,230,1,525,285,230,1,495,315,230,1,445,315,230,1,415,285,230,1,415,-285,230,1,445,-315,230,1,495,-315,230,1],i:[0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11,12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23,24,25,26,24,26,27,28,29,30,28,30,31,32,33,34,32,34,35,36,37,38,36,38,39,40,41,42,40,42,43,44,45,46,44,46,47,48,49,50,48,50,51,52,53,54,52,54,55,56,57,58,56,58,59,60,61,62,60,62,63,64,65,66,66,67,68,68,69,70,70,71,64,64,66,68,68,70,64,72,73,74,72,74,75,76,77,78,76,78,79,80,81,82,80,82,83,84,85,86,84,86,87,88,89,90,88,90,91,92,93,94,92,94,95,96,97,98,96,98,99,100,101,102,100,102,103,104,105,106,106,107,108,108,109,110,110,111,104,104,106,108,108,110,104,112,113,114,114,115,116,116,117,118,118,119,112,112,114,116,116,118,112],d:[120,121,122,120,122,123,124,125,126,124,126,127,128,129,130,128,130,131,132,133,134,132,134,135,136,137,138,136,138,139,140,141,142,140,142,143,144,145,146,144,146,147,148,149,150,148,150,151,152,153,154,154,155,156,156,157,158,158,159,152,152,154,156,156,158,152,160,161,162,162,163,164,164,165,166,166,167,160,160,162,164,164,166,160,168,169,170,168,170,171,172,173,174,172,174,175,176,177,178,176,178,179,180,181,182,180,182,183,184,185,186,184,186,187,188,189,190,188,190,191,192,193,194,192,194,195,196,197,198,196,198,199,200,201,202,202,203,204,204,205,206,206,207,200,200,202,204,204,206,200,208,209,210,210,211,212,212,213,214,214,215,208,208,210,212,212,214,208,216,217,218,216,218,219,220,221,222,220,222,223,224,225,226,224,226,227,228,229,230,228,230,231,232,233,234,232,234,235,236,237,238,236,238,239,240,241,242,240,242,243,244,245,246,244,246,247,248,249,250,250,251,252,252,253,254,254,255,248,248,250,252,252,254,248,256,257,258,258,259,260,260,261,262,262,263,256,256,258,260,260,262,256]}};var d2=4.187,u2=4.056,kn=46,zn=16,Ln=22,Dn=10;function wt(e){return e>=0&&(e-Ln)%kn===0&&e<23920&&!L(e,G,6)&&!L(e,Y,6)&&!L(e,j,6)}function pe(e){return e>=0&&(e-Dn)%zn===0&&e<23914&&!wt(e)&&!L(e,G,5)&&!L(e,Y,4)&&!L(e,j,6)}var Mt=new q5.Vector3,{cos:Nn,sin:Rn,abs:In}=Math,Un=_t.map(e=>e.slice(0,3));function R0(e,t,n,r,i=1,a=1,o=0,s=!1){let{v:l,i:c,d:h}=W5[t],f=D(n,r,o),d=O(n),v=Nn(d),m=Rn(d),g=e.pos.length/3,p=i*a<0,w=e.fittings??=[],b=s?.5*(D(n+2,r,o,Mt).y-f.y):0,u=s?.5*(f.y-D(n-2,r,o,Mt).y):0,x=s?M1(n)-Math.sign(r)*.00117*(3.96+4.585):t==="terminal"?M1(n):0;for(let M=0;M<l.length;M+=4){let T=l[M]*1e-4*i,S=l[M+1]*1e-4*a,A=l[M+2]*1e-4,P=l[M+3];i<0&&(P===7||P===8)&&(P=15-P);let C=f.y+A+x*T+S*(S<0?u:b);Mt.set(f.x+v*T+m*S,C,f.z+m*T-v*S),e.vertex(Mt,_t[P][3],_t[P][4],Un[P])}let y=e.contour,_=t==="terminal"||t==="timber"||t==="bollard";for(let M of[c,h]){let T=M===c?e.idx:w;for(let S=0;S<M.length;S+=3){let A=g+M[S],P=g+M[S+(p?2:1)],C=g+M[S+(p?1:2)];T.push(A,P,C),y&&(_&&M===c||t==="cat"&&_t[l[M[S]*4+3]][4]>.1)&&y.push(A,P,C)}}}function Q5(e,t,n){R0(e,"cat",t,n*(X0+.061),n)}function X5(e,t,n,r){let i=(o,s)=>{r===1?(R0(e,"terminal",o,n*X0,n,s),(s===1||o%4!==0)&&R0(e,"brace",o,n*X0,n)):R0(e,"timber",o,4.675,1,-s)};M0(t-2,n)!==r&&i(t,-1);let a=e.pos.length/3;return M0(t+2,n)!==r&&i(t+2,1),a}function j5(e){let t=In(e);return-.00117*(3.96*3.96+(t-3.96)*(3.96+4.585))}function Y5(e,t){if(wt(t)&&R0(e,"drain",t,d2,1,1,j5(d2),!0),pe(t))for(let o of[-1,1])R0(e,"button",t,o*u2,1,1,j5(u2),!0);if(t%44||t>=23938||M0(t,1)||M0(t-2,1)||L(t,j,26))return;for(let o of[-2,0,2])if($0(t+o)?.side>0)return;let n=4.854,r=j1(t,4.54),i=j1(t,4.97),a=r+(i-r)*((n-4.54)/.43)-D(t,n,0,Mt).y;R0(e,"bollard",t,n,1,1,a)}function Z5(e){let t=e.idx.length;if(e.fittings)for(let r of e.fittings)e.idx.push(r);let n=e.packet();return n&&(n.far=t,e.contour?.length&&e.contour.length<t&&(n.contour=new n.index.constructor(e.contour)),e.rails&&(n.rails=new Int32Array(e.rails),n.endNodes=new Int32Array(e.endNodes))),n}function K5(e,t){let n=e[0]+18,r=n+32*Math.round((t-n)/32);return r>=n&&r<e[1]-3&&Math.abs(t-r)<Math.min(Math.abs(t-e[0]),Math.abs(t-e[1]))?r:t<(e[0]+e[1])*.5?e[0]:e[1]}var $5=F(I(),1);var ve={chevron:{w:.654,h:.802,r:.039,v:[0,0,0,0,-3230,-3620,0,0,-3183,-3795,0,0,-3055,-3923,0,0,-2880,-3970,0,0,2880,-3970,0,0,3055,-3923,0,0,3183,-3795,0,0,3230,-3620,0,0,3230,3620,0,0,3183,3795,0,0,3055,3923,0,0,2880,3970,0,0,-2880,3970,0,0,-3055,3923,0,0,-3183,3795,0,0,-3230,3620,0,0,-3230,-3620,0,2,-3270,-3620,30,2,-3218,-3815,30,2,-3183,-3795,0,2,-3075,-3958,30,2,-3055,-3923,0,2,-2880,-4010,30,2,-2880,-3970,0,2,2880,-4010,30,2,2880,-3970,0,2,3075,-3958,30,2,3055,-3923,0,2,3218,-3815,30,2,3183,-3795,0,2,3270,-3620,30,2,3230,-3620,0,2,3270,3620,30,2,3230,3620,0,2,3218,3815,30,2,3183,3795,0,2,3075,3958,30,2,3055,3923,0,2,2880,4010,30,2,2880,3970,0,2,-2880,4010,30,2,-2880,3970,0,2,-3075,3958,30,2,-3055,3923,0,2,-3218,3815,30,2,-3183,3795,0,2,-3270,3620,30,2,-3230,3620,0,2,-3270,-3620,180,2,-3218,-3815,180,2,-3075,-3958,180,2,-2880,-4010,180,2,2880,-4010,180,2,3075,-3958,180,2,3218,-3815,180,2,3270,-3620,180,2,3270,3620,180,2,3218,3815,180,2,3075,3958,180,2,2880,4010,180,2,-2880,4010,180,2,-3075,3958,180,2,-3218,3815,180,2,-3270,3620,180,2,-3240,-3620,210,2,-3192,-3800,210,2,-3060,-3932,210,2,-2880,-3980,210,2,2880,-3980,210,2,3060,-3932,210,2,3192,-3800,210,2,3240,-3620,210,2,3240,3620,210,2,3192,3800,210,2,3060,3932,210,2,2880,3980,210,2,-2880,3980,210,2,-3060,3932,210,2,-3192,3800,210,2,-3240,3620,210,2,-3240,-3620,210,1,-3130,-3620,210,1,-3097,-3745,210,1,-3192,-3800,210,1,-3005,-3837,210,1,-3060,-3932,210,1,-2880,-3870,210,1,-2880,-3980,210,1,2880,-3870,210,1,2880,-3980,210,1,3005,-3837,210,1,3060,-3932,210,1,3097,-3745,210,1,3192,-3800,210,1,3130,-3620,210,1,3240,-3620,210,1,3130,3620,210,1,3240,3620,210,1,3097,3745,210,1,3192,3800,210,1,3005,3837,210,1,3060,3932,210,1,2880,3870,210,1,2880,3980,210,1,-2880,3870,210,1,-2880,3980,210,1,-3005,3837,210,1,-3060,3932,210,1,-3097,3745,210,1,-3192,3800,210,1,-3130,3620,210,1,-3240,3620,210,1,-3130,-3620,210,4,-3090,-3620,80,4,-3062,-3725,80,4,-3097,-3745,210,4,-2985,-3802,80,4,-3005,-3837,210,4,-2880,-3830,80,4,-2880,-3870,210,4,2880,-3830,80,4,2880,-3870,210,4,2985,-3802,80,4,3005,-3837,210,4,3062,-3725,80,4,3097,-3745,210,4,3090,-3620,80,4,3130,-3620,210,4,3090,3620,80,4,3130,3620,210,4,3062,3725,80,4,3097,3745,210,4,2985,3802,80,4,3005,3837,210,4,2880,3830,80,4,2880,3870,210,4,-2880,3830,80,4,-2880,3870,210,4,-2985,3802,80,4,-3005,3837,210,4,-3062,3725,80,4,-3097,3745,210,4,-3090,3620,80,4,-3130,3620,210,4,-3062,-3725,80,3,-3090,-3620,80,3,0,0,80,3,-2985,-3802,80,3,-2880,-3830,80,3,2880,-3830,80,3,2985,-3802,80,3,3062,-3725,80,3,3090,-3620,80,3,3090,3620,80,3,3062,3725,80,3,2985,3802,80,3,2880,3830,80,3,-2880,3830,80,3,-2985,3802,80,3,-3062,3725,80,3,-3090,3620,80,3,-1756,-2015,70,1,-1756,-2085,130,1,1756,-2085,130,1,1756,-2015,70,1,-1756,-2085,340,1,1756,-2085,340,1,-1756,-2015,410,1,1756,-2015,410,1,-1756,-1594,410,1,1756,-1594,410,1,-1756,-1524,340,1,1756,-1524,340,1,-1756,-1524,130,1,1756,-1524,130,1,-1756,-1594,70,1,1756,-1594,70,1,-1756,-2015,70,4,-1756,-1594,70,4,-1756,-1524,130,4,-1756,-1524,340,4,-1756,-1594,410,4,-1756,-2015,410,4,-1756,-2085,340,4,-1756,-2085,130,4,1756,-1594,70,4,1756,-2015,70,4,1756,-2085,130,4,1756,-2085,340,4,1756,-2015,410,4,1756,-1594,410,4,1756,-1524,340,4,1756,-1524,130,4,-655,-2089,400,4,-655,-2089,680,4,655,-2089,680,4,655,-2089,400,4,-655,-1520,400,4,655,-1520,400,4,655,-1520,680,4,-655,-1520,680,4,-630,-2019,1320,5,-630,-2019,1460,5,630,-2019,1460,5,630,-2019,1320,5,-630,-1590,1320,5,630,-1590,1320,5,630,-1590,1460,5,-630,-1590,1460,5,-420,-1805,625,4,-480,-1865,625,4,-480,-1865,1495,4,-420,-1805,1495,4,-540,-1805,625,4,-540,-1805,1495,4,-480,-1744,625,4,-480,-1744,1495,4,-380,-1805,1455,2,-430,-1891,1455,2,-430,-1891,1565,2,-380,-1805,1565,2,-530,-1891,1455,2,-530,-1891,1565,2,-580,-1805,1455,2,-580,-1805,1565,2,-530,-1718,1455,2,-530,-1718,1565,2,-430,-1718,1455,2,-430,-1718,1565,2,540,-1805,625,4,480,-1865,625,4,480,-1865,1495,4,540,-1805,1495,4,420,-1805,625,4,420,-1805,1495,4,480,-1744,625,4,480,-1744,1495,4,580,-1805,1455,2,530,-1891,1455,2,530,-1891,1565,2,580,-1805,1565,2,430,-1891,1455,2,430,-1891,1565,2,380,-1805,1455,2,380,-1805,1565,2,430,-1718,1455,2,430,-1718,1565,2,530,-1718,1455,2,530,-1718,1565,2,-1756,1594,70,1,-1756,1524,130,1,1756,1524,130,1,1756,1594,70,1,-1756,1524,340,1,1756,1524,340,1,-1756,1594,410,1,1756,1594,410,1,-1756,2015,410,1,1756,2015,410,1,-1756,2085,340,1,1756,2085,340,1,-1756,2085,130,1,1756,2085,130,1,-1756,2015,70,1,1756,2015,70,1,-1756,1594,70,4,-1756,2015,70,4,-1756,2085,130,4,-1756,2085,340,4,-1756,2015,410,4,-1756,1594,410,4,-1756,1524,340,4,-1756,1524,130,4,1756,2015,70,4,1756,1594,70,4,1756,1524,130,4,1756,1524,340,4,1756,1594,410,4,1756,2015,410,4,1756,2085,340,4,1756,2085,130,4,-655,1520,400,4,-655,1520,680,4,655,1520,680,4,655,1520,400,4,-655,2089,400,4,655,2089,400,4,655,2089,680,4,-655,2089,680,4,-630,1590,1320,5,-630,1590,1460,5,630,1590,1460,5,630,1590,1320,5,-630,2019,1320,5,630,2019,1320,5,630,2019,1460,5,-630,2019,1460,5,-420,1805,625,4,-480,1744,625,4,-480,1744,1495,4,-420,1805,1495,4,-540,1805,625,4,-540,1805,1495,4,-480,1865,625,4,-480,1865,1495,4,-380,1805,1455,2,-430,1718,1455,2,-430,1718,1565,2,-380,1805,1565,2,-530,1718,1455,2,-530,1718,1565,2,-580,1805,1455,2,-580,1805,1565,2,-530,1891,1455,2,-530,1891,1565,2,-430,1891,1455,2,-430,1891,1565,2,540,1805,625,4,480,1744,625,4,480,1744,1495,4,540,1805,1495,4,420,1805,625,4,420,1805,1495,4,480,1865,625,4,480,1865,1495,4,580,1805,1455,2,530,1718,1455,2,530,1718,1565,2,580,1805,1565,2,430,1718,1455,2,430,1718,1565,2,380,1805,1455,2,380,1805,1565,2,430,1891,1455,2,430,1891,1565,2,530,1891,1455,2,530,1891,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249,250,251,252,250,252,253,251,254,255,251,255,252,254,256,257,254,257,255,256,258,259,256,259,257,258,260,261,258,261,259,260,262,263,260,263,261,262,264,265,262,265,263,264,250,253,264,253,265,266,267,268,268,269,270,270,271,272,272,273,266,266,268,270,270,272,266,274,275,276,276,277,278,278,279,280,280,281,274,274,276,278,278,280,274,282,283,284,282,284,285,286,287,288,286,288,289,282,285,287,282,287,286,285,284,288,285,288,287,284,283,289,284,289,288,283,282,286,283,286,289,290,291,292,290,292,293,294,295,296,294,296,297,290,293,295,290,295,294,293,292,296,293,296,295,292,291,297,292,297,296,291,290,294,291,294,297,298,299,300,298,300,301,299,302,303,299,303,300,302,304,305,302,305,303,304,298,301,304,301,305,306,307,308,306,308,309,307,310,311,307,311,308,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,306,309,316,309,317,317,309,308,308,311,313,313,315,317,308,313,317,318,319,320,318,320,321,319,322,323,319,323,320,322,324,325,322,325,323,324,318,321,324,321,325,326,327,328,326,328,329,327,330,331,327,331,328,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,326,329,336,329,337,337,329,328,328,331,333,333,335,337,328,333,337],far:96},warning:{w:1.064,h:.9214510296266427,r:.059,v:[0,0,0,0,-4774,-3742,0,0,-4840,-3922,0,0,-4840,-4113,0,0,-4774,-4292,0,0,-4652,-4439,0,0,-4486,-4534,0,0,-4298,-4567,0,0,4298,-4567,0,0,4486,-4534,0,0,4652,-4439,0,0,4774,-4292,0,0,4840,-4113,0,0,4840,-3922,0,0,4774,-3742,0,0,476,3702,0,0,354,3849,0,0,188,3944,0,0,0,3977,0,0,-188,3944,0,0,-354,3849,0,0,-476,3702,0,0,-4774,-3742,0,2,-4809,-3722,30,2,-4879,-3915,30,2,-4840,-3922,0,2,-4879,-4120,30,2,-4840,-4113,0,2,-4809,-4312,30,2,-4774,-4292,0,2,-4677,-4469,30,2,-4652,-4439,0,2,-4500,-4572,30,2,-4486,-4534,0,2,-4298,-4607,30,2,-4298,-4567,0,2,4298,-4607,30,2,4298,-4567,0,2,4500,-4572,30,2,4486,-4534,0,2,4677,-4469,30,2,4652,-4439,0,2,4809,-4312,30,2,4774,-4292,0,2,4879,-4120,30,2,4840,-4113,0,2,4879,-3915,30,2,4840,-3922,0,2,4809,-3722,30,2,4774,-3742,0,2,511,3722,30,2,476,3702,0,2,379,3879,30,2,354,3849,0,2,202,3982,30,2,188,3944,0,2,0,4017,30,2,0,3977,0,2,-202,3982,30,2,-188,3944,0,2,-379,3879,30,2,-354,3849,0,2,-511,3722,30,2,-476,3702,0,2,-4809,-3722,180,2,-4879,-3915,180,2,-4879,-4120,180,2,-4809,-4312,180,2,-4677,-4469,180,2,-4500,-4572,180,2,-4298,-4607,180,2,4298,-4607,180,2,4500,-4572,180,2,4677,-4469,180,2,4809,-4312,180,2,4879,-4120,180,2,4879,-3915,180,2,4809,-3722,180,2,511,3722,180,2,379,3879,180,2,202,3982,180,2,0,4017,180,2,-202,3982,180,2,-379,3879,180,2,-511,3722,180,2,-4783,-3737,210,2,-4850,-3920,210,2,-4850,-4114,210,2,-4783,-4297,210,2,-4658,-4446,210,2,-4490,-4543,210,2,-4298,-4577,210,2,4298,-4577,210,2,4490,-4543,210,2,4658,-4446,210,2,4783,-4297,210,2,4850,-4114,210,2,4850,-3920,210,2,4783,-3737,210,2,485,3707,210,2,360,3856,210,2,192,3953,210,2,0,3987,210,2,-192,3953,210,2,-360,3856,210,2,-485,3707,210,2,-4783,-3737,210,1,-4688,-3792,210,1,-4741,-3939,210,1,-4850,-3920,210,1,-4741,-4095,210,1,-4850,-4114,210,1,-4688,-4242,210,1,-4783,-4297,210,1,-4587,-4362,210,1,-4658,-4446,210,1,-4452,-4440,210,1,-4490,-4543,210,1,-4298,-4467,210,1,-4298,-4577,210,1,4298,-4467,210,1,4298,-4577,210,1,4452,-4440,210,1,4490,-4543,210,1,4587,-4362,210,1,4658,-4446,210,1,4688,-4242,210,1,4783,-4297,210,1,4741,-4095,210,1,4850,-4114,210,1,4741,-3939,210,1,4850,-3920,210,1,4688,-3792,210,1,4783,-3737,210,1,390,3652,210,1,485,3707,210,1,289,3772,210,1,360,3856,210,1,154,3850,210,1,192,3953,210,1,0,3877,210,1,0,3987,210,1,-154,3850,210,1,-192,3953,210,1,-289,3772,210,1,-360,3856,210,1,-390,3652,210,1,-485,3707,210,1,-4688,-3792,210,4,-4653,-3812,80,4,-4702,-3946,80,4,-4741,-3939,210,4,-4702,-4088,80,4,-4741,-4095,210,4,-4653,-4222,80,4,-4688,-4242,210,4,-4562,-4331,80,4,-4587,-4362,210,4,-4438,-4403,80,4,-4452,-4440,210,4,-4298,-4427,80,4,-4298,-4467,210,4,4298,-4427,80,4,4298,-4467,210,4,4438,-4403,80,4,4452,-4440,210,4,4562,-4331,80,4,4587,-4362,210,4,4653,-4222,80,4,4688,-4242,210,4,4702,-4088,80,4,4741,-4095,210,4,4702,-3946,80,4,4741,-3939,210,4,4653,-3812,80,4,4688,-3792,210,4,355,3632,80,4,390,3652,210,4,264,3741,80,4,289,3772,210,4,140,3813,80,4,154,3850,210,4,0,3837,80,4,0,3877,210,4,-140,3813,80,4,-154,3850,210,4,-264,3741,80,4,-289,3772,210,4,-355,3632,80,4,-390,3652,210,4,-4702,-3946,80,3,-4653,-3812,80,3,0,0,80,3,-4702,-4088,80,3,-4653,-4222,80,3,-4562,-4331,80,3,-4438,-4403,80,3,-4298,-4427,80,3,4298,-4427,80,3,4438,-4403,80,3,4562,-4331,80,3,4653,-4222,80,3,4702,-4088,80,3,4702,-3946,80,3,4653,-3812,80,3,355,3632,80,3,264,3741,80,3,140,3813,80,3,0,3837,80,3,-140,3813,80,3,-264,3741,80,3,-355,3632,80,3,-2830,-2440,70,1,-2830,-2510,130,1,2830,-2510,130,1,2830,-2440,70,1,-2830,-2510,340,1,2830,-2510,340,1,-2830,-2440,410,1,2830,-2440,410,1,-2830,-2020,410,1,2830,-2020,410,1,-2830,-1950,340,1,2830,-1950,340,1,-2830,-1950,130,1,2830,-1950,130,1,-2830,-2020,70,1,2830,-2020,70,1,-2830,-2440,70,4,-2830,-2020,70,4,-2830,-1950,130,4,-2830,-1950,340,4,-2830,-2020,410,4,-2830,-2440,410,4,-2830,-2510,340,4,-2830,-2510,130,4,2830,-2020,70,4,2830,-2440,70,4,2830,-2510,130,4,2830,-2510,340,4,2830,-2440,410,4,2830,-2020,410,4,2830,-1950,340,4,2830,-1950,130,4,-655,-2515,400,4,-655,-2515,680,4,655,-2515,680,4,655,-2515,400,4,-655,-1945,400,4,655,-1945,400,4,655,-1945,680,4,-655,-1945,680,4,-630,-2445,1320,5,-630,-2445,1460,5,630,-2445,1460,5,630,-2445,1320,5,-630,-2015,1320,5,630,-2015,1320,5,630,-2015,1460,5,-630,-2015,1460,5,-420,-2230,625,4,-480,-2290,625,4,-480,-2290,1495,4,-420,-2230,1495,4,-540,-2230,625,4,-540,-2230,1495,4,-480,-2170,625,4,-480,-2170,1495,4,-380,-2230,1455,2,-430,-2317,1455,2,-430,-2317,1565,2,-380,-2230,1565,2,-530,-2317,1455,2,-530,-2317,1565,2,-580,-2230,1455,2,-580,-2230,1565,2,-530,-2143,1455,2,-530,-2143,1565,2,-430,-2143,1455,2,-430,-2143,1565,2,540,-2230,625,4,480,-2290,625,4,480,-2290,1495,4,540,-2230,1495,4,420,-2230,625,4,420,-2230,1495,4,480,-2170,625,4,480,-2170,1495,4,580,-2230,1455,2,530,-2317,1455,2,530,-2317,1565,2,580,-2230,1565,2,430,-2317,1455,2,430,-2317,1565,2,380,-2230,1455,2,380,-2230,1565,2,430,-2143,1455,2,430,-2143,1565,2,530,-2143,1455,2,530,-2143,1565,2,-1035,758,70,1,-1035,688,130,1,1035,688,130,1,1035,758,70,1,-1035,688,340,1,1035,688,340,1,-1035,758,410,1,1035,758,410,1,-1035,1178,410,1,1035,1178,410,1,-1035,1248,340,1,1035,1248,340,1,-1035,1248,130,1,1035,1248,130,1,-1035,1178,70,1,1035,1178,70,1,-1035,758,70,4,-1035,1178,70,4,-1035,1248,130,4,-1035,1248,340,4,-1035,1178,410,4,-1035,758,410,4,-1035,688,340,4,-1035,688,130,4,1035,1178,70,4,1035,758,70,4,1035,688,130,4,1035,688,340,4,1035,758,410,4,1035,1178,410,4,1035,1248,340,4,1035,1248,130,4,-655,683,400,4,-655,683,680,4,655,683,680,4,655,683,400,4,-655,1253,400,4,655,1253,400,4,655,1253,680,4,-655,1253,680,4,-630,753,1320,5,-630,753,1460,5,630,753,1460,5,630,753,1320,5,-630,1183,1320,5,630,1183,1320,5,630,1183,1460,5,-630,1183,1460,5,-420,968,625,4,-480,908,625,4,-480,908,1495,4,-420,968,1495,4,-540,968,625,4,-540,968,1495,4,-480,1028,625,4,-480,1028,1495,4,-380,968,1455,2,-430,881,1455,2,-430,881,1565,2,-380,968,1565,2,-530,881,1455,2,-530,881,1565,2,-580,968,1455,2,-580,968,1565,2,-530,1054,1455,2,-530,1054,1565,2,-430,1054,1455,2,-430,1054,1565,2,540,968,625,4,480,908,625,4,480,908,1495,4,540,968,1495,4,420,968,625,4,420,968,1495,4,480,1028,625,4,480,1028,1495,4,580,968,1455,2,530,881,1455,2,530,881,1565,2,580,968,1565,2,430,881,1455,2,430,881,1565,2,380,968,1455,2,380,968,1565,2,430,1054,1455,2,430,1054,1565,2,530,1054,1455,2,530,1054,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,17,0,17,18,0,18,19,0,19,20,0,20,21,0,21,1,190,191,192,193,190,192,194,193,192,195,194,192,196,195,192,197,196,192,198,197,192,199,198,192,200,199,192,201,200,192,202,201,192,203,202,192,204,203,192,205,204,192,206,205,192,207,206,192,208,207,192,209,208,192,210,209,192,211,210,192,191,211,192,22,23,24,22,24,25,25,24,26,25,26,27,27,26,28,27,28,29,29,28,30,29,30,31,31,30,32,31,32,33,33,32,34,33,34,35,35,34,36,35,36,37,37,36,38,37,38,39,39,38,40,39,40,41,41,40,42,41,42,43,43,42,44,43,44,45,45,44,46,45,46,47,47,46,48,47,48,49,49,48,50,49,50,51,51,50,52,51,52,53,53,52,54,53,54,55,55,54,56,55,56,57,57,56,58,57,58,59,59,58,60,59,60,61,61,60,62,61,62,63,63,62,23,63,23,22,23,64,65,23,65,24,24,65,66,24,66,26,26,66,67,26,67,28,28,67,68,28,68,30,30,68,69,30,69,32,32,69,70,32,70,34,34,70,71,34,71,36,36,71,72,36,72,38,38,72,73,38,73,40,40,73,74,40,74,42,42,74,75,42,75,44,44,75,76,44,76,46,46,76,77,46,77,48,48,77,78,48,78,50,50,78,79,50,79,52,52,79,80,52,80,54,54,80,81,54,81,56,56,81,82,56,82,58,58,82,83,58,83,60,60,83,84,60,84,62,62,84,64,62,64,23,64,85,86,64,86,65,65,86,87,65,87,66,66,87,88,66,88,67,67,88,89,67,89,68,68,89,90,68,90,69,69,90,91,69,91,70,70,91,92,70,92,71,71,92,93,71,93,72,72,93,94,72,94,73,73,94,95,73,95,74,74,95,96,74,96,75,75,96,97,75,97,76,76,97,98,76,98,77,77,98,99,77,99,78,78,99,100,78,100,79,79,100,101,79,101,80,80,101,102,80,102,81,81,102,103,81,103,82,82,103,104,82,104,83,83,104,105,83,105,84,84,105,85,84,85,64,106,107,108,106,108,109,109,108,110,109,110,111,111,110,112,111,112,113,113,112,114,113,114,115,115,114,116,115,116,117,117,116,118,117,118,119,119,118,120,119,120,121,121,120,122,121,122,123,123,122,124,123,124,125,125,124,126,125,126,127,127,126,128,127,128,129,129,128,130,129,130,131,131,130,132,131,132,133,133,132,134,133,134,135,135,134,136,135,136,137,137,136,138,137,138,139,139,138,140,139,140,141,141,140,142,141,142,143,143,142,144,143,144,145,145,144,146,145,146,147,147,146,107,147,107,106,148,149,150,148,150,151,151,150,152,151,152,153,153,152,154,153,154,155,155,154,156,155,156,157,157,156,158,157,158,159,159,158,160,159,160,161,161,160,162,161,162,163,163,162,164,163,164,165,165,164,166,165,166,167,167,166,168,167,168,169,169,168,170,169,170,171,171,170,172,171,172,173,173,172,174,173,174,175,175,174,176,175,176,177,177,176,178,177,178,179,179,178,180,179,180,181,181,180,182,181,182,183,183,182,184,183,184,185,185,184,186,185,186,187,187,186,188,187,188,189,189,188,149,189,149,148,212,213,214,212,214,215,213,216,217,213,217,214,216,218,219,216,219,217,218,220,221,218,221,219,220,222,223,220,223,221,222,224,225,222,225,223,224,226,227,224,227,225,226,212,215,226,215,227,228,229,230,230,231,232,232,233,234,234,235,228,228,230,232,232,234,228,236,237,238,238,239,240,240,241,242,242,243,236,236,238,240,240,242,236,244,245,246,244,246,247,248,249,250,248,250,251,244,247,249,244,249,248,247,246,250,247,250,249,246,245,251,246,251,250,245,244,248,245,248,251,252,253,254,252,254,255,256,257,258,256,258,259,252,255,257,252,257,256,255,254,258,255,258,257,254,253,259,254,259,258,253,252,256,253,256,259,260,261,262,260,262,263,261,264,265,261,265,262,264,266,267,264,267,265,266,260,263,266,263,267,268,269,270,268,270,271,269,272,273,269,273,270,272,274,275,272,275,273,274,276,277,274,277,275,276,278,279,276,279,277,278,268,271,278,271,279,279,271,270,270,273,275,275,277,279,270,275,279,280,281,282,280,282,283,281,284,285,281,285,282,284,286,287,284,287,285,286,280,283,286,283,287,288,289,290,288,290,291,289,292,293,289,293,290,292,294,295,292,295,293,294,296,297,294,297,295,296,298,299,296,299,297,298,288,291,298,291,299,299,291,290,290,293,295,295,297,299,290,295,299,300,301,302,300,302,303,301,304,305,301,305,302,304,306,307,304,307,305,306,308,309,306,309,307,308,310,311,308,311,309,310,312,313,310,313,311,312,314,315,312,315,313,314,300,303,314,303,315,316,317,318,318,319,320,320,321,322,322,323,316,316,318,320,320,322,316,324,325,326,326,327,328,328,329,330,330,331,324,324,326,328,328,330,324,332,333,334,332,334,335,336,337,338,336,338,339,332,335,337,332,337,336,335,334,338,335,338,337,334,333,339,334,339,338,333,332,336,333,336,339,340,341,342,340,342,343,344,345,346,344,346,347,340,343,345,340,345,344,343,342,346,343,346,345,342,341,347,342,347,346,341,340,344,341,344,347,348,349,350,348,350,351,349,352,353,349,353,350,352,354,355,352,355,353,354,348,351,354,351,355,356,357,358,356,358,359,357,360,361,357,361,358,360,362,363,360,363,361,362,364,365,362,365,363,364,366,367,364,367,365,366,356,359,366,359,367,367,359,358,358,361,363,363,365,367,358,363,367,368,369,370,368,370,371,369,372,373,369,373,370,372,374,375,372,375,373,374,368,371,374,371,375,376,377,378,376,378,379,377,380,381,377,381,378,380,382,383,380,383,381,382,384,385,382,385,383,384,386,387,384,387,385,386,376,379,386,379,387,387,379,378,378,381,383,383,385,387,378,383,387],far:126},speed:{w:.712,h:.712,r:.356,v:[0,0,0,0,3520,0,0,0,3490,459,0,0,3400,911,0,0,3252,1347,0,0,3048,1760,0,0,2793,2143,0,0,2489,2489,0,0,2143,2793,0,0,1760,3048,0,0,1347,3252,0,0,911,3400,0,0,459,3490,0,0,0,3520,0,0,-459,3490,0,0,-911,3400,0,0,-1347,3252,0,0,-1760,3048,0,0,-2143,2793,0,0,-2489,2489,0,0,-2793,2143,0,0,-3048,1760,0,0,-3252,1347,0,0,-3400,911,0,0,-3490,459,0,0,-3520,0,0,0,-3490,-459,0,0,-3400,-911,0,0,-3252,-1347,0,0,-3048,-1760,0,0,-2793,-2143,0,0,-2489,-2489,0,0,-2143,-2793,0,0,-1760,-3048,0,0,-1347,-3252,0,0,-911,-3400,0,0,-459,-3490,0,0,0,-3520,0,0,459,-3490,0,0,911,-3400,0,0,1347,-3252,0,0,1760,-3048,0,0,2143,-2793,0,0,2489,-2489,0,0,2793,-2143,0,0,3048,-1760,0,0,3252,-1347,0,0,3400,-911,0,0,3490,-459,0,0,3520,0,0,2,3560,0,30,2,3530,465,30,2,3490,459,0,2,3439,921,30,2,3400,911,0,2,3289,1362,30,2,3252,1347,0,2,3083,1780,30,2,3048,1760,0,2,2824,2167,30,2,2793,2143,0,2,2517,2517,30,2,2489,2489,0,2,2167,2824,30,2,2143,2793,0,2,1780,3083,30,2,1760,3048,0,2,1362,3289,30,2,1347,3252,0,2,921,3439,30,2,911,3400,0,2,465,3530,30,2,459,3490,0,2,0,3560,30,2,0,3520,0,2,-465,3530,30,2,-459,3490,0,2,-921,3439,30,2,-911,3400,0,2,-1362,3289,30,2,-1347,3252,0,2,-1780,3083,30,2,-1760,3048,0,2,-2167,2824,30,2,-2143,2793,0,2,-2517,2517,30,2,-2489,2489,0,2,-2824,2167,30,2,-2793,2143,0,2,-3083,1780,30,2,-3048,1760,0,2,-3289,1362,30,2,-3252,1347,0,2,-3439,921,30,2,-3400,911,0,2,-3530,465,30,2,-3490,459,0,2,-3560,0,30,2,-3520,0,0,2,-3530,-465,30,2,-3490,-459,0,2,-3439,-921,30,2,-3400,-911,0,2,-3289,-1362,30,2,-3252,-1347,0,2,-3083,-1780,30,2,-3048,-1760,0,2,-2824,-2167,30,2,-2793,-2143,0,2,-2517,-2517,30,2,-2489,-2489,0,2,-2167,-2824,30,2,-2143,-2793,0,2,-1780,-3083,30,2,-1760,-3048,0,2,-1362,-3289,30,2,-1347,-3252,0,2,-921,-3439,30,2,-911,-3400,0,2,-465,-3530,30,2,-459,-3490,0,2,0,-3560,30,2,0,-3520,0,2,465,-3530,30,2,459,-3490,0,2,921,-3439,30,2,911,-3400,0,2,1362,-3289,30,2,1347,-3252,0,2,1780,-3083,30,2,1760,-3048,0,2,2167,-2824,30,2,2143,-2793,0,2,2517,-2517,30,2,2489,-2489,0,2,2824,-2167,30,2,2793,-2143,0,2,3083,-1780,30,2,3048,-1760,0,2,3289,-1362,30,2,3252,-1347,0,2,3439,-921,30,2,3400,-911,0,2,3530,-465,30,2,3490,-459,0,2,3560,0,180,2,3530,465,180,2,3439,921,180,2,3289,1362,180,2,3083,1780,180,2,2824,2167,180,2,2517,2517,180,2,2167,2824,180,2,1780,3083,180,2,1362,3289,180,2,921,3439,180,2,465,3530,180,2,0,3560,180,2,-465,3530,180,2,-921,3439,180,2,-1362,3289,180,2,-1780,3083,180,2,-2167,2824,180,2,-2517,2517,180,2,-2824,2167,180,2,-3083,1780,180,2,-3289,1362,180,2,-3439,921,180,2,-3530,465,180,2,-3560,0,180,2,-3530,-465,180,2,-3439,-921,180,2,-3289,-1362,180,2,-3083,-1780,180,2,-2824,-2167,180,2,-2517,-2517,180,2,-2167,-2824,180,2,-1780,-3083,180,2,-1362,-3289,180,2,-921,-3439,180,2,-465,-3530,180,2,0,-3560,180,2,465,-3530,180,2,921,-3439,180,2,1362,-3289,180,2,1780,-3083,180,2,2167,-2824,180,2,2517,-2517,180,2,2824,-2167,180,2,3083,-1780,180,2,3289,-1362,180,2,3439,-921,180,2,3530,-465,180,2,3530,0,210,2,3500,461,210,2,3410,914,210,2,3261,1351,210,2,3057,1765,210,2,2801,2149,210,2,2496,2496,210,2,2149,2801,210,2,1765,3057,210,2,1351,3261,210,2,914,3410,210,2,461,3500,210,2,0,3530,210,2,-461,3500,210,2,-914,3410,210,2,-1351,3261,210,2,-1765,3057,210,2,-2149,2801,210,2,-2496,2496,210,2,-2801,2149,210,2,-3057,1765,210,2,-3261,1351,210,2,-3410,914,210,2,-3500,461,210,2,-3530,0,210,2,-3500,-461,210,2,-3410,-914,210,2,-3261,-1351,210,2,-3057,-1765,210,2,-2801,-2149,210,2,-2496,-2496,210,2,-2149,-2801,210,2,-1765,-3057,210,2,-1351,-3261,210,2,-914,-3410,210,2,-461,-3500,210,2,0,-3530,210,2,461,-3500,210,2,914,-3410,210,2,1351,-3261,210,2,1765,-3057,210,2,2149,-2801,210,2,2496,-2496,210,2,2801,-2149,210,2,3057,-1765,210,2,3261,-1351,210,2,3410,-914,210,2,3500,-461,210,2,3530,0,210,1,3420,0,210,1,3391,446,210,1,3500,461,210,1,3303,885,210,1,3410,914,210,1,3160,1309,210,1,3261,1351,210,1,2962,1710,210,1,3057,1765,210,1,2713,2082,210,1,2801,2149,210,1,2418,2418,210,1,2496,2496,210,1,2082,2713,210,1,2149,2801,210,1,1710,2962,210,1,1765,3057,210,1,1309,3160,210,1,1351,3261,210,1,885,3303,210,1,914,3410,210,1,446,3391,210,1,461,3500,210,1,0,3420,210,1,0,3530,210,1,-446,3391,210,1,-461,3500,210,1,-885,3303,210,1,-914,3410,210,1,-1309,3160,210,1,-1351,3261,210,1,-1710,2962,210,1,-1765,3057,210,1,-2082,2713,210,1,-2149,2801,210,1,-2418,2418,210,1,-2496,2496,210,1,-2713,2082,210,1,-2801,2149,210,1,-2962,1710,210,1,-3057,1765,210,1,-3160,1309,210,1,-3261,1351,210,1,-3303,885,210,1,-3410,914,210,1,-3391,446,210,1,-3500,461,210,1,-3420,0,210,1,-3530,0,210,1,-3391,-446,210,1,-3500,-461,210,1,-3303,-885,210,1,-3410,-914,210,1,-3160,-1309,210,1,-3261,-1351,210,1,-2962,-1710,210,1,-3057,-1765,210,1,-2713,-2082,210,1,-2801,-2149,210,1,-2418,-2418,210,1,-2496,-2496,210,1,-2082,-2713,210,1,-2149,-2801,210,1,-1710,-2962,210,1,-1765,-3057,210,1,-1309,-3160,210,1,-1351,-3261,210,1,-885,-3303,210,1,-914,-3410,210,1,-446,-3391,210,1,-461,-3500,210,1,0,-3420,210,1,0,-3530,210,1,446,-3391,210,1,461,-3500,210,1,885,-3303,210,1,914,-3410,210,1,1309,-3160,210,1,1351,-3261,210,1,1710,-2962,210,1,1765,-3057,210,1,2082,-2713,210,1,2149,-2801,210,1,2418,-2418,210,1,2496,-2496,210,1,2713,-2082,210,1,2801,-2149,210,1,2962,-1710,210,1,3057,-1765,210,1,3160,-1309,210,1,3261,-1351,210,1,3303,-885,210,1,3410,-914,210,1,3391,-446,210,1,3500,-461,210,1,3420,0,210,4,3380,0,80,4,3351,441,80,4,3391,446,210,4,3265,875,80,4,3303,885,210,4,3123,1293,80,4,3160,1309,210,4,2927,1690,80,4,2962,1710,210,4,2682,2058,80,4,2713,2082,210,4,2390,2390,80,4,2418,2418,210,4,2058,2682,80,4,2082,2713,210,4,1690,2927,80,4,1710,2962,210,4,1293,3123,80,4,1309,3160,210,4,875,3265,80,4,885,3303,210,4,441,3351,80,4,446,3391,210,4,0,3380,80,4,0,3420,210,4,-441,3351,80,4,-446,3391,210,4,-875,3265,80,4,-885,3303,210,4,-1293,3123,80,4,-1309,3160,210,4,-1690,2927,80,4,-1710,2962,210,4,-2058,2682,80,4,-2082,2713,210,4,-2390,2390,80,4,-2418,2418,210,4,-2682,2058,80,4,-2713,2082,210,4,-2927,1690,80,4,-2962,1710,210,4,-3123,1293,80,4,-3160,1309,210,4,-3265,875,80,4,-3303,885,210,4,-3351,441,80,4,-3391,446,210,4,-3380,0,80,4,-3420,0,210,4,-3351,-441,80,4,-3391,-446,210,4,-3265,-875,80,4,-3303,-885,210,4,-3123,-1293,80,4,-3160,-1309,210,4,-2927,-1690,80,4,-2962,-1710,210,4,-2682,-2058,80,4,-2713,-2082,210,4,-2390,-2390,80,4,-2418,-2418,210,4,-2058,-2682,80,4,-2082,-2713,210,4,-1690,-2927,80,4,-1710,-2962,210,4,-1293,-3123,80,4,-1309,-3160,210,4,-875,-3265,80,4,-885,-3303,210,4,-441,-3351,80,4,-446,-3391,210,4,0,-3380,80,4,0,-3420,210,4,441,-3351,80,4,446,-3391,210,4,875,-3265,80,4,885,-3303,210,4,1293,-3123,80,4,1309,-3160,210,4,1690,-2927,80,4,1710,-2962,210,4,2058,-2682,80,4,2082,-2713,210,4,2390,-2390,80,4,2418,-2418,210,4,2682,-2058,80,4,2713,-2082,210,4,2927,-1690,80,4,2962,-1710,210,4,3123,-1293,80,4,3160,-1309,210,4,3265,-875,80,4,3303,-885,210,4,3351,-441,80,4,3391,-446,210,4,3351,441,80,3,3380,0,80,3,0,0,80,3,3265,875,80,3,3123,1293,80,3,2927,1690,80,3,2682,2058,80,3,2390,2390,80,3,2058,2682,80,3,1690,2927,80,3,1293,3123,80,3,875,3265,80,3,441,3351,80,3,0,3380,80,3,-441,3351,80,3,-875,3265,80,3,-1293,3123,80,3,-1690,2927,80,3,-2058,2682,80,3,-2390,2390,80,3,-2682,2058,80,3,-2927,1690,80,3,-3123,1293,80,3,-3265,875,80,3,-3351,441,80,3,-3380,0,80,3,-3351,-441,80,3,-3265,-875,80,3,-3123,-1293,80,3,-2927,-1690,80,3,-2682,-2058,80,3,-2390,-2390,80,3,-2058,-2682,80,3,-1690,-2927,80,3,-1293,-3123,80,3,-875,-3265,80,3,-441,-3351,80,3,0,-3380,80,3,441,-3351,80,3,875,-3265,80,3,1293,-3123,80,3,1690,-2927,80,3,2058,-2682,80,3,2390,-2390,80,3,2682,-2058,80,3,2927,-1690,80,3,3123,-1293,80,3,3265,-875,80,3,3351,-441,80,3,-1912,-1812,70,1,-1912,-1882,130,1,1912,-1882,130,1,1912,-1812,70,1,-1912,-1882,340,1,1912,-1882,340,1,-1912,-1812,410,1,1912,-1812,410,1,-1912,-1392,410,1,1912,-1392,410,1,-1912,-1322,340,1,1912,-1322,340,1,-1912,-1322,130,1,1912,-1322,130,1,-1912,-1392,70,1,1912,-1392,70,1,-1912,-1812,70,4,-1912,-1392,70,4,-1912,-1322,130,4,-1912,-1322,340,4,-1912,-1392,410,4,-1912,-1812,410,4,-1912,-1882,340,4,-1912,-1882,130,4,1912,-1392,70,4,1912,-1812,70,4,1912,-1882,130,4,1912,-1882,340,4,1912,-1812,410,4,1912,-1392,410,4,1912,-1322,340,4,1912,-1322,130,4,-655,-1887,400,4,-655,-1887,680,4,655,-1887,680,4,655,-1887,400,4,-655,-1317,400,4,655,-1317,400,4,655,-1317,680,4,-655,-1317,680,4,-630,-1817,1320,5,-630,-1817,1460,5,630,-1817,1460,5,630,-1817,1320,5,-630,-1387,1320,5,630,-1387,1320,5,630,-1387,1460,5,-630,-1387,1460,5,-420,-1602,625,4,-480,-1662,625,4,-480,-1662,1495,4,-420,-1602,1495,4,-540,-1602,625,4,-540,-1602,1495,4,-480,-1542,625,4,-480,-1542,1495,4,-380,-1602,1455,2,-430,-1689,1455,2,-430,-1689,1565,2,-380,-1602,1565,2,-530,-1689,1455,2,-530,-1689,1565,2,-580,-1602,1455,2,-580,-1602,1565,2,-530,-1515,1455,2,-530,-1515,1565,2,-430,-1515,1455,2,-430,-1515,1565,2,540,-1602,625,4,480,-1662,625,4,480,-1662,1495,4,540,-1602,1495,4,420,-1602,625,4,420,-1602,1495,4,480,-1542,625,4,480,-1542,1495,4,580,-1602,1455,2,530,-1689,1455,2,530,-1689,1565,2,580,-1602,1565,2,430,-1689,1455,2,430,-1689,1565,2,380,-1602,1455,2,380,-1602,1565,2,430,-1515,1455,2,430,-1515,1565,2,530,-1515,1455,2,530,-1515,1565,2,-1912,1392,70,1,-1912,1322,130,1,1912,1322,130,1,1912,1392,70,1,-1912,1322,340,1,1912,1322,340,1,-1912,1392,410,1,1912,1392,410,1,-1912,1812,410,1,1912,1812,410,1,-1912,1882,340,1,1912,1882,340,1,-1912,1882,130,1,1912,1882,130,1,-1912,1812,70,1,1912,1812,70,1,-1912,1392,70,4,-1912,1812,70,4,-1912,1882,130,4,-1912,1882,340,4,-1912,1812,410,4,-1912,1392,410,4,-1912,1322,340,4,-1912,1322,130,4,1912,1812,70,4,1912,1392,70,4,1912,1322,130,4,1912,1322,340,4,1912,1392,410,4,1912,1812,410,4,1912,1882,340,4,1912,1882,130,4,-655,1317,400,4,-655,1317,680,4,655,1317,680,4,655,1317,400,4,-655,1887,400,4,655,1887,400,4,655,1887,680,4,-655,1887,680,4,-630,1387,1320,5,-630,1387,1460,5,630,1387,1460,5,630,1387,1320,5,-630,1817,1320,5,630,1817,1320,5,630,1817,1460,5,-630,1817,1460,5,-420,1602,625,4,-480,1542,625,4,-480,1542,1495,4,-420,1602,1495,4,-540,1602,625,4,-540,1602,1495,4,-480,1662,625,4,-480,1662,1495,4,-380,1602,1455,2,-430,1515,1455,2,-430,1515,1565,2,-380,1602,1565,2,-530,1515,1455,2,-530,1515,1565,2,-580,1602,1455,2,-580,1602,1565,2,-530,1689,1455,2,-530,1689,1565,2,-430,1689,1455,2,-430,1689,1565,2,540,1602,625,4,480,1542,625,4,480,1542,1495,4,540,1602,1495,4,420,1602,625,4,420,1602,1495,4,480,1662,625,4,480,1662,1495,4,580,1602,1455,2,530,1515,1455,2,530,1515,1565,2,580,1602,1565,2,430,1515,1455,2,430,1515,1565,2,380,1602,1455,2,380,1602,1565,2,430,1689,1455,2,430,1689,1565,2,530,1689,1455,2,530,1689,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,17,0,17,18,0,18,19,0,19,20,0,20,21,0,21,22,0,22,23,0,23,24,0,24,25,0,25,26,0,26,27,0,27,28,0,28,29,0,29,30,0,30,31,0,31,32,0,32,33,0,33,34,0,34,35,0,35,36,0,36,37,0,37,38,0,38,39,0,39,40,0,40,41,0,41,42,0,42,43,0,43,44,0,44,45,0,45,46,0,46,47,0,47,48,0,48,1,433,434,435,436,433,435,437,436,435,438,437,435,439,438,435,440,439,435,441,440,435,442,441,435,443,442,435,444,443,435,445,444,435,446,445,435,447,446,435,448,447,435,449,448,435,450,449,435,451,450,435,452,451,435,453,452,435,454,453,435,455,454,435,456,455,435,457,456,435,458,457,435,459,458,435,460,459,435,461,460,435,462,461,435,463,462,435,464,463,435,465,464,435,466,465,435,467,466,435,468,467,435,469,468,435,470,469,435,471,470,435,472,471,435,473,472,435,474,473,435,475,474,435,476,475,435,477,476,435,478,477,435,479,478,435,480,479,435,481,480,435,434,481,435,49,50,51,49,51,52,52,51,53,52,53,54,54,53,55,54,55,56,56,55,57,56,57,58,58,57,59,58,59,60,60,59,61,60,61,62,62,61,63,62,63,64,64,63,65,64,65,66,66,65,67,66,67,68,68,67,69,68,69,70,70,69,71,70,71,72,72,71,73,72,73,74,74,73,75,74,75,76,76,75,77,76,77,78,78,77,79,78,79,80,80,79,81,80,81,82,82,81,83,82,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,113,112,113,114,114,113,115,114,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,50,144,50,49,50,145,146,50,146,51,51,146,147,51,147,53,53,147,148,53,148,55,55,148,149,55,149,57,57,149,150,57,150,59,59,150,151,59,151,61,61,151,152,61,152,63,63,152,153,63,153,65,65,153,154,65,154,67,67,154,155,67,155,69,69,155,156,69,156,71,71,156,157,71,157,73,73,157,158,73,158,75,75,158,159,75,159,77,77,159,160,77,160,79,79,160,161,79,161,81,81,161,162,81,162,83,83,162,163,83,163,85,85,163,164,85,164,87,87,164,165,87,165,89,89,165,166,89,166,91,91,166,167,91,167,93,93,167,168,93,168,95,95,168,169,95,169,97,97,169,170,97,170,99,99,170,171,99,171,101,101,171,172,101,172,103,103,172,173,103,173,105,105,173,174,105,174,107,107,174,175,107,175,109,109,175,176,109,176,111,111,176,177,111,177,113,113,177,178,113,178,115,115,178,179,115,179,117,117,179,180,117,180,119,119,180,181,119,181,121,121,181,182,121,182,123,123,182,183,123,183,125,125,183,184,125,184,127,127,184,185,127,185,129,129,185,186,129,186,131,131,186,187,131,187,133,133,187,188,133,188,135,135,188,189,135,189,137,137,189,190,137,190,139,139,190,191,139,191,141,141,191,192,141,192,143,143,192,145,143,145,50,145,193,194,145,194,146,146,194,195,146,195,147,147,195,196,147,196,148,148,196,197,148,197,149,149,197,198,149,198,150,150,198,199,150,199,151,151,199,200,151,200,152,152,200,201,152,201,153,153,201,202,153,202,154,154,202,203,154,203,155,155,203,204,155,204,156,156,204,205,156,205,157,157,205,206,157,206,158,158,206,207,158,207,159,159,207,208,159,208,160,160,208,209,160,209,161,161,209,210,161,210,162,162,210,211,162,211,163,163,211,212,163,212,164,164,212,213,164,213,165,165,213,214,165,214,166,166,214,215,166,215,167,167,215,216,167,216,168,168,216,217,168,217,169,169,217,218,169,218,170,170,218,219,170,219,171,171,219,220,171,220,172,172,220,221,172,221,173,173,221,222,173,222,174,174,222,223,174,223,175,175,223,224,175,224,176,176,224,225,176,225,177,177,225,226,177,226,178,178,226,227,178,227,179,179,227,228,179,228,180,180,228,229,180,229,181,181,229,230,181,230,182,182,230,231,182,231,183,183,231,232,183,232,184,184,232,233,184,233,185,185,233,234,185,234,186,186,234,235,186,235,187,187,235,236,187,236,188,188,236,237,188,237,189,189,237,238,189,238,190,190,238,239,190,239,191,191,239,240,191,240,192,192,240,193,192,193,145,241,242,243,241,243,244,244,243,245,244,245,246,246,245,247,246,247,248,248,247,249,248,249,250,250,249,251,250,251,252,252,251,253,252,253,254,254,253,255,254,255,256,256,255,257,256,257,258,258,257,259,258,259,260,260,259,261,260,261,262,262,261,263,262,263,264,264,263,265,264,265,266,266,265,267,266,267,268,268,267,269,268,269,270,270,269,271,270,271,272,272,271,273,272,273,274,274,273,275,274,275,276,276,275,277,276,277,278,278,277,279,278,279,280,280,279,281,280,281,282,282,281,283,282,283,284,284,283,285,284,285,286,286,285,287,286,287,288,288,287,289,288,289,290,290,289,291,290,291,292,292,291,293,292,293,294,294,293,295,294,295,296,296,295,297,296,297,298,298,297,299,298,299,300,300,299,301,300,301,302,302,301,303,302,303,304,304,303,305,304,305,306,306,305,307,306,307,308,308,307,309,308,309,310,310,309,311,310,311,312,312,311,313,312,313,314,314,313,315,314,315,316,316,315,317,316,317,318,318,317,319,318,319,320,320,319,321,320,321,322,322,321,323,322,323,324,324,323,325,324,325,326,326,325,327,326,327,328,328,327,329,328,329,330,330,329,331,330,331,332,332,331,333,332,333,334,334,333,335,334,335,336,336,335,242,336,242,241,337,338,339,337,339,340,340,339,341,340,341,342,342,341,343,342,343,344,344,343,345,344,345,346,346,345,347,346,347,348,348,347,349,348,349,350,350,349,351,350,351,352,352,351,353,352,353,354,354,353,355,354,355,356,356,355,357,356,357,358,358,357,359,358,359,360,360,359,361,360,361,362,362,361,363,362,363,364,364,363,365,364,365,366,366,365,367,366,367,368,368,367,369,368,369,370,370,369,371,370,371,372,372,371,373,372,373,374,374,373,375,374,375,376,376,375,377,376,377,378,378,377,379,378,379,380,380,379,381,380,381,382,382,381,383,382,383,384,384,383,385,384,385,386,386,385,387,386,387,388,388,387,389,388,389,390,390,389,391,390,391,392,392,391,393,392,393,394,394,393,395,394,395,396,396,395,397,396,397,398,398,397,399,398,399,400,400,399,401,400,401,402,402,401,403,402,403,404,404,403,405,404,405,406,406,405,407,406,407,408,408,407,409,408,409,410,410,409,411,410,411,412,412,411,413,412,413,414,414,413,415,414,415,416,416,415,417,416,417,418,418,417,419,418,419,420,420,419,421,420,421,422,422,421,423,422,423,424,424,423,425,424,425,426,426,425,427,426,427,428,428,427,429,428,429,430,430,429,431,430,431,432,432,431,338,432,338,337,482,483,484,482,484,485,483,486,487,483,487,484,486,488,489,486,489,487,488,490,491,488,491,489,490,492,493,490,493,491,492,494,495,492,495,493,494,496,497,494,497,495,496,482,485,496,485,497,498,499,500,500,501,502,502,503,504,504,505,498,498,500,502,502,504,498,506,507,508,508,509,510,510,511,512,512,513,506,506,508,510,510,512,506,514,515,516,514,516,517,518,519,520,518,520,521,514,517,519,514,519,518,517,516,520,517,520,519,516,515,521,516,521,520,515,514,518,515,518,521,522,523,524,522,524,525,526,527,528,526,528,529,522,525,527,522,527,526,525,524,528,525,528,527,524,523,529,524,529,528,523,522,526,523,526,529,530,531,532,530,532,533,531,534,535,531,535,532,534,536,537,534,537,535,536,530,533,536,533,537,538,539,540,538,540,541,539,542,543,539,543,540,542,544,545,542,545,543,544,546,547,544,547,545,546,548,549,546,549,547,548,538,541,548,541,549,549,541,540,540,543,545,545,547,549,540,545,549,550,551,552,550,552,553,551,554,555,551,555,552,554,556,557,554,557,555,556,550,553,556,553,557,558,559,560,558,560,561,559,562,563,559,563,560,562,564,565,562,565,563,564,566,567,564,567,565,566,568,569,566,569,567,568,558,561,568,561,569,569,561,560,560,563,565,565,567,569,560,565,569,570,571,572,570,572,573,571,574,575,571,575,572,574,576,577,574,577,575,576,578,579,576,579,577,578,580,581,578,581,579,580,582,583,580,583,581,582,584,585,582,585,583,584,570,573,584,573,585,586,587,588,588,589,590,590,591,592,592,593,586,586,588,590,590,592,586,594,595,596,596,597,598,598,599,600,600,601,594,594,596,598,598,600,594,602,603,604,602,604,605,606,607,608,606,608,609,602,605,607,602,607,606,605,604,608,605,608,607,604,603,609,604,609,608,603,602,606,603,606,609,610,611,612,610,612,613,614,615,616,614,616,617,610,613,615,610,615,614,613,612,616,613,616,615,612,611,617,612,617,616,611,610,614,611,614,617,618,619,620,618,620,621,619,622,623,619,623,620,622,624,625,622,625,623,624,618,621,624,621,625,626,627,628,626,628,629,627,630,631,627,631,628,630,632,633,630,633,631,632,634,635,632,635,633,634,636,637,634,637,635,636,626,629,636,629,637,637,629,628,628,631,633,633,635,637,628,633,637,638,639,640,638,640,641,639,642,643,639,643,640,642,644,645,642,645,643,644,638,641,644,641,645,646,647,648,646,648,649,647,650,651,647,651,648,650,652,653,650,653,651,652,654,655,652,655,653,654,656,657,654,657,655,656,646,649,656,649,657,657,649,648,648,651,653,653,655,657,648,653,657],far:288},distance:{w:.818,h:.299,r:.042,v:[0,0,0,0,-4050,-1075,0,0,-3999,-1265,0,0,-3860,-1404,0,0,-3670,-1455,0,0,3670,-1455,0,0,3860,-1404,0,0,3999,-1265,0,0,4050,-1075,0,0,4050,1075,0,0,3999,1265,0,0,3860,1404,0,0,3670,1455,0,0,-3670,1455,0,0,-3860,1404,0,0,-3999,1265,0,0,-4050,1075,0,0,-4050,-1075,0,2,-4090,-1075,30,2,-4034,-1285,30,2,-3999,-1265,0,2,-3880,-1439,30,2,-3860,-1404,0,2,-3670,-1495,30,2,-3670,-1455,0,2,3670,-1495,30,2,3670,-1455,0,2,3880,-1439,30,2,3860,-1404,0,2,4034,-1285,30,2,3999,-1265,0,2,4090,-1075,30,2,4050,-1075,0,2,4090,1075,30,2,4050,1075,0,2,4034,1285,30,2,3999,1265,0,2,3880,1439,30,2,3860,1404,0,2,3670,1495,30,2,3670,1455,0,2,-3670,1495,30,2,-3670,1455,0,2,-3880,1439,30,2,-3860,1404,0,2,-4034,1285,30,2,-3999,1265,0,2,-4090,1075,30,2,-4050,1075,0,2,-4090,-1075,180,2,-4034,-1285,180,2,-3880,-1439,180,2,-3670,-1495,180,2,3670,-1495,180,2,3880,-1439,180,2,4034,-1285,180,2,4090,-1075,180,2,4090,1075,180,2,4034,1285,180,2,3880,1439,180,2,3670,1495,180,2,-3670,1495,180,2,-3880,1439,180,2,-4034,1285,180,2,-4090,1075,180,2,-4060,-1075,210,2,-4008,-1270,210,2,-3865,-1413,210,2,-3670,-1465,210,2,3670,-1465,210,2,3865,-1413,210,2,4008,-1270,210,2,4060,-1075,210,2,4060,1075,210,2,4008,1270,210,2,3865,1413,210,2,3670,1465,210,2,-3670,1465,210,2,-3865,1413,210,2,-4008,1270,210,2,-4060,1075,210,2,-4060,-1075,210,1,-3950,-1075,210,1,-3912,-1215,210,1,-4008,-1270,210,1,-3810,-1317,210,1,-3865,-1413,210,1,-3670,-1355,210,1,-3670,-1465,210,1,3670,-1355,210,1,3670,-1465,210,1,3810,-1317,210,1,3865,-1413,210,1,3912,-1215,210,1,4008,-1270,210,1,3950,-1075,210,1,4060,-1075,210,1,3950,1075,210,1,4060,1075,210,1,3912,1215,210,1,4008,1270,210,1,3810,1317,210,1,3865,1413,210,1,3670,1355,210,1,3670,1465,210,1,-3670,1355,210,1,-3670,1465,210,1,-3810,1317,210,1,-3865,1413,210,1,-3912,1215,210,1,-4008,1270,210,1,-3950,1075,210,1,-4060,1075,210,1,-3950,-1075,210,4,-3910,-1075,80,4,-3878,-1195,80,4,-3912,-1215,210,4,-3790,-1283,80,4,-3810,-1317,210,4,-3670,-1315,80,4,-3670,-1355,210,4,3670,-1315,80,4,3670,-1355,210,4,3790,-1283,80,4,3810,-1317,210,4,3878,-1195,80,4,3912,-1215,210,4,3910,-1075,80,4,3950,-1075,210,4,3910,1075,80,4,3950,1075,210,4,3878,1195,80,4,3912,1215,210,4,3790,1283,80,4,3810,1317,210,4,3670,1315,80,4,3670,1355,210,4,-3670,1315,80,4,-3670,1355,210,4,-3790,1283,80,4,-3810,1317,210,4,-3878,1195,80,4,-3912,1215,210,4,-3910,1075,80,4,-3950,1075,210,4,-3878,-1195,80,3,-3910,-1075,80,3,0,0,80,3,-3790,-1283,80,3,-3670,-1315,80,3,3670,-1315,80,3,3790,-1283,80,3,3878,-1195,80,3,3910,-1075,80,3,3910,1075,80,3,3878,1195,80,3,3790,1283,80,3,3670,1315,80,3,-3670,1315,80,3,-3790,1283,80,3,-3878,1195,80,3,-3910,1075,80,3,-2195,-210,70,1,-2195,-280,130,1,2195,-280,130,1,2195,-210,70,1,-2195,-280,340,1,2195,-280,340,1,-2195,-210,410,1,2195,-210,410,1,-2195,210,410,1,2195,210,410,1,-2195,280,340,1,2195,280,340,1,-2195,280,130,1,2195,280,130,1,-2195,210,70,1,2195,210,70,1,-2195,-210,70,4,-2195,210,70,4,-2195,280,130,4,-2195,280,340,4,-2195,210,410,4,-2195,-210,410,4,-2195,-280,340,4,-2195,-280,130,4,2195,210,70,4,2195,-210,70,4,2195,-280,130,4,2195,-280,340,4,2195,-210,410,4,2195,210,410,4,2195,280,340,4,2195,280,130,4,-655,-285,400,4,-655,-285,680,4,655,-285,680,4,655,-285,400,4,-655,285,400,4,655,285,400,4,655,285,680,4,-655,285,680,4,-630,-215,1320,5,-630,-215,1460,5,630,-215,1460,5,630,-215,1320,5,-630,215,1320,5,630,215,1320,5,630,215,1460,5,-630,215,1460,5,-420,0,625,4,-480,-60,625,4,-480,-60,1495,4,-420,0,1495,4,-540,0,625,4,-540,0,1495,4,-480,60,625,4,-480,60,1495,4,-380,0,1455,2,-430,-87,1455,2,-430,-87,1565,2,-380,0,1565,2,-530,-87,1455,2,-530,-87,1565,2,-580,0,1455,2,-580,0,1565,2,-530,87,1455,2,-530,87,1565,2,-430,87,1455,2,-430,87,1565,2,540,0,625,4,480,-60,625,4,480,-60,1495,4,540,0,1495,4,420,0,625,4,420,0,1495,4,480,60,625,4,480,60,1495,4,580,0,1455,2,530,-87,1455,2,530,-87,1565,2,580,0,1565,2,430,-87,1455,2,430,-87,1565,2,380,0,1455,2,380,0,1565,2,430,87,1455,2,430,87,1565,2,530,87,1455,2,530,87,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249],far:96},tunnel:{w:.872,h:.926,r:.054,v:[0,0,0,0,-4320,-4090,0,0,-4253,-4340,0,0,-4070,-4523,0,0,-3820,-4590,0,0,3820,-4590,0,0,4070,-4523,0,0,4253,-4340,0,0,4320,-4090,0,0,4320,4090,0,0,4253,4340,0,0,4070,4523,0,0,3820,4590,0,0,-3820,4590,0,0,-4070,4523,0,0,-4253,4340,0,0,-4320,4090,0,0,-4320,-4090,0,2,-4360,-4090,30,2,-4288,-4360,30,2,-4253,-4340,0,2,-4090,-4558,30,2,-4070,-4523,0,2,-3820,-4630,30,2,-3820,-4590,0,2,3820,-4630,30,2,3820,-4590,0,2,4090,-4558,30,2,4070,-4523,0,2,4288,-4360,30,2,4253,-4340,0,2,4360,-4090,30,2,4320,-4090,0,2,4360,4090,30,2,4320,4090,0,2,4288,4360,30,2,4253,4340,0,2,4090,4558,30,2,4070,4523,0,2,3820,4630,30,2,3820,4590,0,2,-3820,4630,30,2,-3820,4590,0,2,-4090,4558,30,2,-4070,4523,0,2,-4288,4360,30,2,-4253,4340,0,2,-4360,4090,30,2,-4320,4090,0,2,-4360,-4090,180,2,-4288,-4360,180,2,-4090,-4558,180,2,-3820,-4630,180,2,3820,-4630,180,2,4090,-4558,180,2,4288,-4360,180,2,4360,-4090,180,2,4360,4090,180,2,4288,4360,180,2,4090,4558,180,2,3820,4630,180,2,-3820,4630,180,2,-4090,4558,180,2,-4288,4360,180,2,-4360,4090,180,2,-4330,-4090,210,2,-4262,-4345,210,2,-4075,-4532,210,2,-3820,-4600,210,2,3820,-4600,210,2,4075,-4532,210,2,4262,-4345,210,2,4330,-4090,210,2,4330,4090,210,2,4262,4345,210,2,4075,4532,210,2,3820,4600,210,2,-3820,4600,210,2,-4075,4532,210,2,-4262,4345,210,2,-4330,4090,210,2,-4330,-4090,210,1,-4220,-4090,210,1,-4166,-4290,210,1,-4262,-4345,210,1,-4020,-4436,210,1,-4075,-4532,210,1,-3820,-4490,210,1,-3820,-4600,210,1,3820,-4490,210,1,3820,-4600,210,1,4020,-4436,210,1,4075,-4532,210,1,4166,-4290,210,1,4262,-4345,210,1,4220,-4090,210,1,4330,-4090,210,1,4220,4090,210,1,4330,4090,210,1,4166,4290,210,1,4262,4345,210,1,4020,4436,210,1,4075,4532,210,1,3820,4490,210,1,3820,4600,210,1,-3820,4490,210,1,-3820,4600,210,1,-4020,4436,210,1,-4075,4532,210,1,-4166,4290,210,1,-4262,4345,210,1,-4220,4090,210,1,-4330,4090,210,1,-4220,-4090,210,4,-4180,-4090,80,4,-4132,-4270,80,4,-4166,-4290,210,4,-4e3,-4402,80,4,-4020,-4436,210,4,-3820,-4450,80,4,-3820,-4490,210,4,3820,-4450,80,4,3820,-4490,210,4,4e3,-4402,80,4,4020,-4436,210,4,4132,-4270,80,4,4166,-4290,210,4,4180,-4090,80,4,4220,-4090,210,4,4180,4090,80,4,4220,4090,210,4,4132,4270,80,4,4166,4290,210,4,4e3,4402,80,4,4020,4436,210,4,3820,4450,80,4,3820,4490,210,4,-3820,4450,80,4,-3820,4490,210,4,-4e3,4402,80,4,-4020,4436,210,4,-4132,4270,80,4,-4166,4290,210,4,-4180,4090,80,4,-4220,4090,210,4,-4132,-4270,80,3,-4180,-4090,80,3,0,0,80,3,-4e3,-4402,80,3,-3820,-4450,80,3,3820,-4450,80,3,4e3,-4402,80,3,4132,-4270,80,3,4180,-4090,80,3,4180,4090,80,3,4132,4270,80,3,4e3,4402,80,3,3820,4450,80,3,-3820,4450,80,3,-4e3,4402,80,3,-4132,4270,80,3,-4180,4090,80,3,-2341,-2294,70,1,-2341,-2363,130,1,2341,-2363,130,1,2341,-2294,70,1,-2341,-2363,340,1,2341,-2363,340,1,-2341,-2294,410,1,2341,-2294,410,1,-2341,-1874,410,1,2341,-1874,410,1,-2341,-1804,340,1,2341,-1804,340,1,-2341,-1804,130,1,2341,-1804,130,1,-2341,-1874,70,1,2341,-1874,70,1,-2341,-2294,70,4,-2341,-1874,70,4,-2341,-1804,130,4,-2341,-1804,340,4,-2341,-1874,410,4,-2341,-2294,410,4,-2341,-2363,340,4,-2341,-2363,130,4,2341,-1874,70,4,2341,-2294,70,4,2341,-2363,130,4,2341,-2363,340,4,2341,-2294,410,4,2341,-1874,410,4,2341,-1804,340,4,2341,-1804,130,4,-655,-2368,400,4,-655,-2368,680,4,655,-2368,680,4,655,-2368,400,4,-655,-1798,400,4,655,-1798,400,4,655,-1798,680,4,-655,-1798,680,4,-630,-2298,1320,5,-630,-2298,1460,5,630,-2298,1460,5,630,-2298,1320,5,-630,-1868,1320,5,630,-1868,1320,5,630,-1868,1460,5,-630,-1868,1460,5,-420,-2084,625,4,-480,-2144,625,4,-480,-2144,1495,4,-420,-2084,1495,4,-540,-2084,625,4,-540,-2084,1495,4,-480,-2024,625,4,-480,-2024,1495,4,-380,-2084,1455,2,-430,-2170,1455,2,-430,-2170,1565,2,-380,-2084,1565,2,-530,-2170,1455,2,-530,-2170,1565,2,-580,-2084,1455,2,-580,-2084,1565,2,-530,-1997,1455,2,-530,-1997,1565,2,-430,-1997,1455,2,-430,-1997,1565,2,540,-2084,625,4,480,-2144,625,4,480,-2144,1495,4,540,-2084,1495,4,420,-2084,625,4,420,-2084,1495,4,480,-2024,625,4,480,-2024,1495,4,580,-2084,1455,2,530,-2170,1455,2,530,-2170,1565,2,580,-2084,1565,2,430,-2170,1455,2,430,-2170,1565,2,380,-2084,1455,2,380,-2084,1565,2,430,-1997,1455,2,430,-1997,1565,2,530,-1997,1455,2,530,-1997,1565,2,-2341,1874,70,1,-2341,1804,130,1,2341,1804,130,1,2341,1874,70,1,-2341,1804,340,1,2341,1804,340,1,-2341,1874,410,1,2341,1874,410,1,-2341,2294,410,1,2341,2294,410,1,-2341,2363,340,1,2341,2363,340,1,-2341,2363,130,1,2341,2363,130,1,-2341,2294,70,1,2341,2294,70,1,-2341,1874,70,4,-2341,2294,70,4,-2341,2363,130,4,-2341,2363,340,4,-2341,2294,410,4,-2341,1874,410,4,-2341,1804,340,4,-2341,1804,130,4,2341,2294,70,4,2341,1874,70,4,2341,1804,130,4,2341,1804,340,4,2341,1874,410,4,2341,2294,410,4,2341,2363,340,4,2341,2363,130,4,-655,1798,400,4,-655,1798,680,4,655,1798,680,4,655,1798,400,4,-655,2368,400,4,655,2368,400,4,655,2368,680,4,-655,2368,680,4,-630,1868,1320,5,-630,1868,1460,5,630,1868,1460,5,630,1868,1320,5,-630,2298,1320,5,630,2298,1320,5,630,2298,1460,5,-630,2298,1460,5,-420,2084,625,4,-480,2024,625,4,-480,2024,1495,4,-420,2084,1495,4,-540,2084,625,4,-540,2084,1495,4,-480,2144,625,4,-480,2144,1495,4,-380,2084,1455,2,-430,1997,1455,2,-430,1997,1565,2,-380,2084,1565,2,-530,1997,1455,2,-530,1997,1565,2,-580,2084,1455,2,-580,2084,1565,2,-530,2170,1455,2,-530,2170,1565,2,-430,2170,1455,2,-430,2170,1565,2,540,2084,625,4,480,2024,625,4,480,2024,1495,4,540,2084,1495,4,420,2084,625,4,420,2084,1495,4,480,2144,625,4,480,2144,1495,4,580,2084,1455,2,530,1997,1455,2,530,1997,1565,2,580,2084,1565,2,430,1997,1455,2,430,1997,1565,2,380,2084,1455,2,380,2084,1565,2,430,2170,1455,2,430,2170,1565,2,530,2170,1455,2,530,2170,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249,250,251,252,250,252,253,251,254,255,251,255,252,254,256,257,254,257,255,256,258,259,256,259,257,258,260,261,258,261,259,260,262,263,260,263,261,262,264,265,262,265,263,264,250,253,264,253,265,266,267,268,268,269,270,270,271,272,272,273,266,266,268,270,270,272,266,274,275,276,276,277,278,278,279,280,280,281,274,274,276,278,278,280,274,282,283,284,282,284,285,286,287,288,286,288,289,282,285,287,282,287,286,285,284,288,285,288,287,284,283,289,284,289,288,283,282,286,283,286,289,290,291,292,290,292,293,294,295,296,294,296,297,290,293,295,290,295,294,293,292,296,293,296,295,292,291,297,292,297,296,291,290,294,291,294,297,298,299,300,298,300,301,299,302,303,299,303,300,302,304,305,302,305,303,304,298,301,304,301,305,306,307,308,306,308,309,307,310,311,307,311,308,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,306,309,316,309,317,317,309,308,308,311,313,313,315,317,308,313,317,318,319,320,318,320,321,319,322,323,319,323,320,322,324,325,322,325,323,324,318,321,324,321,325,326,327,328,326,328,329,327,330,331,327,331,328,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,326,329,336,329,337,337,329,328,328,331,333,333,335,337,328,333,337],far:96},direction:{w:2.815,h:.864,r:.064,v:[0,0,0,0,-14035,-3680,0,0,-13955,-3980,0,0,-13735,-4200,0,0,-13435,-4280,0,0,13435,-4280,0,0,13735,-4200,0,0,13955,-3980,0,0,14035,-3680,0,0,14035,3680,0,0,13955,3980,0,0,13735,4200,0,0,13435,4280,0,0,-13435,4280,0,0,-13735,4200,0,0,-13955,3980,0,0,-14035,3680,0,0,-14035,-3680,0,2,-14075,-3680,30,2,-13989,-4e3,30,2,-13955,-3980,0,2,-13755,-4234,30,2,-13735,-4200,0,2,-13435,-4320,30,2,-13435,-4280,0,2,13435,-4320,30,2,13435,-4280,0,2,13755,-4234,30,2,13735,-4200,0,2,13989,-4e3,30,2,13955,-3980,0,2,14075,-3680,30,2,14035,-3680,0,2,14075,3680,30,2,14035,3680,0,2,13989,4e3,30,2,13955,3980,0,2,13755,4234,30,2,13735,4200,0,2,13435,4320,30,2,13435,4280,0,2,-13435,4320,30,2,-13435,4280,0,2,-13755,4234,30,2,-13735,4200,0,2,-13989,4e3,30,2,-13955,3980,0,2,-14075,3680,30,2,-14035,3680,0,2,-14075,-3680,180,2,-13989,-4e3,180,2,-13755,-4234,180,2,-13435,-4320,180,2,13435,-4320,180,2,13755,-4234,180,2,13989,-4e3,180,2,14075,-3680,180,2,14075,3680,180,2,13989,4e3,180,2,13755,4234,180,2,13435,4320,180,2,-13435,4320,180,2,-13755,4234,180,2,-13989,4e3,180,2,-14075,3680,180,2,-14045,-3680,210,2,-13963,-3985,210,2,-13740,-4208,210,2,-13435,-4290,210,2,13435,-4290,210,2,13740,-4208,210,2,13963,-3985,210,2,14045,-3680,210,2,14045,3680,210,2,13963,3985,210,2,13740,4208,210,2,13435,4290,210,2,-13435,4290,210,2,-13740,4208,210,2,-13963,3985,210,2,-14045,3680,210,2,-14045,-3680,210,1,-13935,-3680,210,1,-13868,-3930,210,1,-13963,-3985,210,1,-13685,-4113,210,1,-13740,-4208,210,1,-13435,-4180,210,1,-13435,-4290,210,1,13435,-4180,210,1,13435,-4290,210,1,13685,-4113,210,1,13740,-4208,210,1,13868,-3930,210,1,13963,-3985,210,1,13935,-3680,210,1,14045,-3680,210,1,13935,3680,210,1,14045,3680,210,1,13868,3930,210,1,13963,3985,210,1,13685,4113,210,1,13740,4208,210,1,13435,4180,210,1,13435,4290,210,1,-13435,4180,210,1,-13435,4290,210,1,-13685,4113,210,1,-13740,4208,210,1,-13868,3930,210,1,-13963,3985,210,1,-13935,3680,210,1,-14045,3680,210,1,-13935,-3680,210,4,-13895,-3680,80,4,-13833,-3910,80,4,-13868,-3930,210,4,-13665,-4078,80,4,-13685,-4113,210,4,-13435,-4140,80,4,-13435,-4180,210,4,13435,-4140,80,4,13435,-4180,210,4,13665,-4078,80,4,13685,-4113,210,4,13833,-3910,80,4,13868,-3930,210,4,13895,-3680,80,4,13935,-3680,210,4,13895,3680,80,4,13935,3680,210,4,13833,3910,80,4,13868,3930,210,4,13665,4078,80,4,13685,4113,210,4,13435,4140,80,4,13435,4180,210,4,-13435,4140,80,4,-13435,4180,210,4,-13665,4078,80,4,-13685,4113,210,4,-13833,3910,80,4,-13868,3930,210,4,-13895,3680,80,4,-13935,3680,210,4,-13833,-3910,80,3,-13895,-3680,80,3,0,0,80,3,-13665,-4078,80,3,-13435,-4140,80,3,13435,-4140,80,3,13665,-4078,80,3,13833,-3910,80,3,13895,-3680,80,3,13895,3680,80,3,13833,3910,80,3,13665,4078,80,3,13435,4140,80,3,-13435,4140,80,3,-13665,4078,80,3,-13833,3910,80,3,-13895,3680,80,3,-12875,-2154,70,1,-12875,-2224,130,1,-4725,-2224,130,1,-4725,-2154,70,1,-12875,-2224,340,1,-4725,-2224,340,1,-12875,-2154,410,1,-4725,-2154,410,1,-12875,-1734,410,1,-4725,-1734,410,1,-12875,-1664,340,1,-4725,-1664,340,1,-12875,-1664,130,1,-4725,-1664,130,1,-12875,-1734,70,1,-4725,-1734,70,1,-12875,-2154,70,4,-12875,-1734,70,4,-12875,-1664,130,4,-12875,-1664,340,4,-12875,-1734,410,4,-12875,-2154,410,4,-12875,-2224,340,4,-12875,-2224,130,4,-4725,-1734,70,4,-4725,-2154,70,4,-4725,-2224,130,4,-4725,-2224,340,4,-4725,-2154,410,4,-4725,-1734,410,4,-4725,-1664,340,4,-4725,-1664,130,4,-9455,-2229,400,4,-9455,-2229,680,4,-8145,-2229,680,4,-8145,-2229,400,4,-9455,-1659,400,4,-8145,-1659,400,4,-8145,-1659,680,4,-9455,-1659,680,4,-9430,-2159,1320,5,-9430,-2159,1460,5,-8170,-2159,1460,5,-8170,-2159,1320,5,-9430,-1729,1320,5,-8170,-1729,1320,5,-8170,-1729,1460,5,-9430,-1729,1460,5,-9220,-1944,625,4,-9280,-2004,625,4,-9280,-2004,1495,4,-9220,-1944,1495,4,-9340,-1944,625,4,-9340,-1944,1495,4,-9280,-1884,625,4,-9280,-1884,1495,4,-9180,-1944,1455,2,-9230,-2031,1455,2,-9230,-2031,1565,2,-9180,-1944,1565,2,-9330,-2031,1455,2,-9330,-2031,1565,2,-9380,-1944,1455,2,-9380,-1944,1565,2,-9330,-1857,1455,2,-9330,-1857,1565,2,-9230,-1857,1455,2,-9230,-1857,1565,2,-8260,-1944,625,4,-8320,-2004,625,4,-8320,-2004,1495,4,-8260,-1944,1495,4,-8380,-1944,625,4,-8380,-1944,1495,4,-8320,-1884,625,4,-8320,-1884,1495,4,-8220,-1944,1455,2,-8270,-2031,1455,2,-8270,-2031,1565,2,-8220,-1944,1565,2,-8370,-2031,1455,2,-8370,-2031,1565,2,-8420,-1944,1455,2,-8420,-1944,1565,2,-8370,-1857,1455,2,-8370,-1857,1565,2,-8270,-1857,1455,2,-8270,-1857,1565,2,4725,-2154,70,1,4725,-2224,130,1,12875,-2224,130,1,12875,-2154,70,1,4725,-2224,340,1,12875,-2224,340,1,4725,-2154,410,1,12875,-2154,410,1,4725,-1734,410,1,12875,-1734,410,1,4725,-1664,340,1,12875,-1664,340,1,4725,-1664,130,1,12875,-1664,130,1,4725,-1734,70,1,12875,-1734,70,1,4725,-2154,70,4,4725,-1734,70,4,4725,-1664,130,4,4725,-1664,340,4,4725,-1734,410,4,4725,-2154,410,4,4725,-2224,340,4,4725,-2224,130,4,12875,-1734,70,4,12875,-2154,70,4,12875,-2224,130,4,12875,-2224,340,4,12875,-2154,410,4,12875,-1734,410,4,12875,-1664,340,4,12875,-1664,130,4,8145,-2229,400,4,8145,-2229,680,4,9455,-2229,680,4,9455,-2229,400,4,8145,-1659,400,4,9455,-1659,400,4,9455,-1659,680,4,8145,-1659,680,4,8170,-2159,1320,5,8170,-2159,1460,5,9430,-2159,1460,5,9430,-2159,1320,5,8170,-1729,1320,5,9430,-1729,1320,5,9430,-1729,1460,5,8170,-1729,1460,5,8380,-1944,625,4,8320,-2004,625,4,8320,-2004,1495,4,8380,-1944,1495,4,8260,-1944,625,4,8260,-1944,1495,4,8320,-1884,625,4,8320,-1884,1495,4,8420,-1944,1455,2,8370,-2031,1455,2,8370,-2031,1565,2,8420,-1944,1565,2,8270,-2031,1455,2,8270,-2031,1565,2,8220,-1944,1455,2,8220,-1944,1565,2,8270,-1857,1455,2,8270,-1857,1565,2,8370,-1857,1455,2,8370,-1857,1565,2,9340,-1944,625,4,9280,-2004,625,4,9280,-2004,1495,4,9340,-1944,1495,4,9220,-1944,625,4,9220,-1944,1495,4,9280,-1884,625,4,9280,-1884,1495,4,9380,-1944,1455,2,9330,-2031,1455,2,9330,-2031,1565,2,9380,-1944,1565,2,9230,-2031,1455,2,9230,-2031,1565,2,9180,-1944,1455,2,9180,-1944,1565,2,9230,-1857,1455,2,9230,-1857,1565,2,9330,-1857,1455,2,9330,-1857,1565,2,-12875,1734,70,1,-12875,1664,130,1,-4725,1664,130,1,-4725,1734,70,1,-12875,1664,340,1,-4725,1664,340,1,-12875,1734,410,1,-4725,1734,410,1,-12875,2154,410,1,-4725,2154,410,1,-12875,2224,340,1,-4725,2224,340,1,-12875,2224,130,1,-4725,2224,130,1,-12875,2154,70,1,-4725,2154,70,1,-12875,1734,70,4,-12875,2154,70,4,-12875,2224,130,4,-12875,2224,340,4,-12875,2154,410,4,-12875,1734,410,4,-12875,1664,340,4,-12875,1664,130,4,-4725,2154,70,4,-4725,1734,70,4,-4725,1664,130,4,-4725,1664,340,4,-4725,1734,410,4,-4725,2154,410,4,-4725,2224,340,4,-4725,2224,130,4,-9455,1659,400,4,-9455,1659,680,4,-8145,1659,680,4,-8145,1659,400,4,-9455,2229,400,4,-8145,2229,400,4,-8145,2229,680,4,-9455,2229,680,4,-9430,1729,1320,5,-9430,1729,1460,5,-8170,1729,1460,5,-8170,1729,1320,5,-9430,2159,1320,5,-8170,2159,1320,5,-8170,2159,1460,5,-9430,2159,1460,5,-9220,1944,625,4,-9280,1884,625,4,-9280,1884,1495,4,-9220,1944,1495,4,-9340,1944,625,4,-9340,1944,1495,4,-9280,2004,625,4,-9280,2004,1495,4,-9180,1944,1455,2,-9230,1857,1455,2,-9230,1857,1565,2,-9180,1944,1565,2,-9330,1857,1455,2,-9330,1857,1565,2,-9380,1944,1455,2,-9380,1944,1565,2,-9330,2031,1455,2,-9330,2031,1565,2,-9230,2031,1455,2,-9230,2031,1565,2,-8260,1944,625,4,-8320,1884,625,4,-8320,1884,1495,4,-8260,1944,1495,4,-8380,1944,625,4,-8380,1944,1495,4,-8320,2004,625,4,-8320,2004,1495,4,-8220,1944,1455,2,-8270,1857,1455,2,-8270,1857,1565,2,-8220,1944,1565,2,-8370,1857,1455,2,-8370,1857,1565,2,-8420,1944,1455,2,-8420,1944,1565,2,-8370,2031,1455,2,-8370,2031,1565,2,-8270,2031,1455,2,-8270,2031,1565,2,4725,1734,70,1,4725,1664,130,1,12875,1664,130,1,12875,1734,70,1,4725,1664,340,1,12875,1664,340,1,4725,1734,410,1,12875,1734,410,1,4725,2154,410,1,12875,2154,410,1,4725,2224,340,1,12875,2224,340,1,4725,2224,130,1,12875,2224,130,1,4725,2154,70,1,12875,2154,70,1,4725,1734,70,4,4725,2154,70,4,4725,2224,130,4,4725,2224,340,4,4725,2154,410,4,4725,1734,410,4,4725,1664,340,4,4725,1664,130,4,12875,2154,70,4,12875,1734,70,4,12875,1664,130,4,12875,1664,340,4,12875,1734,410,4,12875,2154,410,4,12875,2224,340,4,12875,2224,130,4,8145,1659,400,4,8145,1659,680,4,9455,1659,680,4,9455,1659,400,4,8145,2229,400,4,9455,2229,400,4,9455,2229,680,4,8145,2229,680,4,8170,1729,1320,5,8170,1729,1460,5,9430,1729,1460,5,9430,1729,1320,5,8170,2159,1320,5,9430,2159,1320,5,9430,2159,1460,5,8170,2159,1460,5,8380,1944,625,4,8320,1884,625,4,8320,1884,1495,4,8380,1944,1495,4,8260,1944,625,4,8260,1944,1495,4,8320,2004,625,4,8320,2004,1495,4,8420,1944,1455,2,8370,1857,1455,2,8370,1857,1565,2,8420,1944,1565,2,8270,1857,1455,2,8270,1857,1565,2,8220,1944,1455,2,8220,1944,1565,2,8270,2031,1455,2,8270,2031,1565,2,8370,2031,1455,2,8370,2031,1565,2,9340,1944,625,4,9280,1884,625,4,9280,1884,1495,4,9340,1944,1495,4,9220,1944,625,4,9220,1944,1495,4,9280,2004,625,4,9280,2004,1495,4,9380,1944,1455,2,9330,1857,1455,2,9330,1857,1565,2,9380,1944,1565,2,9230,1857,1455,2,9230,1857,1565,2,9180,1944,1455,2,9180,1944,1565,2,9230,2031,1455,2,9230,2031,1565,2,9330,2031,1455,2,9330,2031,1565,2],i:[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,145,146,147,148,145,147,149,148,147,150,149,147,151,150,147,152,151,147,153,152,147,154,153,147,155,154,147,156,155,147,157,156,147,158,157,147,159,158,147,160,159,147,161,160,147,146,161,147,17,18,19,17,19,20,20,19,21,20,21,22,22,21,23,22,23,24,24,23,25,24,25,26,26,25,27,26,27,28,28,27,29,28,29,30,30,29,31,30,31,32,32,31,33,32,33,34,34,33,35,34,35,36,36,35,37,36,37,38,38,37,39,38,39,40,40,39,41,40,41,42,42,41,43,42,43,44,44,43,45,44,45,46,46,45,47,46,47,48,48,47,18,48,18,17,18,49,50,18,50,19,19,50,51,19,51,21,21,51,52,21,52,23,23,52,53,23,53,25,25,53,54,25,54,27,27,54,55,27,55,29,29,55,56,29,56,31,31,56,57,31,57,33,33,57,58,33,58,35,35,58,59,35,59,37,37,59,60,37,60,39,39,60,61,39,61,41,41,61,62,41,62,43,43,62,63,43,63,45,45,63,64,45,64,47,47,64,49,47,49,18,49,65,66,49,66,50,50,66,67,50,67,51,51,67,68,51,68,52,52,68,69,52,69,53,53,69,70,53,70,54,54,70,71,54,71,55,55,71,72,55,72,56,56,72,73,56,73,57,57,73,74,57,74,58,58,74,75,58,75,59,59,75,76,59,76,60,60,76,77,60,77,61,61,77,78,61,78,62,62,78,79,62,79,63,63,79,80,63,80,64,64,80,65,64,65,49,81,82,83,81,83,84,84,83,85,84,85,86,86,85,87,86,87,88,88,87,89,88,89,90,90,89,91,90,91,92,92,91,93,92,93,94,94,93,95,94,95,96,96,95,97,96,97,98,98,97,99,98,99,100,100,99,101,100,101,102,102,101,103,102,103,104,104,103,105,104,105,106,106,105,107,106,107,108,108,107,109,108,109,110,110,109,111,110,111,112,112,111,82,112,82,81,113,114,115,113,115,116,116,115,117,116,117,118,118,117,119,118,119,120,120,119,121,120,121,122,122,121,123,122,123,124,124,123,125,124,125,126,126,125,127,126,127,128,128,127,129,128,129,130,130,129,131,130,131,132,132,131,133,132,133,134,134,133,135,134,135,136,136,135,137,136,137,138,138,137,139,138,139,140,140,139,141,140,141,142,142,141,143,142,143,144,144,143,114,144,114,113,162,163,164,162,164,165,163,166,167,163,167,164,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,162,165,176,165,177,178,179,180,180,181,182,182,183,184,184,185,178,178,180,182,182,184,178,186,187,188,188,189,190,190,191,192,192,193,186,186,188,190,190,192,186,194,195,196,194,196,197,198,199,200,198,200,201,194,197,199,194,199,198,197,196,200,197,200,199,196,195,201,196,201,200,195,194,198,195,198,201,202,203,204,202,204,205,206,207,208,206,208,209,202,205,207,202,207,206,205,204,208,205,208,207,204,203,209,204,209,208,203,202,206,203,206,209,210,211,212,210,212,213,211,214,215,211,215,212,214,216,217,214,217,215,216,210,213,216,213,217,218,219,220,218,220,221,219,222,223,219,223,220,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,218,221,228,221,229,229,221,220,220,223,225,225,227,229,220,225,229,230,231,232,230,232,233,231,234,235,231,235,232,234,236,237,234,237,235,236,230,233,236,233,237,238,239,240,238,240,241,239,242,243,239,243,240,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,238,241,248,241,249,249,241,240,240,243,245,245,247,249,240,245,249,250,251,252,250,252,253,251,254,255,251,255,252,254,256,257,254,257,255,256,258,259,256,259,257,258,260,261,258,261,259,260,262,263,260,263,261,262,264,265,262,265,263,264,250,253,264,253,265,266,267,268,268,269,270,270,271,272,272,273,266,266,268,270,270,272,266,274,275,276,276,277,278,278,279,280,280,281,274,274,276,278,278,280,274,282,283,284,282,284,285,286,287,288,286,288,289,282,285,287,282,287,286,285,284,288,285,288,287,284,283,289,284,289,288,283,282,286,283,286,289,290,291,292,290,292,293,294,295,296,294,296,297,290,293,295,290,295,294,293,292,296,293,296,295,292,291,297,292,297,296,291,290,294,291,294,297,298,299,300,298,300,301,299,302,303,299,303,300,302,304,305,302,305,303,304,298,301,304,301,305,306,307,308,306,308,309,307,310,311,307,311,308,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,306,309,316,309,317,317,309,308,308,311,313,313,315,317,308,313,317,318,319,320,318,320,321,319,322,323,319,323,320,322,324,325,322,325,323,324,318,321,324,321,325,326,327,328,326,328,329,327,330,331,327,331,328,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,326,329,336,329,337,337,329,328,328,331,333,333,335,337,328,333,337,338,339,340,338,340,341,339,342,343,339,343,340,342,344,345,342,345,343,344,346,347,344,347,345,346,348,349,346,349,347,348,350,351,348,351,349,350,352,353,350,353,351,352,338,341,352,341,353,354,355,356,356,357,358,358,359,360,360,361,354,354,356,358,358,360,354,362,363,364,364,365,366,366,367,368,368,369,362,362,364,366,366,368,362,370,371,372,370,372,373,374,375,376,374,376,377,370,373,375,370,375,374,373,372,376,373,376,375,372,371,377,372,377,376,371,370,374,371,374,377,378,379,380,378,380,381,382,383,384,382,384,385,378,381,383,378,383,382,381,380,384,381,384,383,380,379,385,380,385,384,379,378,382,379,382,385,386,387,388,386,388,389,387,390,391,387,391,388,390,392,393,390,393,391,392,386,389,392,389,393,394,395,396,394,396,397,395,398,399,395,399,396,398,400,401,398,401,399,400,402,403,400,403,401,402,404,405,402,405,403,404,394,397,404,397,405,405,397,396,396,399,401,401,403,405,396,401,405,406,407,408,406,408,409,407,410,411,407,411,408,410,412,413,410,413,411,412,406,409,412,409,413,414,415,416,414,416,417,415,418,419,415,419,416,418,420,421,418,421,419,420,422,423,420,423,421,422,424,425,422,425,423,424,414,417,424,417,425,425,417,416,416,419,421,421,423,425,416,421,425,426,427,428,426,428,429,427,430,431,427,431,428,430,432,433,430,433,431,432,434,435,432,435,433,434,436,437,434,437,435,436,438,439,436,439,437,438,440,441,438,441,439,440,426,429,440,429,441,442,443,444,444,445,446,446,447,448,448,449,442,442,444,446,446,448,442,450,451,452,452,453,454,454,455,456,456,457,450,450,452,454,454,456,450,458,459,460,458,460,461,462,463,464,462,464,465,458,461,463,458,463,462,461,460,464,461,464,463,460,459,465,460,465,464,459,458,462,459,462,465,466,467,468,466,468,469,470,471,472,470,472,473,466,469,471,466,471,470,469,468,472,469,472,471,468,467,473,468,473,472,467,466,470,467,470,473,474,475,476,474,476,477,475,478,479,475,479,476,478,480,481,478,481,479,480,474,477,480,477,481,482,483,484,482,484,485,483,486,487,483,487,484,486,488,489,486,489,487,488,490,491,488,491,489,490,492,493,490,493,491,492,482,485,492,485,493,493,485,484,484,487,489,489,491,493,484,489,493,494,495,496,494,496,497,495,498,499,495,499,496,498,500,501,498,501,499,500,494,497,500,497,501,502,503,504,502,504,505,503,506,507,503,507,504,506,508,509,506,509,507,508,510,511,508,511,509,510,512,513,510,513,511,512,502,505,512,505,513,513,505,504,504,507,509,509,511,513,504,509,513],far:96},post:{w:.07,h:1,r:0,v:[350,-1e4,1e3,1,283,-1e4,1206,1,283,0,1206,1,350,0,1e3,1,108,-1e4,1333,1,108,0,1333,1,-108,-1e4,1333,1,-108,0,1333,1,-283,-1e4,1206,1,-283,0,1206,1,-350,-1e4,1e3,1,-350,0,1e3,1,-283,-1e4,794,1,-283,0,794,1,-108,-1e4,667,1,-108,0,667,1,108,-1e4,667,1,108,0,667,1,283,-1e4,794,1,283,0,794,1,370,-180,1e3,6,262,-180,1262,6,262,0,1262,6,370,0,1e3,6,0,-180,1370,6,0,0,1370,6,-262,-180,1262,6,-262,0,1262,6,-370,-180,1e3,6,-370,0,1e3,6,-262,-180,738,6,-262,0,738,6,0,-180,630,6,0,0,630,6,262,-180,738,6,262,0,738,6,380,-10,1e3,2,269,-10,1269,2,269,50,1269,2,380,50,1e3,2,0,-10,1380,2,0,50,1380,2,-269,-10,1269,2,-269,50,1269,2,-380,-10,1e3,2,-380,50,1e3,2,-269,-10,731,2,-269,50,731,2,0,-10,620,2,0,50,620,2,269,-10,731,2,269,50,731,2],i:[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,0,3,18,3,19,19,3,2,2,5,7,7,9,11,11,13,15,15,17,19,19,2,7,7,11,15,7,15,19,20,21,22,20,22,23,21,24,25,21,25,22,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,32,33,30,33,31,32,34,35,32,35,33,34,20,23,34,23,35,20,34,32,32,30,28,28,26,24,24,21,20,20,32,28,28,24,20,36,37,38,36,38,39,37,40,41,37,41,38,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,36,39,50,39,51,51,39,38,38,41,43,43,45,47,47,49,51,51,38,43,43,47,51],far:84},base:{w:.122,h:.169,r:0,v:[580,-670,1e3,3,469,-670,1341,3,469,1230,1341,3,580,1230,1e3,3,179,-670,1552,3,179,1230,1552,3,-179,-670,1552,3,-179,1230,1552,3,-469,-670,1341,3,-469,1230,1341,3,-580,-670,1e3,3,-580,1230,1e3,3,-469,-670,659,3,-469,1230,659,3,-179,-670,448,3,-179,1230,448,3,179,-670,448,3,179,1230,448,3,469,-670,659,3,469,1230,659,3,610,1215,1e3,2,431,1215,1431,2,431,1405,1431,2,610,1405,1e3,2,0,1215,1610,2,0,1405,1610,2,-431,1215,1431,2,-431,1405,1431,2,-610,1215,1e3,2,-610,1405,1e3,2,-431,1215,569,2,-431,1405,569,2,0,1215,390,2,0,1405,390,2,431,1215,569,2,431,1405,569,2,440,1390,1e3,4,311,1390,1311,4,311,1690,1311,4,440,1690,1e3,4,0,1390,1440,4,0,1690,1440,4,-311,1390,1311,4,-311,1690,1311,4,-440,1390,1e3,4,-440,1690,1e3,4,-311,1390,689,4,-311,1690,689,4,0,1390,560,4,0,1690,560,4,311,1390,689,4,311,1690,689,4,110,670,295,5,55,575,295,5,55,575,1705,5,110,670,1705,5,-55,575,295,5,-55,575,1705,5,-110,670,295,5,-110,670,1705,5,-55,765,295,5,-55,765,1705,5,55,765,295,5,55,765,1705,5],i:[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,0,3,18,3,19,20,21,22,20,22,23,21,24,25,21,25,22,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,32,33,30,33,31,32,34,35,32,35,33,34,20,23,34,23,35,20,34,32,32,30,28,28,26,24,24,21,20,20,32,28,28,24,20,35,23,22,22,25,27,27,29,31,31,33,35,35,22,27,27,31,35,36,37,38,36,38,39,37,40,41,37,41,38,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,36,39,50,39,51,51,39,38,38,41,43,43,45,47,47,49,51,51,38,43,43,47,51,52,53,54,52,54,55,53,56,57,53,57,54,56,58,59,56,59,57,58,60,61,58,61,59,60,62,63,60,63,61,62,52,55,62,55,63,52,62,60,60,58,56,56,53,52,60,56,52,63,55,54,54,57,59,59,61,63,54,59,63],far:0}};var J5=new $5.Vector3,m2=new Map;function Fn(e){if(m2.has(e))return m2.get(e);let{v:t,i:n,w:r,h:i,far:a}=ve[e],o=[];for(let l=0;l<t.length;l+=4){let c=t[l]*1e-4,h=t[l+1]*1e-4,f=t[l+2]*1e-4,d=t[l+3];o.push({x:c,y:h,z:f,u:.5+c/r,t:.5+h/i,tone:[c,h,d]})}let s={vertices:o,main:n.slice(0,a),detail:n.slice(a)};return m2.set(e,s),s}function t3(e,t){let{d:n,x:r,yaw:i,boards:a,h:o}=t,s=D(n,r),l=Math.cos(i),c=Math.sin(i),h=e.detail??=[],f=(v,m,g,p=null,w=1)=>{let{vertices:b,main:u,detail:x}=Fn(v),y=e.pos.length/3,_=0,M=0,T=0,S=0;if(p){let{x:A,y:P,width:C,height:E,pad:k}=L0[p.cell];_=(A+k)/r0,M=1-(P+E-k)/r0,T=(C-2*k)/r0,S=(E-2*k)/r0,p.mirror&&(_+=T,T=-T),(e.planes??=[]).push(e.idx.length,u.length,c,l)}for(let A of b){let P=m+A.x,C=v==="post"&&A.y<-.95?-w:A.y;J5.set(s.x+l*P+c*A.z,s.y+g+C,s.z+c*P-l*A.z),e.vertex(J5,_+A.u*T,M+A.t*S,A.tone)}for(let A=0;A<u.length;A++)e.idx.push(u[A]+y);for(let A=0;A<x.length;A++)h.push(x[A]+y)};for(let v of a)f(v.kind,0,v.h,v);let d=o+(a[0].kind==="warning"?.185:.257);for(let v of a[0].kind==="direction"?[-.88,.88]:[0]){let m=p5(t,v);f("post",v,d,null,d-m+.178),f("base",v,m)}}function e3(e){let t=e.idx.length;if(e.detail)for(let r of e.detail)e.idx.push(r);let n=e.packet();if(n){n.far=t;let r=e.planes,i=n.normal;for(let a=0;a<r.length;a+=4){let o=r[a],s=r[a+1],l=r[a+2],c=r[a+3];for(let h=o;h<o+s;h++){let f=n.index[h],d=n.tone[3*f+2]===0?1:-1;i[f*3]=-d*l,i[f*3+1]=0,i[f*3+2]=d*c}}}return n}var U0=o1.Vector3,rt=[.302,.314,.322],i3=[.071,.068,.064],p2=[.507,.478,.421],Vn=[.137,.148,.157],On=[.291,.253,.207],I0=class{constructor(){h1(this,"pos",[]);h1(this,"idx",[]);h1(this,"uv",[]);h1(this,"tone",[])}vertex(t,n=0,r=0,i=null){let a=this.pos.length/3;return this.pos.push(t.x,t.y,t.z),this.uv.push(n,r),i&&this.tone.push(i[0],i[1],i[2]),a}quad(t,n,r,i,a=!1){a?this.idx.push(i,r,t,r,n,t):this.idx.push(t,n,i,n,r,i)}face(t,n,r,i,a,o=0,s=0){let l=this.vertex(t,o,s,a);this.vertex(n,o,s,a),this.vertex(r,o,s,a),this.vertex(i,o,s,a),this.quad(l,l+1,l+2,l+3)}box(t,n,r,i,a,o,s=0,l=0){let c=Math.cos(a),h=Math.sin(a),f=(x,y,_)=>new U0(t.x+c*x*n*.5+h*_*i*.5,t.y+r*.5*y,t.z+h*x*n*.5-c*_*i*.5),d=f(-1,-1,-1),v=f(1,-1,-1),m=f(1,-1,1),g=f(-1,-1,1),p=f(-1,1,-1),w=f(1,1,-1),b=f(1,1,1),u=f(-1,1,1);this.face(d,v,w,p,o,s,l),this.face(v,m,b,w,o,s,l),this.face(m,g,u,b,o,s,l),this.face(g,d,p,u,o,s,l),this.face(p,w,b,u,o,s,l),this.face(g,m,v,d,o,s,l)}packet(){if(!this.pos.length)return null;let t=new o1.BufferGeometry;t.setAttribute("position",new o1.Float32BufferAttribute(this.pos,3)),t.setAttribute("uv",new o1.Float32BufferAttribute(this.uv,2)),this.tone.length&&t.setAttribute("tone",new o1.Float32BufferAttribute(this.tone,3)),t.setIndex(this.idx),t.computeVertexNormals(),t.computeBoundingSphere();let n=t.boundingSphere;return{position:t.attributes.position.array,normal:t.attributes.normal.array,uv:t.attributes.uv.array,tone:t.attributes.tone?.array,index:t.index.array,center:n.center.toArray(),radius:n.radius}}};function n3(e,t,n,r,i,a){let o=t.length;for(let s=n;s<=r;s+=i)for(let l=0;l<o;l++){let c=e.vertex(a(s,t[l]),t[l],s);l&&s>n&&e.quad(c-o-1,c-o,c,c-1)}}function f0(e,t,n,r,i,a,o,s=0,l=0,c=2){let h=s>.8?1:s===0?-1:0;if(h){let f=e.vertex(D(t,n,r),h*(2048+t),r,o);e.vertex(D(t,i,a),h*(2048+t),a,o),e.vertex(D(t+c,i,a),h*(2048+t+c),a,o),e.vertex(D(t+c,n,r),h*(2048+t+c),r,o),e.quad(f,f+1,f+2,f+3)}else e.face(D(t,n,r),D(t,i,a),D(t+c,i,a),D(t+c,n,r),o,s,l)}function F0(e,t,n,r){let i=t+4*n,a=t+4*r;e.contour.push(i,a+1,i+3,a+1,a+2,i+3)}function ge(e){let t=e.pos.length/3-24;e.contour.push(t,t+1,t+3,t+1,t+2,t+3,t+4,t+5,t+7,t+5,t+6,t+7)}function Bn(e,t,n){let r=e.pos.length/3,i=n*X0,a=G5;for(let o=1;o<a.length;o++){let[s,l]=a[o-1],[c,h]=a[o];f0(e,t,i+n*s,l,i+n*c,h,o===6?[.178,.177,.167]:o===11?[.436,.438,.433]:rt,.89)}if(F0(e,r,1,3),F0(e,r,4,7),F0(e,r,8,10),t%4===0){let o=O(t);e.box(D(t,i+n*.134,.344),.128,.971,.096,o,rt,.31),ge(e),e.box(D(t,i+n*.108,.792),.192,.042,.125,o,rt,.74);for(let s of[.512,.748])e.box(D(t,i-n*.014,s),.022,.031,.039,o,rt,.88);t%12===0&&Q5(e,t,n)}}function Hn(e,t){let n=e.pos.length/3,r=[.337,.243,.164],i=4.675;if(f0(e,t,i-.07,.384,i-.07,.519,r,-1),f0(e,t,i-.07,.519,i-.057,.533,r,-1),f0(e,t,i-.057,.533,i+.059,.533,r,-1),f0(e,t,i+.059,.533,i+.066,.381,r,-1),F0(e,n,0,0),F0(e,n,1,2),t%4===0&&M0(t-2,1)===2){let a=O(t),o=(s,l,c=0)=>D(t+c,i+s,l);e.box(o(.118,.283),.141,.674,.143,a,r,-1),ge(e),e.box(o(.118,.138),.16,.104,.167,a,Vn,.587),e.box(o(.118,.616),.152,.026,.153,a,rt,.88),e.box(o(-.08,.46),.018,.034,.034,a,rt,.7),t%8===0&&(e.box(o(.117,.635,-.089),.091,.191,.025,a,i3,.186),ge(e),e.box(o(.117,.656,-.109),.066,.117,.012,a,[.86,.072,.044],.4,.603),ge(e))}}function Gn(e,t,n){let r=L(n,G,4),i=L(n,j,3),a=L(n,Y);if(!r){let o=e.idx.length;R5(e,n);for(let l=o;l<e.idx.length;l++)e.contour.push(e.idx[l]);for(let l of[-1,1]){let c=M0(n,l);if(!c)continue;let h=e.pos.length/3;c===2?Hn(e,n):Bn(e,n,l),e.rails??=[],e.endNodes??=[],e.endNodes.push(X5(e,n,l,c)),e.rails.push(n,c===2?2:l,h,e.pos.length/3)}if(!i){let l=e.pos.length/3;f0(e,n,4.35,-.061,4.35,.086,p2),f0(e,n,4.35,.086,4.368,.107,p2),f0(e,n,4.368,.107,4.616,.124,p2),f0(e,n,4.616,.124,4.625,-.05,On),F0(e,l,0,0),F0(e,l,1,2)}let s=$0(n);s&&t3(t,s),!a&&!i&&Y5(e,n)}}function Wn(e){let t=new U0,n=new U0,r=new U0,{uv:i,normal:a}=e;for(let o=0;o<i.length;o+=2){let s=i[o],l=i[o+1],c=O(l);D(l-1,s,0,t),D(l+1,s,0,n),n.sub(t),r.set(Math.cos(c),M1(l)-.00234*s,Math.sin(c)),r.cross(n).normalize().toArray(a,o*1.5)}}function xe(e,t){let n=V1(e,t);return Math.abs(t)<=6.25&&L(e,G,4)&&(n.y=Math.min(n.y,D(e,t,-.068).y)),n}function jn(e,t,n){let r=new U0,i=new U0,a=f1.length,o=(1+V/2)*a;for(let s of[-1,1])for(let l of[t,n]){let c=(s<0?0:o)+(l===t?0:o-a),h=f1.map(f=>xe(l,s*f));for(let f=0;f<a;f++){let d=Math.max(0,f-1),v=Math.min(a-1,f+1),m=s*f1[f];r.subVectors(h[v],h[d]).multiplyScalar(s),i.subVectors(xe(l+2,m),xe(l-2,m)),r.cross(i).normalize().toArray(e.normal,3*(c+(s<0?a-1-f:f)))}}}function v2(e){let t=e+V,n=[],r=new I0,i=new I0,a=new I0,o=new I0;r.contour=[],n3(a,[-4.585,-3.96,-3.4,0,3.4,3.96,4.585],e,t,2,(s,l)=>D(s,l,-.00117*l*l));for(let s=e;s<=t;s+=2){let l=L(s,G,3),c=L(s,j),h=c&&K5(c,s)===s,f=l?jt[G.indexOf(l)]:i3,d=l?N(-3,4,Math.min(s-l[0],l[1]-s)):0;for(let v=0;v<7;v++)a.tone.push(h?-1:f[0]*d,f[1]*d,f[2]*d)}for(let s of[-1,1]){let l=f1.slice();s<0&&l.reverse(),n3(i,l.map(c=>s*c),e,t,2,(c,h)=>(i.tone.push(X1(c,h)*3.2258,0,0),xe(c,h)))}for(let s=e;s<t;s+=2)Gn(r,o,s);if(Z0&&e<5296&&t>3688){let s=new I0;v5(s,e,t);let l=s.packet();l&&n.push({name:"stream",packet:g5(l,e,t)})}for(let[s,l]of[[a,"road"],[i,"hill"],[r,"hard"],[o,"sign"]]){let c=l==="sign"?e3(s):l==="hard"?Z5(s):s.packet();l==="road"&&Wn(c),l==="hill"&&jn(c,e,t),c&&n.push({name:l,packet:c})}return n}function g2(e,t,n=v2(e)){let r=new o1.Group;r.name="Strada \u2022 "+e+" m";for(let{name:i,packet:a}of n){let o=new o1.BufferGeometry;for(let l of["position","normal","uv","tone"])a[l]&&o.setAttribute(l,new o1.BufferAttribute(a[l],l==="uv"?2:3));if(i==="hard"&&(o.setAttribute("enamel",new o1.BufferAttribute(new Uint8Array(4*o.attributes.position.count),4,!0)),a.rails&&(r.userData.rails=a.rails,r.userData.endNodes=a.endNodes),r.userData.works=o,r.userData.worksCount=a.far,r.userData.worksFull=a.index.length),a.contour){let l=new a.index.constructor(a.index.length+a.contour.length);l.set(a.index),l.set(a.contour,a.index.length),r.userData.contour=a.contour.length,o.setIndex(new o1.BufferAttribute(l,1)),o.setDrawRange(0,a.index.length)}else o.setIndex(new o1.BufferAttribute(a.index,1));o.boundingSphere=new o1.Sphere(new U0().fromArray(a.center),a.radius);let s=new o1.Mesh(o,t[i]);if(s.name=i,i==="road"&&(r.userData.asphalt=a.position),i==="sign"&&(s.userData.far=a.far,r.userData.panel=s.geometry,r.userData.farCount=a.far),s.userData.own=!0,s.layers.set(i==="road"?1:i==="stream"?4:0),s.renderOrder=i==="road"?-3:i==="hill"?8:0,r.add(s),i==="hill"&&t.bankDepth){let l=new o1.Mesh(o,t.bankDepth);l.name="Near bank depth",l.layers.set(9),l.renderOrder=-5,l.visible=!1,r.userData.bankDepth=l,r.add(l)}}return r}var at=class{constructor(){h1(this,"road",new Map);h1(this,"grove",new Map);h1(this,"soil",new Map);h1(this,"ahead",13);h1(this,"forest",9);h1(this,"rear",7);try{let t=me;if(this.worker=typeof Worker=="function"?new t:null,!this.worker)return;this.worker.onmessage=({data:{kind:n,index:r,data:i}})=>{this.busy=!1,this.contains(n,r)&&!this[n].has(r)&&this[n].set(r,i),this.advance()},this.worker.onerror=()=>{this.worker?.terminate(),this.worker=null}}catch{this.worker=null}}configure(t){let n=Math.min(19,t.road+3),r=Math.min(19,2+Math.ceil((t.forest+14)/V)),i=t.rear+1;(n!==this.ahead||r!==this.forest||i!==this.rear)&&(this.ahead=n,this.forest=r,this.rear=i,this.at=void 0,this.next=[])}contains(t,n){let r=n-this.at;return t==="soil"?Math.abs(r)<=1:r>=-this.rear&&r<=(t==="grove"?this.forest:this.ahead)}warm(t){if(t===this.at)return;this.at=t,this.next=[];let n=(r,i)=>this.next.push({kind:r,index:t+i});for(let r of["road","grove","soil"])for(let i of this[r].keys())this.contains(r,i)||this[r].delete(i);for(let r=0;r<=this.ahead;r++)n("road",r),r<=this.forest&&n("grove",r),r<this.rear&&(n("road",-r-1),n("grove",-r-1)),r===2&&(n("soil",0),n("soil",1),n("soil",-1));this.advance()}advance(){if(!(!this.worker||this.busy))for(;this.next.length;){let t=this.next.shift();if(!this[t.kind].has(t.index)){this.busy=!0,this.worker.postMessage(t);break}}}get(t,n){let r=this[t];return r.has(n)||(t==="soil"?r.set(n,O5(n,i=>f2(this.get("grove",i)))):r.set(n,t==="road"?v2(n*V):ie(n))),r.get(n)}};var R1=F(I(),1);var St=class{constructor(t,n,{budgets:r,ranges:i,first:a,title:o,names:s,water:l=-1,stems:c=!1}){Object.assign(this,{budgets:r,ranges:i,first:a,water:l,stems:c}),this.hulls=t.map(oe),this.streams=r.map(h=>({update:se(),rows:new Uint32Array(h),previous:0,dirty:!1})),this.root=new R1.Group,this.root.name=o,this.layers=t.map((h,f)=>{let d=new R1.InstancedMesh(h,n,r[f]);return d.name=o.split(" ")[0]+" \u2022 "+s[f],d.frustumCulled=!1,d.layers.set(3),d.instanceMatrix.setUsage(R1.DynamicDrawUsage),d.setColorAt(0,new R1.Color),d.instanceColor.setUsage(R1.DynamicDrawUsage),d.count=0,this.root.add(d),d}),this.spans=new WeakMap}populate(t,n,r,i,a,o,s=null){let{budgets:l,ranges:c,first:h,water:f}=this,d=t.density,v=Math.floor(t.last/V);for(let m=0;m<this.layers.length;m++){let g=this.streams[m],p=this.layers[m];g.previous=s?.changed===!1?p.count:0,g.dirty=!1,p.count=0}for(let m=v-1;m<=v+1;m++){let g=t.landscape.get("grove",m),p=this.spans.get(g);if(!p){let u=g.length,x=0;for(let y=0;y<g.length;y+=Q)g[y+19]>=h&&g[y+19]<h+c.length&&(u=Math.min(u,y),x=y+Q);p={first:u,last:x,near:new Uint32Array(Math.max(0,x-u)/Q),count:0},this.spans.set(g,p)}let w=s?s.pad:7.13,b=p.radius-w;if(p.density!==d||b<0||(p.x-n.x)**2+(p.z-n.z)**2>b*b){p.count=0,p.x=n.x,p.z=n.z,p.radius=w+12,p.density=d;for(let u=p.first;u<p.last;u+=Q){let x=g[u+19]-h;if(x<0||x>=c.length)continue;let y=c[x]*d+g[u+3]*1.3+p.radius;(g[u+12]-n.x)**2+(g[u+14]-n.z)**2<=y*y&&(p.near[p.count++]=u)}}for(let u=0;u<p.count;u++){let x=p.near[u],y=g[x+19]-h,_=c[y]*d+g[x+3]*1.3,M=g[x+12]-n.x,T=g[x+14]-n.z;if(M*M+T*T>(_+w)**2)continue;if(s){if(!s.visible(g,x,this.hulls[y],_,this.stems))continue}else if(!o){let z=M*r+T*i;if(z<-9||Math.abs(M*i-T*r)>Math.max(0,z)*a+11.5)continue}let S=this.layers[y],A=S.count;if(A>=l[y])continue;let P=this.streams[y],C=3*x+(m-v+1);if(S.count++,A<P.previous&&P.rows[A]===C)continue;P.rows[A]=C,P.dirty=!0;let E=S.instanceMatrix.array;for(let z=0;z<16;z++)E[A*16+z]=g[x+z];E[A*16+3]=_,E[A*16+7]=0,E[A*16+11]=y===f?1:0;let k=S.instanceColor.array;for(let z=0;z<3;z++)k[A*3+z]=g[x+16+z]}}for(let m=0;m<this.layers.length;m++){let g=this.layers[m],p=this.streams[m];g.visible=g.count!==0,g.count&&p.dirty&&le(g,p.update)}}},ye=class extends St{constructor(t,n){super(t,n,{budgets:[116,60,264,94],ranges:[28,26,15,21],first:27,water:3,title:"Pietra \u2022 slope and scree",names:["Costa","Sasso","Scheggia","Trota"]})}};var _e=F(I(),1);var be=class extends St{constructor(t,n){super(t,qn(n),{first:31,stems:!0,ranges:[23.84,22.72,22.14],budgets:[488,258,184],names:["Nardo","Scaglia","Radice"],title:"Argine \u2022 bank habitats"});for(let r of this.layers)r.renderOrder=1}};function qn(e){return new _e.ShaderMaterial({side:_e.DoubleSide,uniforms:{...e},vertexShader:Qn,fragmentShader:e1+h0+Xn})}var Qn=`
  uniform sampler2D soilMap;
  uniform vec4 soilFrame;
  uniform vec3 playerPos;
  uniform float clock;
  attribute vec4 info;
  varying vec3 P,N,ink;
  varying vec2 type;
  void main(){
    vec3 anchor=instanceMatrix[3].xyz;
    float reach=instanceMatrix[0].w;
    float d=distance(anchor.xz,playerPos.xz);
    float open=1.-smoothstep(.704*reach,reach,d);
    if(open<.012){gl_Position=vec4(3.,3.,3.,1.);return;}
    mat3 m=mat3(instanceMatrix);
    vec3 local=m*position*open;
    vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    vec3 axis=normalize(m[1]);
    // The uv of each leaf holds the socket of that entire shoot. This is
    // why the leaf stays rigid as the bed rises over a hidden shoulder.
    vec3 socket=anchor+(m[0]*uv.x+m[2]*uv.y)*open;
    vec2 sampleAt=(socket.xz*soilFrame.z-soilFrame.xy+.5)*soilFrame.w;
    vec2 hi=textureLod(soilMap,sampleAt,0.).rg;
    float delta=dot(hi,vec2(510.,1.9921875))-64.-socket.y;
    local.y+=clamp(delta-.046,-.23,.23)*open*.87;
    float kind=info.x,hue=info.z;
    float leaf=kind<.5||kind>3.5?1.:0.;
    if(leaf>.5){
      float phase=dot(anchor.xz,vec2(.651,.159));
      float gust=sin(phase+clock*1.35)+.5*sin(anchor.z*.13-clock*2.83);
      float bend=(.0123*gust+.0041*sin(phase*4.92+info.z*2.31+clock*4.49))*info.w*info.w*open;
      local.xz+=bend*vec2(1.,.51);
      // The upper canopy reaches for the sky, including on steep cuts.
      local+=(vec3(0.,1.,0.)-axis)*info.w*open*length(m[1])*.062;
      n.y+=.127;
    }
    vec3 color=mix(vec3(.127,.176,.052),vec3(.316,.387,.149),clamp(hue*1.73,0.,1.));
    color=mix(color,vec3(.457,.361,.178),smoothstep(.47,.834,hue));
    if(kind>3.5)color=mix(vec3(.064,.139,.026),vec3(.312,.412,.12),hue);
    else if(kind>2.5)color=mix(vec3(.146,.115,.086),vec3(.421,.326,.219),hue*hue);
    else if(kind>1.5)color=mix(vec3(.188,.169,.138),vec3(.462,.431,.384),hue);
    else if(kind>.5)color=mix(vec3(.169,.173,.077),vec3(.347,.366,.136),hue);
    ink=color*instanceColor*mix(.313+.719*info.y,info.y,leaf);
    type=vec2(kind,leaf);
    N=n;
    P=anchor+local;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*((anchor-cameraPosition)+local),1.);
  }
`,Xn=`
  varying vec3 P,N,ink;
  varying vec2 type;
  uniform sampler2D schist,chip;
  uniform float damp;
  void main(){
    vec3 n=safeNorm(N);
    vec3 v=safeNorm(cameraPosition-P);
    vec4 ground=groundContact(P);
    vec2 plane=vec2(.869*P.x+.347*P.z+P.y*.63,P.z-.34*P.x+.476*P.y);
    vec4 flakes=texture2D(chip,plane*.766);
    vec4 rock=texture2D(schist,plane*1.28);
    float mica=1.-smoothstep(.015,.294,abs(2.-type.x));
    float lichen=1.-smoothstep(.015,.294,abs(1.-type.x));
    float root=smoothstep(.03,.202,ground.x);
    float leaf=type.y;
    float heel=1.-root;
    float grain=.31*(flakes.b-.49)+.41*(rock.b-.47);
    vec3 c=ink*(1.+grain*(1.654+.491*mica-.841*leaf));
    float tissue=lichen+.493*(1.-leaf-lichen);
    float moss=smoothstep(.383,.712,flakes.a*.51+rock.a*.47+heel*.138);
    c=mix(c,vec3(.243,.279,.107)*(rock.a+.381),tissue*moss*.844);
    vec3 micro=vec3(rock.r-.5,flakes.g-.5,rock.g-.5);
    n=safeNorm(n+(micro-n*dot(n,micro))*(1.274-.981*leaf));
    float light=surfaceLight(P,n*.017+vec3(0.,.76,0.));
    float direct=dot(n,sun);
    float wrap=max(0.,direct)*(.914-.193*leaf)+.129;
    float thin=leaf*max(0.,-direct)*(.327+.517*sunShaft(-v));
    vec3 irradiance=ambientLight(n,P)+keyLight*light*(wrap+vec3(1.13,1.,.69)*thin);
    c*=irradiance;
    // Fine stranded moss takes the colour of the underlying parent
    // stone at contact. Keep the slender dry tips individually legible.
    vec3 earth=vec3(.242,.219,.153)*(.591+rock.b+grain*.591);
    c=mix(c,earth*irradiance,ground.w*heel*(.109+.425*lichen+.19*mica));
    c*=1.-ground.w*(.143*heel+.212*ground.y+.103*ground.z)*(1.-.52*leaf*root);
    float shine=pow(max(0.,dot(n,safeNorm(sun+v))),34.);
    c+=keyLight*(.067+.16*damp)*light*shine*root*(leaf+mica*.77);
    gl_FragColor=vec4(aerial(c,P),1.);
  }
`;var T1=F(I(),1),{abs:x1,min:we,max:x2}=Math,Me=2.3,y2=.054,b2=Me+.12,r3=y2+.009;function Yn(e,t){e.boundingBox||e.computeBoundingBox();let n=e.boundingBox,r=t>=5&&t<11?0:.051,i=we(0,n.min.x)-r,a=we(0,n.min.y),o=we(0,n.min.z)-r,s=x2(0,n.max.x)+r,l=x2(0,n.max.y),c=x2(0,n.max.z)+r,h=t>=5&&t<11?we(a,-.98):a;return{x:(i+s)*.5,y:(h+l)*.5,z:(o+c)*.5,w:(s-i)*.5,h:(l-h)*.5,l:(c-o)*.5}}function Zn(e,t){if(t===17)return null;let n=e.instanceMatrix.count,r=new T1.InstancedMesh(e.geometry,e.material,1);return r.instanceMatrix=new T1.InstancedBufferAttribute(new Float32Array(n*16),16).setUsage(T1.DynamicDrawUsage),r.instanceColor=new T1.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T1.DynamicDrawUsage),r.layers.mask=e.layers.mask,r.name=e.name,r.frustumCulled=r.visible=r.matrixAutoUpdate=r.matrixWorldAutoUpdate=!1,r.renderOrder=e.renderOrder,r.count=0,e.parent.add(r),{mesh:r,host:e,id:t,box:Yn(e.geometry,t),old:new Uint16Array(n)}}function Kn(e,t,n,r,i){let a=r[i+12]+n.x*r[i]+n.y*r[i+4]+n.z*r[i+8],o=r[i+13]+n.x*r[i+1]+n.y*r[i+5]+n.z*r[i+9],s=r[i+14]+n.x*r[i+2]+n.y*r[i+6]+n.z*r[i+10],l=x1(a-t.x),c=x1(o-t.y),h=x1(s-t.z),f=b2+r3*(l+c+h);for(let d=0;d<6;d++){let v=e[d],m=v.normal.x,g=v.normal.y,p=v.normal.z,w=m*a+g*o+p*s+v.constant+f;if(w>=0)continue;let b=n.w*x1(m*r[i]+g*r[i+1]+p*r[i+2])+n.h*x1(m*r[i+4]+g*r[i+5]+p*r[i+6])+n.l*x1(m*r[i+8]+g*r[i+9]+p*r[i+10]);if(w+b>=0)continue;let u=n.w*(x1(r[i])+x1(r[i+1])+x1(r[i+2]))+n.h*(x1(r[i+4])+x1(r[i+5])+x1(r[i+6]))+n.l*(x1(r[i+8])+x1(r[i+9])+x1(r[i+10]));if(w+b+r3*u<0)return!1}return!0}function Jn(e,t,n,r,i){let{mesh:a,host:o,id:s,box:l,old:c}=e,h=o.instanceMatrix.array,f=s<5||s>=18&&s<23,d=s>=5&&s<=10,v=f?s<5?t.limbs:t.crown:s===23?29*t.density:0,m=0;for(let b=0;b<o.total;b++){let u=b<<4;if(d&&h[u+7]>.5)continue;let x=h[u+12]-n.x,y=h[u+14]-n.z,_=b2+(f?v-h[u+3]*(s<5?.39:1):v||x1(h[u+3]));if(!(x*x+y*y>_*_)){if(f&&s>=18&&h[u+7]===1){let M=.706*t.limbs-.39*h[u+3]-b2;if(M>0&&x*x+y*y<M*M)continue}Kn(r,n,l,h,u)&&(c[m]!==b&&(c[m]=b,i=!0),m++)}}if(!i&&a.count===m||(a.count=m,!m))return;let g=a.instanceMatrix.array,p=o.instanceColor.array,w=a.instanceColor.array;for(let b=0;b<m;b++){let u=c[b],x=u<<4,y=b<<4;for(let _=0;_<16;_++)g[y+_]=h[x+_];w[b*3]=p[u*3],w[b*3+1]=p[u*3+1],w[b*3+2]=p[u*3+2]}for(let b of[a.instanceMatrix,a.instanceColor])b.clearUpdateRanges(),b.addUpdateRange(0,b.itemSize*m),b.needsUpdate=!0}var Se=class{constructor(t,n){this.player=n,this.streams=t.map(Zn),this.eye=new T1.Vector3,this.projection=new T1.Matrix4,this.latest=new T1.Frustum,this.previous=new T1.Frustum,this.active=!1,this.enabled=!0}moved(t){if(this.eye.distanceToSquared(t)>Me*Me)return!0;for(let n=0;n<6;n++){let r=this.previous.planes[n],i=this.latest.planes[n];if(r.normal.distanceToSquared(i.normal)>y2*y2||x1(r.distanceToPoint(this.eye)-i.distanceToPoint(this.eye))>Me)return!0}return!1}update(t,n,r,i){let a=this.player?.value;if(!this.enabled||!a||!t?.projectionMatrix||!t?.matrixWorldInverse){this.active=!1;return}this.latest.setFromProjectionMatrix(this.projection.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),r||=!this.active;let o=r||this.moved(a);if(!(!o&&!i)){o&&(this.previous.copy(this.latest),this.eye.copy(a));for(let s of this.streams)s&&(o||s.id>=5&&s.id<=10)&&Jn(s,n,this.eye,this.previous.planes,r);this.active=!0}}select(t){let n=this.active&&t;for(let r of this.streams)r&&(r.mesh.visible=n&&r.mesh.count!==0,n&&(r.host.visible=!1))}};async function o3(){let t=await(await F1("./models/pass.bin")).arrayBuffer(),n=0;return Array.from({length:11},(r,i)=>{let[a,o]=new Uint32Array(t,n,2);n+=8;let s=new Float32Array(t,n,a*12);n+=a*48;let l=new Uint32Array(t,n,o);n+=o*4;let c=new J.BufferGeometry,h=new J.InterleavedBuffer(s,12);return c.setAttribute("position",new J.InterleavedBufferAttribute(h,3,0)),c.setAttribute("normal",new J.InterleavedBufferAttribute(h,3,3)),c.setAttribute("uv",new J.InterleavedBufferAttribute(h,2,6)),c.setAttribute("info",new J.InterleavedBufferAttribute(h,4,8)),c.setIndex(new J.BufferAttribute(l,1)),i<5&&o5(c,i>=3),c.computeBoundingSphere(),c})}function $n(e){let t=[],n=[],r=[],i=[],a=e-5,o=a%4*.25+7e-4,s=.75-Math.floor(a/4)*.25+7e-4,l=e===11,c=e===16,h=e===17,f=l?7:c||h?1:e===12?2:3,d=l?5:h?4:c?1:2,v=l?.37:c?.417:.5,m=c?.052:0,g=l||h?1:c?.948:e===14||e===15?.837:.89;for(let w=0;w<f;w++){let b=l?w*2.399:w/f*Math.PI,u=Math.cos(b),x=Math.sin(b);for(let y=0;y<=d;y++){let _=h?[0,.15,.46,.74,1][y]:y===0?m:y===d?g:y/d,M=t.length/3;for(let T of[-v,v]){let S=T,A=_,P=0;if(l){let E=w/f;A=_*(.723+.623*E)-_*_*(.606-.161*E),P=_*(.831-.568*E)+_*_*.104,S=T*.371}else c?(A=0,P=_-.5):h||(P=(w===0?-.18:w===1?.214:.024)*_*_,S*=1-.137*_*_,A*=1-w*.078);t.push(u*S+x*P,A,x*S-u*P),h?n.push(.5+T,_):n.push(o+(.5+T)*.2486,s+_*.2486);let C=c?.917:l?.517+.448*_:.369+_*.714;r.push(h?5:4,C,1,c||h?0:_)}y&&i.push(M-2,M-1,M,M,M-1,M+1)}}let p=new J.BufferGeometry;if(p.setAttribute("position",new J.Float32BufferAttribute(t,3)),p.setAttribute("uv",new J.Float32BufferAttribute(n,2)),p.setAttribute("info",new J.Float32BufferAttribute(r,4)),p.setIndex(i),p.computeVertexNormals(),!l&&!c&&!h){let w=p.attributes.normal;for(let b=0;b<t.length;b+=3)w.setXYZ(b/3,t[b],.069+t[b+1]*.509,t[b+2]);p.normalizeNormals()}return p}function _2(e,t){t!==0&&(e.clearUpdateRanges(),e.addUpdateRange(0,t*e.itemSize),e.needsUpdate=!0)}var a3=["Oak","Maple","Birch","Fir","Cypress","Rock A","Rock B","Rock C","Rock D","Scree A","Scree B","Fern","Grass","Wildflower","Shrub","Spurge","Leaf litter","Tree line"],Te=class{constructor(t,n,r=new at,i=null,a=null,o=null){this.root=new J.Group,this.root.name="Passo | road forest",this.landscape=r,Object.assign(this,H5(n));for(let s=11;s<=17;s++)t.push($n(s));t.push(...t.slice(0,5).map(s5),r5()),this.meadow=a5(n),this.sets=t.map((s,l)=>{let c=new J.InstancedMesh(s,l===23?this.meadow:l>=5&&l<=10?this.rock:this.mat,l===23?640:l<5?162:l<11?932:l<17?2260:l===17?9670:320);return c.count=0,c.frustumCulled=!1,c.instanceMatrix.setUsage(J.DynamicDrawUsage),c.setColorAt(0,new J.Color(1,1,1)),c.instanceColor.setUsage(J.DynamicDrawUsage),c.name=l===23?"Verge \u2022 meadow":l>17?a3[l-18]+" middle":a3[l],c.renderOrder=l===23?4:l<5?2:l<11?0:l===17?6:l>17?3:4,c.layers.set(3),this.root.add(c),c}),a&&(this.pietra=new ye(a,this.rock),this.root.add(this.pietra.root)),o&&(this.banks=new be(o,n),this.root.add(this.banks.root)),i&&(this.falesia=new ce(i,this.crag,this.escarpmentDepth),this.root.add(this.falesia.root)),this.stoneView=new ae(n.playerPos),this.groveView=new Se(this.sets,n.playerPos),this.last=-999,this.density=1,this.view=gt[2],this.farRecords=new WeakMap,this.selection=new Float32Array(28400*Q),this.bucket=new Uint8Array(28400)}silhouettes(t){let n=this.farRecords.get(t);if(n)return n;let r=0;for(let i=19;i<t.length;i+=Q)t[i]===17&&(r+=Q);n=new Float32Array(r);for(let i=0,a=0;i<t.length;i+=Q)if(t[i+19]===17)for(let o=0;o<Q;o++)n[a++]=t[i+o];return this.farRecords.set(t,n),n}updateRelief(t){let n=this.stoneView.active?this.stoneView:null,r=n?n.eye:this.origin;this.banks?.populate(this,r,this.fx,this.fz,this.aperture,t,n),this.pietra?.populate(this,r,this.fx,this.fz,this.aperture,t,n),this.falesia?.populate(this,r,this.fx,this.fz,this.aperture,t,n)}populate(t,n=!1,r=!1,i=!1,a=null){let o=n||Math.abs(t-this.last)>=5.5||!!r!==this.orbit||i!==this.driver||this.lastDensity!==this.density||this.cachedView!==this.view,s=this.stoneView.begin(t,a,r,o);if(!o){if(s&&(this.updateRelief(r),this.falesia))for(let M=5;M<=10;M++)this.falesia.dirtyMask&1<<M-5&&_2(this.sets[M].instanceMatrix,this.sets[M].total);this.groveView.update(a,this.view,!1,s&&!!this.falesia?.dirtyMask);return}this.last=t,this.orbit=!!r,this.driver=i,this.lastDensity=this.density;let l=this.cachedView=this.view,c=Math.floor(t/V),h=c-(r?l.rear:i?3:2),f=c+Math.ceil((l.forest+14)/V);this.landscape.warm(c);let d=D(t),v=O(t),m=Math.sin(v),g=-Math.cos(v),p=this.density,w=a?Math.max(.92,Math.tan(a.fov*Math.PI/360)*a.aspect+.193):2.73;this.mat.uniforms.woodAnchor.value.set(d.x,d.z),this.mat.uniforms.woodScale.value=p,this.mat.uniforms.woodRange.value.set(l.limbs,l.crown*.59,l.crown,l.forest);let b=r?l.back-10:i?148:125;this.mat.uniforms.woodRear.value=b,this.meadow.uniforms.grassRange.value=p;for(let M of this.sets)M.count=0,M.short=0,M.casters=0;let u=0,x=this.selection,y=this.bucket,_=(M,T,S,A,P=0)=>{if(u>=y.length)throw Error("Visible vegetation exceeded the survey budget");let C=u*Q;for(let E=0;E<Q;E++)x[C+E]=M[T+E];P&&(x[C+7]=P),x[C+19]=S,y[u++]=A};for(let M=h;M<=f;M++){let T=this.landscape.get("grove",M),S=M*V>t+l.stone+20||(M+1)*V<t-l.stone-20?this.silhouettes(T):T;for(let A=0;A<S.length;A+=Q){let P=S[A+19],C=S[A+12]-d.x,E=S[A+14]-d.z;if(P>=24)continue;let k=E*g+C*m;if(P===17){let q=S[A+15]-t;if(q<-b-8||q>l.forest+9)continue}else if(!r&&k<-(i&&P<=8?81:44))continue;let z=Math.sqrt(C*C+E*E),U=Math.abs(C*g-E*m);if(!r&&P>=9&&P<=16&&P!==14&&U>w*(k+13)+7||!r&&P===17&&!i&&z>155&&U>w*(k+25)+39)continue;let H=0;if(P===23){if(z>29*p+6||!r&&(k<-10||U>w*(k+12)+5))continue}else if(P<=4){if(z>l.crown+13||(H=z<19*p+8.8?0:z<32*p?1:2,!r&&k<-32*p-6))continue;let q=(r||k>-15&&U<w*(k+14)+14)&&z<l.limbs+9;q&&_(S,A,P,H,2),_(S,A,P+18,H,q?1:0);continue}else if(P<=8){if(z>l.stone+9||!r&&k<(i?-81:-29))continue;H=z<53*p+9?0:z<88?1:2,_(S,A,P,H),x[(u-1)*Q+3]=-l.stone;continue}else if(P<=10){let q=36*l.verge;if(z>q+9||!r&&k<-14)continue;_(S,A,P,H),x[(u-1)*Q+3]=-q;continue}else if(P<=16){let q=(P===14?87:P===11?36:P===16?39:52)*l.verge;if(k<-18&&!r||z>q+9)continue;_(S,A,P,H),x[(u-1)*Q+3]=q;continue}else{if(z>l.forest+11||S[A+11]===0&&z<Math.max(0,12*p-8.8))continue;H=z<135?0:2}_(S,A,P,H)}}for(let M=0;M<3;M++){for(let T=0;T<u;T++){if(y[T]!==M)continue;let S=T*Q,A=this.sets[x[S+19]],P=A.count;if(P>=A.instanceMatrix.count){this.overflow=A.name;continue}let C=A.instanceMatrix.array;for(let k=0;k<16;k++)C[P*16+k]=x[S+k];let E=A.instanceColor.array;E[P*3]=x[S+16],E[P*3+1]=x[S+17],E[P*3+2]=x[S+18],A.count++}if(!M)for(let T of this.sets)T.short=T.count;if(M===1)for(let T of this.sets)T.casters=T.count}this.origin=d,this.fx=m,this.fz=g,this.aperture=w,this.updateRelief(r);for(let M of this.sets)M.total=M.count,_2(M.instanceMatrix,M.count),_2(M.instanceColor,M.count);this.groveView.update(a,this.view,!0,s)}selectPass(t){this.falesia&&(this.falesia.root.visible=t===0),this.pietra&&(this.pietra.root.visible=t===0),this.banks&&(this.banks.root.visible=t===0);for(let n=0;n<this.sets.length;n++){let r=this.sets[n],i=n<9||n>17&&n<23||n===17&&t===2;r.count=t===3?r.casters:t&&i?r.short:r.total,r.visible=r.count!==0&&(t===0||n>=5&&n<9||n>=17&&n<23||t===2&&n===14)}this.groveView.select(t===0)}};var S0=F(I(),1);function ti(e){if(e.byteLength<8)throw Error("Missing wind spectrum");let t=new DataView(e),n=t.getUint16(4,!0);if(t.getUint32(0)!==1330529329||n!==512||n!==t.getUint16(6,!0)||n*n*4+8!==e.byteLength)throw Error("Invalid wind spectrum");let r=new S0.DataTexture(new Uint8Array(e,8),n,n);return r.name="Onda / wind spectrum",r.wrapS=r.wrapT=S0.RepeatWrapping,r.minFilter=S0.LinearMipmapLinearFilter,r.magFilter=S0.LinearFilter,r.anisotropy=4,r.generateMipmaps=!0,r.needsUpdate=!0,r}async function s3(){let e=await F1("./surface/onda.bin");if(!e.ok)throw Error("Missing wind spectrum");return ti(await e.arrayBuffer())}function l3(e,t,n){let r=t.elements,i=-1,a=1/0;for(let o of e.values()){let s=o.userData.asphalt;if(!(!o.visible||!s)){for(let l=0;l<s.length;l+=3){let c=s[l],h=s[l+1],f=s[l+2],d=r[3]*c+r[7]*h+r[11]*f+r[15],v=r[1]*c+r[5]*h+r[9]*f+r[13];if(d>0)v>d*i&&(i=v/d);else if(v>d*a||d===0){if(d===0&&v>0)return n;d<0&&(a=v/d)}}if(i>.868||a<i)return n}}return Math.min(n,Math.max(1,Math.ceil((i*.5+.572)*n)+40))}var c3=F(I(),1);var ei={A:[73,"M0 100 L27 0 H46 L73 100 H54 L49 79 H23 L18 100 Z M27 63 H45 L36 23 Z"],B:[65,"M2 0 H33 C51 0 62 10 62 26 Q62 41 50 47 C60 50 65 58 65 71 C65 87 55 100 35 100 H2 Z M20 16 V40 H33 Q44 40 44 28 Q44 16 32 16 Z M20 56 V84 H35 Q47 84 47 70 Q47 56 34 56 Z"],C:[66,"M65 27 L48 31 Q47 15 34 15 Q19 15 19 36 V64 Q19 85 34 85 Q46 85 48 69 L65 73 Q62 101 34 101 Q1 101 1 64 V36 Q1 -1 34 -1 Q61 -1 65 27 Z"],D:[67,"M2 0 H31 Q66 0 66 38 V62 Q66 100 31 100 H2 Z M20 16 V84 H30 Q48 84 48 62 V38 Q48 16 30 16 Z"],E:[60,"M2 0 H59 V16 H20 V40 H54 V56 H20 V84 H60 V100 H2 Z"],I:[22,"M2 0 H20 V100 H2 Z"],L:[57,"M2 0 H20 V84 H57 V100 H2 Z"],N:[70,"M2 0 H20 L51 64 V0 H68 V100 H50 L19 36 V100 H2 Z"],O:[69,"M1 36 Q1 -1 34.5 -1 Q68 -1 68 36 V64 Q68 101 34.5 101 Q1 101 1 64 Z M19 36 V64 Q19 85 34.5 85 Q50 85 50 64 V36 Q50 15 34.5 15 Q19 15 19 36 Z"],P:[65,"M2 0 H33 Q64 0 64 31 Q64 62 33 62 H20 V100 H2 Z M20 16 V46 H32 Q46 46 46 31 Q46 16 32 16 Z"],Q:[72,"M1 36 Q1 -1 34.5 -1 Q68 -1 68 36 V64 Q68 80 61 89 L72 101 L61 111 L49 99 Q42 101 34 101 Q1 101 1 64 Z M19 36 V64 Q19 86 37 85 L27 74 L38 64 L48 75 Q50 70 50 64 V36 Q50 15 34.5 15 Q19 15 19 36 Z"],R:[69,"M2 0 H33 Q64 0 64 30 Q64 51 48 57 L69 100 H48 L30 61 H20 V100 H2 Z M20 16 V45 H32 Q46 45 46 30 Q46 16 32 16 Z"],S:[65,"M63 22 L47 28 Q43 15 31 15 Q19 15 19 26 Q19 35 34 40 L43 43 Q64 50 64 71 Q64 101 32 101 Q7 101 0 77 L16 70 Q21 85 33 85 Q46 85 46 73 Q46 63 32 59 L24 56 Q1 49 1 28 Q1 -1 32 -1 Q55 -1 63 22 Z"],T:[64,"M0 0 H64 V17 H41 V100 H23 V17 H0 Z"],U:[68,"M2 0 H20 V67 Q20 85 34 85 Q48 85 48 67 V0 H66 V67 Q66 101 34 101 Q2 101 2 67 Z"],V:[71,"M0 0 H19 L36 75 L52 0 H71 L45 100 H26 Z"],"\u2019":[19,"M0 0 H19 V17 L9 36 H0 L5 17 H0 Z"]," ":[27,""],0:[65,"M1 34 Q1 -1 32.5 -1 Q64 -1 64 34 V66 Q64 101 32.5 101 Q1 101 1 66 Z M19 34 V66 Q19 85 32.5 85 Q46 85 46 66 V34 Q46 15 32.5 15 Q19 15 19 34 Z"],1:[43,"M0 17 L25 0 H41 V100 H23 V21 L0 36 Z"],2:[61,"M0 26 Q4 -1 31 -1 Q60 -1 60 27 Q60 40 48 54 L24 84 H61 V100 H0 V85 L34 43 Q42 34 42 27 Q42 15 30 15 Q19 15 17 30 Z"],3:[62,"M2 0 H59 V15 L38 39 Q61 42 61 69 Q61 101 30 101 Q6 101 0 76 L16 70 Q19 85 30 85 Q43 85 43 70 Q43 54 28 54 H17 V40 L38 16 H2 Z"],4:[68,"M31 0 H50 L20 63 H40 V40 H57 V63 H68 V79 H57 V100 H40 V79 H0 V63 Z"],5:[62,"M5 0 H59 V16 H21 L20 37 Q25 33 34 33 Q61 33 61 67 Q61 101 30 101 Q6 101 0 76 L17 71 Q19 85 30 85 Q43 85 43 67 Q43 49 30 49 Q22 49 18 57 L2 54 Z"],6:[67,"M34 0 H55 L31 38 Q34 36 40 36 Q66 36 66 68 Q66 101 34 101 Q1 101 1 68 Q1 53 12 35 Z M19 68 Q19 85 34 85 Q48 85 48 68 Q48 51 34 51 Q19 51 19 68 Z"],7:[61,"M0 0 H61 V15 L26 100 H6 L42 17 H0 Z"],8:[66,"M1 71 Q1 54 15 47 Q4 41 4 27 Q4 -1 33 -1 Q62 -1 62 27 Q62 41 51 47 Q65 54 65 71 Q65 101 33 101 Q1 101 1 71 Z M22 27 Q22 39 33 39 Q44 39 44 27 Q44 15 33 15 Q22 15 22 27 Z M19 70 Q19 85 33 85 Q47 85 47 70 Q47 55 33 55 Q19 55 19 70 Z"],9:[67,"M33 100 H12 L36 62 Q33 64 27 64 Q1 64 1 32 Q1 -1 33 -1 Q66 -1 66 32 Q66 47 55 65 Z M48 32 Q48 15 33 15 Q19 15 19 32 Q19 49 33 49 Q48 49 48 32 Z"],k:[61,"M1 0 H18 V60 L39 28 H59 L37 58 L61 100 H41 L26 72 L18 83 V100 H1 Z"],m:[91,"M1 28 H17 V35 Q23 27 34 27 Q45 27 49 36 Q56 27 67 27 Q90 27 90 53 V100 H73 V54 Q73 42 64 42 Q54 42 54 54 V100 H37 V54 Q37 42 28 42 Q18 42 18 54 V100 H1 Z"]};function T0(e,t,n,r,i,a,o,s=12){let l=Array.from(t,f=>ei[f]),c=l.reduce((f,[d])=>f+d+s,-s),h=Math.min(i/100,a/c);e.save(),e.translate(n-.5*h*c,r-.5*i),e.scale(h,i/100),e.fillStyle=o;for(let f of l)f[1]&&e.fill(f[2]??=new Path2D(f[1]),"evenodd"),e.translate(f[0]+s,0);e.restore()}var d1="#faf9f4",A1="#0b1014",M2="#c91a1e",ni="#ffbf13",S2="#08569b";function w2(e,t,n,r,i,a,o){e.beginPath(),e.roundRect(t,n,r,i,a),e.fillStyle=o,e.fill()}function D1(e,t,n){e.beginPath();for(let[r,i]of t)e.lineTo(r,i);e.closePath(),e.fillStyle=n,e.fill()}function ot(e,{w:t,h:n,r},i,a){w2(e,i,i,t-2*i,n-2*i,Math.max(.003,r-i),a)}function ii(e,{w:t,h:n,r},i){function a(o,s){let l=t/2,c=Math.sqrt(3)*o,h=n-o,f=Math.max(.006,r-o);e.beginPath(),e.moveTo(l,h),e.arcTo(c,h,l,2*o,f),e.arcTo(l,2*o,t-c,h,f),e.arcTo(t-c,h,c,h,f),e.closePath(),e.fillStyle=s,e.fill()}a(0,d1),a(.016,M2),a(.105,d1),e.scale(t/1e3,t/1e3),i===3?(D1(e,[[559,364],[758,710],[471,710],[564,641],[587,589],[538,542],[556,489],[537,421]],A1),D1(e,[[452,374],[504,386],[496,435],[451,448],[419,409]],A1),D1(e,[[392,497],[433,510],[449,559],[397,593],[350,567],[352,526]],A1),D1(e,[[282,649],[330,631],[378,668],[360,711],[263,711],[252,681]],A1),D1(e,[[427,644],[457,622],[502,644],[467,679],[431,677]],A1)):(e.lineWidth=73,e.lineCap="butt",e.lineJoin="round",e.strokeStyle=A1,e.beginPath(),i===2?(e.moveTo(389,714),e.lineTo(389,694),e.arcTo(389,646,623,566,63),e.arcTo(623,566,500,477,55),e.arcTo(500,477,500,415,62),e.lineTo(500,415),e.stroke(),D1(e,[[407,435],[500,290],[593,435]],A1)):(e.moveTo(395,714),e.lineTo(395,609),e.bezierCurveTo(395,526,432,488,523,488),e.stroke(),D1(e,[[502,395],[626,488],[502,581]],A1)))}function ri(e,{w:t},n){for(let[r,i]of[[.5,d1],[.481,M2],[.382,d1]])e.beginPath(),e.arc(t/2,t/2,t*r,0,Math.PI*2),e.fillStyle=i,e.fill();T0(e,n,t*.5,t*.5,.269,.392,A1,11)}function ai(e,t,n){let{w:r,h:i}=t;ot(e,t,.018,A1),ot(e,t,.032,d1),T0(e,n,r/2,i/2,.132,.467,A1,9);for(let a of[.102,r-.102])D1(e,[[a-.014,.232],[a-.014,.132],[a-.047,.132],[a,.063],[a+.047,.132],[a+.014,.132],[a+.014,.232]],A1)}function oi(e,t){let{w:n,h:r}=t;ot(e,t,.028,S2),e.translate(n*.5,r*.5),D1(e,[[-.332,.291],[-.332,-.119],[-.167,-.291],[.167,-.291],[.332,-.119],[.332,.291]],d1),e.beginPath(),e.arc(0,.026,.228,Math.PI,0),e.lineTo(.228,.291),e.lineTo(-.228,.291),e.closePath(),e.fillStyle=A1,e.fill();for(let i of[-1,1])D1(e,[[i*.21,.291],[i*.142,.291],[i*.034,.051],[i*.05,.051]],d1);D1(e,[[-.015,.285],[.015,.285],[.01,.209],[-.01,.209]],d1),D1(e,[[-.009,.156],[.009,.156],[.006,.112],[-.006,.112]],d1)}function si(e,t,n){let{h:r}=t;ot(e,t,.027,S2),w2(e,.115,.194,.408,.476,.037,d1),w2(e,.132,.211,.374,.442,.023,"#104577"),T0(e,"SP",.319,.329,.152,.288,d1,12),T0(e,"24",.319,.535,.164,.288,d1,11);let i=n.lastIndexOf(" ");n.length>13&&i>0?(T0(e,n.slice(0,i),1.405,r/2-.138,.207,1.56,d1),T0(e,n.slice(i+1),1.405,r/2+.134,.207,1.56,d1)):T0(e,n,1.405,r/2,.238,1.575,d1),D1(e,[[2.426,.691],[2.426,.397],[2.278,.441],[2.488,.157],[2.698,.441],[2.55,.397],[2.55,.691]],d1)}function h3(){let e=document.createElement("canvas");e.width=e.height=r0;let t=e.getContext("2d",{alpha:!1});t.fillStyle=d1,t.fillRect(0,0,r0,r0);for(let{cell:r,kind:i,x:a,y:o,width:s,height:l,label:c,pad:h}of new Set(L0.filter(Boolean))){let f=ve[i],{w:d,h:v}=f;t.save(),t.fillStyle=i==="chevron"?A1:i==="speed"||i==="warning"?M2:i==="distance"?d1:S2,t.fillRect(a,o,s,l),t.translate(a+h,o+h),t.scale((s-2*h)/d,(l-2*h)/v),i!=="warning"&&i!=="speed"&&ot(t,f,0,d1),i==="chevron"?(ot(t,f,.018,A1),D1(t,[[.079,.054],[.312,.054],[.575,.401],[.312,.748],[.079,.748],[.342,.401]],ni)):i==="warning"?ii(t,f,r):i==="speed"?ri(t,f,c):i==="distance"?ai(t,f,c):i==="tunnel"?oi(t,f):si(t,f,c),t.restore()}let n=new c3.CanvasTexture(e);return n.name="Segnali \xB7 reflective faces",n.anisotropy=4,n}var lt=F(I(),1);var st=F(I(),1);var li=10,ci=-1590,hi=p1+1590,fi=[-182,-150.5,-121,-97,-79.7,-59.7,-46.6,-32,-20.64,-11.02,-4.54,4.54,11.02,16.58,25.9,32,46.6,66,88,121,167,202,331,468],f3=fi.length,di=1+(hi-ci)/li,Ss=di*f3,Ts=(f3-1)*6,Tt=`
uniform sampler2D groves;
uniform vec2 terrainReach;
uniform float odometer;
vec3 highlandColour(vec3 p,vec3 n){
  vec2 slope=vec2(-p.z+p.x*.362,p.y-p.x*.797)*.00186;
  vec3 stand=texture2D(groves,slope,-.39).rgb;
  vec4 field=texture2D(fields,p.xz*.00564);
  vec4 fold=texture2D(schist,vec2(p.z*.0074,p.y*.01+p.x*.0031));
  float meadow=smoothstep(.424,.816,field.r+stand.y*.135);
  float escarpment=smoothstep(.174,.54,1.-n.y+.207*(field.b-.5));
  vec3 pine=mix(vec3(.146,.186,.158),vec3(.341,.356,.173),stand.g);
  pine=mix(pine,vec3(.376,.354,.153),.64*meadow);
  pine*=.363+.641*stand.r+.453*stand.b+.282*field.g;
  vec3 shale=vec3(.439,.43,.421)*(.281+fold.b*1.29);
  vec3 cover=mix(pine,shale,escarpment);
  float line=highPass(p);
  if(line>.045)cover=mix(cover,firn(fold.b,.66),snowDepth(p,n,line,fold.b,.053));
  float key=sat(dot(n,sun))*(.124+.819*smoothstep(.196,.819,field.g));
  return cover*(bounce*(.65+.37*n.y)+keyLight*(.084+key));
}
`;var As=e1+b0+`
  uniform sampler2D schist;
  varying vec3 P,N;
  varying float station;
`+Tt+`
  void main(){
    if(P.y<.3)discard;
    vec3 v=P-cameraPosition;
    float dist=length(v);
    vec3 ground=highlandColour(P,normalize(N));
    float layer=smoothstep(.851,1.,dist/sight);
    float fog=1.-exp(-dist*(.00082+forest*.00197+rainCloud*.00581));
    fog+=layer*(1.-fog)*.56;
    vec3 c=mix(ground,fogTint(v/dist),fog);
    float tail=smoothstep(2980.,3690.,station);
    if(tail>0.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<tail)discard;
    gl_FragColor=vec4(c,1.);
  }
`;var d3=`
#ifdef BROOK
  uniform float clock;
  float elevation(vec2 at, vec3 current){
    vec2 p=at-vec2(8.,4096.);
    // Wave periods and speeds differ along and across the current. Time
    // rates are integer turns in a complete 2048 s clock period.
    float a=sin(dot(p,vec2(1.233,3.396))+clock*(1460.*.003067961576));
    float b=sin(dot(p,vec2(-3.891,2.053))+clock*(1172.*.003067961576));
    return (.008+.011*current.z+.019*current.x)*(.733*a+.431*b);
  }
#endif
`,T2=h0+`
uniform samplerCube probe;
uniform sampler2D chip;

// Small rounded grains under the water, fixed to the bed. The two nearest
// cells determine the dark contact between neighbours and the polished rim.
vec3 gravel(vec2 uv,float lod){
  vec2 seed=floor(uv-.5);
  vec2 f=uv-.5-seed;
  float a=3.,b=3.,hue=0.;
  vec2 local=vec2(0.);
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){
    vec2 cell=vec2(float(i),float(j));
    float speck=hash21(cell+seed);
    vec2 t=f-cell+.62*(vec2(speck,fract(24.28*speck))-.5);
    float r=dot(t,t);
    if(r<a){b=a;a=r;hue=speck;local=t;}
    else b=min(b,r);
  }
  float cap=smoothstep(.018,.28,b-a);
  vec3 rock=mix(vec3(.222,.198,.167),vec3(.397,.389,.362),hue);
  float relief=.497+.516*cap+.218*dot(local,vec2(-.83,.56));
  return mix(rock*relief,vec3(.211,.199,.18),lod);
}

void main(){
  vec3 n=normalize(N);
  if(n.y<0.)n=-n;
  vec3 view=cameraPosition-P;
  float range=length(view);
  vec3 v=view/max(.001,range);
  float sh=surfaceLight(P,n);
  float wake=paint.r;
  float shoal=paint.b;
  vec2 uv=coord-vec2(8.,4096.);
  vec2 landing=coord-vec2(${8.61},${4114}.);
  float radius=length(landing*vec2(1.13,.584));
  float spray=1.-smoothstep(.737,2.671,radius);
  float rings=sin(radius*16.-clock*(3259.*.003067961576))*spray;
  vec2 st=uv*vec2(1.,.731);
  vec4 pool=texture2D(fields,st*.198);
  // A fixed two-dimensional streamline. Warp before translation so the
  // wakes remain attached to the boulders even on long, slow camera moves.
  float side=paint.g;
  vec2 travel=st+vec2(-side*.287,.414*wake)+.327*(pool.rg-.5);
  vec4 wave=texture2D(fields,travel*vec2(.367,.426)+clock*vec2(-.005859375,.4072265625));
  vec4 curl=texture2D(fields,travel*vec2(1.229,.656)+clock*vec2(.068359375,.71875)+.207*(wave.ba-.5));
  vec4 fizz=texture2D(chip,travel*vec2(.477,.289)+clock*vec2(0.,.248046875)+.061*curl.gb);
  vec2 phase=vec2(dot(st,vec2(14.21,6.661)),dot(st,vec2(-9.57,18.76)))+
    clock*(.003067961576*vec2(2430.,5094.))+wave.ga*4.77+curl.rb*1.52;
  vec2 corrugation=cos(phase);
  float detail=1.-smoothstep(8.,40.,range);
  vec2 slopes=(wave.gr-.5)+.723*(curl.rg-.5)+.128*corrugation*detail;
  slopes+=detail*.243*(fizz.rg-.5)+.126*rings*landing/max(.19,radius);
  slopes*=.27+.172*shoal+.387*wake;
  vec3 N1=normalize(n+vec3(slopes.x,0.,slopes.y));
  // Use the survey of the actual bank, including its buried boulders.
  // At distance transition to the common mean channel depth.
  vec4 foot=groundContact(P);
  float depth=mix(.369,clamp(foot.x,0.,1.24),foot.w);
  float waterline=(1.-smoothstep(.014,.178,depth))*foot.w;
  float occ=foot.y;
  vec3 light=bounce*(.853-.204*occ)+keyLight*(.499-.188*occ)*sh;
  vec3 bed=mix(vec3(.095,.237,.267),vec3(.207,.352,.317),pool.g);
  vec3 R=reflect(-v,N1);
  float incidence=sat(dot(v,N1));
  float optical=depth/max(.314,incidence);
  float clarity=(1.-smoothstep(.23,1.22,optical))*detail;
  if(clarity>.005&&passId<.5){
    vec2 refractUV=(P.xz-vec2(0.,-4096.)+slopes*depth*.663)*vec2(7.82,10.03);
    vec3 chips=gravel(refractUV,smoothstep(3.,11.,range));
    float caustic=1.-smoothstep(.01,.136,abs(.63*curl.g+.37*wave.a-.493));
    chips=mix(chips,vec3(.113,.236,.191),.244)+vec3(.052,.073,.059)*caustic;
    bed=mix(bed,chips,clarity);
  }
  vec3 bottom=bed*light*mix(1.21,.717,sat(optical*.631))*(1.-.27*occ);
  // The valley and canopy move with the actual reflection probe. The
  // reflected sky is strongest at grazing incidence in a smooth pool.
  vec3 scene=textureLod(probe,R,.83+1.061*wake+.91*(1.-detail)).rgb;
  float open=smoothstep(-.126,.285,R.y);
  vec3 sky=mist*(.381+.134*pool.g+.116*sh);
  vec3 env=mix(scene,sky,open*(.382-.13*wake));
  float fresnel=.073+.773*pow(1.-incidence,4.52);
  vec3 base=mix(bottom,env,fresnel*(1.-.19*wake));
  float glimmer=sat(dot(N1,safeNorm(sun+v)));
  float sheen=.397*pow(glimmer,91.)+2.724*pow(glimmer,804.);
  base+=keyLight*sh*sheen;
  float glitter=smoothstep(.57,.846,.72*curl.a+.28*fizz.b)*smoothstep(.097,.478,R.y);
  base+=bounce*(.73+.271*sh)*glitter*(.083+.437*shoal+.638*wake);
  // Long aerated ribbons stretch below obstacles, broken by clear lenses
  // and a short bright band at the foot of the cascade.
  float aeration=.684*wake+.263*shoal+.119*waterline+.161*occ;
  float fold=abs(wave.b*.39+curl.a*.611-.506);
  float strand=1.-smoothstep(.004,.081+.059*wake,fold);
  float broken=.53*wave.a+.491*curl.b+.264*fizz.a-.643;
  float white=smoothstep(.427,1.023,aeration+broken*.93+.36*strand-.098);
  float spots=smoothstep(.526,.859,fizz.b*.468+curl.g*.371+wave.r*.238+.098*rings);
  float film=sat(white*(.344+.45*strand+.482*spots)+spray*(.358+.814*spots));
  vec3 lace=light*vec3(1.,1.037,1.085)*(.918+.276*wave.r)+bounce*.185*strand;
  gl_FragColor=vec4(aerial(mix(base,lace,film),P),1.);
}
`;var ui=d3+`
invariant gl_Position;
varying vec3 P,N;
varying vec2 coord;
varying vec3 paint;
attribute vec3 tone;
#ifdef RAIL
  attribute vec4 enamel;
  varying vec4 vScuff;
#endif
void main(){
  #ifdef RAIL
    vScuff=enamel;
  #endif
  P=position;
  #ifdef BROOK
    P.y+=elevation(uv,tone);
  #endif
  N=normal;
  coord=uv;
  paint=tone;
  // Subtract the eye before projection. Combining the projection and view
  // matrices first loses millimetres of precision at the far end of the pass.
  vec3 eyeRelative=mat3(viewMatrix)*(P-cameraPosition);
  gl_Position=projectionMatrix*vec4(eyeRelative,1.);
}`,mi=`
varying vec3 P,N;
varying vec2 coord;
varying vec3 paint;
`,u3=`
uniform float timedRun;
uniform vec4 cars[6];
uniform vec4 lampOutput[7];
uniform vec3 axes[6];
uniform float brakePower,lampsOn;
uniform vec4 crashLight;
vec3 localLight(vec3 w,vec3 p,vec3 axis,float brake,float lamps,float grain,vec4 bulbs,out float ao){
  vec3 delta=w-p;
  vec2 q=vec2(dot(delta.xz,vec2(-axis.z,axis.x)),dot(delta.xz,axis.xz));
  float d=abs(q.x);
  float mask=1.-smoothstep(.73,1.5,length(max(abs(q)-vec2(.12,1.25),vec2(0))));
  float blob=(1.-smoothstep(.52,1.26,d))*(1.-smoothstep(1.43,2.52,abs(q.y)));
  float contact=(1.-smoothstep(.76,1.14,d))*(1.-smoothstep(1.742,2.351,abs(q.y)));
  ao=(1.-.91*blob)*(1.-.48*mask)*(1.-.697*contact);
  // Project the roof, haunches and the tyre contact patches onto the road.
  vec2 light=vec2(dot(sun.xz,vec2(-axis.z,axis.x)),dot(sun.xz,axis.xz));
  vec2 top=abs(q+light*2.166);
  vec2 belt=abs(q+light*1.418);
  float roof=(1.-smoothstep(.587,1.212,top.x))*(1.-smoothstep(.826,1.992,top.y));
  float flanks=(1.-smoothstep(.79,1.321,belt.x))*(1.-smoothstep(1.563,2.445,belt.y));
  ao*=1.-.507*(1.-under)*(1.-rainCloud)*max(roof,flanks);
  float rr=d-.724+grain*.08;
  float fall=exp(-abs(q.y+2.25)*1.46);
  float streak=exp(-abs(q.y+2.644)*.596-rr*rr*23.42);
  vec3 tail=vec3(1.,.049,.021)*(fall*exp(-rr*rr*4.)+.39*streak)*(.187+.591*brake);
  vec3 head=vec3(1.,.943,.788)*(.088+.56*lamps);
  float cone=smoothstep(1.1,3.8,q.y)*(1.-smoothstep(5.,34.,q.y))*exp(-rr*rr/(.27+q.y*q.y*.037));
  // Light from the far lamp fades into each cone as the beams overlap.
  float overlap=.215+.134*max(0.,q.y);
  float project=smoothstep(-overlap,overlap,q.x);
  float rear=smoothstep(-.446,.446,q.x);
  return tail*mix(bulbs.z,bulbs.w,rear)+head*cone*mix(bulbs.x,bulbs.y,project);
}`,m3=`
uniform sampler2D chip,weather,mirrorMap;
uniform mat4 mirrorVP;
uniform float damp,rain;
// Expanding capillary waves in the standing water, measured in metres.
// Cells carry independent phases and move the epicentre on every stroke.
vec2 rings(vec2 p,float t){
  vec2 id=floor(p);
  float phase=hash21(id)*12.584+t;
  float life=fract(phase);
  float r0=hash21(id+floor(phase)*5.97);
  vec2 center=vec2(r0,fract(133.71*r0))*.3+.35;
  vec2 q=fract(p)-center;
  float r=length(q);
  float x=(r-.34*life)*27.;
  float curve=sin(x*2.35)*max(0.,1.-abs(x*.318));
  float fade=(1.-smoothstep(.41,1.,life))*smoothstep(.0,.11,life);
  return q*inversesqrt(dot(q,q)+.001)*curve*fade;
}
// coord.x is Strada's narrow road. Real metres across are wider; the edges keep their shape
float across(float l){float a=abs(l);return a<=INNER?l*(INNER+WIDE)/INNER:l+sign(l)*WIDE;}
void main(){
  vec3 norm=normalize(N);
  vec3 v=cameraPosition-P;
  float dist=length(v);
  v/=dist;
  float lane=abs(coord.x);
  float d=coord.y;
  float wx=across(coord.x);
  vec2 uv=vec2(wx,d);
  // Distance to the nearest line between two lanes
  float between=abs(wx)>LANE*(LANES*.5-.5)?1e3:abs(wx-LANE*floor(wx/LANE+.5));
  if(passId>1.5){
    // Fill the lower hemisphere of the paint probe with local pavement.
    // Avoid reflecting recursively into the road's own mirror texture.
    vec4 chipTex=texture2D(chip,uv*.213);
    vec4 rainTex=texture2D(weather,uv*vec2(.087,.071));
    vec3 pavement=vec3(.305,.3,.296)+(chipTex.b-.5)*.212;
    float mark=step(abs(lane-3.937),.057)+step(between,.057)*step(abs(mod(d+5.,9.)-4.5),1.71);
    pavement+=vec3(.349,.332,.312)*mark;
    pavement*=1.-rainTex.g*.378*damp;
    pavement*=bounce*.974+keyLight*.379*surfaceLight(P,norm);
    float lamp=exp(-abs(dot(P.xz-playerPos.xz,playerDir.xz)+2.22)*1.46);
    float side=dot(P.xz-playerPos.xz,vec2(-playerDir.z,playerDir.x));
    float tail=mix(lampOutput[0].z,lampOutput[0].w,smoothstep(-.471,.471,side));
    pavement+=vec3(1.,.049,.021)*lamp*tail*(.11+brakePower*.42);
    gl_FragColor=vec4(aerial(pavement,P),1.);
    return;
  }
  vec4 rock=texture2D(chip,uv*.359);
  vec4 grit=texture2D(chip,uv*vec2(.129,.166)+.418);
  vec4 top=texture2D(weather,uv*vec2(.087,.071));
  vec4 shape=texture2D(fields,uv*vec2(.044,.018));
  float fine=(rock.b-.5)*.8+(grit.b-.5)*.58;
  float large=(top.r-.5)*.55+(shape.z-.5)*.45;
  float grain=large+fine;
  float shoulder=smoothstep(3.63,4.52,lane+.19*grain);
  float sideGutter=smoothstep(3.85,4.334,lane+grain*.07);
  float laneWear=.5+.5*sin(abs(abs(mod(wx,LANE)-LANE*.5))*3.59+.9+shape.x*.49);
  float wear=smoothstep(.03,1.,laneWear)*(1.-shoulder);
  float inside=max(paint.r,max(paint.g,paint.b));
  float wet=damp*(1.-inside*.442);
  float water=top.g*.95+shape.y*.39+.074*fine+.083*shoulder-wear*.053;
  float puddle=smoothstep(.643,.783,water+.029*rain)*wet;
  float moisture=wet*sat(.28+water*.56+fine*.06+laneWear*.035);
  float rough=sat(.643-.31*moisture-.321*puddle);
  float shading=staticShadow(P+norm*.046+sun*.036)*(1.-inside);
  float shadow=shading*shading;
  vec3 amb=bounce*(.847+.306*norm.y+.055*norm.x)*mix(1.,.377,inside);
  float lampPhase=.5-.5*cos(d*.7853981634);
  float pool=exp(-.094*sq(lane-2.42));
  amb+=max(paint,vec3(0.))*(.264+.511*lampPhase)*(.39+.61*pool);
  vec3 sunColor=keyLight*(.32+.41*max(0.,dot(norm,sun)));
  vec3 base=mix(vec3(.321,.317,.318),vec3(.373,.347,.309),sideGutter);
  base+=large*.159+fine*.285;
  base*=1.-.091*wear-.19*moisture-.16*puddle;
  base-=top.a*.131;
  // Worn thermoplastic paint with antialiased edges and intermittent centre line.
  float fw=max(.002,fwidth(wx));
  float broken=1.-smoothstep(1.692,1.72+fwidth(d),abs(mod(d+5.,9.)-4.5));
  float x=lane+grain*.008;
  float edge=1.-smoothstep(.049-fw*.52,.06+fw*.54,abs(x-3.937));
  float stripe=1.-smoothstep(.06-fw*.45,.072+fw*.57,between+grain*.008);
  float lines=max(edge,stripe*broken);
  lines*=smoothstep(-.44,-.16,fine+.41*large-top.a*.57);
  base=mix(base,vec3(.812,.79,.719)+grain*.29,lines*.83);
  // Depth and footprint of the deck combs are tied to the same bay
  // survey used for axle impulses and the two close-spaced audio taps.
  float spanAA=clamp(fwidth(d),.001,.53);
  if(timedRun>.5){
    // Timing transponders read the centre of each stripe. Scrub away a
    // little of the temporary chalk on the same wheel tracks as the road.
    float split=abs(d-round(d/4000.)*4000.);
    float border=1.-smoothstep(3.783-fw,3.8+fw,x);
    float cover=border*smoothstep(-.493,-.172,fine+.41*large-top.a*.57)*(1.-wear*.235);
    if(d>23995.&&d<24005.){
      // A three-rank chequer, filtered analytically down to the horizon.
      float linesAA=max(fw,spanAA);
      float sx=sin((coord.x+.1725)*9.106065);
      float sy=cos((d-24000.)*9.106065);
      float aa=clamp(linesAA*6.28,.026,.99);
      float blocks=.5+.5*clamp(sx/aa,-1.,1.)*clamp(sy/aa,-1.,1.)*(1.-smoothstep(.072,.325,linesAA));
      vec3 flag=mix(vec3(.066,.065,.071),vec3(.895,.882,.804),blocks);
      base=mix(base,flag+grain*.19,cover*(1.-smoothstep(.509-.54*spanAA,.526+.54*spanAA,split)));
    }else{
      float center=1.-smoothstep(.079-.52*spanAA,.099+.52*spanAA,split);
      float brass=1.-smoothstep(.024-.48*spanAA,.033+.48*spanAA,abs(split-.191));
      vec3 gold=vec3(.952,.454,.047);
      base=mix(base,vec3(.857,.835,.769)+grain*.19,cover*center);
      base=mix(base,gold+grain*.124,cover*brass*(1.-smoothstep(.124,.482,spanAA)));
    }
  }
  float toothAA=clamp(fwidth(coord.x),.001,.173);
  if(paint.r<-.61){
    float along=(1.+paint.r)*2.;
    float pitch=abs(fract(coord.x*10.31)-.5);
    float slot=mix(.016,.047,1.-smoothstep(.19,.28+toothAA,pitch));
    float bed=(1.-smoothstep(.159-spanAA*.55,.181+spanAA*.55,along))*(1.-smoothstep(.101,.49,spanAA));
    float seal=1.-smoothstep(slot-spanAA*.5,slot+.006+spanAA*.5,along);
    float fix=length(vec2(abs(fract(coord.x*3.51)-.5)*.2849,along-.112));
    float bolt=1.-smoothstep(.011-toothAA*.43,.016+toothAA*.45,fix);
    vec3 plate=vec3(.317,.309,.288)*(.93+grain*.19)-vec3(.123*bolt);
    plate=mix(plate,vec3(.041,.045,.049),seal);
    base=mix(base,plate,bed);
    puddle*=1.-bed;
    moisture=mix(moisture,.21,bed);
  }
  float seal=1.-smoothstep(.006,.015,abs(x-4.106));
  base*=1.-.15*seal;
  float occlusion=1.-.44*smoothstep(3.96,4.588,lane)-.109*shoulder;
  float ao;
  vec3 artificial=localLight(P,playerPos,playerDir,brakePower,max(inside,lampsOn),grain,lampOutput[0],ao);
  if(crashLight.w>0.){
    vec3 q=crashLight.xyz-P;
    artificial+=vec3(1.,.317,.059)*crashLight.w*.63/(.31+dot(q,q));
  }
  for(int i=0;i<6;i++){
    vec4 car=cars[i];
    vec3 dp=car.xyz-P;
    if(dot(dp,dp)<1089.){
      float a;
      artificial+=localLight(P,car.xyz,axes[i],car.w,max(inside,lampsOn),grain,lampOutput[i+1],a);
      ao*=a;
    }
  }
  vec2 bump=(rock.rg-.5)*.87+(grit.rg-.5)*.36+(top.br-.5)*.21;
  if(rain>.025&&inside<.88&&dist<24.&&puddle>.02){
    vec2 pulses=rings(uv*1.911,clock*2.37)+rings(uv*2.746-.318,clock*3.13)*.759;
    float strength=rain*puddle*(1.-inside)*(1.-smoothstep(6.,24.,dist));
    bump+=pulses*strength*.783;
    artificial+=vec3(.247,.279,.326)*abs(pulses.x+pulses.y)*strength;
  }
  vec3 nr=normalize(norm+vec3(bump.x,0.,bump.y)*(.273-.208*puddle));
  vec3 halfWay=normalize(v+sun);
  float nH=sat(dot(nr,halfWay));
  float fres=pow(1.-sat(dot(norm,v)),3.16);
  vec4 clip=mirrorVP*vec4(P,1.);
  vec2 uvRefl=clip.xy/clip.w*.5+.5;
  // Measure the clean footprint. Derivatives of noisy normals otherwise
  // select abrupt, very coarse mip levels within a single glassy puddle.
  vec2 texels=uvRefl*vec2(textureSize(mirrorMap,0));
  vec2 du=dFdx(texels),dv=dFdy(texels);
  float footprint=.5*log2(max(1.,max(dot(du,du),dot(dv,dv))));
  float lod=min(3.,footprint)+.29+rough*2.33;
  float distortion=mix(.061,.007,puddle)*(.4+.6*(1.-smoothstep(6.,150.,dist)));
  vec2 ripples=(top.rb-.5)*.0035+(grit.rg-.5)*.0011;
  uvRefl+=(bump*distortion+ripples*puddle)*vec2(.694,1.278);
  vec3 env=textureLod(mirrorMap,clamp(uvRefl,.002,.998),lod).rgb;
  float valid=smoothstep(0.,.04,min(min(uvRefl.x,uvRefl.y),min(1.-uvRefl.x,1.-uvRefl.y)));
  float reflectivity=(.033+fres*.316)*moisture+(.31+.36*fres)*puddle+.036*fres;
  reflectivity*=(1.-lines*.34)*smoothstep(0.,.135,damp);
  reflectivity*=valid*(1.-.61*shoulder)*(1.-smoothstep(75.,201.,dist));
  vec3 c=base*(amb+sunColor*shadow+artificial*.84)*occlusion;
  c=mix(c,env,reflectivity);
  float spec=.107*pow(nH,53.)+moisture*.287*pow(nH,284.)+puddle*1.91*pow(nH,1441.);
  float quartz=smoothstep(.601,.891,rock.b+.204*grit.b-.163*wear);
  float sparkle=pow(nH,114.)*quartz*(1.-.86*puddle);
  c+=keyLight*(spec+.267*sparkle)*shading;
  if(inside>.01){
    // Reflected area lights stretch across damp, banked concrete.
    vec3 R=reflect(-v,nr);
    float h=max(.062,R.y);
    vec3 ray=R*(6.28/h);
    float rx=coord.x+dot(ray.xz,vec2(-playerDir.z,playerDir.x));
    float rs=d+dot(ray,playerDir);
    float width=abs(abs(rx)-2.42);
    float dl=abs(mod(rs,8.)-4.);
    float bar=exp(-width*.94-max(0.,dl-1.12)*.81);
    c+=paint*(.07*pool*lampPhase+bar*(.048+.205*puddle))*smoothstep(.06,.434,h);
  }
  c+=artificial*(.21+moisture*.31+fine*.14);
  c*=ao;
  gl_FragColor=vec4(aerial(c,P),1.);
}`,pi=V2+h0+b0+`
uniform sampler2D schist,chip,slate;
uniform float damp;
uniform vec2 canopySample;
`+Tt+`
void main(){
  if(P.y<.3)discard;
  vec3 n=normalize(N);
  float alpine=highPass(P);
  if(passId>.5){
    vec3 hill=mix(vec3(.293,.269,.221),vec3(.204,.238,.084),smoothstep(.142,.862,n.y));
    float small=texture2D(fields,P.xz*.17).r;
    hill*=.83+.294*small;
    if(alpine>.04)hill=mix(hill,firn(small,.52),snowDepth(P,n,alpine,small,paint.r));
    hill*=ambientLight(n,P)+keyLight*(.079+sat(dot(n,sun)))*surfaceLight(P,n);
    gl_FragColor=vec4(aerial(hill,P),1.);
    return;
  }
  float delta=coord.y-odometer;
  float reach=abs(delta)/(delta>0.?terrainReach.x:terrainReach.y);
  if(reach>.68){
    float cover=smoothstep(.878,.992,reach);
    float phase=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+canopySample.x);
    if(cover>phase)discard;
    if(reach>=.837){
      gl_FragColor=vec4(aerial(highlandColour(P,n),P),1.);
      return;
    }
  }
  vec3 r=normalize(cameraPosition-P);
  // Faces are wound uphill. Flipping an interpolated normal at the eye
  // terminator put a straight black seam through an otherwise smooth bank.
  vec4 imprint=groundContact(P);
  vec2 tuv=coord;
  vec2 uv=vec2(abs(tuv.x)+P.y*.32,tuv.y);
  vec2 vert=vec2(tuv.y+P.x*.132,P.y+abs(tuv.x)*.264);
  vec4 rock=texture2D(schist,uv*.513);
  vec4 stone=mix(texture2D(slate,vert*.158),texture2D(schist,uv*.203),smoothstep(.247,.867,n.y));
  vec4 large=texture2D(fields,uv*.027);
  // Cracks run across the cut, while water drains down its exposed faces.
  // Read the same fields on the two banks so the gravel at the foot of the
  // slope shares its colour with the rock it has broken away from.
  vec4 flint=texture2D(chip,uv*.743);
  vec2 runoff=vert*vec2(.256,.032)+vec2(large.g*.038,large.a*.123);
  vec4 seam=texture2D(fields,runoff);
  float dist=length(cameraPosition-P);
  float nearRock=1.-smoothstep(27.,72.,dist);
  float wall=1.-smoothstep(.42,.82,n.y);
  float detail=stone.b*.6+rock.b*.35+large.y*.21-.56;
  float fine=(flint.b-.475)*nearRock;
  float edge=smoothstep(.22,1.,abs(coord.x)-4.21);
  float exposed=stone.a*.53+rock.b*.25+large.b*.22;
  float ravine=smoothstep(.54,.77,seam.r*.63+seam.a*.24+rock.a*.13);
  float channel=ravine*wall;
  float band=abs(large.a-.51+.11*(stone.b-.51)+.17*(rock.a-.5));
  float strata=(1.-smoothstep(.013,.029+fwidth(band),band))*wall;
  float dampStone=damp*(.32+.46*ravine+.19*wall);
  float shelf=n.y+.32*(stone.a-.5)+.47*(large.r-.5)+.31*(rock.a-.5)+.12*forest;
  // Swales, pockets between strata and disaggregated granite. A few
  // broad mats of fine liverwort break the large, bare incline below a cut.
  vec2 growthUV=vert*vec2(.082,.126)+vec2(.063,.126)*(seam.ra-.5);
  vec3 matNoise=texture2D(fields,growthUV).rgb;
  float shelter=smoothstep(.411,.633,.52*matNoise.g+.271*matNoise.b+.209*seam.g+
                            .21*(stone.b-.49)+.179*(flint.b-.47));
  float colony=edge*wall*shelter*(1.-alpine);
  float m=smoothstep(.503,.817,shelf+.13*ravine+.226*colony);
  float moss=smoothstep(.59,.75,seam.g+.22*(rock.b-.52)+.22*channel);
  vec3 grass=mix(vec3(.107,.117,.037),vec3(.287,.327,.105),sat(stone.a+large.r*.6-.33));
  grass+=.335*detail+.206*fine;
  // Shallow hollows trap copper leaf litter, patches of scree and pine duff.
  float litter=smoothstep(.41,.736,large.b*.601+rock.a*.399+.34*fine)*forest;
  grass=mix(grass,vec3(.247,.17,.092)+.41*detail+.29*fine,litter*.74);
  vec3 sand=vec3(.287,.253,.209)+detail*.275+fine*.38;
  vec3 granite=mix(vec3(.192,.211,.228),vec3(.571,.492,.398),exposed);
  granite+=detail*.612+.31*fine;
  granite*=1.-.281*strata-.31*channel;
  vec3 calcite=vec3(.397,.389,.348)*(.788+.597*seam.g+.638*fine);
  granite=mix(granite,calcite,wall*smoothstep(.469,.733,matNoise.r+.147*detail)*.679);
  vec3 velvet=mix(vec3(.143,.153,.045),vec3(.371,.398,.149),sat(.117+.69*rock.a+.211*large.b));
  granite=mix(granite,velvet*(.829+.411*stone.b+.47*detail+.54*fine),colony*.792);
  granite=mix(granite,grass,moss*(.204+.401*forest+.158*ravine));
  grass=mix(grass,grass*vec3(1.12,.94,.82),alpine);
  float talus=smoothstep(.528,.79,large.g*.39+flint.a*.253+rock.a*.357+.197*(1.-edge));
  float lip=(1.-smoothstep(5.2,8.4,abs(coord.x)))*(1.-wall);
  vec3 col=mix(sand,mix(granite,grass,m),edge);
  col=mix(col,sand*vec3(.964,1.,1.054),talus*lip);
  // Soil darkens under the surveyed footprint, transitioning to
  // mineral fragments, moss and fractured rock at each actual boundary.
  float crease=sat(imprint.z+(stone.a-.5)*.51*imprint.z);
  float concavity=imprint.y*(.793+.312*rock.a+.238*(seam.r-.532));
  float green=forest*.57+.353*moss+.149*damp+.153*channel+.092*(1.-alpine)+.33*colony;
  vec3 shale=mossAndGravel(vec3(.172,.156,.121),vec3(.328,.302,.273),P,rock.b,stone.b,
                           .581+.35*(stone.a-.5),green);
  col=mix(col,shale,crease*.865*(1.-.7*alpine));
  float mulch=concavity*(1.-crease)*forest;
  col=mix(col,vec3(.191,.126,.062)*(.52+flint.b),mulch*.481);
  col*=1.-dampStone*(.217-.099*m);
  float sh=surfaceLight(P,n);
  float snow=snowField(P,normalize(N),alpine,stone.b,paint.r,.68*flint.a+.32*seam.g)*edge;
  vec3 micro=vec3(rock.r-.5,stone.g-.5,stone.r-.5);
  micro.xz+=(flint.rg-.5)*nearRock*.277;
  micro.y+=strata*.143-channel*.086;
  float duffAmount=sat(forest*(.417+.52*m+.291*litter)+.307*moss-.391*crease-.257*wall+.566*colony);
  float weight=(1.-smoothstep(10.,27.,dist))*(.943-.197*m)*(1.-.625*wall);
  duff(col,micro,P,n,r,large,seam,dist,duffAmount,weight);
  col=mix(col,firn(rock.b,sh),snow);
  micro-=n*dot(micro,n);
  n=normalize(n+micro*(1.036-.751*snow));
  float nl=max(0.,dot(n,sun));
  col*=ambientLight(n,P)+keyLight*(nl+.163)*sh;
  col*=mix(.706+.429*large.b,.868+.143*large.b,snow);
  col*=1.-min(.562,.49*concavity)*(1.-.39*snow);
  float glimmer=pow(sat(dot(n,safeNorm(sun+r))),32.);
  col+=keyLight*(sh*dampStone*glimmer*(.021+.155*ravine)*(1.-m*.71)*(1.-snow));
  if(reach>.68)col=mix(col,highlandColour(P,normalize(N)),smoothstep(.68,.837,reach));
  gl_FragColor=vec4(aerial(col,P),1.);
}`,p3=`
varying vec4 vScuff;
uniform sampler2D chip,schist;
void main(){
  vec3 n=normalize(N);
  vec3 V=normalize(cameraPosition-P);
  if(dot(n,V)<0.)n*=-1.;
  float spec=sat(coord.x);
  vec3 c=paint;
  vec2 uv=vec2(P.x+P.z*.748,P.y+P.x*.21);
  vec3 dir=reflect(-V,n);
  float sh=surfaceLight(P,n);
  float nl=sat(dot(n,sun));
  float s=pow(sat(dot(normalize(V+sun),n)),122.);
  vec4 tex=texture2D(chip,uv*.72);
  float grain=tex.z-.5;
  c*=1.+grain*.33;
  if(coord.x<-.5&&coord.x> -2.){
    vec2 knotUV=vec2(P.z*.132+P.x*.091,(P.y+P.x*.112)*3.283);
    vec4 knot=texture2D(fields,knotUV);
    vec4 fibre=texture2D(schist,knotUV*vec2(.31,1.53)+knot.r*.035);
    c*=.614+knot.b*.452+fibre.b*.484;
    c+=vec3(.09,.128,.03)*smoothstep(.543,.947,knot.r);
    spec=.184;
  }
  c*=ambientLight(n,P)+(nl+.144)*sh*keyLight;
  c+=spec*(sh*s*keyLight+.27*smoothstep(-.06,.159,dir.y)*bounce);
  if(coord.x>6.){
    float along=coord.x-2048.,h=coord.y;
    float aa=clamp(fwidth(along),.001,.12);
    float joint=abs(mod(along+6.,12.)-6.);
    float plate=(1.-smoothstep(.012,.018+aa,joint))*.55;
    float pad=(1.-smoothstep(.105,.118+aa,joint));
    float off=abs(mod(along+2.,4.)-2.);
    vec2 uv=vec2(along*.194,h*1.14);
    vec4 colour=texture2D(fields,uv*vec2(.17,.43));
    vec4 metal=texture2D(schist,uv*vec2(1.37,2.38));
    vec3 shine=reflect(-V,normalize(n+vec3(metal.g-.5,metal.r-.5,metal.b-.5)*.084));
    float steel=.53+.37*smoothstep(-.116,.43,shine.y);
    float lightSky=smoothstep(.02,.74,shine.y);
    float angle=1.-abs(dot(n,V));
    float lip=exp(-abs(h-.804)*172.);
    vec3 glaze=mix(bounce*.213,mist*.938,lightSky);
    glaze+=sh*keyLight*(.185*lip+pow(max(0.,dot(shine,sun)),63.)*1.237);
    float reflectivity=steel*(.211+.428*angle*angle)+.237*lip;
    c=mix(c,glaze*(.715+.275*sh),reflectivity);
    c*=1.1-.397*(1.-metal.b)+grain*.158+colour.g*.181;
    c*=1.-plate-.113*pad-.122*(1.-smoothstep(.025,.219,off));
    float grime=smoothstep(.66,.93,colour.r+.284*metal.b+.279*max(0.,.689-h));
    c=mix(c,c*vec3(.895,.641,.384),grime*.761);
    vec2 bolt=vec2(joint-.077,abs(h-.625)-.116);
    float aa2=min(.02,.67*aa);
    float r=length(bolt);
    float dark=1.-smoothstep(.014,.019+aa2,r);
    c*=1.-.586*dark;
    c+=bounce*(1.-smoothstep(.006,.011+aa2,r))*(.63+clamp(bolt.y*51.,-.52,.46));
  }else if(coord.x< -6.){
    float along=-coord.x-2048.;
    float groove=abs(fract(along*.5+.5)-.5);
    float wear=texture2D(schist,uv*.239).a;
    float notch=1.-smoothstep(.002,.006+.51*fwidth(along),groove);
    float damp=smoothstep(.012,.133,coord.y+grain*.061+wear*.052);
    c*=mix(.471,1.016,damp)*(.748+.347*wear+grain*.234);
    c*=1.-.61*notch;
    c+=.086*grain-.075*smoothstep(.236,.703,wear*.87+grain*.91);
  }else if(coord.x>2.&&coord.x<2.2){
    // Close-up prism embossing softens into a single return lobe once
    // the individual cells are below a pixel. Face-on glass lights up
    // more strongly when the headlights come on at dusk or in rain.
    float incidence=sat(dot(V,n));
    vec2 grid=uv*vec2(273.,281.);
    vec2 cell=fract(grid+floor(grid.y)*vec2(.5,0.))-.5;
    float aa=1.-smoothstep(.42,1.26,length(fwidth(grid)));
    float prism=1.+aa*(.23-.62*length(cell));
    float front=pow(incidence,9.);
    float glint=front*(.212+.75*dusk+.36*rainCloud);
    c=mix(c,c*paint,.236)+paint*prism*(coord.y+glint);
  }else c+=paint*coord.y;
  if(vScuff.a>.006){
    // Torn edges run parallel with the motion of the body.
    float h=coord.x>6.?coord.y:P.y;
    float along=coord.x>6.?coord.x-2048.:P.z;
    vec2 abrasion=texture2D(schist,vec2(.132*along,h*13.4)).bg;
    float height=coord.x>6.?1.-smoothstep(.068,.206,abs(h-.618)):1.;
    float groove=smoothstep(.316,.728,abrasion.x+.098*grain);
    float cover=height*vScuff.a*groove;
    vec3 primer=mix(vScuff.rgb,vec3(.757,.716,.662),smoothstep(.48,.82,abrasion.y));
    c=mix(c,primer*(ambientLight(n,P)+keyLight*(.135+nl)*sh),cover);
  }
  gl_FragColor=vec4(aerial(c,P),1.);
}`,v3=`
uniform sampler2D signs;
uniform float lampsOn,damp;
void main(){
  vec3 n=safeNorm(N);
  vec3 view=normalize(cameraPosition-P);
  float near=1.-smoothstep(27.,78.,length(cameraPosition-P));
  float nl=sat(dot(n,sun));
  // Both plate skins cast shadows. Account for the filter footprint on
  // a grazing surface and keep the supports from showing through when
  // backlit. The fittings and pole keep their tighter contact shadows.
  bool plate=paint.z<.5||abs(paint.z-3.)<.5;
  float span=212.*shadePixel*sqrt(1.-nl*nl);
  float bias=plate?clamp(span-.036-.034*nl,0.,.126):0.;
  float sh=surfaceLight(P+n*bias,n);
  if(plate)sh*=smoothstep(0.,.14,nl);
  vec3 amb=ambientLight(n,P);
  vec3 ambient=amb+keyLight*(.135+nl*.614)*sh;
  vec3 c;
  if(paint.z<.5){
    // Let the hardware integrate the printed edges over the whole pixel.
    // Negative mip bias on a distant sign makes the digits flash in motion.
    vec3 base=texture2D(signs,coord).rgb;
    vec3 delta=P-playerPos;
    float along=dot(delta,playerDir);
    float across=abs(dot(delta.xz,vec2(-playerDir.z,playerDir.x)));
    float beam=smoothstep(.7,8.,along)*(1.-smoothstep(42.,96.,along));
    beam*=1.-smoothstep(.15,.43,across/max(1.,along));
    float glow=pow(sat(dot(n,view)),6.)*(.053+.114*dusk+.054*rainCloud+.146*lampsOn*beam);
    c=base*min(vec3(1.014),ambient+(.357+glow));
    if(near>.0){
      // The clamp rails are bonded to the reverse. Only the laminate and
      // a trace of road spray cross the printed face. Local metres keep
      // the return from sliding as the camera moves along the pass.
      vec2 xy=paint.xy;
      vec3 foil=texture2D(fields,xy*vec2(4.23,1.67)+.23).rgb;
      float dust=(1.-smoothstep(-.44,-.203,xy.y))*(.27+.73*foil.g);
      float satin=.975+.05*foil.r-.044*dust;
      float flash=pow(sat(dot(safeNorm(view+sun),n)),42.);
      c*=mix(1.,satin,near);
      c+=near*((.068+.08*damp)*sh*flash+.012*glow)*keyLight;
    }
  }else{
    vec3 R=reflect(-view,n);
    float h=pow(sat(dot(n,safeNorm(sun+view))),82.);
    float k=paint.z;
    vec3 alloy=k<1.5?vec3(.341,.363,.393):k<2.5?vec3(.631,.662,.701):
        k<3.5?vec3(.253,.276,.297):k<4.5?vec3(.173,.186,.203):k<5.5?vec3(.483,.507,.542):vec3(.054,.059,.067);
    float grain=texture2D(fields,(P.xy+P.zy*.623)*.583).b;
    c=alloy*(ambient*(.901+.215*grain)+bounce*.377*smoothstep(-.39,.6,R.y));
    c+=keyLight*(.069+.712*sh)*h*step(k,5.5);
  }
  gl_FragColor=vec4(aerial(c,P),1.);
}`;function g3(e){let t=r=>new lt.ShaderMaterial({defines:r===u3+m3?{WIDE:e0.toFixed(4),INNER:m0.toFixed(4),LANES:Gt+".",LANE:(2*(e0+3.937)/Gt).toFixed(4)}:r===p3?{RAIL:1}:r===T2?{BROOK:1}:{},vertexShader:ui,fragmentShader:e1+mi+r,uniforms:e,side:r===v3?lt.FrontSide:lt.DoubleSide}),n=t("void main(){if(P.y<.3)discard;gl_FragColor=vec4(0.);}");return n.name="Near bank depth",n.colorWrite=!1,{stream:t(T2),road:t(u3+m3),hill:t(pi),hard:t(p3),sign:t(v3),bankDepth:n}}var P1=F(I(),1);var At=5,vi=["road","hill","hard","sign"];function gi(e,t){let n=e.geometry,r=e.parent.userData,i=t==="hard",a=t==="sign",o=i&&r.contour?r.worksFull:0,s=i?r.contour||r.worksCount:a?r.farCount:n.index.count;return!s||i&&n.attributes.position.version!==0?null:{mesh:e,start:o,size:s}}function xi(e,t){let n=0,r=0;for(let s of e){let l=s.mesh.geometry;if(s.offset=r,s.base=n,r+=s.size,!t){n+=l.attributes.position.count;continue}let c=new Int32Array(l.attributes.position.count).fill(-1),h=l.index.array;for(let f=s.start;f<s.start+s.size;f++)c[h[f]]<0&&(c[h[f]]=n++);s.remap=c}let i=new P1.BufferGeometry,a=e[0].mesh.geometry,o=n<65536?new Uint16Array(r):new Uint32Array(r);for(let s of e){let l=s.mesh.geometry.index.array;for(let c=0;c<s.size;c++){let h=l[c+s.start];o[s.offset+c]=t?s.remap[h]:s.base+h}}i.setIndex(new P1.BufferAttribute(o,1));for(let[s,l]of Object.entries(a.attributes)){let c=l.itemSize,h=new l.array.constructor(n*c);for(let f of e){let d=f.mesh.geometry.attributes[s].array;if(!t)h.set(d,f.base*c);else for(let v=0;v<f.remap.length;v++){let m=f.remap[v];if(!(m<0))for(let g=0;g<c;g++)h[m*c+g]=d[v*c+g]}}i.setAttribute(s,new P1.BufferAttribute(h,c,l.normalized))}i.boundingSphere=new P1.Sphere;for(let s of e)i.boundingSphere.union(s.mesh.geometry.boundingSphere),s.remap=null;return i}function yi(e,t){let n=[];for(let a of t){let o=a.getObjectByName(e);if(!o)continue;let s=gi(o,e);s&&n.push(s)}if(n.length<2)return;let r=n[0].mesh,i=new P1.Mesh(xi(n,e==="hard"||e==="sign"),r.material);return i.frustumCulled=!1,i.matrixAutoUpdate=i.matrixWorldAutoUpdate=!1,i.name=e,i.renderOrder=r.renderOrder,i.layers.set(9),i.visible=!1,{strip:i,pieces:n}}function bi(e,t){let n=e.mesh,r=n.geometry;return n.parent.visible&&n.visible&&r.attributes.position.version===0&&r.drawRange.start===e.start&&Math.min(r.index.count,r.drawRange.count)===e.size&&t.intersectsSphere(r.boundingSphere)}var Ae=class{constructor(t){h1(this,"root",new P1.Group);h1(this,"blocks",new Map);h1(this,"frustum",new P1.Frustum);h1(this,"matrix",new P1.Matrix4);h1(this,"hidden",[]);this.root.visible=!1,this.root.name="Road strips",t.add(this.root)}sync(t,n,r){let i=Math.floor((n-2)/At)*At,a=n+r-At+1;for(let[o,s]of this.blocks)if(!(o>=i&&o<=a&&s.rows.every((l,c)=>t.get(o+c)===l))){this.blocks.delete(o);for(let{strip:l}of s.bands)l.removeFromParent(),l.geometry.dispose()}for(let o=i;o<=a;o+=At){if(this.blocks.has(o))continue;let s=Array.from({length:At},(c,h)=>t.get(o+h));if(s.includes(void 0))continue;let l=[];for(let c of vi){let h=yi(c,s);h&&(this.root.add(h.strip),l.push(h))}this.blocks.set(o,{rows:s,bands:l})}}begin(t){this.root.visible=!0;let n=this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse));for(let r of this.blocks.values())for(let{strip:i,pieces:a}of r.bands){let o=0,s=0,l=0;for(let f=0;f<a.length;f++)l=bi(a[f],n)?l+1:0,l>s&&(s=l,o=f+1-s);if(i.visible=s>1,!i.visible)continue;let c=a[o].offset,h=a[o+s-1];i.geometry.setDrawRange(c,h.offset+h.size-c);for(let f=o;f<o+s;f++){let d=a[f].mesh;this.hidden.push(d),d.visible=!1}}}end(){for(let t of this.hidden)t.visible=!0;this.hidden.length=0,this.root.visible=!1}};var Z=F(I(),1);function x3(e){if(e.lite||e.id!==0)return;let{position:t,finish:n}=e.body.attributes,r=t.array,i=n.array,a=0;for(;a<t.count&&!(i[2*a]===0&&r[3*a+1]>.97&&r[3*a+2]>1.8);)a++;if(a===t.count||a<e.wheel.attributes.position.count||a<(e.calipers?.position.length??0)/3)return;let o=!0;function s(d,v){let m=a;for(;a<m+v;a++)i[a*2]!==d&&(o=!1);return m}function l(){let d=s(14,606),v=s(2,1008);s(14,1008);let m=s(14,384),g=s(17,76),p=s(17,37),w=s(17,37);return{arm:d,base:v,hinge:m,studs:g,lower:p,upper:w,end:a}}let c=s(0,798),h=l();s(0,21);let f=l();if(s(14,231),s(15,99),o)return{first:c,left:h,right:f,end:a}}function _i(e,{first:t,left:n,right:r,end:i}){let a=/vFace\s*=\s*normal\s*;/.exec(e);if(!a)return;let o=a.index+a[0].length,s=e.slice(o).replace(/\bposition\b/g,"aeroPoint").replace(/\bnormal\b/g,"aeroNormal");return`
uniform vec4 wingPose, wingPins;
void liftWing(inout vec3 p,inout vec3 n){
  if(wingPose.y==0.)return;
  int i=gl_VertexID;
  if(i<${t}||i>=${i})return;
  if(i>=${r.arm})i-=${r.arm-n.arm};
  if(i>=${n.arm}&&i<${n.end}){
    // Both arms telescope above the shoe. No vertices in the free span
    // straddle this cut, including when a small dent reaches the mounts.
    if(i<${n.base}){
      if(p.y<.99)return;
    }else if(i<${n.hinge}||(i>=${n.studs}&&i<${n.lower}))return;
    if(i>=${n.lower}){
      p.yz+=(i<${n.upper})?wingPins.xy:wingPins.zw;
      return;
    }
  }
  mat2 pitch=mat2(wingPose.x,-wingPose.y,wingPose.y,wingPose.x);
  p.yz=pitch*p.yz+wingPose.zw;
  n.yz=pitch*n.yz;
}
${e.slice(0,o)}
  vec3 aeroPoint=position,aeroNormal=normal;
  liftWing(aeroPoint,aeroNormal);${s}`}function Pe(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}function y3(e,t,n,r){let i=.058*n+.177*r,a=Math.cos(i),o=Math.sin(i),s=1.028*(1-a)-2.00783*o+.044*n+.006*r,l=2.00783*(1-a)+1.028*o+.013*n;e[0]=a,e[1]=o,e[2]=s,e[3]=l,t[0]=.37293*((a-1)*1.03345+o*1.98987+s),t[1]=.37293*((a-1)*1.98987-o*1.03345+l),t[2]=.70335*((a-1)*1.03279+o*2.00182+s),t[3]=.70335*((a-1)*2.00182-o*1.03279+l)}function wi(e,t,n){if(e===t)return 1;let r=0;for(let i=3*n.first;i<3*n.end;i++)if(r=Math.max(r,Math.abs(t[i]-e[i])),r>=.016)return 0;return 1-Pe(.002,.016,r)}function b3(e,t){let n=x3(e.data),r=n||!e.data.lite&&t&&x3(t);if(!r)return;let i=_i(e.material.vertexShader,r);if(!i)return;e.material.vertexShader=i;let a=new Float32Array([1,0,0,0]),o=new Float32Array(4);if(e.material.uniforms.wingPose={value:a},e.material.uniforms.wingPins={value:o},!n)return;let s=e.data.body.attributes.position.array,l,c,h=1,f,d=0,v=0;return function(g){let{time:p,vel:w,brake:b}=g;if(!Number.isFinite(p))return;let u=e.shell.geometry.attributes.position;(u!==l||u.version!==c)&&(l=u,c=u.version,h=wi(s,u.array,n));let x=g.ride;if(x&&Number.isFinite(x.wingStroke)&&Number.isFinite(x.wingBrake)){x.wingTravel=h,y3(a,o,x.wingStroke*h,x.wingBrake*h);return}let y=Pe(16,40,w||0),_=Pe(.55,.95,b||0)*Pe(19,33,w||0);if(f===void 0||p<f)d=y,v=_;else{let M=p-f;d+=(y-d)*(1-Math.exp(-M*(y>d?4.7:2.9))),v+=(_-v)*(1-Math.exp(-M*(_>v?11:5)))}f=p,d<1e-5&&(d=0),v<1e-5&&(v=0),y3(a,o,d*h,d*v*h)}}var _3=[{lip:.268,stroke:.0076,front:.421},{lip:.279,stroke:.0068,front:.438},{lip:.227,stroke:.0089,front:.484}],Mi=`
uniform vec4 tyrePatch,tyreSpindle,tyreGround,tyreFold,tyreSplit;
uniform vec3 tyreUp,tyreProfile;
void flexCasing(inout vec3 p,inout vec3 n){
  // Rubber plus the raised tread sipes and sidewall type. Neither a body
  // insert nor a caliper shares the translated origin of a wheel mesh.
  vDistress=vec2(0.);
  bool torn=finish.x>=18.&&finish.x<=20.;
  bool rim=(finish.x==4.||finish.x==15.||finish.x==17.)&&p.x>.09&&p.x<.17;
  if(!torn && !rim && finish.x!=6. && finish.x!=3.)return;
  float radius=tyreProfile.x,lip=tyreProfile.y;
  float rr=dot(p.yz,p.yz);
  if(rim){
    if(rr<(lip-.034)*(lip-.034)||rr>(lip+.003)*(lip+.003)||!any(greaterThan(tyreFold,vec4(.001))))return;
  }else if(!torn&&(rr<=lip*lip || rr>radius*radius+.0002 || abs(p.x)>.17))return;
  vec3 hub=modelMatrix[3].xyz-playerPos;
  float side=dot(hub,vec3(-playerDir.z,0.,playerDir.x));
  if(abs(side)<.55)return;
  bool front=dot(hub,playerDir)>0.;
  int i=(front?0:2)+(side>0.?1:0);
  // Use the final wheel matrix. A collision can bend the upright after
  // the suspension pose, but before this frame is drawn. Divide through
  // by radial scale to work in the canonical rear-wheel coordinates.
  float invScale=front?tyreProfile.z:1.;
  vec3 down=-(tyreUp*mat3(modelMatrix))*invScale;
  if(torn){
    // Flaps roll with the cut. A projecting end pinned to the pavement
    // spreads sideways instead of clipping through the road.
    float over=max(0.,dot(p,down)-(dot(hub,tyreUp)-.0083)*invScale);
    p-=down*over;
    p.x+=.39*over;
    return;
  }
  float stroke=tyrePatch[i];
  float invR=inversesqrt(rr);
  vec3 radial=vec3(0.,p.yz*invR);
  float slope=dot(radial,down);
  // A separated belt buckles around the original cut as the carcass
  // rotates. At the bottom the folded sidewall is forced flat by the
  // road. Moulding, raised lettering and tread all use this deformation.
  float folded=tyreFold[i]*invScale;
  if(folded>.0001){
    float rr0=rr*invR;
    float band=smoothstep(lip,lip+.022,rr0);
    float theta=tyreSplit[i];
    vec2 axis=-vec2(cos(theta),sin(theta));
    float seam=dot(axis,radial.yz);
    float s=dot(vec2(axis.y,-axis.x),radial.yz);
    float cut=smoothstep(.70,.995,seam);
    // Keep the moment of failure in wheel coordinates so the exposed
    // alloy, dent and separated shoulder stay in register as it rolls.
    vDistress=vec2(min(1.,folded*42.),seam);
    if(rim){
      float lipHit=smoothstep(lip-.033,lip-.005,rr0)*smoothstep(.88,.995,seam);
      float button=lipHit*smoothstep(.006,.036,folded);
      float arc1=smoothstep(.08,.27,abs(s));
      p-=radial*(.0088-.0021*arc1)*button;
      p.x+=button*(.0047*sin(s*12.)-.0038);
      n=normalize(n+button*vec3(.11,axis.y*s*1.283,-axis.x*s*1.283))*length(n);
      return;
    }
    float ground=smoothstep(.38,.93,slope);
    float ridge=sin(36.*s+p.x*62.)*.35+sin(11.*s+p.x*13.)*.65;
    float contraction=folded*mix(.44+.58*cut+.119*ridge,1.,ground);
    float crease=band*(1.-smoothstep(radius-.024,radius-.003,rr0));
    p.x+=sign(p.x)*folded*crease*(.29+.79*ground+.41*ridge*(.39+cut));
    p-=radial*contraction*band;
    n=normalize(n+vec3(ridge*.183,axis.y*s,-axis.x*s)*cut*band*min(1.,folded*42.))*length(n);
    radius-=contraction;
    rr=dot(p.yz,p.yz);
    invR=inversesqrt(max(.0001,rr));
  }
  if(rim || slope<=.54 || stroke<=0.)return;

  // Work in the wheel's rotating frame. The lower sector expands to the
  // free radius and then flattens against the road with a rounded edge.
  // All tread channels receive the same shift, preserving their depth.
  float r=rr*invR;
  float u=clamp((slope-.54)*2.5,0.,1.);
  float sector=u*u*(3.-2.*u);
  float ds=15.*u*(1.-u);
  float rise=abs(down.x)>.0001?max(0.,dot(hub,tyreUp)-tyreSpindle[i])*invScale:0.;
  float sag=radius*(1.-slope)-down.x*p.x+rise;
  float t=clamp(.5+(sag-stroke)*1.25/stroke,0.,1.);
  float base=tyreGround[i]*invScale*smoothstep(0.,.0016,stroke);
  float drop=base+mix(sag,stroke,t)-.4*stroke*t*(1.-t);
  float span=max(.008,radius-.010-lip);
  float wall=min(1.,(r-lip)/span);
  float dw=wall>=1.?0.:1./span;

  // The bulge peaks between the shoulder and bead. Keep that band flat
  // across the moulded letters, fading to zero at both rigid boundaries.
  float a=(r-lip)/.021,b=(radius-.010-r)/.026;
  float w=clamp(min(a,b),0.,1.);
  float bell=w*w*(3.-2.*w);
  float db=6.*w*(1.-w)*(a<b?1./.021:-1./.026);
  float amp=sign(p.x)*.67*stroke;
  vec3 lift=vec3(0.,down.yz/dot(down.yz,down.yz));
  p.x+=amp*bell*sector*sector;
  p+=lift*(drop*wall*sector);

  // Analytic inverse transpose of the two displacements (axial bulge
  // and vertical contact). The tread normal follows the road even when
  // the suspension is bent. Leave the original grain coordinates alone.
  vec3 gradSlope=vec3(0.,(down.yz-slope*radial.yz)*invR);
  vec3 gx=amp*sector*(sector*db*radial+2.*bell*ds*gradSlope);
  vec3 gy=drop*(sector*dw*radial+wall*ds*gradSlope)
          -(1.-t)*wall*sector*(vec3(down.x,0.,0.)+radius*gradSlope);
  float j=dot(gx,lift),k=gy.x,l=1.+dot(gy,lift),h=dot(n,lift);
  vec3 corrected=(l-j*k)*n-gx*(l*n.x-k*h)-gy*(h-j*n.x);
  // motor.js uses the model matrix for normals. Compensate its unequal
  // front wheel scales smoothly as the contact patch forms.
  corrected.x*=mix(1.,1./(invScale*invScale),wall*sector);
  n=corrected*inversesqrt(dot(corrected,corrected))*length(n);
}
`;function Si(e){let t=/vFace\s*=\s*normal\s*;/.exec(e);if(!t)return;let n=t.index+t[0].length,r=e.slice(0,n).replace(/void\s+main\s*\(\s*\)\s*\{/,a=>Mi+a),i=e.slice(n).replace(/\bposition\b/g,"tyrePoint").replace(/\bnormal\b/g,"tyreNormal");return r+`
  vec3 tyrePoint=position,tyreNormal=normal;
  flexCasing(tyrePoint,tyreNormal);`+i}function Ti(e,t,n,r,i){if(!e||!Number.isFinite(e.d)||!Number.isFinite(e.l))return .009;let a=Math.min(Math.abs(e.l),4.585),o=a<2.36?0:a<3.96?2.36:3.96,s=a<2.36?2.36:a<3.96?3.96:4.585;if(D(e.d,e.l,-.00117*(a*(o+s)-o*s),i).sub(t),i.lengthSq()>9)return .009;let l=r-(i.x*n[0]+i.y*n[1]+i.z*n[2]);return Math.max(-.003,Math.min(.018,l))}function w3(e){let{data:t,material:n,rims:r}=e;if(t.lite||!_3[t.id])return;if(e.updateFlex)return e.updateFlex;let i=Si(n.vertexShader);if(!i)return;let{lip:a,stroke:o,front:s}=_3[t.id],l=e.position.clone(),c=new Float32Array(4),h=new Float32Array(4),f=new Float32Array(4),d=new Float32Array(3);n.vertexShader=i,n.uniforms.tyreProfile={value:new Float32Array([t.radius,a,t.radius/t.frontRadius])},n.uniforms.tyrePatch={value:h},n.uniforms.tyreSpindle={value:f},n.uniforms.tyreGround={value:c},n.uniforms.tyreFold={value:new Float32Array(4)},n.uniforms.tyreSplit={value:new Float32Array(4)},n.uniforms.tyreUp={value:d};function v(m){let g=m?.wheels,p=e.quaternion;d[0]=2*(p.x*p.y-p.w*p.z),d[1]=1-2*(p.x*p.x+p.z*p.z),d[2]=2*(p.y*p.z+p.w*p.x);let w=g?.length===4&&g[0].load+g[1].load+g[2].load+g[3].load>0;for(let b=0;b<4;b++){let{userData:u}=r[(b+2)%4],x=w?Math.max(0,Math.min(.65,g[b].load)):(b<2?s:1-s)*.5;h[b]=o*6*x/(1+2*x),f[b]=u.radius+u.rideOffset,u.belt&&(u.belt.visible=!1),n.uniforms.tyreFold.value[b]=0,n.uniforms.tyreSplit.value[b]=0,c[b]=Ti(w&&g[b],e.position,d,u.rideOffset,l)+25e-5}}return v(),v}var M3=Math.asin(.25510204081632654);function S3(e){e.rotation.order="YZX";let{x:t,z:n}=e.position;e.userData.arm={side:Math.sign(t),x:t,z:n,camber:0,stroke:0,swing:0,dx:0,dz:0,tilt:0}}function Ai(e,t,n,r){let i=e.userData.arm;i&&(i.x=t,i.z=n,i.camber=r,t+=i.dx,n+=i.dz,r+=i.tilt),e.position.x=t,e.position.z=n,e.rotation.z=r}function T3(e,t,n,r,i){let{arm:a,rideOffset:o}=e.userData,s=Number.isFinite(i?.z)&&Number.isFinite(i.x),l=s?o-r+t*i.z-n*i.x:0,c=Math.min(.066,Math.max(0,l-.003)),h=s&&i.z<0?Math.max(-M3,Math.min(M3,e.rotation.y)):0;if(a.stroke===c&&a.swing===h)return;a.stroke=c,a.swing=h;let{side:f}=a;a.dx=-f*(c*(.14+c*1.785)+.098*(1-Math.cos(h))),a.dz=-f*.098*Math.sin(h),a.tilt=f*Math.min(.052,c*1.35),Ai(e,a.x,a.z,a.camber)}var Pi=["Plain","Twin stripe","Targa","Tricolore"],Ci=["Gloss","Satin","Pearl"],Ei=["Factory","Silver","Bronze","Graphite"],ki=[Pi,Ci,Ei];var A3=[[0,0,0],[2,0,2],[1,2,1],[3,0,2],[1,0,3],[3,2,3]];function P3(e){return Number.isInteger(e)&&A3[e]||A3[0]}function C3(e){return ki.map((t,n)=>{let r=e?.[n];return Number.isInteger(r)&&r>=0&&r<t.length?r:0})}var E3=`
uniform vec4 coachFinish;
vec3 forgedRim(float tone){
  return tone<1.5?vec3(.438,.447,.457):tone<2.5?vec3(.517,.309,.137):vec3(.069,.073,.079);
}
float inkBand(float d,float mid,float halfWidth,float aa){
  return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(d-mid));
}
#ifndef LITE
float numeralStroke(vec2 p,vec2 a,vec2 b){
  vec2 line=b-a;
  vec2 nearPt=a+clamp(dot(p-a,line)/dot(line,line),0.,1.)*line;
  return length(p-nearPt);
}
// Enamel racing plates, painted numerals with a slight slant.
float raceNumeral(vec2 p,float digit){
  p.x-=p.y*.152;
  if(digit==2.){
    vec2 k=p-vec2(0.,.041);
    float d=length(k);
    float c=abs(d-.038);
    if(k.y<0.&&k.x<0.)c=length(k+vec2(.038,0.));
    if(k.y<-.024)c=length(k-vec2(.029,-.024));
    float ramp=numeralStroke(p,vec2(.029,.017),vec2(-.039,-.069));
    float line=numeralStroke(p,vec2(-.039,-.069),vec2(.043,-.069));
    return min(c,min(ramp,line))-.0145;
  }
  if(digit==4.){
    float stem=numeralStroke(p,vec2(.023,-.076),vec2(.023,.073));
    float rise=numeralStroke(p,vec2(-.049,-.027),vec2(.016,.075));
    float line=numeralStroke(p,vec2(-.049,-.027),vec2(.044,-.027));
    return min(stem,min(rise,line))-.0145;
  }
  float ring=abs(length(p+vec2(0.,.035))-.041);
  if(digit==6.){
    float ramp=numeralStroke(p,vec2(-.034,-.012),vec2(.024,.073));
    return min(ring,ramp)-.014;
  }
  return min(ring,abs(length(p-vec2(0.,.041))-.036))-.014;
}
vec3 roundel(vec3 c,vec2 p,float aa){
  float r=length(p);
  if(r>.213+aa)return c;
  const vec3 ivory=vec3(.967,.933,.815);
  const vec3 ink=vec3(.036,.054,.071);
  float outer=1.-smoothstep(.203-aa,.203+aa,r);
  float rim=inkBand(r,.188,.005,aa);
  float id=coachFinish.w;
  float number=p.x<0.?(id<.5?2.:id<1.5?6.:8.):(id<.5?4.:id<1.5?8.:2.);
  p.x+=p.x<0.?.065:-.065;
  float printMask=1.-smoothstep(-aa,aa,raceNumeral(p,number));
  return mix(c,mix(ivory,ink,max(rim,printMask)),outer);
}
#endif
vec3 racingPaint(vec3 c,vec3 p){
  float aa=clamp(max(length(dFdx(p)),length(dFdy(p)))*.57,.00044,.073);
  const vec3 red=vec3(.876,.059,.014);
  const vec3 white=vec3(.944,.923,.848);
  const vec3 black=vec3(.023,.032,.048);
  const vec3 brass=vec3(.925,.653,.238);
  const vec3 green=vec3(.013,.427,.207);
  vec3 stripe=dot(c,vec3(.263,.656,.081))>.55?black:white;
  float x=abs(p.x),y=p.y,z=p.z;
  float livery=coachFinish.x;
  float rocker=y-.267-.036*smoothstep(-.7,.98,z);
  if(livery<1.5){
    float mask=max(inkBand(x,.099,.083,aa),inkBand(x,.209,.007,aa));
    mask=max(mask,inkBand(rocker,0.,.022,aa)*smoothstep(.703,.773,x));
    c=mix(c,stripe,mask);
  }else if(livery<2.5){
    float lane=abs(p.x-.234);
    c=mix(c,black,inkBand(lane,0.,.14,aa));
    c=mix(c,brass,max(inkBand(lane,.151,.006,aa),inkBand(p.x,.322,.018,aa)));
    if(x>.63){
      float slope=z-.372-.88*(y-.407);
      float side=smoothstep(.706,.808,x)*(1.-smoothstep(.91,1.08,y));
      float ribbon=max(inkBand(rocker,.021,.065,aa),inkBand(slope,.23,.15,aa)*smoothstep(-.055,.03,rocker));
      c=mix(c,black,ribbon*side);
      float pin=max(inkBand(slope,.021,.022,aa)*smoothstep(.061,.101,rocker),inkBand(rocker,.109,.007,aa));
      c=mix(c,brass,pin*side);
    }
    #ifndef LITE
      if(x>.742&&abs(z+.148)<.263)c=roundel(c,vec2(-sign(p.x)*(z+.148),y-.563),aa);
      if(z<-.98&&p.x<-.13&&y>.491)c=roundel(c,vec2(-p.x-.378,z+1.529)*1.107,aa);
    #endif
  }else{
    // One uninterrupted forty-five millimetre stripe per colour.
    float s=p.x;
    float w=.045;
    float mask=inkBand(s,0.,w*1.5,aa);
    if(x>.77){
      s=rocker-.013;
      w=.023;
      mask=inkBand(s,0.,w*1.5,aa)*smoothstep(.77,.85,x);
    }
    vec3 tricolor=mix(green,white,smoothstep(-w*.5-aa,-w*.5+aa,s));
    tricolor=mix(tricolor,red,smoothstep(w*.5-aa,w*.5+aa,s));
    c=mix(c,tricolor,mask);
  }
  return c;
}
`;var k3=["Viaggio Livia Turismo","Viaggio Rocca Q4","Viaggio Borgo Furgone"];var C1=F(I(),1);function z3(e){if(e.lite||e.calipers)return e;let{body:t,offset:n,radius:r,frontRadius:i,rear:a,front:o}=e,{position:s,normal:l,finish:c}=t.attributes,h=s.array,f=c.array,d=t.index.array,v=[s.count],m=s.count,g=3;for(;m;){let u=m-1,x=f[u*2];if(x!==11&&x!==15&&x!==16&&x!==17)break;let y=h[3*u],_=h[3*u+2],M=h[3*u+1]-(_<0?i:r),T=_-(_<0?o:a);if(Math.abs(Math.abs(y)-n)>.116||M*M+T*T>.0635)break;let S=(_<0?2:0)+(y>0?1:0);if(S!==g){if(S!==g-1)return e;v.unshift(m),g=S}m--}if(g!==0||m===0)return e;v.unshift(m);let p=d.length;for(;p&&d[p-1]>=m;)p--;if(p===0||p%3)return e;let w=new C1.BufferGeometry;for(let[u,x]of Object.entries(t.attributes)){let y=x.array.subarray(0,m*x.itemSize);w.setAttribute(u,new C1.BufferAttribute(y,x.itemSize,x.normalized))}w.setIndex(new C1.BufferAttribute(d.subarray(0,p),1)),w.boundingSphere=t.boundingSphere.clone();let b={cuts:v.map(u=>3*(u-m)),index:Uint16Array.from(d.subarray(p),u=>u-m),finish:f.subarray(m*2),position:h.subarray(m*3),normal:l.array.subarray(m*3)};return{...e,body:w,calipers:b}}function L3(e){let t=e.data.calipers;if(!t)return;let{position:n,normal:r,cuts:i,index:a,finish:o}=t,s=new C1.BufferGeometry,l=new C1.BufferAttribute(n.slice(),3).setUsage(C1.DynamicDrawUsage),c=new C1.BufferAttribute(r.slice(),3,!0).setUsage(C1.DynamicDrawUsage);s.setAttribute("position",l),s.setAttribute("normal",c),s.setAttribute("finish",new C1.BufferAttribute(o,2)),s.setIndex(new C1.BufferAttribute(a,1)),s.boundingSphere=e.data.body.boundingSphere.clone(),s.boundingSphere.radius+=.2;let h=new C1.Mesh(s,e.material);h.name="Verona \xB7 fixed calipers",e.add(h),e.material.addEventListener("dispose",()=>s.dispose());let f=e.rims.map(d=>({base:d.position.clone(),last:d.position.clone(),steer:0,camber:0}));return function(){let v=!1;for(let m=0;m<4;m++){let{position:g,rotation:p}=e.rims[m],{base:w,last:b}=f[m];if(p.y===f[m].steer&&p.z===f[m].camber&&g.equals(b))continue;v=!0,f[m].steer=p.y,f[m].camber=p.z,b.copy(g);let u=Math.cos(p.y),x=Math.sin(p.y),y=Math.cos(p.z),_=Math.sin(p.z),M=l.array,T=c.array;for(let S=i[m];S<i[m+1];S+=3){let A=n[S]-w.x,P=n[S+1]-w.y,C=n[S+2]-w.z,E=y*A-_*P;M[S]=g.x+u*E+x*C,M[S+1]=g.y+_*A+y*P,M[S+2]=g.z-x*E+u*C;let k=y*r[S]-_*r[S+1];T[S]=u*k+x*r[S+2],T[S+1]=_*r[S]+y*r[S+1],T[S+2]=-x*k+u*r[S+2]}}v&&(l.needsUpdate=c.needsUpdate=!0)}}var V0=F(I(),1);var D3=`
#ifndef LITE
uniform vec4 wheelWell;

vec3 archLiner(vec3 c,vec3 ambient){
  float x=abs(vLocal.x);
  if(x<.468||vLocal.y<.122||vLocal.y>.766)return c;
  bool front=vLocal.z<0.;
  float radius=front?wheelWell.z:wheelFinish.y;
  float z=vLocal.z-(front?wheelWell.x:wheelWell.y);
  float gap=length(vec2(z,max(0.,vLocal.y-radius)))-radius;
  // Follow the folded arch return and felt wheelhouse in the sprung
  // shell. Darken the recessed wall where it meets the undertray.
  float liner=1.-smoothstep(.018,.035,abs(gap-.0235));
  float edge=smoothstep(-.166,.149,x-wheelWell.w);
  float rib=inkBand(x-wheelWell.w,.066,.007,.004);
  return mix(c,c*(.32+.41*edge)+ambient*(.009+.027*edge+.022*rib),liner);
}

#ifndef COACH_SKIN
// Six small mould inserts cast the nominal section and aspect ratio on
// either side of the wheel. An insert is 14 mm wide, with 2.2 mm strokes.
float sizeStamp(vec2 p,float aa){
  bool classic=wheelFinish.w>1.5;
  float cell=floor((p.x+.042)/.014);
  float x=p.x+.035-cell*.014-p.y*.117;
  if(cell==3.)return inkBand(x-.37*p.y,0.,.0011,aa);
  int mask=cell<.5?91:cell<1.5?(classic?109:111):cell<2.5?109:
           cell<4.5?(classic?102:79):(classic?109:63);
  int crossbar=abs(p.y)<.00355?64:p.y>0.?1:8;
  int upright=p.y>0.?(x>0.?2:32):(x>0.?4:16);
  float a=(mask&crossbar)!=0?abs(p.y-(crossbar==1?.0071:crossbar==8?-.0071:0.)):.02;
  float b=(mask&upright)!=0?abs(abs(x)-.0043):.02;
  return inkBand(min(max(a,abs(x)-.0037),b),0.,.0011,aa);
}

vec3 radialTyre(vec3 c,int m,vec3 ambient,vec3 reflection,float shade,float r,float aa){
  float lip=wheelFinish.x,radius=wheelFinish.y,width=wheelFinish.z;
  float wall=smoothstep(.807*width,.978*width,vLocal.x);
  float wet=sat(.71*damp+.67*rain);
  vec3 gum=ambient*(.024+.033*wall)+reflection*(.009+.039*wet*wall);
  float pixel=max(aa,.46*max(fwidth(vLocal.y),fwidth(vLocal.z)));
  float stopped=1.-smoothstep(.00024,.028,vWheel.x);
  float detail=stopped*(1.-smoothstep(.0018,.0068,pixel));
  float raised=float(m==3&&r<radius-.019);
  // Sipes and lettering have their own physical mesh. Match the rest
  // of the rubber at speed so tiny strokes don't flicker as they revolve.
  if(m==3)c+=ambient*.051;
  float lanes=1.-smoothstep(.66*width,.814*width,abs(vLocal.x));
  float channel=lanes*(1.-smoothstep(radius-.007,radius-.001,r));
  c=(c+gum)*(1.-.56*channel-.61*detail*float(m==3)*(1.-raised));
  if(wall<.001)return c;
  float centre=.5*(lip+radius-.009);
  float t=r-centre;
  float relief=inkBand(r,lip+.014,.0021,aa);
  float edge=inkBand(abs(t),.0163,.0014,aa)-.86*inkBand(abs(t),.0138,.0013,aa);
  float shoulder=inkBand(r,radius-.027,.0015,aa)-inkBand(r,radius-.023,.0012,aa);
  vec3 light=ambient+.095*shade*keyLight;
  c+=wall*light*(.079*relief+.059*edge+.043*shoulder)*(1.-smoothstep(.0024,.008,aa));
  if(detail>.001&&abs(t)<.017&&wall>.85){
    float theta=atan(vLocal.y>=0.?-vLocal.z:vLocal.z,max(abs(vLocal.y),.00001));
    float u=theta*centre,s=abs(u);
    // Radial fluting between VELOCE and the two mould-release stamps.
    float rib=abs(fract((s+.293*t)/.0095)-.5);
    float panel=inkBand(s,.264,.063,pixel)*inkBand(t,0.,.009,pixel);
    float hatch=(1.-smoothstep(.07,.38,rib))*panel*(1.-smoothstep(.001,.0035,pixel));
    float arrow=inkBand(abs(s-.077)+.72*t,.008,.0019,pixel)*inkBand(t,0.,.009,pixel);
    float mark=0.;
    if(abs(u-.144)<.042&&abs(t)<.009)
      mark=sizeStamp(vec2(u-.144,t),pixel)*(1.-smoothstep(.0016,.0038,pixel));
    // The paint balance dot sits beside the modelled valve stem.
    float valve=wheelFinish.w==1.?1.3007963:1.1787963;
    float dotR=length(vec2(u-valve*centre,t));
    float dotMask=float(vLocal.y>0.)*(1.-smoothstep(.0047-pixel,.0047+pixel,dotR));
    c+=detail*(light*(.219*raised+.132*arrow+.194*mark+.067*hatch-.021*panel)
                +reflection*.032*raised+vec3(.263,.145,.024)*dotMask);
  }
  return c;
}

// Local tangent distance to the nearest repeated feature. The phase
// matches the authored wheel, where the lathe starts at local -Z.
float pitchOffset(float count,float phase,float r){
  float z=abs(vLocal.z)<.000001?.000001:-vLocal.z;
  float turn=(atan(vLocal.y,z)-phase)*.159154943;
  return (fract(turn*count+.5)-.5)*(6.283185307*r/count);
}

vec3 brakeSteel(vec3 c,int m,vec3 light,vec3 reflection,float r,float aa,float detail){
  float R=wheelFinish.x*.782,u=r/R;
  // The wear face picks up a broad anisotropic reflection of the sky.
  // It depends on height above the spindle, independent of wheel spin.
  float axis=sat(abs(vWheel.y)/r);
  float streak=axis*axis;
  float lap=smoothstep(.492,.581,u)*(1.-smoothstep(.902,.977,u));
  float broad=cos(r*392.)*(1.-smoothstep(.002,.0048,aa));
  float fine=cos(r*1594.)*(1.-smoothstep(.00045,.0013,aa));
  vec3 iron=vec3(.313,.296,.278)*light+reflection*.124;
  iron*=.815+.168*lap+.497*streak*streak+.052*broad+.045*fine;
  iron*=.32+.927*vFinish.y;
  if(m==17)iron=mix(c,iron,.739);
  // A small bevel catches the light on the four staggered rows of
  // drilled ports. At speed the openings average into the wear face.
  else if(detail>.001){
    vec2 row=u<.626?vec2(.571,0.):u<.729?vec2(.681,.081):
             u<.829?vec2(.777,.162):vec2(.881,.243);
    vec2 bore=vec2(pitchOffset(14.,row.y,r),r-R*row.x);
    float d=length(bore);
    float cut=1.-smoothstep(.0028-aa,.0036+aa,d);
    float glint=inkBand(d,.00396,.0008,aa)*sat(.65+bore.y*109.);
    iron=iron*(1.-.895*detail*cut)+light*(.169*detail*glint);
  }
  return iron;
}

void forgedParts(inout vec3 c,int m,vec3 ambient,vec3 reflection,float shade,float r,float aa){
  float lip=wheelFinish.x,width=wheelFinish.z;
  float R=lip*.782,x=vLocal.x;
  vec3 light=ambient+.16*keyLight*shade;
  float detail=(1.-smoothstep(.0011,.0058,aa))*(1.-smoothstep(.0007,.087,vWheel.x));
  if((m==17||m==3)&&x<.05){
    c=brakeSteel(c,m,light,reflection,r,aa,detail);
    return;
  }
  if(m==15){
    if(x>.02&&x<.044&&r>.967*R&&r<1.01*R){
      // Vent windows between the two iron plates, with narrow solid
      // cheek walls. The dark annulus persists at high angular speed.
      float slot=.723;
      if(detail>.001){
        float s=pitchOffset(36.,0.,r)+.32*(x-.033);
        slot=mix(slot,inkBand(s,0.,.061*R,aa),detail);
      }
      c=c*(1.-.819*slot*inkBand(x,.0325,.0058,aa))
         +light*.126*inkBand(abs(x-.0325),.008,.0015,aa);
      return;
    }
    if(x>.042&&x<.056&&r>.346*R&&r<.50*R&&detail>.001){
      // The brake bell is retained by ten shouldered bobbins.
      float d=length(vec2(pitchOffset(10.,.15,r),r-.432*R));
      c+=light*detail*(.311*inkBand(d,.0062,.0021,aa)-.09*inkBand(d,0.,.004,aa));
    }
    if(r>lip-.026&&x<width*.763)c*=.61;
  }
  if(m==17&&wheelFinish.w!=1.&&detail>.001){
    // Socket recesses in five lug screws, and in the 25 small screws
    // around the separate dish on the Strale. Leave the axle emblem lit.
    bool dish=x<.1;
    float core=dish?.19:.045;
    vec2 delta=abs(vec2(pitchOffset(dish?25.:5.,dish?0.:.62831853,r),r-core));
    float hex=max(delta.x,dot(delta,vec2(.5,.8660254)));
    float size=dish?.0027:.0043;
    c=c*(1.-.793*detail*inkBand(hex,0.,size,aa))
        +light*.349*detail*inkBand(hex,size+.0013,.0013,aa);
  }else if(m==16){
    float key=float(vLocal.y>0.)*inkBand(vLocal.z,0.,.0021,aa);
    c+=light*(vec3(.12,.012,.003)+.461*detail*key);
    c*=1.-.336*inkBand(r,.036,.0016,aa);
  }else if(r>lip-.018&&x>width*.874){
    float rim=inkBand(r,lip-.002,.0017,aa)-.73*inkBand(r,lip-.009,.0014,aa);
    c+=light*.19*rim*(1.-smoothstep(.002,.006,aa));
  }else if((m==4||m==13||m==17)&&r>.068){
    // Narrow turned grain on machined flats, filtered before it becomes
    // smaller than a pixel. The paint still colours the bevel beneath.
    float cut=cos(r*1397.)*(1.-smoothstep(.00045,.0015,aa));
    c+=light*(.078+.029*cut)*abs(vFace.x);
  }
  c=max(c,vec3(.002));
}
#endif
#endif
`;var N3=[[.262,.145,5],[.273,.147,7],[.221,.128,5],[.235,.126,5],[.243,.139,6],[.188,.111,12]];function R3(e,t,n,r){let i=.00364*Math.abs(e)*n/t;if(i<.04)return 0;if(i>=Math.PI)return .93;let a=Math.sin(i)/i,o=r?.64+.36*Math.max(0,Math.cos(i)):1;return .93*(1-a*o)}function I3(e){let{params:t,data:n}=e,r=n.variant??n.id,[i,a,o]=N3[r]??N3[0],s=r===0||r===1||r===3,l=new V0.Vector4(0,0,0,-1),c=new V0.Vector2,h=new V0.Vector4(0,0,0,0);return t.wheelAlignment={value:l},t.wheelMotion={value:c},t.wheelFinish={value:new V0.Vector4(i,n.radius,a,r)},n.lite||(t.wheelWell={value:new V0.Vector4(n.front,n.rear,n.frontRadius,n.offset)}),t.rotorGlow={value:h},function(d,v){let m=e.quaternion;if(l.set(e.position.x,e.position.z,-2*(m.x*m.z+m.w*m.y),2*(m.x*m.x+m.y*m.y)-1),d)for(let x=0;x<4;x++)h.setComponent(x,d.wheels[x].rotorGlow??0);else h.set(0,0,0,0);if(!v){c.set(0,0);return}let g=v.vel??v.speed??0,p=v.abs||0,w=v.tcs||0,b=g*(1-.073*p+.08*w),u=g*(1-.075*p+.081*w)*(1-(v.hand||0));c.set(R3(b,n.frontRadius,o,s),R3(u,n.radius,o,s))}}var U3=`
uniform vec4 wheelAlignment,rotorGlow;
uniform vec2 wheelMotion;
varying vec3 vWheel;
varying float vHeat;
#ifndef LITE
varying vec2 vDistress;
#endif
void wheelFrame(vec3 point){
  // Only wheel draws have their origin at a hub. The four physical
  // calipers share the body origin and never inherit the wheel blur.
  vWheel=vec3(-1.,0.,0.);
  vHeat=0.;
  vec2 hub=modelMatrix[3].xz-wheelAlignment.xy;
  vec2 forward=wheelAlignment.zw;
  float side=dot(hub,vec2(-forward.y,forward.x));
  if(abs(side)<.51)return;
  bool front=dot(hub,forward)>0.;
  vec3 spindle=sign(side)*modelMatrix[0].xyz;
  vec3 delta=point-modelMatrix[3].xyz;
  float height=delta.y-spindle.y*dot(spindle,delta);
  float along=dot(delta.xz,vec2(spindle.z,-spindle.x));
  vWheel=vec3(front?wheelMotion.x:wheelMotion.y,height,front?-along:along);
  // The simplified brake disc has its own dimensions. Never apply
  // incandescence to the steel spoke faces, carrier or retaining bolts.
  #ifdef LITE
    bool track=position.x>.0468&&position.x<.0502;
  #else
    bool track=position.x>.0429&&position.x<.0436;
  #endif
  if(finish.x==17.&&track){
    vec2 pair=front?rotorGlow.xy:rotorGlow.zw;
    vHeat=side>0.?pair.y:pair.x;
  }
}
`,F3=`
uniform vec4 wheelFinish;
#if !defined(COACH_SKIN) || defined(LITE)
varying vec3 vWheel;
varying float vHeat;
#ifndef LITE
varying vec2 vDistress;
#endif
#endif
${D3}
#if defined(COACH_SKIN) && !defined(LITE)
// A damaged body never draws a spinning hub. The arch liner is still
// part of that body, so keep its shader and uniform in both programs.
const vec3 vWheel=vec3(-1.,0.,0.);
const float vHeat=0.;
vec3 rollingSurface(vec3 c,int m,vec3 ambient,vec3 reflection,float shade){return c;}
#else
vec3 rollingSurface(vec3 c,int m,vec3 ambient,vec3 reflection,float shade){
  float lip=wheelFinish.x,radius=wheelFinish.y,width=wheelFinish.z;
  float r=length(vLocal.yz);
  float aa=clamp(.53*fwidth(r),.00045,.022);
  float detail=1.-smoothstep(.002,.012,aa);
  // Contact shade and arch shade stay vertical as the tyre spins.
  float h=vWheel.y/radius;
  float cavity=(.54+.46*smoothstep(-1.,-.51,h))*(1.-.24*smoothstep(.42,.95,h));
  if(m==6||(m==3&&r>lip)){
  #ifdef LITE
    float wall=smoothstep(.79*width,.968*width,vLocal.x);
    float radial=r-lip;
    float outer=(radius-lip)*.663;
    float bead=inkBand(radial,.011,.0022,aa);
    float seam=inkBand(radial,outer,.0015,aa)-.7*inkBand(radial,outer-.0033,.0013,aa);
    float typeMark=float(m==3&&r<radius-.019);
    float wet=sat(.71*damp+.67*rain);
    vec3 gum=ambient*(.027+.019*wall)+reflection*(.009+.037*wet*wall);
    c+=gum;
    c+=ambient*detail*wall*(.064*bead+.038*seam);
    c=mix(c,ambient*(.166-.065*vWheel.x)+gum,typeMark*.86);
  #else
    c=radialTyre(c,m,ambient,reflection,shade,r,aa);
    cavity*=.66+.34*smoothstep(-1.,-.78,h);
  #endif
  }else{
  #ifdef LITE
    // Radial wear stays fixed on a revolving, machined steel track.
    float disc=float(m==17&&vLocal.x<.051);
    float score=abs(fract(r*176.)-.5);
    c*=1.-disc*(.248+.12*(score-.25)*detail);
  #else
    forgedParts(c,m,ambient,reflection,shade,r,aa);
  #endif
    if(vWheel.x>.0&&vLocal.x>.012){
      // Approximate the time-averaged share of spoke, visible disc and
      // fixed caliper at each radius. Keep the hub and outer lip crisp.
      float travel=smoothstep(.039,.078,r)*(1.-smoothstep(.822,.946,r/lip));
      float face=.311+.234*(1.-smoothstep(.066,.14,r))+.164*smoothstep(.57,.84,r/lip);
      float barrel=1.-smoothstep(.724,.802,r/lip);
      vec3 light=bounce*(.83-.41*under)+keyLight*(.212*shade);
      vec3 rim=wheelFinish.w==2.?vec3(.474,.297,.129):vec3(.303,.311,.326);
      if(coachFinish.z>.5)rim=mix(rim,forgedRim(coachFinish.z),.67);
      float pad=smoothstep(.086,.112,vWheel.z)*(1.-smoothstep(.175,.21,vWheel.z))
        *(1.-smoothstep(.071,.109,abs(vWheel.y)))*float(wheelFinish.w<1.5);
      vec3 inside=mix(vec3(.051+.168*barrel),vec3(.69,.051,.016),pad);
      vec3 mean=mix(inside,rim,face)*light+reflection*.046;
      c=mix(c,mean,vWheel.x*travel);
    }
  }
  #ifndef LITE
  if(vDistress.x>.001&&vLocal.x>width*.66){
    // Ground steel abrades the lip progressively. Only the torn arc of
    // the sidewall exposes the cord weave, well away from a healthy tyre.
    float split=smoothstep(.745,.982,vDistress.y);
    float amount=vDistress.x*detail*(1.-vWheel.x*.8);
    vec3 abrasion=textureLod(fields,vLocal.yz*2.163,clamp(aa*620.-.42,0.,4.)).rgb;
    if(m==4||m==15||m==17){
      float lipHit=smoothstep(lip-.018,lip+.003,r+.009*(abrasion.g-.5));
      float grooves=.5+.5*cos(r*1627.+abrasion.r*7.);
      float exposed=amount*lipHit*smoothstep(.34,.783,.51*split+.49*abrasion.b+.27*grooves);
      c=mix(c,(ambient+.21*keyLight*shade)*(.18+.28*grooves)+.18*reflection,exposed);
    }else if(m==3||m==6){
      float band=smoothstep(.023,.055,r-lip)*(1.-smoothstep(radius-.026,radius-.003,r));
      float tear=split*amount*band;
      float fray=smoothstep(.37,.69,abrasion.r+.242*sin(481.*r+6.*abrasion.g));
      c=c*(1.-tear*(.86-.48*fray))+ambient*vec3(.132,.12,.099)*tear*fray*abrasion.b;
    }
  }
  #endif
  return c*cavity;
}
#endif
`;var B0=F(I(),1),Ce=new WeakMap,O0=216,Pt=948;function zi(e){let{position:t,normal:n,finish:r}=e.attributes,i=t.count,a=e.index.array;if(i<O0||i>320||a.length<Pt)return e;let o=new Float32Array((i+O0)*3),s=new Int16Array(o.length),l=new Uint8Array((i+O0)*2),c=new Uint16Array(a.length+Pt),h=new Map;o.set(t.array),s.set(n.array),l.set(r.array);function f(v,m){let g=Math.min(v,m)*i+Math.max(v,m);if(h.has(g))return h.get(g);let p=3*v,w=3*m,b=i+h.size;if(b>=i+O0||v>=O0||m>=O0||o[p]!==o[w])return-1;let u=o[p+1]+o[w+1],x=o[p+2]+o[w+2],_=.5*(Math.hypot(o[p+1],o[p+2])+Math.hypot(o[w+1],o[w+2]))/Math.hypot(u,x);return _>=.502&&_<=.522?(o[b*3]=o[p],o[b*3+1]=u*_,o[b*3+2]=x*_,s[b*3]=Math.round((s[p]+s[w])*.5),s[b*3+1]=Math.round((s[p+1]+s[w+1])*_),s[b*3+2]=Math.round((s[p+2]+s[w+2])*_),l[2*b]=l[2*v],l[2*b+1]=Math.round(.5*(l[2*v+1]+l[2*m+1])),h.set(g,b),b):-1}for(let v=0;v<Pt;v+=6){let m=a[v],g=a[v+1],p=a[v+2],w=a[v+5],b=v<540?6:v<624?17:v<876?4:15;if(m!==a[v+3]||p!==a[v+4]||l[2*m]!==b||l[2*g]!==b||l[2*p]!==b||l[2*w]!==b)return e;let u=f(m,g),x=f(w,p);if(u<0||x<0)return e;c.set([m,u,x,m,x,w,u,g,p,u,p,x],2*v)}if(h.size!==O0)return e;c.set(a.subarray(Pt),2*Pt);let d=new B0.BufferGeometry;return d.setAttribute("position",new B0.BufferAttribute(o,3)),d.setAttribute("normal",new B0.BufferAttribute(s,3,!0)),d.setAttribute("finish",new B0.BufferAttribute(l,2)),d.setIndex(new B0.BufferAttribute(c,1)),d.computeBoundingSphere(),d}function Li(e){if(Ce.has(e))return Ce.get(e);let t=zi(e);return Ce.set(e,t),t!==e&&e.addEventListener("dispose",function n(){Ce.delete(e),e.removeEventListener("dispose",n),t.dispose()}),t}function V3(e){let{data:t,params:n,rims:r}=e;if(!t.lite||t.variant>=3)return;let i=n.eyePos?.value,a=r[0].geometry!==t.wheel,o=!!i&&e.position.distanceToSquared(i)<(a?289:169);if(o===a)return;let s=o?Li(t.wheel):t.wheel;for(let l of r)l.geometry=s}var K1=F(I(),1);var $=F(I(),1),{sin:Ct,cos:Et,abs:Ee,exp:O3}=Math,A2=Et(.164),ke=Ct(.164),P2=Et(.257),ze=Ct(.257),Di=Math.hypot(.171*(1-A2),.178*ke,.003*ke),Ni=Math.hypot(.171*(1-P2),.178*ze,.003*ze);function ct(e,t,n,r){if(e===1){let a=n<0?.135:.149,o=(Ee(t/.166)**3.52+Ee(n/a)**3.52)**(-1/3.52);return r.set(o*t,o*n+(n<0?.008:.015)*n*n,.002*n)}let i=.178*n;return e===0&&i<-.126&&(i=-.126-(1-O3((i+.126)/.018))*.018),r.set((e===0?.171:.178)*t,i,(e===0?-.003:-.006)*n)}function B3(){let e=[new $.Quaternion,new $.Quaternion],t=new $.Vector3(0,0,1),n=new $.Quaternion,r=new $.Quaternion,i=[new $.Vector3,new $.Vector3],a=[new $.Quaternion,new $.Quaternion],o=new $.Vector4(1,1,1,1),s=new $.Vector3,l=new $.Vector3,c=new $.Vector3,h=new $.Vector3,f=new $.Vector3,d=new $.Vector3;function v(b,u,x,y,_){if(ct(b,A2*x+u*ke*y,A2*y-u*ke*x,d),ct(b,P2*x-u*ze*y,P2*y+u*ze*x,_),b===0&&(d.y<-.126||_.y<-.126)){let M=$.MathUtils.smoothstep(-Math.min(d.y,_.y),.126,.133),T=.164*(1+M*(Di/d.distanceTo(f)-1)),S=.257*(1+M*(Ni/_.distanceTo(f)-1)),A=Et(T),P=Ct(T),C=Et(S),E=Ct(S);ct(b,A*x+u*P*y,A*y-u*P*x,d),ct(b,C*x-u*E*y,C*y+u*E*x,_)}return _.sub(d).normalize()}let m=[0,1,2].map(b=>[-1,1].map(u=>{let x=v(b,u,u,0,new $.Vector3),y=d.x-ct(b,u,0,f).x;return{tangent:x,arc:y}})),g=new $.Vector2;function p(b,u){let x=Ee(u)<.8?u:Math.sign(u)*(.8+.286*(1-O3((.8-Ee(u))/.286))),y=x-u,_=Et(y),M=Ct(y);n.setFromAxisAngle(t,x),r.setFromAxisAngle(t,u);for(let T=0;T<2;T++){let S=T?1:-1,A=S*_,P=S*M;if(ct(b,A,P,f),o.setComponent(T*2,f.x),o.setComponent(T*2+1,f.y),y===0)e[T].copy(n),g.setComponent(T,0);else{let E=m[b][T];c.copy(E.tangent).applyQuaternion(n),v(b,S,A,P,h).applyQuaternion(r),e[T].setFromUnitVectors(c,h).multiply(n),c.set(1,0,0).applyQuaternion(e[T]);let k=d.sub(f).applyQuaternion(r).dot(c)-E.arc;g.setComponent(T,$.MathUtils.clamp(k*.86,-.009,.009))}s.set(S*.214,-.054,.074),l.set(S*.294,-.29,.138);let C=i[T].set(S*.043,-.054,.074).applyQuaternion(e[T]);C.add(f.applyQuaternion(r)),c.subVectors(l,s).normalize(),h.subVectors(l,C).normalize(),a[T].setFromUnitVectors(c,h)}}function w(){o.setScalar(1)}return{uniforms:{gripCurve:{value:g},palms:{value:e},sleeves:{value:a},wrists:{value:i},gripShade:{value:o}},pose:p,release:w}}var Ri=[{rail:[.785,.416,1.233,.876],rake:[.719,1.515,1.541,3.095],helm:[.813,-.306,.272,9.52],rest:.132},{rail:[.734,.487,1.159,.835],rake:[.754,1.198,1.931,3.126],helm:[.805,-.296,.233,7.37],rest:.112},{rail:[.741,.345,1.199,.825],rake:[.667,1.057,1.826,2.046],helm:[.803,-.318,.321,10.8],rest:.093}];function H3(e,t){let{rail:n,rake:r,helm:i,rest:a}=Ri[t],[o,s,l,c]=i;e.cabinRail={value:new K1.Vector4(...n)},e.cabinRake={value:new K1.Vector4(...r)},e.cabinColumn={value:new K1.Vector4(o,s,Math.tan(l),a)};let h=new K1.Vector4(1,0,0,0);e.cabinMotion={value:h};let f=B3(),d=new K1.Vector3,v=[new K1.Vector4,new K1.Vector4],m=new K1.Vector4(Math.cos(l),Math.sin(l),0,0);e.cabinLeft={value:v[0]},e.cabinRight={value:v[1]},e.cabinReach={value:m};let g;function p(w=0,b=0,u=0){let x=Math.max(-4.43,Math.min(4.43,-w*c));if(h.z=Math.max(-.014,Math.min(.014,u*.22)),h.w=Math.max(-.013,Math.min(.013,b*.23)),g!==x){g=x,h.x=Math.cos(x),h.y=Math.sin(x),f.pose(t,x);for(let y=0;y<2;y++){let _=f.uniforms.palms.value[y];d.set(y?-.043:.043,.054,-.074).applyQuaternion(_).add(f.uniforms.wrists.value[y]),v[y].set(d.x,d.y,2*(_.x*_.y-_.z*_.w),1-2*(_.x*_.x+_.z*_.z)),m.setComponent(y+2,d.z)}}}return p(),p}var G3=`
#ifndef LITE
uniform mat4 modelMatrix;
uniform vec4 cabinRail, cabinRake, cabinColumn, cabinMotion;
uniform vec4 cabinLeft, cabinRight, cabinReach;

// Exact entry distance in a unit ball scaled to the upholstery.
// Store the material and local coordinates only at the nearest entry.
void cushion(vec3 p,vec3 ray,vec3 size,float tag,inout vec2 hit,inout vec3 local){
  vec3 o=p/size,d=ray/size;
  float a=dot(d,d),b=dot(o,d);
  float disc=b*b-a*(dot(o,o)-1.);
  if(disc>0.){
    float t=(-b-sqrt(disc))/a;
    if(t>0.&&t<hit.x){
      hit=vec2(t,tag);
      local=o+d*t;
    }
  }
}

// A head restraint has a flatter face than the bolsters. Intersect the
// outer box first, then fit a single curved pad at the point of entry.
// The local roll radius rounds the top and the vertical stitched edges.
void headPad(vec3 p,vec3 ray,bool vintage,inout vec2 hit,inout vec3 local){
  vec3 size=vec3(.138,cabinColumn.w,.078);
  vec3 nearFace=(-sign(ray)*p-size)/max(abs(ray),vec3(.0001));
  float t=max(max(nearFace.x,nearFace.y),nearFace.z);
  vec3 q=p+ray*t;
  if(t>0.&&t<hit.x&&all(lessThanEqual(abs(q),size+.0001))){
    vec3 roll=vintage?vec3(.052,.046,.078):vec3(.07,.077,.078);
    vec3 core=size-roll;
    cushion(p-clamp(q,-core,core),ray,roll,3.,hit,local);
  }
}

float piping(float x,float halfWidth){
  return 1.-smoothstep(halfWidth*.56,halfWidth,abs(x));
}

// Project through the far window, retaining the dark pillars, headliner
// and transmission tint of the second pane. Probe sampling is confined
// to the actual opening and uses explicit LOD to soften distant scenery.
vec3 farWindow(vec3 p,vec3 ray,vec3 view){
  bool back=ray.z>0.;
  float slope=back?cabinRake.w:cabinRake.z;
  float edge=back?cabinRake.y:cabinRake.x;
  float side=(cabinRail.x-sign(ray.x)*p.x-cabinRail.y*(p.y-1.))
             /max(.001,abs(ray.x)+cabinRail.y*ray.y);
  float end=(edge-sign(ray.z)*p.z-slope*(p.y-1.))
            /max(.001,abs(ray.z)+slope*ray.y);
  vec3 q=p+clamp(min(side,end),.055,3.)*ray;
  float h=cabinRail.z;
  float margin;
  if(side<end){
    float sill=cabinRail.w+.076*q.z;
    float front=h+.118+.724*q.z;
    float rear=h+.179-.39*q.z;
    margin=min(q.y-sill,min(h,min(front,rear))-q.y);
    margin=min(margin,abs(q.z-.49-.157*(q.y-1.))-.021);
  }else{
    float width=back?.505-.064*float(wheelFinish.w==1.):.602;
    margin=min(width-abs(q.x)-.123*(q.y-1.),min(q.y-(back?.941:.814),h+.023-q.y));
  }
  float aperture=smoothstep(.001,.022,margin);
  float edgeLight=piping(margin+.021,.015);
  vec3 lining=vec3(.066,.074,.086)*(.49+.76*sat((q.y-.7)*2.)+.82*edgeLight);
  if(aperture>0.){
    vec3 outside=textureLod(probe,-view,1.83).rgb;
    vec3 transmitted=vec3(.116,.139,.149)+outside*vec3(.363,.381,.406);
    lining=mix(lining,transmitted,aperture);
  }
  return lining;
}

// Coordinates in the tilted column frame. The knuckles track the rim,
// while the sleeve always leads from the cuff to the lower armrest.
void glove(vec3 p,vec3 d,vec4 frame,float depth,float side,inout vec2 hit,inout vec3 uvw){
  vec3 grip=vec3(frame.xy,depth);
  vec2 along=frame.zw,across=vec2(along.y,-along.x)*side;
  vec3 v=p-grip;
  vec3 fist=vec3(dot(v.xy,across),dot(v.xy,along),v.z)-vec3(.008,.009,.006);
  vec3 r=vec3(dot(d.xy,across),dot(d.xy,along),d.z);
  cushion(fist,r,vec3(.038,.062,.046),13.,hit,uvw);
  vec3 wrist=grip+vec3(.027*across-.032*along,.051);
  vec3 elbow=vec3(side*.223,-.222,.354);
  vec3 arm=p-.5*(elbow+wrist);
  vec2 slope=(elbow.xy-wrist.xy)/(elbow.z-wrist.z);
  arm.xy-=slope*arm.z;
  d.xy-=slope*d.z;
  cushion(arm,d,vec3(.058,.061,.5*(elbow.z-wrist.z)+.032),11.,hit,uvw);
}

// Signed distance to the hoop centreline in its rotating frame.
// The Corsa bottom flattens over the last 18 mm. Fit the Falco's
// asymmetric superellipse with a fourth power and a corner correction.
float hoop(vec2 at,bool vintage,bool track){
  if(track){
    float v=at.y*at.y/max(dot(at,at),.0001);
    vec2 q=vec2(at.x,(at.y-v*(at.y<0.?.008:.015))*(at.y<0.?1.22963:1.11409));
    q*=q;
    return sqrt(sqrt(dot(q,q)))*(1.+.082*v*(1.-v))-.166;
  }
  if(vintage)return length(at)-.178;
  float arc=length(at*vec2(1.04094,1.))-.178;
  if(at.y>=-.126)return arc;
  float w=min(at.x*at.x*68.2,1.);
  return max(arc,(-.143-at.y+.017*w*w*w)*.87);
}

void cabinParts(vec3 p,vec3 d,bool vintage,bool track,inout vec2 hit,inout vec3 uvw){

  // The parcel shelf and the stitched upper dash sit at different
  // heights. The lower parts of the seats naturally disappear behind them.
  if(d.y<-.001){
    float t=(.933-p.y)/d.y;
    float z=p.z+d.z*t;
    if(t>0.&&t<hit.x&&z>.693&&z<1.53){
      hit=vec2(t,8.);
      if(d.z<=0.)return; // shelf ahead of every interior fitting
    }
    t=(.762-p.y)/d.y;
    z=p.z+d.z*t;
    if(t>0.&&t<hit.x&&z<-.543&&z>-1.108){
      hit=vec2(t,6.);
      if(d.z>=0.&&z<-.81)return;
    }
  }

  // Tilt both buckets about their shoulders. Each bolster spans the
  // back pad and the narrower head restraint, with room for a helmet.
  vec3 seat=p;
  seat.z-=.237*(p.y-.921);
  vec3 recline=d;
  recline.z-=.237*d.y;
  for(int row=0;row<2;row++){
    float x=row==0?-.345:.345;
    cushion(seat-vec3(x,.692,.464),recline,vec3(.229,.325,.103),1.,hit,uvw);
    cushion(seat-vec3(x,.863,.436),recline,
            vec3(track?.265:.246,vintage?.116:.138,.138),2.,hit,uvw);
    headPad(seat-vec3(x,1.061,.451),recline,vintage,hit,uvw);
  }

  // The rear camera often sees only the backs. Even at full travel,
  // the helmet stops at z = .384 and the forearms end well before it.
  if(d.z<0.&&hit.y>0.&&p.z+d.z*hit.x>.388)return;

  // Closed helmet, racing suit, and two sleeved forearms. Rotate the
  // steering index about the actual inclined steering-column pivot.
  vec3 centre=vec3(-.345+cabinMotion.z,1.062,.232+cabinMotion.w);
  cushion(p-centre,d,vec3(.113,.136,.139),5.,hit,uvw);
  cushion(p-centre+vec3(0,.067,.067),d,vec3(.098,.061,.098),14.,hit,uvw);
  cushion(p-vec3(-.345,.754,.203),d,vec3(.226,.239,.123),4.,hit,uvw);
  cushion(p-vec3(-.345,.736,-.626),d,vec3(.261,track?.15:.172,.173),7.,hit,uvw);
  vec3 j=p-vec3(-.345,cabinColumn.xy);
  mat2 tilt=mat2(cabinReach.x,cabinReach.y,-cabinReach.y,cabinReach.x);
  j.yz=tilt*j.yz;
  vec3 course=vec3(d.x,tilt*d.yz);
  glove(j,course,cabinLeft,cabinReach.z,-1.,hit,uvw);
  glove(j,course,cabinRight,cabinReach.w,1.,hit,uvw);
  if(abs(course.z)>.035){
    float t=-j.z/course.z;
    if(t>0.&&t<hit.x){
      vec2 uv=j.xy+course.xy*t;
      vec2 at=mat2(cabinMotion.x,-cabinMotion.y,cabinMotion.y,cabinMotion.x)*uv;
      if(max(abs(at.x),abs(at.y))<.2){
        float thickness=hoop(at,vintage,track);
        if(abs(thickness)<.019||dot(at,at)<.004356||abs(at.y)<.022&&abs(at.x)<.17){
          uvw=vec3(at,thickness);
          hit=vec2(t,9.);
        }
      }
    }
  }
  // Passenger-side instrument on the Corsa, twin gauges in the classic.
  if(!track)cushion(p-vec3(.014,.773,-.694),d,vec3(vintage?.112:.051,.078,.096),12.,hit,uvw);

  // Suspended mirror and stem. The exterior roof pressing constrains
  // its mounting height, especially under the Falco's lower header.
  float z=d.z-.228*d.x;
  if(abs(z)>.04){
    float t=(-.236-p.z+.228*(p.x+.047))/z;
    if(t>0.&&t<hit.x){
      vec2 q=p.xy+t*d.xy-vec2(-.047,cabinRail.z-.012);
      vec2 edge=max(abs(q)-vec2(.094,.021),vec2(0.));
      if(dot(edge,edge)<.000173||(abs(q.x)<.0095&&q.y>.02&&q.y<.103)){
        uvw=vec3(q,0.);
        hit=vec2(t,10.);
      }
    }
  }

}

vec3 cabinView(vec3 p,vec3 view,vec3 reflected,float shade){
  // The body transform is rigid. Row multiplication by the rotation is
  // its inverse, so heading, road banking, pitch and roll all cancel.
  vec3 d=(-view)*mat3(modelMatrix);
  bool vintage=wheelFinish.w>1.5;
  bool track=wheelFinish.w==1.;
  vec3 uvw=vec3(0.);
  vec2 hit=vec2(4.,0.);
  cabinParts(p,d,vintage,track,hit,uvw);
  vec3 trim=track?vec3(.436,.094,.045):vintage?vec3(.332,.202,.117):vec3(.389,.310,.193);
  vec3 hide=track?vec3(.118,.124,.132):vintage?vec3(.209,.149,.111):vec3(.19,.178,.166);
  vec3 ink=vec3(.052,.058,.068);
  vec3 material;
  vec3 q=p+d*hit.x;
  vec3 n=uvw;
  float sky=.52+.47*sat(.28+n.y);
  float grazing=1.-sat(abs(dot(n,d)));
  float sheen=grazing*grazing;
  int shape=int(hit.y+.5);
  if(shape==0){
    material=farWindow(p,d,view);
  }else if(shape<=3){
    // Fluted upholstery, raised seams and cut-outs for a pair of belts.
    vec2 leather=shape==3?vec2((abs(q.x)-.345)/.138,(q.y-1.061)/cabinColumn.w):n.xy;
    float edge=abs(leather.x)+.193*abs(leather.y);
    float welt=piping(edge-(shape==3?.867:.723),.048);
    float gather=shape==1?piping(abs(leather.x)-.411,.063):piping(leather.y+.043,.074);
    vec3 back=track?vec3(.091,.102,.127):hide*.641;
    material=mix(hide,back,smoothstep(.15,.43,n.z))*(sky-.127*gather);
    // Contrast piping faces the occupants. The rear moulding carries
    // a dark turned seam.
    float face=1.-smoothstep(-.523,.263,n.z);
    material+=trim*welt*(track?.631:.327)*(.145+.855*face);
    if(!vintage&&shape==2){
      float pass=length(vec2((abs(n.x)-.423)*1.46,(n.y-.459)*1.91));
      material+=vec3(.071+.049*face)*piping(pass-.237,.067);
      material=mix(ink*.497,material,smoothstep(.143,.217,pass));
    }
    if(vintage)material*=1.-.205*piping(abs(leather.y)-.54,.073);
    material+=vec3(.057,.066,.081)*sheen;
    // Crease shadow beneath the head restraint and gentle falloff
    // towards the footwell keep the uprights seated in the cabin.
    float neck=1.-smoothstep(.088,.163,abs(abs(q.x)-.345));
    material*=(.73+.27*smoothstep(.686,1.023,q.y))*(1.-.249*neck*piping(q.y-.96,.061));
  }else if(shape==5||shape==14){
    // Both the crown and the projecting chin share one shell finish.
    // The smoke shield narrows at its pivots, with a curved upper lip.
    vec3 h=(q-vec3(-.345+cabinMotion.z,1.062,.232+cabinMotion.w))/vec3(.113,.136,.139);
    float brow=.176+.136*sat(-h.z)-.081*h.x*h.x;
    float width=.072+.184*smoothstep(-.07,.862,-h.z);
    float bezel=max(abs(h.y-brow)-width,h.z-.139+1.93*(h.y-.153)*(h.y-.153));
    float visor=1.-smoothstep(-.024,.029,bezel);
    material=vec3(.093,.101,.116)*sky;
    float vent=piping(h.y+.408-.164*abs(h.x),.039)*piping(h.x,.468)*step(h.z,0.);
    material*=1.-.708*vent;
    float strip=piping(h.y-.367+.107*h.x+.124*h.x*h.x,.036);
    vec3 shield=vec3(.023,.031,.042)+reflected*(.039+.05*sheen);
    shield+=vec3(.069,.085,.106)*strip;
    material=mix(material,shield,visor);
    material*=1.-.57*piping(bezel,.046);
    material+=vec3(.105,.121,.138)*piping(bezel-.059,.018)*smoothstep(.102,.387,h.y);
    float hinge=length(h.zy-vec2(.124,.157));
    material+=vec3(.114)*piping(hinge-.064,.035);
    material+=vec3(.077,.092,.113)*sheen*sheen;
  }else if(shape==4||shape==11||shape==13){
    material=vec3(.066,.077,.089)*sky;
    if(shape==4){
      float strap=piping(abs(n.x)-.514-.121*n.y,.107)*smoothstep(.32,.68,-n.z);
      material+=vec3(.064,.067,.073)*strap;
    }else if(shape==13){
      // Stitched knuckles and three creases separating the fingers.
      float seam=piping(n.x-.32+.152*n.y*n.y,.061);
      float folds=piping(min(abs(n.y),abs(abs(n.y)-.331)),.048);
      material=vec3(.105,.114,.122)*(.898+.232*seam-.321*folds);
    }
    material+=vec3(.039,.042,.047)*sheen;
  }else if(shape==6||shape==8){
    float x=abs(q.x);
    float panel=shape==6?-.784:1.027;
    float groove=piping(q.z-panel-.126*q.x*q.x,.0068);
    float speaker=length(vec2(x-.459,(q.z-panel)*1.638));
    material=shape==6&&vintage?hide*.612:vec3(.144,.151,.163);
    material*=.794+.254*groove-.214*step(speaker,.127)-.229*piping(speaker-.116,.011);
  }else if(shape==7||shape==12){
    material=vec3(.086,.092,.099)*sky+vec3(.124)*sheen;
    material+=trim*.134*piping(q.z+.641,.008);
  }else if(shape==9){
    material=vintage?hide*.58:ink;
    material*=.63+.37*piping(n.z,.019);
    material+=vec3(.059)*piping(n.z-.008,.005);
    if(!vintage&&n.y>.13)material+=trim*piping(n.x,.009);
  }else{
    material=ink+.111*reflected*float(abs(n.y)<.032);
    material+=vec3(.17)*piping(n.y-.027,.004);
  }
  // Diffuse sky fill plus a subdued contribution from direct light.
  // Glancing sky and rain are added on the outside of this laminate.
  vec3 light=vec3(.348)+.877*bounce+.286*shade*keyLight;
  float shadeBand=1.-.247*smoothstep(cabinRail.z-.104,cabinRail.z+.014,p.y);
  return vec3(.012,.017,.024)+material*light*shadeBand*vec3(.912,.969,1.)*(1.-.497*under);
}
#endif
`;var j3=[{name:"Corsa 6S",year:"2025",type:"Twin-turbo flat six",power:518,weight:1510,speed:305,grip:1.08,edge:.994,tint:0},{name:"Falco R",year:"2026",type:"Naturally aspirated V10",power:702,weight:1430,speed:335,grip:1.16,edge:1.04,tint:1},{name:"Strale 82",year:"1982",type:"Turbocharged V6",power:362,weight:1150,speed:278,grip:.98,edge:.955,tint:3}],Ii=[["Titanium","#626a76"],["Vermilion","#ab1e0a"],["Giallo","#f2a218"],["Alpine","#0e5148"],["Porcelain","#d6d3cc"],["Midnight","#15191f"],["Riviera","#184e8a"],["Barolo","#6f1223"]];function W3(e){let t=typeof e=="string"?e:Ii[e][1],n=new Z.Color(t);return Z.ColorManagement.enabled?n.convertLinearToSRGB():n}async function Le(e,t=!1,n=""){let r=await F1("./models/"+e+(t?"-lite":n)+".car");if(!r.ok)throw Error("Vehicle "+e+" unavailable");let i=await r.arrayBuffer();if(new Uint32Array(i,0,1)[0]!==827479123)throw Error("Invalid vehicle data");let[a,o,s,l,c,h]=new Float32Array(i,4,6),f=28;function d(){let[g,p]=new Uint32Array(i,f,2);f+=8;let w=new Int16Array(i,f,g*8);f+=g*16;let b=new Uint32Array(i,f,p);f+=p*4;let u=new Z.BufferGeometry,x=new Float32Array(g*3),y=new Int16Array(g*3),_=new Uint8Array(g*2);for(let M=0;M<g;M++){for(let T=0;T<3;T++)x[M*3+T]=w[M*8+T]/12e3,y[M*3+T]=w[M*8+T+3];_[M*2]=w[M*8+6],_[M*2+1]=w[M*8+7]}return u.setAttribute("position",new Z.BufferAttribute(x,3)),u.setAttribute("normal",new Z.BufferAttribute(y,3,!0)),u.setAttribute("finish",new Z.BufferAttribute(_,2)),u.setIndex(new Z.BufferAttribute(b,1)),u.computeBoundingSphere(),u}let v=e,m=k3[e-3]??j3[e]?.name;return z3({id:e%3,variant:v,label:m,lite:t,offset:a,radius:o,frontRadius:s,rear:l,front:c,tail:h,body:d(),wheel:d()})}var Ui=`
varying vec3 vLocal,vWorld,vNormal,vFace;
varying vec2 vFinish;
attribute vec2 finish;
#ifndef LITE
uniform vec3 playerDir,playerPos;
#endif
${U3}
void main(){
  vLocal=position;
  vFace=normal;
  vNormal=mat3(modelMatrix)*normal;
  vWorld=(modelMatrix*vec4(position,1.)).xyz;
  wheelFrame(vWorld);
  vFinish=finish*vec2(1.,1./255.);
  gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
}`,Fi=`
${E3}
uniform vec3 paintRGB,tunnelHue;
uniform float odometer,damp,rain;
uniform sampler2D beads;
uniform samplerCube probe;
uniform float brake, lamps, interiorShade, reverse, presence;
#ifdef LITE
uniform vec4 mirrorLamps;
#endif
#ifndef LITE
uniform vec4 coatState;
uniform float surfaceTag;
uniform vec3 sillState;
#endif
varying vec3 vLocal,vWorld,vNormal,vFace;
varying vec2 vFinish;
${F3}
${G3}
float pow5(float t){float q=t*t;return q*q*t;}
vec3 finishColor(int m){
  if(m==0)return paintRGB;
  if(m==1)return vec3(.025,.038,.049);
  if(m==2)return vec3(.032,.035,.042);
  if(m==3)return vec3(.021,.022,.026);
  if(m==4)return vec3(.38,.395,.427);
  if(m==5)return vec3(.58,.584,.589);
  if(m==6)return vec3(.072,.071,.074);
  if(m==7)return vec3(.39,.009,.023);
  if(m==8 || m==9)return vec3(.54,.014,.028);
  if(m==10)return vLocal.z< -1.38&&wheelFinish.w<2.5?vec3(.143,.174,.198):vec3(.74,.81,.94);
  if(m==11)return vec3(.91,.891,.813);
  if(m==12)return vec3(.02,.197,.54);
  if(m==13)return vec3(.95,.634,.038);
  if(m==14)return vec3(.053,.056,.064);
  if(m==15)return vWheel.x>=0.&&coachFinish.z>.5?forgedRim(coachFinish.z):vec3(.126,.14,.164);
  if(m==16)return vec3(.74,.053,.015);
  if(m==17)return vec3(.23,.22,.21);
  if(m==18)return vec3(.092,.091,.088);
  if(m==19)return vec3(.018,.021,.023);
  if(m==20)return vec3(.39,.357,.293);
  return vec3(.11);
}
void main(){
  // A car whose player has gone quiet is drawn thinner
  if(presence<.99&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>presence)discard;
  vec3 P=vWorld,V=normalize(cameraPosition-P);
  vec3 N=normalize(vNormal);
  if(dot(N,V)<0.)N*=-1.;
  float occ=vFinish.y;
  int m=int(vFinish.x+.5);
  vec3 base=finishColor(m);
  #ifdef LITE
    // The light forging uses a single strip across the spoke instead
    // of separate machined and painted faces. Keep the steel disc bare.
    if(vWheel.x>=0.&&coachFinish.z>.5&&(m==4||(m==17&&vLocal.x>.1)))
      base=mix(base,forgedRim(coachFinish.z),.59);
  #endif
  if(m==0&&coachFinish.x>.5)base=racingPaint(base,vLocal);
  float satin=float(m==0&&coachFinish.y==1.);
  float nacre=float(m==0&&coachFinish.y==2.);
  float clear=float(m==0||m==1||m==2||m==7||m==14);
  float metal=float(m==4||m==5||m==15||m==17);
#ifndef LITE
  if(vWheel.x>=0.){
    // Keep an anodised finish on the Strale spokes and Falco centre lock.
    // A selected wheel colour also tints the machined flats between the
    // boss and the turned lip, leaving the hardware in its native finish.
    if(m==13||m==16)metal=.59;
    if(coachFinish.z>.5&&(m==13||m==4||(m==17&&vLocal.x>.1))){
      float rr=dot(vLocal.yz,vLocal.yz);
      if(rr>.00436&&rr<sq(wheelFinish.x-.011))
        base=mix(forgedRim(coachFinish.z),vec3(.649,.668,.691),.178);
    }
  }
#endif
  float matte=float(m==3||m==6||m==11||m==12||m>=18);
  float shade=surfaceLight(P,N);
  vec3 H=normalize(V+sun);
  float sparkle=0.,drip=0.,film=0.,streak=0.;
  float varnish=float(m==0);
  float glass=float(m==1);
  vec3 microN=N;
#ifdef LITE
  // The main pass can resolve droplets on a car one lane away. Read
  // the existing capillary field once, fading out before it aliases.
  // Explicit LOD keeps silhouettes and the edges of paint decals stable.
  vec3 range=P-cameraPosition;
  float dist2=dot(range,range);
  if(passId<.5&&dist2<196.&&(m==0||m==1)){
    vec3 axis=abs(vFace);
    vec2 tex=axis.y>max(axis.x,axis.z)?vLocal.xz:axis.x>axis.z?vLocal.zy:vLocal.xy;
    float closeUp=1.-smoothstep(42.,196.,dist2);
    vec4 d=textureLod(beads,tex*.672,.5*log2(max(1.,dist2)));
    float moisture=sat(.78*damp+.54*rain);
    drip=closeUp*moisture*smoothstep(.183,.75,d.b);
    vec3 tangent=cross(N,abs(N.y)<.8?vec3(0,1,0):vec3(0,0,1));
    vec2 slope=(d.rg-.5)*(.762*drip);
    N=normalize(N+tangent*slope.x+cross(N,tangent)*slope.y);
    base*=1.+closeUp*(d.a-.5)*.084-.092*drip;
    sparkle=.026*drip*(.32+.68*shade);
  }
#else
  vec3 axis=abs(normalize(vFace));
  vec2 tex=vLocal.xy;
  if(axis.y>max(axis.x,axis.z))tex=vLocal.xz;
  else if(axis.x>axis.z)tex=vLocal.zy;
  // The capillary field is in metres. Only a few millimetre-size drops
  // should stay resolved when the side panels fill the frame. Let the
  // smaller ones join the varnish at their actual projected pixel size.
  vec4 d=texture2D(beads,tex*.899,-.096);
  vec4 textureGrain=texture2D(fields,tex*vec2(1.82,.74)+.235);
  vec4 splatter=texture2D(fields,tex*vec2(6.94,1.58));
  float noise=d.a-.5;
  float layer=smoothstep(.03,.46,N.y+.16);
  float drops=smoothstep(.082,.637,d.b)*smoothstep(.067,.81,d.b*2.04);
  float buildup=clamp(.188+textureGrain.g+.33*splatter.r,.251,1.);
  float moisture=coatState.x;
  float stream=coatState.w;
  float beadRoof=1.-smoothstep(.76,1.35,vLocal.y)*.276*sillState.z;
  float moving=stream*glass*smoothstep(.193,.747,splatter.g)*smoothstep(.29,.571,textureGrain.r);
  float cling=(.521+.469*layer)*(.862+.138*textureGrain.r)-.089*glass;
  drip=min(.934,drops*moisture*clear*cling*buildup*beadRoof+.115*moving);
  vec3 Tn=normalize(cross(N,abs(N.y)<.8?vec3(0,1,0):vec3(0,0,1)));
  vec3 B=cross(N,Tn);
  vec2 slope=(d.rg-.5);
  vec2 warp=slope*drip*1.574;
  float nlBase=max(0.,dot(H,N));
  microN=normalize(N+warp.x*Tn+warp.y*B);
  vec2 peel=(textureGrain.rb-.5)*.0046+vec2(noise,-noise)*.0071;
  N=normalize(N+(peel.x*Tn+peel.y*B)*varnish);
  float dirtMask=(1.-smoothstep(.15,.83,vLocal.y+textureGrain.r*.127))*(.5+.5*axis.z);
  film=smoothstep(.32,.731,textureGrain.b*.46+splatter.g*.64+noise*.741)*dirtMask;
  streak=smoothstep(.348,.76,textureGrain.r*.57+splatter.g*.78)*dirtMask;
  base*=1.+noise*(.068+.12*float(m==6))-.041*drip;
  if(m==14){
    vec2 weave=tex*172.;
    vec2 a=fract(weave),k=floor(weave);
    float strand=mod(k.x+k.y,2.)<.5?a.x:a.y;
    base*=.98+.263*strand-.308*strand*strand*strand;
  }
  sparkle=(.43*pow(nlBase,112.)+.026)*noise*clear;
#endif
  float nv=sat(dot(N,V)),nl=max(0.,dot(N,sun));
  float f=pow5(1.-nv);
  vec3 R=reflect(-V,N);
  float blur=m==6||m==3||m>=18?3.5:m==15?1.64:m==0?.07+3.26*satin:0.;
#ifndef LITE
  if(vWheel.x>=0.&&metal>.5){
    float grain=m==17&&vLocal.x<.051?3.73:.92;
    blur=max(blur,grain+1.41*vWheel.x);
  }
#endif
  // The interference tint of pearl is strongest on grazing panels.
  if(nacre>.5){
    base+=mix(vec3(.016,.004,-.011),vec3(.049,.109,.19),pow(1.-nv,1.56))*(.673+nl*.327);
    sparkle*=2.373;
  }
  // The hero paint sees a parallax-corrected reflection at body height.
  // High angles intersect the canopy, shallow angles meet the verge.
#ifndef LITE
  vec3 pole=playerPos+vec3(0.,1.224,0.);
  vec3 relief=P-pole;
  vec3 shell=vec3(9.2,12.7,14.);
  vec3 reach=(shell-sign(R)*relief)/max(vec3(.003),abs(R));
  float hit=min(min(reach.x,reach.y),reach.z);
  vec3 ref=normalize(relief*.72+R*max(3.,hit));
#else
  vec3 ref=R;
#endif
  vec3 env=textureCube(probe,ref,blur).rgb;
  float envY=dot(env,vec3(.317,.569,.114));
  // Clearcoat reflects light independently from the coloured layer below it.
  float spec=.041+.20*clear+.508*metal;
  if(m==0)spec=.306+.057*damp-.158*satin+.031*nacre;
  if(m==1)spec=.591;
#ifndef LITE
  // Only the four bonded window groups. The headlight lenses and
  // reversing camera use the same material tag beyond these limits.
  bool windowPane=m==1&&vLocal.y>.73&&vLocal.z> -1.32&&vLocal.z<1.69;
  float transmission=1.;
  if(windowPane){
    // Measure against the side rail in rest space. Denting the glass
    // changes specular normals while its tint stays with the pane.
    float door=step(cabinRail.x-.102,abs(vLocal.x)+cabinRail.y*(vLocal.y-1.));
    float rear=(1.-door)*step(.30,vLocal.z);
    transmission=.735-.102*door-.082*rear;
    spec=.151+.026*damp+.052*door+.015*rear;
  }
#endif
  if(m==5)spec=.836;
  if(m==7)spec=.176;
  float coat=mix(spec,1.-matte*.79,f);
  vec3 ambient=ambientLight(N,P)*(1.-.081*forest);
  float ndh=sat(dot(N,H));
  vec3 lit=base*(ambient+keyLight*nl*shade);
  if(m==0)lit*=.673+.246*nv+.148*nl;
  vec3 reflection=max(vec3(.0),(env-.227)*1.266+.217)*(1.09+.227*f);
  vec3 color=lit*(1.-.59*coat)+reflection*coat;
#ifndef LITE
  if(windowPane)color=mix(cabinView(vLocal,V,reflection,shade)*transmission,
                          reflection*vec3(.923,.968,1.),coat);
#endif
  color+=sparkle;
  // A highlight narrower than one pixel can flash between the two
  // sides of a low-resolution crease. Broaden it and preserve its energy.
  vec2 focus=vec2(1.);
  #ifdef LITE
    vec3 span=fwidth(N);
    focus=1./(1.+vec2(523.,2450.)*min(.022,.066*dot(span,span)));
  #else
    if(vWheel.x>=0.){
      vec3 span=fwidth(N);
      float spread=.061*dot(span,span)+.0041*vWheel.x;
      focus=1./(1.+vec2(523.,2450.)*min(.029,spread));
    }
  #endif
  float gloss=pow(ndh,523.*focus.x)*1.17*focus.x+pow(ndh,2450.*focus.y)*4.6*focus.y;
  color+=keyLight*shade*spec*(pow(ndh,38.)*(.23+.872*satin)+gloss*(1.-satin*.957));
  if(under>.01){
    // Pairs of ceiling lights above the lane at eight-metre intervals.
    float station=odometer+dot(P-playerPos,playerDir);
    float beam=.5-.5*cos(station*.7853981634);
    vec3 shine=tunnelHue*under;
    float up=sat(N.y*.59+.35);
    color+=shine*base*(.285+.456*beam)*(.37+.72*up);
    float reflY=max(.035,R.y);
    vec3 spot=P+R*((6.28+playerPos.y-P.y)/reflY);
    float x=abs(dot(spot-playerPos,vec3(-playerDir.z,0.,playerDir.x)));
    float t=odometer+dot(spot-playerPos,playerDir);
    float edge=abs(mod(t,8.)-4.);
    float soft=exp(-abs(x-2.42)*2.454-max(0.,edge-1.)*1.477);
    color+=shine*soft*coat*smoothstep(.11,.384,R.y)*1.61;
  }
#ifndef LITE
  vec3 wet=textureLod(probe,reflect(-V,microN),.87).rgb;
  float keySpec=pow(sat(dot(microN,H)),88.)*shade;
  float beadGlint=pow(sat(dot(microN,normalize(vec3(-.69,.67,.316)))),13.);
  // A low-angle bead picks up the sky, but its centre still carries
  // the pigment of the door beneath the water. Use the same key shadow.
  vec3 meniscus=wet*(.237+f*.388)+keyLight*(1.576*keySpec+.154*beadGlint);
  color=mix(color,color*(.654-.152*f)+meniscus,drip);
  float right=smoothstep(-.4,.4,vLocal.x);
  float dirt=mix(coatState.y,coatState.z,right);
  float caked=mix(sillState.x,sillState.y,right);
  float low=1.-smoothstep(.08,.51,vLocal.y);
  float flung=1.-smoothstep(.043,.548,abs(abs(vLocal.x)-.866));
  float trail=smoothstep(-1.35,.76,vLocal.z)*flung+.22*low;
  float mineral=smoothstep(.362,.576,.54*textureGrain.g+.57*splatter.r-.14*noise);
  float veil=(.183+.624*dirt)*film+(.064+.469*dirt)*streak;
  float grains=(.411+trail)*(.34*dirt+.829*caked)*mineral*dirtMask;
  float mud=min(.91,veil+grains)*sat(varnish+.322*matte+.123*metal);
  vec3 earth=mix(vec3(.352,.297,.226),vec3(.165,.132,.102),sat(moisture*.87+stream*.33));
  earth*=.497+envY*.54+nl*shade*.68;
  color=mix(color,earth,mud);
#endif
  color*=mix(.088,1.,pow(occ,.907));
  if(vWheel.x>=0.)color=rollingSurface(color,m,ambient,reflection,shade);
  else color*=mix(.59,1.,smoothstep(.0,.47,vLocal.y+float(m==6||m==15||m==4)*.3));
#ifndef LITE
  if(m==3&&vWheel.x<0.)color=archLiner(color,ambient);
#endif
  color*=interiorShade;
  if(m==4||m==5)color+=ambient*.147*occ*(1.-max(vWheel.x,0.)*.83);
  if(m==11)color+=base*.224*occ;
  if(vHeat>.0001){
    float patina=.943+.057*cos(length(vLocal.yz)*989.);
    float t=vHeat*patina;
    color+=vec3(1.48*t,.686*t*t,.113*t*t*t);
  }
  if(m==9)color+=vec3(1.,.139,.074)*(1.34+brake*1.56);
  if(m==8)color+=vec3(1.,.073,.04)*(.16+brake*2.7);
  // The headlamp has a dark convex lens over a reflective cup. Only
  // the small focal image and light pipes are tagged as emitters.
  if(m==1&&wheelFinish.w<2.5&&vLocal.z< -1.54&&abs(vLocal.x)>.38&&vLocal.y>.53){
    // Thin optical coating on the glass, violet at the outer edge.
    // Lens normals are in the original frame, even after panel damage.
    vec3 n=normalize(vFace);
    vec3 axis=normalize(vec3(.076*sign(vLocal.x),wheelFinish.w>1.5?.21:.285,-1.));
    float incidence=sat(dot(n,axis));
    float caustic=smoothstep(.937,.999,incidence)*smoothstep(.59,.98,nv);
    float rim=1.-smoothstep(.73,.88,incidence);
    vec3 tint=wheelFinish.w>1.5?vec3(.219,.185,.126):vec3(.074,.173,.266);
    color=color*(.591+.25*f)+(.061+.219*rim)*vec3(.41,.44,.68)*occ;
    color+=tint*(.48+1.69*lamps)*caustic;
  }
  if(m==10){
    if(vLocal.z< -1.38&&wheelFinish.w<2.5){
      // Narrow forward lobe, a slower roll-off on a raised lamp at
      // oblique angles. Keep the glass edges beneath the white point.
      bool classic=wheelFinish.w>1.5;
      vec3 bulb=classic?vec3(1.,.823,.614):vec3(.766,.891,1.);
      float lobe=nv*nv;
      float flux=(.514+.52*lobe+.452*lobe*lobe)*(.86+lamps*1.89);
      flux*=mix(.67,1.,occ);
      if(vLocal.y<.53)flux*=classic?.533:.762;
      color=.676*min(color,vec3(.53))+bulb*flux/(.89+.604*flux);
    }else{
      color+=vec3(.78,.89,1.)*(vLocal.z>.7?(.08+reverse*1.56):(.76+1.23*lamps));
    }
  }
  // Surface tag in alpha permits a sharp player silhouette in the shutter pass.
  #ifdef LITE
    if(m>=7&&m<=10){
      vec2 pair=vLocal.z<0.?mirrorLamps.xy:mirrorLamps.zw;
      float power=mix(pair.x,pair.y,smoothstep(-.167,.167,vLocal.x));
      color*=mix(.095,1.,power);
    }
    float tag=.78;
  #else
    float tag=surfaceTag;
  #endif
  if(m==9 || (m==8 && brake>.1)) tag+=.116;
  gl_FragColor=vec4(aerial(color,P),tag);
}`,A0=class extends Z.Group{constructor(t,n,r,i,a){super(),this.data=t;let o=this.params={...n,paintRGB:{value:W3(i)},brake:{value:0},lamps:{value:0},reverse:{value:0},presence:{value:1},interiorShade:{value:1}};o.coachFinish={value:new Z.Vector4(0,0,0,t.id)},t.lite&&(o.mirrorLamps={value:new Z.Vector4(1,1,1,1)}),t.lite||(o.surfaceTag={value:.04},o.coatState={value:new Z.Vector4(.85,.044,.044,.174)},o.sillState={value:new Z.Vector3(.018,.018,0)},this.updateCabin=H3(o,t.id)),this.updateRolling=I3(this),this.material=new Z.ShaderMaterial({vertexShader:Ui,fragmentShader:r+Fi,uniforms:o,side:Z.DoubleSide,defines:t.lite?{LITE:1}:{}}),this.shell=new Z.Mesh(t.body,this.material),this.shell.name=t.label??j3[t.id].name,this.add(this.shell),this.rims=[];for(let s of[t.rear,t.front])for(let l of[-1,1]){let c=s>0?t.radius:t.frontRadius,h=new Z.Mesh(t.wheel,this.material);h.position.set(l*t.offset,c,s),h.userData.radius=c,h.userData.rideOffset=0,h.userData.hubShift=0,h.scale.set(l,c/t.radius,l*c/t.radius),t.lite?h.rotation.order="YXZ":S3(h),this.rims.push(h),this.add(h)}this.updateCalipers=L3(this),this.updateAero=b3(this,a),this.updateFlex=w3(this)}setPaint(t){this.params.paintRGB.value.copy(W3(t)),this.partnerTint=void 0}setDesign(t){let[n,r,i]=C3(t);this.params.coachFinish.value.set(n,r,i,this.data.id)}poseTraffic(t,n,r=!1){let i=t.remote?t.design:P3(t.grid);t.remote&&t.tint!==this.partnerTint&&(this.setPaint(t.tint),this.partnerTint=t.tint),(this.data.lite||t.remote)&&this.params.coachFinish.value.set(i[0],i[1],i[2],this.data.id),V3(this);let a=t.finished?Math.max(0,t.d-p1):0,o=t.rearWheel==null?t.travel/this.data.radius:t.rearWheel+a/this.data.radius,s=t.frontWheel==null?t.travel/this.data.frontRadius:t.frontWheel+a/this.data.frontRadius;this.pose(o,t.steer||0,t.pitch||0,t.roll||0,t.heave||0,t.brakeLight??t.brake??0,n,t.reverseLight,s,t.visualRide??t.ride,r?t:null)}pose(t,n,r,i,a,o,s,l=0,c=t,h=null,f=null){this.updateRolling(h,f);let d=h?Math.tan(n):0,v=d*this.data.offset/(this.data.rear-this.data.front);for(let m=0;m<4;m++){let g=this.rims[m];g.rotation.x=m>1?-c:-t;let p=g.userData,w=h?.wheels[(m+2)%4];p.rideOffset=w?.travel??0,g.position.y=p.radius+p.rideOffset+p.hubShift,m>1&&(g.rotation.y=h?-Math.atan(d/(1+(m===2?1:-1)*v)):-n),p.arm&&T3(g,r,i,a,w)}this.updateCalipers?.(),this.updateFlex?.(h),this.updateCabin?.(n,r,i),this.shell.rotation.set(r,0,i),this.shell.position.y=a,this.params.brake.value=o,this.params.lamps.value=s,this.params.reverse.value=l?1:0}};var c1=F(I(),1);var y1=F(I(),1);var Vi=[[65,4,66,23,84,17,82,24,94,22,92,28,111,27,105,38,116,43,104,48,107,55,88,52,84,56,108,68,106,73,121,86,109,85,110,94,97,88,95,96,81,75,77,74,85,104,76,101,74,114,70,111,64,124],[65,4,66,22,73,20,81,20,88,23,91,28,88,33,83,37,85,40,103,41,110,45,111,51,106,55,91,57,90,61,110,65,117,70,118,76,112,81,95,81,92,84,103,90,106,96,104,101,98,104,84,102,81,105,84,112,80,118,71,122,64,122],[65,4,66,22,84,24,81,26,99,29,95,32,113,37,108,39,120,47,114,48,119,55,114,55,115,63,109,63,111,72,105,71,105,79,100,77,98,87,94,86,92,94,88,93,85,102,82,101,79,107,76,106,71,115,69,114,64,124],[66,4,68,15,85,20,99,25,109,31,116,41,119,54,117,62,107,79,92,96,77,108,68,118,57,124]],Oi=[[[66,26,111,28],[64,27,120,86],[78,42,107,55],[86,53,107,68],[95,63,103,83],[71,66,78,74],[64,63,85,103],[64,84,74,114]],[[64,27,87,25],[65,35,108,48],[65,51,115,73],[64,70,102,97],[64,89,82,114]],[[64,24,99,29],[64,30,119,47],[64,38,114,63],[64,49,105,79],[64,62,92,94],[64,76,80,105],[64,92,72,114]],[[64,18,99,25],[64,23,113,37],[64,30,118,53],[64,40,112,68],[64,51,100,85],[64,64,89,98],[64,79,76,108]]],kt=[.857,.578,.679,.231];function q3(){let e=new Uint8ClampedArray(262144),t=l1(15525122),n=Float32Array.from({length:4096},()=>t()-.5);function r(a,o){let s=a|0,l=o|0,c=a-s,h=o-l,f=s+l*64;return(n[f]*(1-c)+n[f+1]*c)*(1-h)+(n[f+64]*(1-c)+n[f+65]*c)*h}for(let a=0;a<128;a++)for(let o=0;o<128;o++){let s=4*(o+a*256),l=4*(255-o+a*256),c=4*(o+(255-a)*256),h=4*(255-o+(255-a)*256);e[s]=e[l]=e[c]=e[h]=126+75*r(o*.047,a*.062)+36*r(o*.182,a*.19)+29*t(),e[s+2]=e[l+2]=e[c+2]=e[h+2]=36+37*t()}for(let a=0;a<4;a++){let f=function(m,g,p,w,b,u,x){let y=p-m,_=w-g,M=Math.ceil(Math.hypot(y,_)*1.6);for(let T=0;T<=M;T++){let S=T/M,A=x*S*(1-S),P=m+S*y-A*_,C=g+S*_+A*y,E=b*(1-.66*S)+.51;for(let k=Math.ceil(P-E);k<=P+E;k++)for(let z=Math.ceil(C-E);z<=C+E;z++){let U=s(k,z)+1,H=u*Math.min(1,E-Math.sqrt((k-P)**2+(z-C)**2));H>e[U]&&(e[U]=H)}}},o=(a&1)*512+(a>>1)*131072,s=(m,g)=>o+(m+g*256)*4,l=Vi[a],c=[];for(let m=0;m<l.length;m+=2)c.push([l[m],l[m+1]]);for(let m=l.length-4;m>=0;m-=2){let g=l[m],p=l[m+1];c.push([128-g+.045*(g-64),p+Math.sin(p*.19)*(g-64)*.081])}let h=[];for(let m=4;m<124;m++){h.length=0;for(let g=0;g<c.length;g++){let[p,w]=c[g],[b,u]=c[(g+1)%c.length];w<=m!=u<=m&&h.push(p+(b-p)*(m-w)/(u-w))}h.sort((g,p)=>g-p);for(let g=0;g<h.length;g+=2){let p=h[g]+(t()-.5)*1.5,w=h[g+1]+(t()-.5)*1.5;for(let b=Math.ceil(p);b<=w;b++){let u=s(b,m);e[u+3]=255,Math.min(b-p,w-b)<1.9&&(e[u]*=.75)}}}let d=(t()-.5)*.104,v=a===3?57:64;f(64,5,v,123,1.56,246,d);for(let m of[-1,1])for(let[g,p,w,b]of Oi[a]){let u=(p-5)/118,y=64+(v-64)*u-d*u*(1-u)*118+(g-64)*m,_=64+(w-64)*m,M=b+m*.94,T=(t()-.5)*.136;f(y,p,_,M,.83,198,T);for(let S=1;S<=4;S++){let A=.17*S,P=T*A*(1-A),C=y+(_-y)*A-P*(M-p),E=p+(M-p)*A+P*(_-y);f(C,E,C+m*(4+t()*6),E+6+t()*6,.39,123,(t()-.5)*.136)}}for(let m=0;m<47;m++){let g=25+(t()*72|0),p=t()>.5?1:-1,w=(59+t()*9|0)+p*(t()*38|0),b=m<3,u=m>=20;if(b)for(w=64;w>3&&w<124&&e[s(w,g)+3];)w+=p;let x=b?2.6+t()*4:u?.6+t()*1.64:1+t()*2.38;for(let y=Math.max(0,Math.floor(w-x-1));y<=Math.min(127,w+x+1);y++)for(let _=Math.floor(g-x-1);_<=g+x+1;_++){let M=s(y,_),T=((w-y)**2+(g-_)**2)/(x*x);u?T<1.17&&(e[M+2]=T>.84?7:168+74*(_-g)/x):T<1.04?b||m<6&&T<.34?e[M+3]=0:e[M]*=.59+.28*T:T<1.41&&(e[M]*=.825)}}}let i=new y1.DataTexture(new Uint8Array(e.buffer),256,256,y1.RGBAFormat);return i.name="Leaf cuticle and venation",i.generateMipmaps=!0,i.magFilter=y1.LinearFilter,i.minFilter=y1.LinearMipmapLinearFilter,i.needsUpdate=!0,i}function Q3(e){let t=[],n=[],r=[];for(let[a,o,s]of[[0,.09,.033],[.13,.37,.017],[.28,.5,.005],[.51,.5,0],[.77,.5,.019],[1,.284,.091]]){let l=t.length/3;for(let c of[-1,0,1]){let h=c*o;t.push(h,s+Math.abs(h)*(.157+c*(.036-.139*a)),a-.5),n.push(h+.5,a)}if(l)for(let c=0;c<2;c++){let h=l+c;r.push(h-3,h,h+1,h-3,h+1,h-2)}}let i=new y1.BufferGeometry;return i.setAttribute("position",new y1.Float32BufferAttribute(t,3)),i.setAttribute("uv",new y1.Float32BufferAttribute(n,2)),i.setAttribute("pigment",new y1.InstancedBufferAttribute(new Float32Array(4*e),4).setUsage(y1.DynamicDrawUsage)),i.setIndex(r),i.computeVertexNormals(),i}var G0=F(I(),1);var{abs:ft,min:y6,max:Bi,floor:C0,sin:X3,cos:Hi,sqrt:Gi}=Math,zt=8,Ie=7,E2=68,Ne=class{constructor(){this.seed=0}next(){let t=this.seed=this.seed+1831565813|0,n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}};function Re(e){return e>15900&&e<18600||L(e,G,16)||L(e,j,24)||L(e,Y,6)?0:Bi(r1(e,s1,47),e<115?.57:.04)}function Y3(){return{d:0,l:0,size:0,kind:0,tone:0,shade:0,p:0}}function Z3(){return{id:1/0,count:0,items:Array.from({length:Ie},()=>({...Y3(),h:0,rate:0,start:0,swirl:0}))}}function K3(){return{id:1/0,count:0,items:Array.from({length:E2},()=>({...Y3(),matrix:new G0.Matrix4,curl:0,release:0,energy:0,skew:0,start:1/0,duration:0,height:0,d0:0,l0:0,turn:0}))}}function J3(e,t,n){e.id=t,e.count=0,n.seed=29633^Math.imul(t,38873);for(let r=0;r<Ie;r++){let i=(t+n.next())*zt;if(n.next()>=Re(i)*.838)continue;let a=e.items[e.count++];a.d=i,a.l=(n.next()-.5)*8.6,a.h=7.06+n.next()*5.13,a.rate=(.751+n.next()*.676)/a.h,a.start=n.next(),a.size=.067+n.next()*.079,a.p=n.next()*u1,a.swirl=4.96+n.next()*3.21,a.kind=C0(a.p*4)&3,a.tone=C0(n.next()*9),a.shade=.94+.085*a.start}}var De=[-4.585,-3.96,-2.36,0,2.36,3.96,4.585],Wi=[1.14,1.086,.976,1.14],d0=new G0.Vector3,P0=new G0.Vector3,H0=new G0.Vector3,C2=new G0.Vector3;function ht(e,t,n){return D(t,n,-.00117*n*n,e)}function $3(e){let t=0;for(;t<De.length-2&&e.l>De[t+1];)t++;let n=De[t],r=De[t+1],i=2*C0(e.d*.5),a=(e.l-n)/(r-n),o=(e.d-i)*.5;a+o<=1?(ht(d0,i,n),ht(P0,i,r).sub(d0),ht(H0,i+2,n).sub(d0),d0.addScaledVector(P0,a).addScaledVector(H0,o)):(ht(d0,i+2,r),ht(P0,i+2,n).sub(d0).negate(),ht(H0,i,r).sub(d0).negate(),d0.addScaledVector(P0,a-1).addScaledVector(H0,o-1)),P0.normalize(),C2.crossVectors(P0,H0).normalize(),H0.crossVectors(C2,P0);let s=kt[e.kind],l=Hi(e.p)*e.size,c=X3(e.p)*e.size,h=e.matrix.elements;for(let f=0;f<3;f++){let d=P0.getComponent(f),v=H0.getComponent(f),m=C2.getComponent(f);h[f]=(d*l+v*c)*s,h[f+4]=m*e.size*e.curl,h[f+8]=d*c-v*l,h[f+12]=d0.getComponent(f)+m*(.0017+.0014*e.energy)}}function t4(e){let t=ft(e);return t>=.28&&t<3.765||t>=4.105&&t<=4.409}function e4(e,t){if(ft(t)<4)return!1;let n=Math.round(e),r=ft(e-n);return t>4&&r<.432&&wt(n)||ft(t)<4.248&&r<.193&&pe(n)}function n4(e){return ft(e-Math.round(e/4e3)*4e3)<.685}function i4(e,t,n){e.id=t,e.count=0;for(let r=-1;r<=1;r+=2){n.seed=Math.imul(t,29761)^Math.imul(r,13673)^284346;let i=(t+.18+.64*n.next())*zt,a=Re(i);if(!a||n.next()>=a**.69)continue;let o=C0(n.next()*4),s=n.next()<.39,l=s?4.183+n.next()*.135:3.156+n.next()*.49,c=.49+1.53*n.next(),h=.65+2.32*n.next(),f=n.next()<.5?-1:1,d=C0((17+18*n.next())*(.62+.38*a)),v=n.next()*u1,m=C0(n.next()*9);for(let g=0;g<d;g++){let p=n.next()+n.next()-1,w=n.next()+n.next()-1,b=g>d*.625?n.next()**1.5:0,u=s&&g<d*.217,x=u?.586+.34*c+.491*f:f*b*(1.9+c*.42),y=u?h-.15+.27*p:h*b,_=u?.516:s?.24:.42,M=i+p*c+x,T=r*(l+w*_+.107*X3(p*4)-y);if(!t4(T)||n4(M)||Re(M)===0||e4(M,T))continue;let S=e.items[e.count++];S.d=M,S.l=T,S.p=v+(n.next()-.5)*(u?2.16:4.7)+b*.56,S.kind=n.next()>.71?C0(n.next()*4):o,S.size=(.067+.096*n.next())*Wi[S.kind],S.tone=n.next()<.42?m:C0(n.next()*9),S.shade=.778+n.next()*.318,S.curl=.235+n.next()*.426,S.release=n.next(),S.energy=n.next(),S.skew=n.next()-.5,S.start=1/0,$3(S)}}}function r4(e,t,n,r,i,a){let o=(e.d-2.18-n)/(t.d-n),s=e.l-(r+(t.l-r)*o),l=a*(1-N(.71,3.03,ft(s)));if(l<.09||e.release>=l*.695)return;let c=Gi(l),h=e.d+c*(.58+1.76*e.energy),f=e.l+c*((s<0?-.44:.44)+e.skew*.75),d=t4(f)?f:e.l;n4(h)||Re(h)===0||e4(h,d)||(e.start=i+(t.time-i)*o,e.duration=(.36+.513*e.energy)*c,e.height=(.12+.54*e.energy)*l,e.turn=(s<0?-1:1)*(2.64+e.energy*6.5),e.p+=e.turn,e.d0=e.d,e.l0=e.l,e.d=h,e.l=d,$3(e))}var{sin:dt,cos:Lt,abs:a4,floor:k2}=Math,z2=16,ut=11,o4=z2*Ie+ut*E2,ji=[10903608,9003067,11894851,9797703,9455923,7824191,11765831,8544558,7894073].map(e=>{let t=new c1.Color(e);return c1.ColorManagement.enabled?t.convertLinearToSRGB():t}),qi=`
  attribute vec4 pigment;
  uniform float damp;
  varying vec3 P,C,N;
  varying vec3 blade;
  void main(){
    float kind=floor(pigment.w);
    float still=2.*(pigment.w-kind);
    blade=vec3(.5*(uv+vec2(mod(kind,2.),floor(.5*kind))),still);
    C=pigment.rgb;
    vec3 local=position;
    float flatten=1.-.42*still*damp;
    local.y*=flatten;
    P=(instanceMatrix*vec4(local,1.)).xyz;
    // The width varies by species. Transform normals by the cofactors
    // so a slender willow keeps its curved tip and raised midrib.
    vec3 a=instanceMatrix[0].xyz,b=instanceMatrix[1].xyz*flatten,c=instanceMatrix[2].xyz;
    N=normalize(cross(b,c)*normal.x+cross(c,a)*normal.y+cross(a,b)*normal.z);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
`,Qi=e1+`
  uniform sampler2D cuticle;
  uniform vec4 lampOutput[7];
  uniform float lampsOn,brakePower;
  uniform vec2 canopySample;
  uniform float damp;
  varying vec3 P,C,N;
  varying vec3 blade;
  void main(){
    // A ground leaf can be 14 pixels long but only a pixel deep.
    // Filter by footprint area instead of losing the entire silhouette.
    vec2 dx=dFdx(blade.xy)*256.,dy=dFdy(blade.xy)*256.;
    float area=abs(dx.x*dy.y-dx.y*dy.x);
    vec4 leaf=textureLod(cuticle,blade.xy,min(3.21,.5*log2(max(1.,.61*area))));
    if(leaf.a<.424+canopySample.y*.72)discard;

    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 eye=safeNorm(cameraPosition-P);
    float key=surfaceLight(P,vec3(0.,1.,0.));
    float settled=blade.z;
    float wet=damp*mix(.36,1.,settled);
    float back=max(0.,dot(-n,sun))*(1.-settled);
    // The thin lamina transmits warm light. Opaque ribs brighten in
    // reflection and go dark against the low sun as the blade tumbles.
    float leafLight=.29+.55*max(0.,dot(n,sun));
    float ambient=mix(.89,1.017,settled)*(.91+.14*n.y);
    vec3 transmitted=vec3(.468,.58,.673)*back*(1.-.874*leaf.g);
    vec3 direct=keyLight*(vec3(leafLight)+transmitted)*key;
    direct.r*=1.-.106*dusk*back;
    float fold=2.*fract(blade.x*2.)-1.;
    vec3 vein=vec3(.189,.172,.095)*leaf.g*(1.-1.14*back);
    vec3 lamina=C*(.49+.93*leaf.r)*(.997-.069*abs(fold)+.038*fold)+vein;
    lamina*=vec3(1.,.818+.33*leaf.r,.872+.226*leaf.r);
    lamina*=1.-.106*wet;
    vec3 c=lamina*(bounce*ambient+direct);
    float bead=smoothstep(.33,.9,leaf.b);
    float fres=sq(1.-sat(dot(n,eye)));
    float gleam=pow(sat(dot(n,safeNorm(eye+sun))),51.);
    c+=wet*(bounce*(.022+.077*fres+.118*bead)+keyLight*key*(.091*gleam+.14*bead));
    // Keep settled litter in the same footprint and lamp pools as the
    // adjacent road. A lifted blade leaves this contact shade.
    vec2 delta=P.xz-playerPos.xz;
    if(settled>.01&&dot(delta,delta)<256.){
      vec2 side=vec2(-playerDir.z,playerDir.x);
      vec2 q=vec2(dot(delta,side),dot(delta,playerDir.xz));
      vec2 edge=max(abs(q)-vec2(.17,1.21),vec2(0.));
      float contact=1.-smoothstep(.54,1.31,length(edge));
      vec2 projected=abs(q+1.66*vec2(dot(sun.xz,side),dot(sun.xz,playerDir.xz)));
      float body=(1.-smoothstep(.73,1.28,projected.x))*(1.-smoothstep(1.37,2.38,projected.y));
      float r=sq(abs(q.x)-.724);
      vec4 lamps=lampOutput[0];
      vec2 power=mix(lamps.xz,lamps.yw,smoothstep(-.55,.55,q.x));
      float rear=exp(-abs(q.y+2.25)*1.46-r*4.)*(.187+.591*brakePower)*power.y;
      float head=smoothstep(1.1,3.8,q.y)*(1.-smoothstep(6.,16.,q.y))*exp(-r/(.27+sq(q.y)*.037))*power.x;
      c+=settled*lamina*(vec3(.94,.081,.033)*rear+vec3(1.,.94,.79)*head*(.088+.56*lampsOn));
      c*=mix(1.,(1.-.927*contact)*(1.-.488*body*(1.-rainCloud)),settled);
    }
    // The optics pass treats alpha one as a stationary world surface.
    // Shorten history on tumbling leaves to prevent bright ghost trails.
    gl_FragColor=vec4(aerial(c,P),settled>.998?1.:.62);
  }
`,Ue=class{constructor(t,n){let r=new c1.ShaderMaterial({vertexShader:qi,fragmentShader:Qi,uniforms:{...n,cuticle:{value:q3()}},side:c1.DoubleSide}),i=this.mesh=new c1.InstancedMesh(Q3(o4),r,o4);i.instanceMatrix.setUsage(c1.DynamicDrawUsage),this.pigment=i.geometry.attributes.pigment,this.matrixRange={start:0,count:0},this.colorRange={start:0,count:0},i.name="Under the canopy | leaves",i.frustumCulled=!1,i.layers.set(7),i.renderOrder=12,i.count=0,i.visible=!1,t.add(i),this.m=new c1.Matrix4,this.slope=new c1.Matrix4,this.p=new c1.Vector3,this.spin=new c1.Euler,this.scale=new c1.Vector3,this.stream=new Ne,this.air=Array.from({length:z2},Z3),this.litter=Array.from({length:ut},K3),this.reset()}reset(){this.last=NaN,this.time=NaN,this.lateral=0;for(let t=0;t<ut;t++)this.litter[t].id=1/0}place(t,n,r){let i=this.mesh.count++,a=ji[t.tone],o=t.shade;this.mesh.setMatrixAt(i,n),this.pigment.setXYZW(i,a.r*o,a.g*o,a.b*o,t.kind+.5*r)}fall(t,n,r,i){let a=n*t.rate+t.start,o=a-k2(a),s=t.p+n*t.swirl,l=dt(s)*.394+.28*Lt(s*.535),c=t.p+n*1.72,h=t.h*(1-o)+.17*l,f=t.l+1.14*Lt(c)+l*.527,d=t.d+.737*dt(c)+.633*Lt(s*.571),v=D(d,f,h-.00117*f*f,this.p),m=r*t.size*N(0,.15,o)*N(.08,.526,h)*N(1.69,5.64,i.distanceToSquared(v));if(m<.007)return;let g=this.m.makeRotationFromEuler(this.spin.set(l,2.4*c,1.43*dt(s*.69),"XYZ"));g.scale(this.scale.set(m*kt[t.kind],m,m)).setPosition(v),this.place(t,g,0)}flutter(t,n,r){let i=n*(2-n),a=4*n*(1-n),o=t.d0+(t.d-t.d0)*i,s=t.l0+(t.l-t.l0)*i,l=t.height*a*(.908+.092*dt(n*13.8+t.turn)),c=D(o,s,l-.00117*s*s+.002,this.p),h=t.p-(1-i)*t.turn,f=N(.001,.069,l),d=this.slope.makeRotationFromEuler(this.spin.set(Math.atan(v0(o)),-O(o),Math.atan(M1(o)-.00234*s),"YXZ"));d.multiply(this.m.makeRotationFromEuler(this.spin.set(1.15*dt(n*13.8)*f,h,f*Lt(n*9.67),"YXZ")));let v=r*t.size;d.scale(this.scale.set(v*kt[t.kind],v*(t.curl+(1-t.curl)*f),v)).setPosition(c),this.place(t,d,1-f)}update(t,n){let r=this.mesh,i=t.time,a=t.d;(i<this.time||a4(this.last-a)>13)&&this.reset(),r.count=0;let o=a;for(let h=0;h<2;h++){let f=D(o,0,0,this.p),d=O(o),v=(n.x-f.x)*dt(d)-(n.z-f.z)*Lt(d);if(o+=v,a4(v)<8)break}let s=1-N(.16,.88,t.rain);if(s>.01){let h=Math.min(o,a),f=k2(h/zt);for(let d=f-3;d<=f+12;d++){let v=this.air[d&z2-1];v.id!==d&&J3(v,d,this.stream);for(let m=0;m<v.count;m++){let g=v.items[m],p=g.d-h,w=s*N(-19,-8,p)*(1-N(62,95,p));w>.05&&this.fall(g,i,w,n)}}}let l=a>this.last&&i>this.time&&!t.wrecked?N(8,31,t.vel)*(1-.59*t.wetness)*(1-N(.075,.43,t.rain)):0,c=k2(o/zt);for(let h=c-5;h<=c+5;h++){let f=this.litter[(h%ut+ut)%ut];f.id!==h&&i4(f,h,this.stream);for(let d=0;d<f.count;d++){let v=f.items[d];l&&v.start===1/0&&v.d>this.last+2.18&&v.d<=a+2.18&&r4(v,t,this.last,this.lateral,this.time,l);let m=v.matrix.elements,g=(m[12]-n.x)**2+(m[13]-n.y)**2+(m[14]-n.z)**2;if(g>=729)continue;let p=1-N(256,729,g);p<.077||(i-v.start>=0&&i-v.start<v.duration?this.flutter(v,(i-v.start)/v.duration,p):p===1?this.place(v,v.matrix,1):this.place(v,this.m.copy(v.matrix).scale(this.scale.setScalar(p)),1))}}this.last=a,this.lateral=t.l,this.time=i,r.visible=r.count>0,r.visible&&(this.matrixRange.count=r.count*16,this.colorRange.count=r.count*4,r.instanceMatrix.updateRanges[0]=this.matrixRange,this.pigment.updateRanges[0]=this.colorRange,r.instanceMatrix.needsUpdate=this.pigment.needsUpdate=!0)}};var t1=F(I(),1);var Xi=`
  uniform float clock,rain,dusk,resolutionY,under,canopy;
  uniform vec3 windApparent,viewerCell;
  attribute vec4 seed;
  varying vec2 uv0;
  varying float intensity;
  const vec3 dimensions=vec3(32.,16.,32.);
  void main(){
    float size=fract(seed.x*84.227);
    vec3 dropV=vec3(1.48+size*.519,-8.5-seed.w*3.13,.77+size*.356);
    vec3 offset=fract((seed.xyz+dropV*clock-viewerCell)/dimensions+.5)-.5;
    vec3 local=offset*dimensions;
    float dist=length(local);
    vec3 rel=dropV-windApparent;
    vec3 viewVelocity=mat3(viewMatrix)*rel;
    vec3 center=mat3(viewMatrix)*local;
    vec3 sight=normalize(center);
    vec3 axis=normalize(cross(viewVelocity,sight));
    vec3 trace=viewVelocity*(.0058+size*.0053);
    float pix=2.*max(.5,-center.z)/(projectionMatrix[1].y*resolutionY);
    float width=max(.0023*size+.002,pix*.867);
    float fade=(1.-smoothstep(8.15,15.77,dist))*smoothstep(.97,2.38,dist);
    float strength=mix(.211,.468,size)*(.694+.306*rain);
    intensity=fade*strength*(1.-dusk*.234)*(1.-canopy*.162);
    vec3 eye=center+trace*position.y+axis*width*position.x;
    gl_Position=projectionMatrix*vec4(eye,1.);
    uv0=position.xy;
  }
`,Yi=`
  varying vec2 uv0;
  varying float intensity;
  uniform vec3 mist;
  void main(){
    float taper=(1.-abs(uv0.x))*(1.-uv0.y*uv0.y);
    gl_FragColor=vec4(mist*.819+.348,max(0.,intensity*taper));
  }
`,Zi={transparent:!0,depthWrite:!1,blending:t1.CustomBlending,blendSrc:t1.SrcAlphaFactor,blendDst:t1.OneMinusSrcAlphaFactor,blendSrcAlpha:t1.ZeroFactor,blendDstAlpha:t1.OneFactor};function Ki(){let e=new t1.InstancedBufferGeometry;return e.setAttribute("position",new t1.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,2,3,0]),e}var Fe=class{constructor(t,n){let r=Ki(),i=l1(45642);this.capacity=17736;let a=new Float32Array(this.capacity*4);for(let l=0;l<a.length;l+=4)a[l]=i()*32,a[l+1]=i()*16,a[l+2]=i()*32,a[l+3]=i();r.setAttribute("seed",new t1.InstancedBufferAttribute(a,4)),this.uniforms={...n,canopy:n.forest,windApparent:{value:new t1.Vector3},viewerCell:{value:new t1.Vector3},resolutionY:{value:1}};let o=new t1.ShaderMaterial({vertexShader:Xi,fragmentShader:Yi,uniforms:this.uniforms,side:t1.DoubleSide,...Zi});o.forceSinglePass=!0;let s=this.mesh=new t1.Mesh(r,o);s.layers.set(2),s.name="Valley rain",s.frustumCulled=!1,s.renderOrder=203,t.add(s)}update(t,n,r){let i=this.uniforms,a=this.mesh,o=i.rain.value;if(a.visible=o>.008,!a.visible)return;let s=O(t.d)+t.yaw,l=Math.sin(s),c=Math.cos(s),h=t.vel||0,f=t.sideVel||0;i.windApparent.value.set(l*h+c*f,v0(t.d)*h,-c*h+l*f);let d=n.position;i.viewerCell.value.set(d.x%32,d.y%16,d.z%32),i.resolutionY.value=r,a.geometry.instanceCount=Math.floor(this.capacity*o)}};var b1=F(I(),1);function Ji(e){return e<.693?1280:e<.835?1536:e<.935?1792:2048}function s4(){let e=new b1.DepthTexture(2,2,b1.UnsignedIntType);return e.compareFunction=b1.LessEqualCompare,e.magFilter=e.minFilter=b1.LinearFilter,new b1.WebGLRenderTarget(2,2,{depthTexture:e,depthBuffer:!0,format:b1.RedFormat,generateMipmaps:!1,minFilter:b1.NearestFilter,magFilter:b1.NearestFilter})}var Ve=class{constructor(){this.maps=[s4(),s4()],this.write=0,this.pending=!1,this.vp=new b1.Matrix4,this.published=-1}begin(t,n,r,i,a,o){this.now=i;let s=Math.abs(t-n),l=this.maps[this.write],c=this.resolution||Ji(r),h=c*5/8,f=a||s>26||c!==l.width&&this.pending||this.pending&&Math.abs(t-this.anchor)>4.4;if(!f&&!this.pending&&s<=19.65)return null;this.blend=!f,!this.pending||f?(this.pending=!f&&!o,this.anchor=t,this.phase=i,l.setSize(c,h),this.first=!0):(this.pending=!1,this.first=!1);let d=this.pending||!this.first;return l.scissorTest=d,l.scissor.set(this.first?0:c/2,0,d?c/2:c,h),this.target=l,this}advance(t,n,r,i){let a=(r-this.published+2048)%2048,o=Math.abs(n-this.origin),s=Math.min(1,Math.max(a/.205,(o-9)/9)),l=i||!this.active||s>=1;t.shadeHistory.value=l?0:1-s*s*(3-2*s),l&&(this.active=!1,t.shadeLast.value=t.shadeDepth.value)}complete(t){return this.pending?!1:(this.write=1-this.write,this.active=!!this.blend&&this.published>=0&&!!t.shadeDepth.value&&t.shadePixel.value===1/this.target.width,this.published=this.now,this.origin=this.anchor,t.shadeLast.value=this.active?t.shadeDepth.value:this.target.depthTexture,t.shadeLastVP.value.copy(this.active?t.shadeVP.value:this.vp),t.shadeHistory.value=this.active?1:0,t.shadePixel.value=1/this.target.width,t.shadeDepth.value=this.target.depthTexture,t.shadeVP.value.copy(this.vp),!0)}};var n1=F(I(),1);var l4=`
  uniform mat4 viewToLight,viewToPreviousLight;
  uniform sampler2DShadow shadeDepth,shadeLast;
  uniform float shadeHistory;
  uniform sampler2D previousAir;
  uniform vec3 lightView;
  uniform vec2 airPixel,viewExtent,viewShift;
  uniform float clipNear,clipFar,weatherRain,framePhase;
  float meters(float z){
    return clipNear/(1.-z+z*clipNear/clipFar);
  }
  vec3 at(vec2 st){
    float z=meters(textureLod(zBuffer,st,0.).r);
    return vec3((st*2.-1.+viewShift)*viewExtent,-1.)*z;
  }
  float cavity(vec3 p,float seed){
    vec2 h=px*1.36;
    vec3 r=at(uv0+vec2(h.x,0.))-p;
    vec3 l=p-at(uv0-vec2(h.x,0.));
    vec3 t=at(uv0+vec2(0.,h.y))-p;
    vec3 b=p-at(uv0-vec2(0.,h.y));
    vec3 dx=abs(r.z)<abs(l.z)?r:l;
    vec3 dy=abs(t.z)<abs(b.z)?t:b;
    vec3 n=normalize(cross(dx,dy));
    n*=sign(dot(n,-p));
    float radius=clamp(-p.z*.146,.23,1.51);
    float amplitude=0.;
    float first=seed*6.2831853;
    vec2 u=vec2(cos(first),sin(first));
    float span=min(.055,.524*radius/(-p.z*viewExtent.y));
    vec2 axis=vec2(span/aspect,span);
    vec2 minUV=px*.7;
    // Rotate by the golden angle. More samples close to the contact point.
    int probes=airQuality<.69?6:airQuality<.87?8:10;
    float stride=10./float(probes);
    for(int i=0;i<probes;i++){
      float stepLen=.059+.086*(float(i)+.5)*stride;
      vec2 uv=uv0+axis*u*(stepLen*stepLen+.045);
      vec3 a=at(clamp(uv,minUV,1.-minUV))-p;
      float sq=dot(a,a)+.0001;
      float hemi=max(0.,(dot(n,a)-.005)*inversesqrt(sq)-.088);
      amplitude+=hemi*(1.-smoothstep(.05,1.,sq/(radius*radius)));
      u=vec2(-.73737*u.x-.67549*u.y,.67549*u.x-.73737*u.y);
    }
    return sat(amplitude*.246*stride)*(1.-smoothstep(27.,67.,-p.z));
  }
  // D3D11 translates a shadow lookup to a comparison sampler. Fixed
  // groups let the driver evaluate each group with a single uniform path
  // and avoid derivatives inside a loop with a variable trip count.
  float scatterAt(sampler2DShadow atlas,vec3 p,float index,float stride){
    vec2 edge=abs(p.xy-.5);
    float window=1.-smoothstep(.423,.49,max(edge.x,edge.y));
    return textureLod(atlas,p,0.)*window*(1.0115-.023*(index+.5)*stride);
  }
  float fourShafts(sampler2DShadow atlas,vec3 p,vec3 stepRay,float index,float stride){
    return scatterAt(atlas,p,                 index,   stride)+
           scatterAt(atlas,p+stepRay,         index+1.,stride)+
           scatterAt(atlas,p+stepRay*2.,      index+2.,stride)+
           scatterAt(atlas,p+stepRay*3.,      index+3.,stride);
  }
  float lightPath(sampler2DShadow atlas,mat4 transform,vec3 ray,float seed,int probes){
    float stride=22./float(probes);
    vec3 stepRay=mat3(transform)*ray/float(probes);
    vec3 p=transform[3].xyz*.5+.5+stepRay*seed;
    float sum=fourShafts(atlas,p,stepRay,0.,stride);
    sum+=scatterAt(atlas,p+stepRay*4.,4.,stride)+scatterAt(atlas,p+stepRay*5.,5.,stride);
    if(probes>=10)sum+=fourShafts(atlas,p+stepRay*6.,stepRay,6.,stride);
    if(probes>=14)sum+=fourShafts(atlas,p+stepRay*10.,stepRay,10.,stride);
    if(probes>=18)sum+=fourShafts(atlas,p+stepRay*14.,stepRay,14.,stride);
    if(probes>=22)sum+=fourShafts(atlas,p+stepRay*18.,stepRay,18.,stride);
    return sum*stride;
  }
  float shafts(vec3 viewRay,float farMeter,float seed){
    float len=min(74.,farMeter);
    float facing=dot(viewRay,lightView);
    if(len<2.||inside>.92||weatherRain>.945||facing<-.67)return 0.;
    vec3 ray=viewRay*(.5*len);
    // The scattering integral must follow the same two light maps as
    // the road. Changing the light projection instantly left a flash in
    // the sky every 20 metres. The two sets of taps now share one budget.
    int probes=airQuality<.69?10:airQuality<.84?14:airQuality<.93?18:22;
    float weight=shadeHistory;
    float sum;
    if(weight<=.001){
      sum=lightPath(shadeDepth,viewToLight,ray,seed,probes);
    }else if(weight>=.999){
      sum=lightPath(shadeLast,viewToPreviousLight,ray,seed,probes);
    }else{
      int now=probes,prior=probes;
      if(airQuality<=1.05){
        // Preserve the full step count on the dominant atlas at
          // either limit. The minor map contributes six taps there.
          int steps=(probes-6)/4;
        int n=int(floor(float(steps)*(1.-weight)+.5));
        now=6+4*n;
        prior=6+4*(steps-n);
      }
      float direct=lightPath(shadeDepth,viewToLight,ray,seed,now);
      // Stagger only in the overlap. Both endpoints use exactly
        // the sequence of the adjacent single-map frames.
        float shift=2.*weight*(1.-weight);
        float before=lightPath(shadeLast,viewToPreviousLight,ray,fract(seed+shift),prior);
      sum=mix(direct,before,weight);
    }
    float energy=sum*len*.000758;
    float band=pow(max(0.,facing),4.);
    float falloff=(.22+band*.78);
    return sat(energy*falloff*(1.-.83*inside));
  }
  void main(){
    float z=texture2D(zBuffer,uv0).r;
    float linear=meters(z);
    vec3 positionVS=vec3((uv0*2.-1.+viewShift)*viewExtent,-1.)*linear;
    float seed=fract(noise(gl_FragCoord.xy)+framePhase*.68513);
    float ao=0.;
    if(linear<67.&&airQuality>.57)ao=cavity(positionVS,seed);
    float fog=shafts(normalize(positionVS),length(positionVS),seed);
    float depth=encodeDepth(z);
    vec2 now=vec2(ao,fog);
    if(carry>0.){
      vec4 clip=toClip(uv0,z);
      float tag=texture2D(mainColor,uv0).a;
      vec4 prev=z>=1.?skyFlow*clip:worldFlow*clip;
      if(tag<.39)prev=bodyFlow*clip;
      vec2 thenUV=prev.xy/max(.00001,prev.w)*.5+.5;
      vec3 before=texture2D(previousAir,thenUV).rgb;
      float delta=abs(encodeDepth(prev.z/max(.00001,prev.w)*.5+.5)-before.z);
      float history=carry*(1.-smoothstep(.003,.026,delta));
      vec2 edge=min(thenUV,1.-thenUV);
      history*=smoothstep(.001,.024,min(edge.x,edge.y));
      now=mix(now,clamp(before.xy,now-.28,now+.28),vec2(.88,.717)*history);
    }
    gl_FragColor=vec4(now,depth,1.);
  }
`,L2=`
  uniform sampler2D localAir;
  uniform vec2 airPixel;
  uniform float weatherRain;
  vec3 airTap(vec2 uv,float z){
    vec3 m=texture2D(localAir,uv).rgb;
    float delta=abs(m.z-z)/(.011+.049*z);
    float weight=1./(1.+delta*delta*3.1);
    return vec3(m.xy,1.)*weight;
  }
  vec2 nearby(vec2 uv,float depth){
    vec2 tap=airPixel*.698;
    vec3 samples=airTap(uv,depth)*1.324;
    if(airQuality<.69){
      samples+=airTap(uv+tap*vec2(.88,.52),depth);
      samples+=airTap(uv-tap*vec2(.88,.52),depth);
    }else{
      samples+=airTap(uv+vec2(tap.x,tap.y),depth);
      samples+=airTap(uv+vec2(-tap.x,tap.y),depth);
      samples+=airTap(uv+vec2(-tap.x,-tap.y),depth);
      samples+=airTap(uv+vec2(tap.x,-tap.y),depth);
    }
    return samples.xy/(.057+samples.z);
  }
`;var c4=`
  vec4 reconstructScene(){
    vec2 sampleUV=uv0-jitter.xy;
    vec2 cell=floor(sampleUV/px);
    vec2 center=(cell+.5)*px;
    vec2 delta=(sampleUV-center)/px;
    vec4 raw=textureLod(mainColor,center,0.);
    float z=textureLod(zBuffer,center,0.).x;
    vec4 clip=toClip(sampleUV,z);
    bool sky=z>=1.,body=raw.a<.39;
    vec4 prev=sky?skyFlow*clip:body?bodyFlow*clip:worldFlow*clip;
    float invW=1./max(.00001,prev.w);
    vec2 old=.5+prev.xy*(.5*invW)+jitter.zw;
    vec4 then=textureLod(accumulated,old,0.);
    vec3 C=raw.rgb;
    vec2 h=vec2(px.x,0.),v=vec2(0.,px.y);
    vec3 N=textureLod(mainColor,center+v,0.).rgb;
    vec3 S=textureLod(mainColor,center-v,0.).rgb;
    vec3 E=textureLod(mainColor,center+h,0.).rgb;
    vec3 W=textureLod(mainColor,center-h,0.).rgb;
    vec3 lower=min(C,min(min(N,S),min(E,W)));
    vec3 upper=max(C,max(max(N,S),max(E,W)));
    vec3 mid=.5*(lower+upper);
    vec3 radius=.523*(upper-lower)+.012;
    float motion=length((old-uv0)/px);
    float near=encodeDepth(prev.z*invW*.5+.5);
    float diff=abs(near-then.a);
    float trust=1.-smoothstep(.004+near*.018,.022+near*.056,diff);
    trust*=sat(min(min(old.x,1.-old.x),min(1.-old.y,old.y))*90.);
    if(body&&carry>.0){
      then.rgb=mix(then.rgb,lacquerHistory(old),.927);
    }else if(raw.a<.95)trust*=.454;
    if(sky)trust*=1.-.86*smoothstep(.03,.16,abs(lum(C-then.rgb)));
    vec3 sampleDiff=then.rgb-mid;
    vec3 scale=abs(sampleDiff)/radius;
    float error=max(max(scale.x,scale.y),scale.z);
    vec3 prior=mid+sampleDiff/max(1.,error);
    trust*=1.-.534*smoothstep(1.452,4.,error);
    float radiusSquared=dot(delta,delta);
    float weight=exp2(-6.23*radiusSquared);
    float history=carry*min(1.17,1.228-.488*weight)*trust;
    history*=1.-.125*smoothstep(2.,16.,motion);
    // Fill an exposed edge immediately with the current bilinear sample.
    // Once there is history, use the actual measured colour of this tap.
    vec3 linear=textureLod(mainColor,sampleUV,0.).rgb;
    vec3 current=mix(linear,C,sat(.23+.56*trust+.23*weight)*smoothstep(.0,.47,carry));
    return vec4(mix(current,prior,history),encodeDepth(z));
  }
`;function h4(e,t,n,r,i,a){if(!a)return[e,t];let o=Math.min(1.53,Math.sqrt(119e4/(e*t)),i*n/e,i*r/t);return o<1.089?[e,t]:[Math.round(e*o),Math.round(t*o)]}var f4=[[1,-3],[-1,3],[5,1],[-3,-5],[-5,5],[7,-7],[-7,-1],[3,7]].map(e=>e.map(t=>t/16)),d4=[[0,0],[.5,.063],[.25,-.063],[.75,.132],[.375,-.196],[.875,.196],[.125,-.132],[.625,0]],W0=n1.Vector2,u4=n1.Vector3,J1=n1.Matrix4,$i=`
  varying vec2 uv0;
  void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`,tr=`
  varying vec2 uv0;
  uniform sampler2D mainColor,zBuffer,accumulated,bright,veil;
  uniform mat4 worldFlow,bodyFlow,skyFlow;
  uniform vec2 px,smallPixel,displayPixel;
  uniform vec4 jitter;
  uniform float dusk,elapsed,carry,shutter,aspect,woods,inside,sampleMix,airQuality;
  uniform vec3 lightUV;
  uniform vec4 heat;
  uniform float amber;uniform vec4 stream; // where the road streams from, how hard, and how much nitro
  uniform vec4 aperture;
  float noise(vec2 p){return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));}
  float lum(vec3 c){return dot(c,vec3(.31,.565,.125));}
  float sat(float a){return clamp(a,0.,1.);}
  vec4 toClip(vec2 uv,float z){return vec4(uv*2.-1.,z*2.-1.,1.);}
  float encodeDepth(float v){return min(1.,sqrt(max(0.,1.-v))*1.78);}
`,er=`
  // A five-tap reconstruction of the Catmull\u2013Rom cross. The two central
  // lobes share one bilinear tap. Omit the very small corner terms and
  // renormalize so the lacquer does not darken during a long straight.
  vec3 lacquerHistory(vec2 at){
    vec2 dx=displayPixel;
    vec2 p=at/dx-.5;
    vec2 f=fract(p);
    vec2 u=(floor(p)+.5)*dx;
    vec2 one=1.-f;
    vec2 a=-.5*f*one*one;
    vec2 b=-.5*one*f*f;
    vec2 body=1.-a-b;
    vec2 center=u+dx*(.5*f+f*f*(2.-1.5*f))/body;
    vec3 v=textureLod(accumulated,center,0.).rgb*body.x*body.y;
    v+=textureLod(accumulated,vec2(u.x-dx.x,center.y),0.).rgb*a.x*body.y;
    v+=textureLod(accumulated,vec2(u.x+2.*dx.x,center.y),0.).rgb*b.x*body.y;
    v+=textureLod(accumulated,vec2(center.x,u.y-dx.y),0.).rgb*a.y*body.x;
    v+=textureLod(accumulated,vec2(center.x,u.y+2.*dx.y),0.).rgb*b.y*body.x;
    return v/(1.-(a.x+b.x)*(a.y+b.y));
  }
  ${c4}
  // A single off-axis view stands for a patch of the iris. Integrate
  // its area as well as its centre or a bright diamond repeats at each
  // of the 16\u201324 sampled camera positions. Each patch has zero width
  // on the focus plane. Neighbouring in-focus surfaces keep their edges.
  vec3 irisCell(vec3 c,float depth){
    float signedRadius=(1.-depth)*aperture.x+aperture.y;
    float r=abs(signedRadius);
    if(r<=.57)return c;
    vec2 stepSize=px*min(r,17.);
    vec2 direction=aperture.zw;
    vec3 sum=c*c;
    float coverage=1.;
    for(int i=1;i<=16;i++){
      float radial=float(i)/16.;
      vec2 uv=uv0+stepSize*direction*sqrt(radial);
      float delta=(depth-textureLod(zBuffer,uv,0.).x)*aperture.x;
      float weight=(1.-.786*radial)*(1.-smoothstep(.31,1.05,abs(delta)/r));
      vec3 tap=textureLod(mainColor,uv,0.).rgb;
      sum+=tap*tap*weight;
      coverage+=weight;
      direction=mat2(-.737369,.67549,-.67549,-.737369)*direction;
    }
    return sqrt(max(sum/coverage,vec3(0.)));
  }
  void main(){
    if(displayPixel.y<px.y*.986){gl_FragColor=reconstructScene();return;}
    vec4 raw=texture2D(mainColor,uv0);
    if(aperture.x>0.){
      float depth=texture2D(zBuffer,uv0).r;
      float linear=encodeDepth(depth);
      vec3 sampleRGB=irisCell(raw.rgb,depth);
      // Accumulate contact and volumetric light in each shifted view.
      // Applying the last sample's occlusion to the entire exposure put a
      // second sharply outlined tree over an otherwise defocused sky.
      vec2 medium=nearby(uv0,linear);
      sampleRGB*=1.-medium.x*.57;
      float volume=medium.y*(.092+.682*woods)*(1.-.614*dusk);
      volume*=(1.-smoothstep(.397,.764,linear))*(1.-weatherRain);
      vec3 tint=mix(vec3(1.,.82,.562),vec3(1.,.497,.238),dusk);
      sampleRGB=mix(sampleRGB,tint*1.481,volume);
      if(sampleMix>0.){
        vec3 prevRGB=texture2D(accumulated,uv0).rgb;
        sampleRGB=sqrt(mix(sampleRGB*sampleRGB,prevRGB*prevRGB,sampleMix));
      }
      gl_FragColor=vec4(sampleRGB,encodeDepth(depth));
      return;
    }
    // A parked camera can integrate actual subpixel colours without
    // disocclusion rejection or clipping to the current neighbourhood.
    if(sampleMix>0.){
      vec3 prior=texture2D(accumulated,uv0).rgb;
      gl_FragColor=vec4(mix(raw.rgb,prior,sampleMix),encodeDepth(texture2D(zBuffer,uv0).r));
      return;
    }
    vec3 C=raw.rgb;
    vec2 h=vec2(px.x,0.),v=vec2(0.,px.y);
    vec3 N=texture2D(mainColor,uv0+v).rgb;
    vec3 S=texture2D(mainColor,uv0-v).rgb;
    vec3 W=texture2D(mainColor,uv0-h).rgb;
    vec3 E=texture2D(mainColor,uv0+h).rgb;
    vec3 lo=min(min(N,S),min(E,W));
    vec3 hi=max(max(N,S),max(E,W));
    vec3 boxMin=min(C,lo),boxMax=max(C,hi);
    vec3 avg=(N+S+W+E)*.25;
    float contrast=lum(boxMax-boxMin);
    float z=texture2D(zBuffer,uv0).r;
    float history=carry;
    vec4 clip=toClip(uv0,z);
    bool infinite=z>=1.;
    vec4 prev=infinite?skyFlow*clip:worldFlow*clip;
    if(raw.a<.39)prev=bodyFlow*clip;
    else if(raw.a<.95)history*=.39;
    vec2 old=.5+prev.xy/max(.00001,prev.w)*.5;
    vec4 then=texture2D(accumulated,old);
    if(raw.a<.39&&history>.0){
      then.rgb=mix(then.rgb,lacquerHistory(old),.833);
    }
    if(infinite){
      // A branch sliding off the sun should reveal the new sky at once.
      float edge=abs(lum(C-then.rgb));
      history*=.96-.886*smoothstep(.017,.187,edge);
    }
    float near=encodeDepth(prev.z/max(.00001,prev.w)*.5+.5);
    float diff=abs(near-then.a);
    history*=1.-smoothstep(.006+near*.018,.028+near*.075,diff);
    history*=sat(min(min(old.x,1.-old.x),min(old.y,1.-old.y))*93.);
    vec3 center=mix((boxMin+boxMax)*.5,avg*.692+C*.308,.244);
    vec3 halfRange=(boxMax-boxMin)*.517+.007;
    vec3 from=then.rgb-center;
    vec3 fraction=abs(from)/halfRange;
    float peak=max(fraction.r,max(fraction.g,fraction.b));
    vec3 prevRGB=center+from/max(1.,peak);
    history*=1.-.41*smoothstep(1.31,5.,peak);
    vec3 base=C;
    if(contrast>.056&&(airQuality>.72||contrast>.125)){
      vec3 NW=texture2D(mainColor,uv0+v-h).rgb;
      vec3 NE=texture2D(mainColor,uv0+v+h).rgb;
      vec3 SW=texture2D(mainColor,uv0-v-h).rgb;
      vec3 SE=texture2D(mainColor,uv0-v+h).rgb;
      vec2 dir=vec2(lum(SW+SE-NW-NE),lum(NW+SW-NE-SE));
      float guard=max(.025,lum(NW+NE+SW+SE)*.024);
      dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+guard),vec2(-7.),vec2(7.))*px;
      vec3 a=(texture2D(mainColor,uv0+dir*.167).rgb+texture2D(mainColor,uv0-dir*.167).rgb)*.5;
      vec3 b=.5*a+.25*(texture2D(mainColor,uv0+dir*.5).rgb+texture2D(mainColor,uv0-dir*.5).rgb);
      float y=lum(b);
      vec3 edge=y<lum(boxMin)||y>lum(boxMax)?a:b;
      float isolated=smoothstep(.22,.6,abs(lum(C-avg)));
      edge=mix(edge,avg,isolated*.14);
      base=mix(C,edge,smoothstep(.056,.196,contrast)*(.878-.674*history)*(raw.a<.39?.76:1.));
    }
    gl_FragColor=vec4(mix(base,prevRGB,history),encodeDepth(z));
  }
`,nr=`
  vec4 tap(vec2 p){
    vec3 c=texture2D(mainColor,p).rgb;
    float white=smoothstep(.684,.99,lum(c));
    // Sunlit maple leaves and oxidised stone share the hue of warm
    // incandescent light. Only a narrow red tail or reflector should
    // scatter additional red into the adjoining pixels.
    float deep=1.-smoothstep(.164,.47,c.g/max(.001,c.r));
    float red=smoothstep(.666,.987,c.r)*smoothstep(.356,.71,c.r-c.g)*deep;
    float open=smoothstep(.9834,.99977,texture2D(zBuffer,p).r);
    return vec4(c*white+vec3(1.,.049,.016)*red*1.72,open*smoothstep(.333,.937,lum(c)));
  }
  void main(){
    vec2 t=px*.986;
    gl_FragColor=.25*(tap(uv0-t)+tap(uv0+t)+tap(uv0+vec2(-t.x,t.y))+tap(uv0+vec2(t.x,-t.y)));
  }
`,ir=`
  void main(){
    vec2 h=vec2(smallPixel.x,0.),v=vec2(0.,smallPixel.y),uv=uv0;
    vec3 c=texture2D(bright,uv).rgb*.134;
    c+=.106*(texture2D(bright,uv+h*1.62).rgb+texture2D(bright,uv-h*1.62).rgb+
       texture2D(bright,uv+v*1.62).rgb+texture2D(bright,uv-v*1.62).rgb);
    c+=.077*(texture2D(bright,uv+(h+v)*1.45).rgb+texture2D(bright,uv-(h+v)*1.45).rgb+
       texture2D(bright,uv+(h-v)*1.45).rgb+texture2D(bright,uv-(h-v)*1.45).rgb);
    c+=.0335*(texture2D(bright,uv+h*4.).rgb+texture2D(bright,uv-h*4.).rgb+
       texture2D(bright,uv+v*4.).rgb+texture2D(bright,uv-v*4.).rgb);
    float acc=0.;
    vec2 ray=lightUV.xy-uv;
    float distance2=dot(ray*vec2(aspect,1.),ray*vec2(aspect,1.));
    if(lightUV.z>.3&&distance2<1.6){
      float t0=noise(gl_FragCoord.xy)-.5;
      int steps=airQuality<.746?10:airQuality<.87?14:18;
      float stride=18./float(steps);
      vec2 stepRay=ray/float(steps);
      vec2 sampleAt=uv+stepRay*(.63+t0);
      for(int i=0;i<steps;i++){
        float f=1.01-(float(i)+.5)*stride*.02;
        vec2 edge=min(sampleAt,1.-sampleAt);
        float mask=clamp(min(edge.x,edge.y)*16.+.06,0.,1.);
        acc+=textureLod(bright,sampleAt,0.).a*f*mask;
        sampleAt+=stepRay;
      }
      acc*=.068*stride*(1.-smoothstep(.18,1.6,distance2));
    }
    gl_FragColor=vec4(c,acc);
  }
`,rr=`
  // Exposure spans a fixed fraction of a second. Only the landscape and
  // asphalt streak past the car. Dynamic objects keep their own silhouettes.
  vec3 develop(vec2 uv){
    vec4 sm=texture2D(accumulated,uv);
    vec3 c=sm.rgb;
    vec2 sceneUV=uv-jitter.xy;
    vec2 medium=aperture.x>0.?vec2(0.):nearby(sceneUV,sm.a);
    float z=1.-sm.a*sm.a*.3156167;
    vec2 flow=vec2(0.);
    if(shutter>.0&&sm.a>.005&&texture2D(mainColor,sceneUV).a>.955){
      vec4 q=worldFlow*toClip(sceneUV,z);
      if(q.w>.001)flow=(q.xy/q.w*.5+.5+jitter.zw-uv)*shutter;
    }
    float pixels=length(flow/px);
    if(pixels>1.3){
      float span=min(1.,(.027+.022*min(1.,stream.z))/max(.00001,length(flow)));
      vec2 d=flow*.217*span;
      vec2 base=uv+d*(noise(gl_FragCoord.xy)-.5)*.623;
      vec4 a=texture2D(accumulated,base-d);
      vec4 b=texture2D(accumulated,base+d);
      vec4 f=texture2D(accumulated,base-d*2.);
      vec4 g=texture2D(accumulated,base+d*2.);
      vec4 delta=abs(vec4(a.a,b.a,f.a,g.a)-sm.a);
      vec4 w=1.-smoothstep(vec4(.024),vec4(.068),delta);
      vec3 blurred=(a.rgb*w.x+b.rgb*w.y+f.rgb*w.z+g.rgb*w.w+c)/(1.+dot(w,vec4(1.)));
      c=mix(c,blurred,.921*smoothstep(1.3,4.,pixels));
    }else{
      vec3 a=texture2D(accumulated,uv+displayPixel*vec2(1.,0.)).rgb+texture2D(accumulated,uv-displayPixel*vec2(1.,0.)).rgb;
      vec3 b=texture2D(accumulated,uv+displayPixel*vec2(0.,1.)).rgb+texture2D(accumulated,uv-displayPixel*vec2(0.,1.)).rgb;
      c+=clamp(c-(a+b)*.25,vec3(-.129),vec3(.164))*(.335+.096*carry+.123*(1.-airQuality)+.81*(1.-displayPixel.y/px.y));
    }
    vec2 off=uv-.5;
    float vig=dot(off,off);
    vec2 p=smallPixel*.81;
    vec4 aura=texture2D(veil,uv);
    if(airQuality>.756){
      aura=aura*.4+(texture2D(veil,uv+p)+texture2D(veil,uv-p)+
        texture2D(veil,uv+vec2(-p.x,p.y))+texture2D(veil,uv+vec2(p.x,-p.y)))*.15;
    }
    vec3 glow=texture2D(bright,uv).rgb;
    float lightRed=max(0.,aura.r-aura.g);
    float hot=max(0.,glow.r-glow.g);
    vec2 ray=(uv-lightUV.xy)*vec2(aspect,1.);
    float d=length(ray);
    c*=1.-medium.x*.57;
    float fog=(.135+.234*woods)*(1.-inside)*(.67+.33*dusk)*(1.-weatherRain);
    vec3 sunTint=mix(vec3(1.,.82,.562),vec3(1.,.497,.238),dusk);
    float air=1.-smoothstep(.002,.392,sm.a);
    float beams=aura.a*(.23+.77*air)*fog;
    float backlight=smoothstep(.525,.877,lum(c))*air;
    beams*=1.-.782*backlight;
    float volume=medium.y*(.092+.682*woods)*(1.-.614*dusk);
    volume*=(1.-smoothstep(.397,.764,sm.a))*(1.-weatherRain);
    c=mix(c,sunTint*1.26,volume);
    c+=sunTint*volume*.221;
    c+=sunTint*beams*(.425+exp(-d*3.35)*1.11);
    c+=vec3(1.,.968,.932)*(.093*aura.rgb+.052*glow)*(1.-.581*backlight);
    c+=vec3(1.,.046,.009)*(.482*lightRed+.347*hot);
    c+=vec3(.17,.18,.146)*hot*max(.0,c.r-.6);
    float y=lum(c);
    // Warm sky, neutral paint and a cool toe in the shadows.
    c=(c-.345)*1.087+.351;
    c+=vec3(.009,.011,.016)*(1.-smoothstep(.08,.51,y));
    c=mix(vec3(lum(c)),c,.944+.062*dusk-.091*weatherRain);
    c*=1.033-.479*vig;
    // Compress the bright shoulder after glare without tinting the red LEDs.
    float broad=lum(c);
    float excess=max(0.,broad-.746);
    float compressed=.311*excess/(.311+excess*.771);
    c*=1.-(excess-compressed)*.854/max(.001,broad);
    c+=.0073*(noise(gl_FragCoord.xy)-.5);
    return c;
  }
  void main(){
    vec2 uv=uv0;
    // Hot air behind the exhausts bends what is seen through it
    if(heat.z>.01){vec2 h=(uv-heat.xy)*vec2(heat.w,1.);h.y*=h.y>0.?.75:1.6;float g=heat.z*exp(-dot(h,h)*130.);uv+=g*vec2(sin(uv.y*210.-elapsed*38.)+.6*sin(uv.y*97.-elapsed*23.),cos(uv.x*170.+elapsed*31.))*.0026;}
    vec3 c=develop(uv);
    // Speed: the edges of the picture stream away from the point the car is driving to. The car itself and the road ahead stay sharp
    if(stream.z>.01){
      vec2 v=uv-stream.xy;float e=smoothstep(.17,.8,length(v*vec2(aspect*.62,1.)))*min(1.,stream.z*1.25);
      if(e>.01&&texture2D(mainColor,uv).a>.39){
        float j=noise(gl_FragCoord.xy);vec3 at=texture2D(accumulated,uv).rgb,s=vec3(0.);float w=.001;
        for(int i=0;i<TAPS;i++){vec2 q=uv-v*stream.z*.17*(float(i)+j)/float(TAPS);float k=step(.39,texture2D(mainColor,q).a);s+=texture2D(accumulated,q).rgb*k;w+=k;}
        vec3 m=s/w;
        if(stream.w>.01){
          // On nitro the streaks themselves turn electric blue, split a little at the very edge, and catch the light in thin lines
          float n=min(1.,stream.w),r=length(v*vec2(aspect*.62,1.)),g=atan(v.y,v.x*aspect);
          vec2 o=v*.012*n*e;m.r=mix(m.r,texture2D(accumulated,uv-o*2.).r,.35*n);m.b=mix(m.b,texture2D(accumulated,uv+o).b,.35*n);
          float l=lum(m),f=noise(vec2(floor(g*46.),floor(elapsed*24.))),f2=noise(vec2(floor(g*19.+3.),floor(elapsed*17.)));
          float ray=smoothstep(.72,1.,f)*.55+smoothstep(.8,1.,f2)*.4;
          m=mix(m,m*mix(vec3(.32,.78,1.55),vec3(1.5,1.06,.2),amber)+mix(vec3(.0,.05,.16),vec3(.16,.09,.0),amber)*(.25+l),n*.85*e);
          m+=mix(vec3(.08,.4,1.),vec3(1.,.68,.06),amber)*ray*n*smoothstep(.32,.9,r)*(.3+.6*l);
        }
        c+=(m-at)*e;
      }
    }
    gl_FragColor=vec4(c,1.);
  }
`;function mt(){return new n1.WebGLRenderTarget(1,1,{depthBuffer:!1,stencilBuffer:!1})}var Oe=class{constructor(t,n){this.previous=mt(),this.current=mt(),this.localAir=mt(),this.previousAir=mt(),this.light=mt(),this.scatter=mt(),this.projection=new J1,this.oldVP=new J1,this.skyRay=new J1,this.oldBody=new J1,this.tmp=new J1,this.valid=!1,this.cycle=0;let r=a=>({value:a});this.u={mainColor:r(t.texture),zBuffer:r(t.depthTexture),accumulated:r(this.previous.texture),px:r(new W0),displayPixel:r(new W0),jitter:r(new n1.Vector4(0,0,0,0)),smallPixel:r(new W0),worldFlow:r(new J1),bodyFlow:r(new J1),skyFlow:r(new J1),localAir:r(this.localAir.texture),previousAir:r(this.previousAir.texture),airPixel:r(new W0),clipNear:r(.2),clipFar:r(6600),viewExtent:r(new W0),lightView:r(new u4),viewToLight:r(new J1),shadeDepth:n.shadeDepth,shadeLast:n.shadeLast,shadeHistory:n.shadeHistory,viewToPreviousLight:r(new J1),weatherRain:n.rainCloud,framePhase:r(0),airQuality:r(1),viewShift:r(new W0),canopySample:n.canopySample??r(new W0),bright:r(this.light.texture),veil:r(this.scatter.texture),dusk:n.dusk,elapsed:n.clock,inside:n.under,aperture:r(new n1.Vector4),sampleMix:r(0),carry:r(0),shutter:r(0),woods:n.forest,aspect:r(1),lightUV:r(new u4),heat:r(new n1.Vector4),amber:r(0),stream:r(new n1.Vector4(.5,.5,0,0))},this.sun=n.sun.value,this.shadowVP=n.shadeVP.value,this.lastShadowVP=n.shadeLastVP?.value??this.shadowVP,this.camera=new n1.OrthographicCamera(-1,1,1,-1,.1,10);let i=new n1.BufferGeometry;i.setAttribute("position",new n1.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),this.passes=[L2+er,nr,ir,`
#ifndef TAPS
#define TAPS 7
#endif
`+L2+rr,l4].map(a=>{let o=new n1.ShaderMaterial({depthWrite:!1,depthTest:!1,uniforms:this.u,vertexShader:$i,fragmentShader:tr+a}),s=new n1.Mesh(i,o);return s.frustumCulled=!1,s})}resize(t,n,r=1,i=t,a=n){let o=r>1.2?1.54:r>1.05?1.94:r>=.96?2.45:r>=.75?2.95:3.47,s=Math.max(2,Math.ceil(t/o)),l=Math.max(2,Math.ceil(n/o));this.u.airQuality.value=r,this.u.airPixel.value.set(1/s,1/l),this.localAir.setSize(s,l),this.previousAir.setSize(s,l);let c=r>1.2?2.85:r>1.05?3.46:4,h=Math.max(2,Math.ceil(t/c)),f=Math.max(2,Math.ceil(n/c));this.u.px.value.set(1/t,1/n),this.u.displayPixel.value.set(1/i,1/a),this.u.jitter.value.set(0,0,0,0),this.upscale=a>n*1.015,this.u.smallPixel.value.set(1/h,1/f);for(let d of[this.previous,this.current])d.setSize(i,a);for(let d of[this.light,this.scatter])d.setSize(h,f);this.valid=!1}expose(t,n,r,i,a,o,s=0,l=null){let c=this.u,h=r-this.time,f=this.valid&&!i&&h>0&&h<.136&&!a;this.time=r,c.aspect.value=t.aspect;let d=c.lightUV.value.copy(this.sun).transformDirection(t.matrixWorldInverse);if(c.lightView.value.copy(d),c.clipNear.value=t.near,c.clipFar.value=t.far,c.viewExtent.value.set(1/t.projectionMatrix.elements[0],1/t.projectionMatrix.elements[5]),c.viewToLight.value.multiplyMatrices(this.shadowVP,t.matrixWorld),c.viewToPreviousLight.value.multiplyMatrices(this.lastShadowVP,t.matrixWorld),a&&l?.radius>0){let u=.164*l.radius/(c.px.value.y*c.viewExtent.value.y),x=s*1.019;c.aperture.value.set(u*(1/t.near-1/t.far),u*(1/t.far-1/l.focus),Math.cos(x),Math.sin(x))}else c.aperture.value.set(0,0,0,0);c.sampleMix.value=s/(s+1),c.framePhase.value=f?this.cycle%32:s,c.canopySample.value.fromArray(d4[s%d4.length]);let v=c.jitter.value;if(v.set(0,0,v.x,v.y),!a||s>0){let u=f4[(a?s:this.cycle++)%f4.length],x=t.projectionMatrix.elements;this.upscale&&(v.x=u[0]*c.px.value.x,v.y=u[1]*c.px.value.y),x[8]+=u[0]*2*c.px.value.x,x[9]+=u[1]*2*c.px.value.y,t.projectionMatrixInverse.copy(t.projectionMatrix).invert()}c.viewShift.value.set(t.projectionMatrix.elements[8],t.projectionMatrix.elements[9]);let m=-d.z;d.applyMatrix4(t.projectionMatrix),d.set(d.x*.5+.5,d.y*.5+.5,m);let g=this.projection.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),p=this.tmp.copy(g).invert();c.carry.value=f?X(.798-3.23*Math.max(0,h-1/60),.46,.798):c.sampleMix.value,c.shutter.value=f&&o?X((.00542+.0055*Math.min(1.2,this.u.stream.value.z))/h,.037,1.35):0;let w=this.skyRay.copy(t.matrixWorld).setPosition(0,0,0).multiply(t.projectionMatrixInverse),b=w.elements;b[3]=b[7]=b[11]=b[15]=0,c.skyFlow.value.multiplyMatrices(this.oldVP,w),c.worldFlow.value.multiplyMatrices(this.oldVP,p),c.bodyFlow.value.copy(n.matrixWorld).invert().multiply(p).premultiply(this.oldBody).premultiply(this.oldVP),this.oldVP.copy(g),this.oldBody.copy(n.matrixWorld),this.valid=!a}finish(t){let[n,r,i,a,o]=this.passes;this.u.previousAir.value=this.previousAir.texture,t.setRenderTarget(this.localAir),t.render(o,this.camera),this.u.localAir.value=this.localAir.texture,this.u.accumulated.value=this.previous.texture,t.setRenderTarget(this.current),t.render(n,this.camera);let s=this.u.mainColor.value;this.u.aperture.value.x>0&&(this.u.mainColor.value=this.current.texture),t.setRenderTarget(this.light),t.render(r,this.camera),this.u.mainColor.value=s,t.setRenderTarget(this.scatter),t.render(i,this.camera),this.u.accumulated.value=this.current.texture,t.setRenderTarget(null),t.render(a,this.camera);let l=this.previousAir;this.previousAir=this.localAir,this.localAir=l;let c=this.previous;this.previous=this.current,this.current=c}};var{abs:I6,exp:U6,max:F6,min:V6}=Math;function ar(e){let t=X(e.wetness??1,0,1),n=X(e.rain??0,0,1);return{water:.85*t+.145*n,left:.044,right:.044,runoff:.174*t,gritLeft:.018,gritRight:.018,speed:0}}function m4(e,t){let n=t.ride?.coat??ar(t);e.coatState.value.set(n.water,n.left,n.right,n.runoff),e.sillState.value.set(n.gritLeft,n.gritRight,n.speed)}var $1=F(I(),1);function p4(e){let t,n=[];if(Y0.strip){t=new Float32Array(36*330*3);for(let l=0;l<330;l++)for(let c=0;c<36;c++){let h=p0+66+c*40*(1+c*.035),f=420-l*40,d=(l*36+c)*3;if(t[d]=h,t[d+2]=f,t[d+1]=Wt(h,f)-Math.max(0,1-c/1.5)*7,c<35&&l<329){let v=l*36+c,m=v+1,g=v+36,p=g+1;n.push(v,m,g,m,p,g)}}}else{let a=Y0.pts.map(u=>[-u[0],-u[1]]),o=a.map(u=>u[0]),s=a.map(u=>u[1]),l=Math.min(...o),c=Math.max(...o),h=Math.min(...s),f=Math.max(...s),d=22,v=(u,x)=>{let y=!1;for(let _=0,M=a.length-4;_<a.length;M=_,_+=4){let T=a[_],S=a[M];T[1]>x!=S[1]>x&&u<(S[0]-T[0])*(x-T[1])/(S[1]-T[1])+T[0]&&(y=!y)}return y},m=(u,x)=>{let y=1e18;for(let _=0;_<a.length;_+=4){let M=(a[_][0]-u)**2+(a[_][1]-x)**2;M<y&&(y=M)}return Math.sqrt(y)},g=Math.ceil((c-l)/d)+1,p=Math.ceil((f-h)/d)+1,w=new Float32Array(g*p*3),b=new Uint8Array(g*p);for(let u=0;u<p;u++)for(let x=0;x<g;x++){let y=l+x*d,_=h+u*d,M=u*g+x,T=m(y,_),S=v(y,_)&&T>p0+66;b[M]=S?1:0,w[M*3]=y,w[M*3+2]=_,w[M*3+1]=S?Wt(y,_)-Math.max(0,1-(T-p0-66)/40)*7:0}for(let u=0;u<p-1;u++)for(let x=0;x<g-1;x++){let y=u*g+x,_=y+1,M=y+g,T=M+1;b[y]&&b[_]&&b[M]&&b[T]&&n.push(y,M,_,_,M,T)}t=w}let r=new $1.BufferGeometry;r.setAttribute("position",new $1.BufferAttribute(t,3)),r.setIndex(n),r.computeVertexNormals();let i=new $1.Mesh(r,new $1.ShaderMaterial({uniforms:e,side:$1.DoubleSide,vertexShader:"varying vec3 P,N;void main(){P=position;N=normal;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.);}",fragmentShader:e1+b0+"uniform sampler2D schist;varying vec3 P,N;"+Tt+"void main(){vec3 v=P-cameraPosition;float dist=length(v);vec3 c=highlandColour(P,normalize(N));float fog=1.-exp(-dist*(.00082+forest*.00197+rainCloud*.00581));gl_FragColor=vec4(mix(c,fogTint(v/dist),fog),1.);}"}));return i.frustumCulled=!1,i.renderOrder=9,i.name="Mountain",i.layers.set(7),i}var D2=(e,t)=>{let n={...gt[e],...t};return Object.freeze({...n,road:Math.ceil(n.ahead/80),rear:Math.ceil(n.back/80),sight:Math.round(n.ahead*.908)})},v4={Low:{view:D2(1,{density:.5,ahead:560,back:160,forest:430,crown:24,limbs:8,stone:84,verge:.55}),scale:.74,pixels:9e5,air:.72,mirror:.3,probe:128,shadow:1024,paintEvery:9,roadEvery:3,small:!0,hero:"m",leaves:!1,sharpen:!0,blur:!1,carRange:170},Medium:{view:D2(1,{}),scale:.85,pixels:13e5,air:.8,mirror:.38,probe:192,shadow:1536,paintEvery:3,roadEvery:2,small:!0,hero:"m",leaves:!0,sharpen:!0,blur:!0,carRange:240},High:{view:D2(3,{}),scale:1,pixels:402e4,air:1,mirror:.64,probe:320,shadow:2304,paintEvery:1,roadEvery:1,small:!1,hero:"",leaves:!0,sharpen:!1,blur:!0,carRange:300}};var i1=F(I(),1);var g4=new WeakMap,q1=4,pt=null,or=e=>{pt=e};function sr(e,t){let n=g4.get(e),r=t.length;if(n?.key===r)return n;let i=e.body.attributes.position.array,a=i.length/3,o=e.body.boundingBox||(e.body.computeBoundingBox(),e.body.boundingBox),s=[9,9,9],l=[-9,-9,-9];for(let m of t)for(let g=0;g<3;g++)s[g]=Math.min(s[g],m[g]),l[g]=Math.max(l[g],m[g]);let c=t.map(m=>{let g=(m[0]-s[0])/(l[0]-s[0]),p=(m[1]-s[1])/(l[1]-s[1]),w=(m[2]-s[2])/(l[2]-s[2]);return[o.max.x-g*(o.max.x-o.min.x),o.min.y+p*(o.max.y-o.min.y),o.max.z-w*(o.max.z-o.min.z)]}),h=new Uint8Array(a*q1),f=new Float32Array(a*q1);for(let m=0;m<a;m++){let g=[1e9,1e9,1e9,1e9],p=[0,0,0,0];for(let b=0;b<c.length;b++){let u=c[b],x=(u[0]-i[m*3])**2+(u[1]-i[m*3+1])**2*1.4+(u[2]-i[m*3+2])**2;if(x<g[3]){let y=3;for(;y>0&&g[y-1]>x;)g[y]=g[y-1],p[y]=p[y-1],y--;g[y]=x,p[y]=b}}let w=0;for(let b=0;b<q1;b++)f[m*q1+b]=1/(g[b]+.012),w+=f[m*q1+b];for(let b=0;b<q1;b++)f[m*q1+b]/=w,h[m*q1+b]=p[b]}let d=new i1.BufferGeometry;d.setAttribute("position",new i1.BufferAttribute(i,3)),d.setIndex(e.body.index),d.computeVertexNormals();let v=d.attributes.normal.array;return d.dispose(),n={key:r,id:h,w:f,n0:v},g4.set(e,n),n}var lr=(e,t)=>{let n=e.body.boundingBox||(e.body.computeBoundingBox(),e.body.boundingBox),r=[9,9,9],i=[-9,-9,-9];for(let a of t)for(let o=0;o<3;o++)r[o]=Math.min(r[o],a[o]),i[o]=Math.max(i[o],a[o]);return new Float32Array(t.flatMap(a=>{let o=(a[0]-r[0])/(i[0]-r[0]),s=(a[1]-r[1])/(i[1]-r[1]),l=(a[2]-r[2])/(i[2]-r[2]);return[n.max.x-o*(n.max.x-n.min.x),n.min.y+s*(n.max.y-n.min.y),n.max.z-l*(n.max.z-n.min.z)]}))},y4=(e,t)=>{let n=e.body.attributes;return{kind:"real",p:n.position.array.slice(),f:n.finish.array.slice(),q:n.normal.array.slice(),norm:n.normal.normalized?32767:1,ix:e.body.index.array.slice(),K:lr(e,t),wide:.012}};function cr(e,t){let n=e.bent;if(n)return n;let r=t.body.attributes;return n=e.bent=new i1.BufferGeometry,n.setAttribute("position",new i1.BufferAttribute(r.position.array.slice(),3).setUsage(i1.DynamicDrawUsage)),n.setAttribute("normal",new i1.BufferAttribute(new Float32Array(r.position.array.length),3).setUsage(i1.DynamicDrawUsage)),n.setAttribute("finish",new i1.BufferAttribute(r.finish.array.slice(),2).setUsage(i1.DynamicDrawUsage)),n.setIndex(t.body.index),n.boundingSphere=t.body.boundingSphere.clone(),n.boundingSphere.radius+=.9,n}var hr=(e,t)=>{pt?.learn(e.body,()=>y4(e,t))},x4=(e,t)=>(t<0?0:2)+(e>0?1:0);function b4(e,t,n){let r=e.data,i=0;for(let y=0;y<n.length;y++)i=Math.max(i,Math.abs(n[y]));if(i<.006){pt?.callOff(e),e.bent&&(e.bent.dispose(),e.bent=null,e.shell.geometry=r.body,e.lampHealth=void 0,e.params.mirrorLamps?.value.set(1,1,1,1));return}if(pt){let y=cr(e,r);pt.bend(e,pt.learn(r.body,()=>y4(r,t)),Float32Array.from(n),_=>{if(e.bent!==y||e.gone)return;let M=y.attributes;M.position.array=_.p,M.normal.array=_.n,M.finish.array=_.f,M.position.needsUpdate=M.normal.needsUpdate=M.finish.needsUpdate=!0,e.shell.geometry!==y&&(e.shell.geometry=y),e.lampHealth=new i1.Vector4(..._.lamp),e.params.mirrorLamps?.value.copy(e.lampHealth)});return}let a=sr(r,t),o=r.body.attributes,s=o.position.array,l=o.finish.array,c=o.normal.array,h=e.bent;h||(h=e.bent=new i1.BufferGeometry,h.setAttribute("position",new i1.BufferAttribute(s.slice(),3).setUsage(i1.DynamicDrawUsage)),h.setAttribute("normal",new i1.BufferAttribute(new Float32Array(s.length),3).setUsage(i1.DynamicDrawUsage)),h.setAttribute("finish",new i1.BufferAttribute(l.slice(),2).setUsage(i1.DynamicDrawUsage)),h.setIndex(r.body.index),h.boundingSphere=r.body.boundingSphere.clone(),h.boundingSphere.radius+=.9,e.shell.geometry=h);let f=h.attributes.position.array,d=h.attributes.finish.array,v=f.length/3,m=[0,0,0,0],g=[0,0,0];for(let y=0;y<v;y++){let _=0,M=0,T=0;for(let z=0;z<q1;z++){let U=a.id[y*q1+z]*3,H=a.w[y*q1+z];_-=n[U]*H,M+=n[U+1]*H,T-=n[U+2]*H}let S=y*3,A=s[S],P=s[S+1],C=s[S+2],E=Math.hypot(_,M,T);if(E>.004){let z=Math.min(1,E*3)*.55*E,U=Math.sin(A*23+C*17)*Math.sin(P*29-C*13+A*7);_+=z*U*.5,M+=z*Math.sin(A*19-C*27)*.45,T+=z*Math.sin(P*31+A*21)*.5}f[S]=A+_,f[S+1]=Math.max(.06,P+M),f[S+2]=C+T;let k=l[y*2];if(k>=7&&k<=10){let z=x4(A,C);E>m[z]&&(m[z]=E)}else if(k===1&&P>.7){let z=C<-.25?0:C>.9?2:1;E>g[z]&&(g[z]=E)}d[y*2]=k,d[y*2+1]=Math.round(l[y*2+1]*(1-Math.min(.72,Math.max(0,E-.03)*2.1)))}let p=m.map(y=>y>.13?0:y>.07?.45:1);for(let y=0;y<v;y++){let _=l[y*2],M=s[y*3],T=s[y*3+1],S=s[y*3+2];_>=7&&_<=10?p[x4(M,S)]||(d[y*2]=3):_===1&&T>.7&&g[S<-.25?0:S>.9?2:1]>.1&&(d[y*2]=17)}h.attributes.position.needsUpdate=h.attributes.finish.needsUpdate=!0;let w=new i1.BufferGeometry;w.setAttribute("position",h.attributes.position),w.setIndex(h.index),w.computeVertexNormals();let b=w.attributes.normal.array,u=h.attributes.normal.array,x=o.normal.normalized?32767:1;for(let y=0;y<u.length;y+=3){let _=c[y]/x+b[y]-a.n0[y],M=c[y+1]/x+b[y+1]-a.n0[y+1],T=c[y+2]/x+b[y+2]-a.n0[y+2],S=Math.hypot(_,M,T)||1;u[y]=_/S,u[y+1]=M/S,u[y+2]=T/S}h.attributes.normal.needsUpdate=!0,e.lampHealth=new i1.Vector4(...p),e.params.mirrorLamps?.value.copy(e.lampHealth)}var Be=R.Vector3;function _4(e,t,n=!1,r=!1){return new R.WebGLRenderTarget(e,t,{generateMipmaps:r,minFilter:r?R.LinearMipmapLinearFilter:R.LinearFilter,depthBuffer:!0,depthTexture:n?new R.DepthTexture(e,t,R.UnsignedIntType):null})}var fr=e=>{e.removeFromParent(),e.traverse(t=>{t.userData.own&&t.geometry.dispose()})},dr=new Float32Array(3),w4=class{constructor(t,n){this.canvas=t,this.level=v4[n],this.name=n,this.r=new R.WebGLRenderer({canvas:t,antialias:!1,powerPreference:"high-performance",alpha:!1,stencil:!1}),this.r.info.autoReset=!1,this.r.setClearColor(9016478),this.scene=new R.Scene,this.scene.matrixWorldAutoUpdate=!1,this.camera=new R.PerspectiveCamera(51,1.77,.222,6600);for(let r of[1,2,3,4,5,6,7,9])this.camera.layers.enable(r);this.stage=new R.Group,this.scene.add(this.stage),this.chunks=new Map,this.bands=new Ae(this.stage),this.view=this.level.view,this.scale=this.level.scale,this.frame=0,this.roadFrame=this.paintFrame=-5,this.probeMark=this.lightMark=this.mirrorMark=-1/0,this.nextFace=0,this.mirrorYaw=0,this.cars=[],this.others=new Map,this.pool=[],this.r.toneMapping=R.ACESFilmicToneMapping,this.r.toneMappingExposure=1.02,this.extra=new R.Group,this.extra.rotation.y=Math.PI,this.extra.visible=!1,this.scene.add(this.extra)}async prepare({hero:t,rivals:n},r=()=>{}){let i=this.level,a=new Vt(i.small,1,this.r.capabilities.maxTextureSize),o=0,s=$e.length+5+n.length,l=w=>(r(++o/s),w);this.landscape=new at;let[c,h,f,d,v,...m]=await Promise.all([e5([...$e,"botany.webp"],l,a),this.body(t).then(l),o3().then(l),F2().then(l),s3().then(l),...n.map(w=>Le(w,!0).then(l))]);c.bosco={value:d},c.onda={value:v},c.signs={value:h3()};let g=new R.DataTexture(new Uint8Array(4),1,1);g.needsUpdate=!0,this.rig=new qt(c);let p=this.u=this.rig.u;this.rig.weather=1,p.lagoMap={value:g},p.lagoVP={value:new R.Matrix4},p.crashLight={value:new R.Vector4},this.soil=new de(p),this.sky=i5(p),this.scene.add(this.sky),this.far=z0?p4(p):new R.Group,this.scene.add(this.far),this.sites=await this.landmarks(f,a,r),i.leaves&&(this.leaves=new Ue(this.scene,p)),this.rainfall=new Fe(this.scene,p),this.materials=g3(p),this.nature=new Te(f,p,this.landscape,...this.sites.layers||[]),this.nature.view=this.view,this.nature.density=this.view.density,p.sight.value=this.view.sight,p.terrainReach.value.set(this.view.ahead,this.view.back),this.landscape.configure(this.view),this.scene.add(this.nature.root),this.sites.ready?.(),this.shadowCamera=new R.OrthographicCamera(-55,55,33,-33,1,238),this.sunCache=new Ve,this.sunCache.resolution=i.shadow,this.shadowDepth=new R.MeshDepthMaterial({side:R.DoubleSide}),this.shadowDepth.colorWrite=!1,this.mirrorTex=_4(720,405,!1,!0),this.mirrorCamera=new R.PerspectiveCamera;for(let w of[3,4,5,8])this.mirrorCamera.layers.enable(w);p.mirrorMap.value=this.mirrorTex.texture,this.cubeTarget=new R.WebGLCubeRenderTarget(i.probe,{generateMipmaps:!0,minFilter:R.LinearMipmapLinearFilter}),this.cubeCam=new R.CubeCamera(.11,1300,this.cubeTarget),this.cubeCam.layers.enable(1),this.cubeCam.layers.enable(3),p.probe.value=this.cubeTarget.texture,this.data=h,this.hero=t,this.full=new Map([[t,h]]),this.lite=new Map(n.map((w,b)=>[w,m[b]])),this.car=new A0(h,p,e1,1,h),this.car.traverse(w=>w.layers.set(2)),this.car.renderOrder=-40,this.reflector=new A0(this.lite.get(t)||m[0],p,e1,1),this.reflector.traverse(w=>w.layers.set(8)),this.reflector.renderOrder=-38,this.scene.add(this.car,this.reflector),this.main=_4(1,1,!0),this.main.asScreen=!0,this.optics=new Oe(this.main,p),i.small&&(this.optics.passes[3].material.defines={TAPS:this.name==="Low"?4:6}),this.resize(),this.force=!0}async warmUp(t,n,r=()=>{}){let i=performance.now(),a=()=>!this.gone&&performance.now()-i<n,o=()=>new Promise(f=>setTimeout(f,0)),s=this.r.properties,l=[],c=new Set,h=new Set;t.traverse(f=>{if(!(!f.isMesh&&!f.isPoints&&!f.isLine&&!f.isSprite))for(let d of[].concat(f.material)){if(!d?.isMaterial)continue;for(let g of Object.values(d.uniforms??{}))g?.value?.isTexture&&h.add(g.value);for(let g of["map","normalMap","roughnessMap","alphaMap","emissiveMap"])d[g]&&h.add(d[g]);let v=d.id+"/"+!!f.isInstancedMesh+"/"+!!f.instanceColor;if(c.has(v)||s.get(d).currentProgram)continue;c.add(v);let m=Object.create(f);m.material=d,m.children=[],m.visible=!0,l.push(m)}});for(let f of h)if(a()&&f.version>0&&f.image&&!f.isRenderTargetTexture&&!s.get(f).__webglInit){try{this.r.initTexture(f)}catch{}await o()}for(let f=0;a()&&f<l.length;f+=3){let d=new R.Group;d.children=l.slice(f,f+3);let v=this.r.getRenderTarget(),m;try{this.r.setRenderTarget(this.main),m=this.r.compileAsync(d,this.camera,this.scene)}catch{}finally{this.r.setRenderTarget(v)}if(await Promise.race([m,new Promise(g=>setTimeout(g,Math.min(900,Math.max(1,n-(performance.now()-i)))))]),!a())break;for(let g of d.children)try{let p=s.get(g.material)?.currentProgram;p?.getUniforms(),p?.getAttributes()}catch{}r(Math.min(1,(f+3)/l.length)),await o()}}async settle(t,n,r=()=>{}){let i=async(b=0)=>{do await new Promise(u=>setTimeout(u,b||0));while(this.hold?.()&&!this.gone&&(b=300))},a=()=>!this.gone,o=Math.floor(t/V),{road:s,rear:l}=this.view,c=this.landscape;c.warm(o);let h=performance.now(),f=s+l+1;for(;a()&&c.worker&&performance.now()-h<9e3;){let b=0;for(let u=o-l;u<=o+s;u++)c.road.has(u)&&b++;if(r(.25*b/f,"Building the road"),b>=f&&!c.next?.length)break;await i(40)}for(let b=o-l;a()&&b<=o+s;b++)if(!this.chunks.has(b)){let u=g2(b*V,this.materials,c.get("road",b));this.chunks.set(b,u),this.stage.add(u),u.updateMatrixWorld(!0),u.traverse(x=>{x.matrixAutoUpdate=!1,x.matrixWorldAutoUpdate=!1}),await i()}if(!a())return;let d=[],v=new Set,m=new Set,g=b=>{if(!(!b.isMesh&&!b.isPoints&&!b.isLine&&!b.isSprite))for(let u of Array.isArray(b.material)?b.material:[b.material]){if(!u?.isMaterial)continue;let x=u.id+"/"+!!b.isInstancedMesh+"/"+!!b.instanceColor;if(v.has(x))continue;v.add(x);let y=Object.create(b);y.material=u,y.children=[],d.push(y);for(let _ of Object.values(u.uniforms??{}))m.add(_?.value);for(let _ of["map","normalMap","roughnessMap","alphaMap","emissiveMap"])m.add(u[_])}};this.scene.traverse(g),n?.traverse(g);let p=[];this.extra.children.includes(n)||n?.traverse(b=>{if(!b.isLight)return;let u=b,x=!0;for(;u;)x=x&&u.visible,u=u.parent;if(x){let y=Object.create(b);y.castShadow=!1,y.children=[],p.push(y)}});let w=[...m].filter(b=>b?.isTexture&&b.version>0&&b.image&&!b.isRenderTargetTexture&&!b.isDepthTexture&&!b.isCubeTexture);for(let b=0;a()&&b<w.length;b++){try{this.r.initTexture(w[b])}catch{}r(.25+.35*(b+1)/w.length,"Painting the landscape"),await i()}for(let b=0;a()&&b<d.length;b+=4){let u=new R.Group;u.children=[...d.slice(b,b+4),...p];let x=this.r.getRenderTarget(),y;try{this.r.setRenderTarget(this.main),y=this.r.compileAsync(u,this.camera,this.scene)}catch{}finally{this.r.setRenderTarget(x)}await Promise.race([y,i(2500)]);for(let _ of u.children)if(_.material)try{let M=this.r.properties.get(_.material)?.currentProgram;M?.getUniforms(),M?.getAttributes()}catch{}r(.6+.4*Math.min(1,(b+4)/d.length),"Getting the light right"),await i()}}async landmarks(){return{}}setPaint(t){this.car.setPaint(t),this.reflector.setPaint(t)}setScale(t){Math.abs(t-this.scale)<.01||(this.scale=t,this.resize())}resize(){let t=this.canvas,n=Math.max(2,t.clientWidth),r=Math.max(2,t.clientHeight),i=this.level,a=l5(n,r,devicePixelRatio,this.scale,i.pixels),o=Math.max(2,Math.round(n*a)),s=Math.max(2,Math.round(r*a));this.camera.aspect=n/r,this.camera.updateProjectionMatrix();let[l,c]=h4(o,s,n,r,devicePixelRatio,i.sharpen);(t.width!==l||t.height!==c)&&this.r.setSize(l,c,!1),this.main.setSize(o,s),this.optics.resize(o,s,i.air,l,c),this.mirrorTex.setSize(Math.max(144,Math.round(i.mirror*o)),Math.max(108,Math.round(i.mirror*s))),this.mirrorMark=-1/0,this.optics.valid=!1}stream(t){let n=Math.floor(t/V);if(this.index===n)return;this.index=n,this.landscape.warm(n);let{road:r,rear:i}=this.view;for(let[a,o]of this.chunks)(a<n-i||a>n+r)&&(this.chunks.delete(a),fr(o));for(let a=n-i;a<=n+r;a++)if(!this.chunks.has(a)){let o=g2(a*V,this.materials,this.landscape.get("road",a));this.chunks.set(a,o),this.stage.add(o),o.updateMatrixWorld(!0),o.traverse(s=>{s.matrixAutoUpdate=!1,s.matrixWorldAutoUpdate=!1})}this.bands.sync(this.chunks,n,r)}visible(t,n,r){for(let[i,a]of this.chunks){let o=i*V-t;a.visible=o<r&&o+V>-n;let{panel:s,farCount:l,works:c,worksCount:h,worksFull:f,contour:d,bankDepth:v}=a.userData;v&&(v.visible=a.visible&&o>=-223&&o<203);let m=o>71*this.view.verge||o<-153*this.view.verge;if(a.visible&&s&&(s.drawRange.count=m?l:1/0),a.visible&&c){let g=d&&Math.abs(o)>230;c.drawRange.start=g?f:0,c.drawRange.count=g?d:m?h:f}}}async body(t){let n=await(t>2?Le(t,!0):Le(t,!1,this.level.hero));return Qe(n),n}async setHero(t){if(this.hero===t||this.wait===t)return;this.wait=t;let n=this.full.get(t);if(n||(n=await this.body(t),this.full.set(t,n)),this.wait!==t||this.gone)return;this.wait=0,this.hero=t;let r=[this.car,this.reflector];this.data=n,this.car=new A0(n,this.u,e1,1,n),this.car.traverse(i=>i.layers.set(2)),this.car.renderOrder=-40,this.reflector=new A0(this.lite.get(t),this.u,e1,1),this.reflector.traverse(i=>i.layers.set(8)),this.reflector.renderOrder=-38,this.scene.add(this.car,this.reflector);for(let i of r)i.removeFromParent(),i.material.dispose(),i.bent?.dispose();this.optics.valid=!1,this.force=!0}place(t,n,r){t.position.set(n.p[0],n.p[1],n.p[2]),t.quaternion.set(n.q[0],n.q[1],n.q[2],n.q[3]),t.updateMatrixWorld(),t.pose(n.spin[1],n.steer||0,n.pitch||0,n.roll||0,n.heave||0,n.brake||0,n.lamps||0,0,n.spin[0],null,r?{vel:n.v}:null)}dress(t,n){t.params.presence.value=n.fade??1,t.hurtN!==n.hurtN&&(t.hurtN=n.hurtN,(n.hurt||t.bent)&&b4(t,n.cage,n.hurt||dr)),t.look!==n.look&&(t.look=n.look,t.params.paintRGB.value.setRGB(...n.rgb),t.params.coachFinish.value.set(0,n.finish||0,n.rim||0,t.data.id))}updateRivals(t,n,r){let i=this.u.cars.value,a=this.u.axes.value,o=[],s=new Set;for(let l of t){let c=Math.hypot(l.p[0]-r.p[0],l.p[2]-r.p[2]),h=this.others.get(l.id);h&&h.data.variant!==l.model&&(h.removeFromParent(),h.material.dispose(),h.bent?.dispose(),this.others.delete(l.id),h=null),h||(h=new A0(this.lite.get(l.model),this.u,e1,1),h.traverse(f=>f.layers.set(5)),this.scene.add(h),this.others.set(l.id,h)),h.visible=!0,s.add(l.id),this.dress(h,l),this.place(h,l,!1),o.push([c,h,l])}for(let[l,c]of this.others)s.has(l)||(c.visible=!1);o.sort((l,c)=>l[0]-c[0]),this.cars.length=0;for(let l=0;l<i.length;l++){let c=o[l];if(!c){i[l].set(1e4,0,1e4,0);continue}let[,h,f]=c;this.cars.push(h),i[l].set(f.p[0],f.p[1],f.p[2],f.brake||0),a[l].set(Math.sin(f.h),0,-Math.cos(f.h))}}shadow(t,n){let r=this.u,i=this.shadowCamera;if(this.shadowTex=t.target,t.first){let s=D(t.anchor+28,Ke(X(n.off*.7,-7,7)),3.8),l=r.sun.value.clone();l.y=K(.537,.354,r.dusk.value),i.position.copy(s).addScaledVector(l,116),i.lookAt(s),i.updateMatrixWorld(),n5(i,this.shadowTex.width,this.shadowTex.height),t.vp.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse)}let a=this.scene.overrideMaterial,o=r.clock.value;if(this.scene.overrideMaterial=this.shadowDepth,this.sky.visible=this.far.visible=!1,r.clock.value=t.phase,this.r.setRenderTarget(this.shadowTex),this.visible(t.anchor,77,162),this.noShade){this.r.clear(),r.clock.value=o,this.scene.overrideMaterial=a,this.sky.visible=this.far.visible=!0,t.complete(r)&&(this.lightMark=t.anchor);return}i.layers.set(0),this.r.render(this.scene,i),i.layers.set(3),this.nature.selectPass(3),this.scene.overrideMaterial=this.nature.depth,this.r.autoClear=!1,this.r.render(this.scene,i),this.r.autoClear=!0,r.clock.value=o,this.scene.overrideMaterial=a,this.sky.visible=this.far.visible=!0,t.complete(r)&&(this.lightMark=t.anchor)}reflections(t){this.u.passId.value=2,this.visible(t,106,144);let n=this.cubeCam;if(n.position.copy(this.car.position),n.position.y+=1.224,this.nature.selectPass(2),this.force||Math.abs(this.probeMark-t)>60)n.update(this.r,this.scene),this.nextFace=0;else{let r=[2,4,0,5,2,1,4,3][this.nextFace];n.updateMatrixWorld(),this.r.setRenderTarget(this.cubeTarget,r),this.r.render(this.scene,n.children[r]),this.nextFace=(this.nextFace+1)%8}this.probeMark=t,this.u.passId.value=0}mirror(t){let n=this.u,r=this.camera,i=this.mirrorCamera,a=O(t),o=new Be(Math.sin(a),0,-Math.cos(a)),s=new Be(0,1,0).addScaledVector(o,-v0(t)).addScaledVector(new Be(-o.z,0,o.x),-M1(t)).normalize(),l=D(t),c=r.position.clone().sub(l).dot(s);i.position.copy(r.position).addScaledVector(s,-2*c),i.up.set(0,1,0).applyQuaternion(r.quaternion).reflect(s),i.lookAt(r.getWorldDirection(new Be).reflect(s).add(i.position)),i.fov=r.fov+4,i.aspect=r.aspect,i.near=r.near,i.far=r.far,i.updateProjectionMatrix(),i.updateMatrixWorld(),n.mirrorVP.value.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),n.passId.value=1,this.visible(t,79,267),this.nature.selectPass(1);let h=this.mirrorTex,f=l3(this.chunks,n.mirrorVP.value,h.height);h.scissor.set(0,0,h.width,f),h.scissorTest=f!==h.height;let d=[];if(this.noMirror)for(let v of this.scene.children)v.visible&&v!==this.sky&&v!==this.far&&!v.isLight&&(v.visible=!1,d.push(v));this.r.setRenderTarget(h),this.r.render(this.scene,i),n.passId.value=0;for(let v of d)v.visible=!0}draw(t,n,r,i,a=!0){let o=this.u,s=n.d,l=this.level;this.r.info.reset(),this.stream(s),this.rig.update(z0?0:s,t),this.sites.early?.(s,t),o.odometer.value=s,z0&&(o.forest.value=r1((s%p1+p1)%p1,s1,76)),this.place(this.car,n,!0),this.place(this.reflector,n,!1),this.dress(this.car,n),this.dress(this.reflector,n),this.car.visible=this.reflector.visible=a;let c=Math.max(o.dusk.value*.62,o.rainCloud.value*.895);o.playerPos.value.copy(this.car.position),o.playerDir.value.set(Math.sin(n.h),0,-Math.cos(n.h)),o.brakePower.value=n.brake||0,o.lampsOn.value=c;let h={d:s,l:Ke(n.off),vel:n.v,sideVel:0,yaw:0,time:t,rain:o.rain.value,wetness:o.damp.value,lamps:0};this.data.lite||m4(this.car.params,h);let f=this.camera;f.position.set(...i.p),f.fov=i.fov,f.quaternion.set(...i.q),f.updateProjectionMatrix(),f.updateMatrixWorld(),o.eyePos.value.copy(f.position),this.updateRivals(r,s,n),this.rainfall.update(h,f,this.main.height),this.leaves?.update(h,f.position),Y2(o.lampOutput.value,this.car,this.cars,this.reflector),this.scene.updateMatrixWorld(),this.sites.placed?.(s),this.nature.populate(s,this.force,!1,!1,f),this.soil.update(this.landscape,s),this.sites.grown?.(f,this.force);let d=this.sunCache.begin(s,this.lightMark,this.scale,o.clock.value,this.force,!1);this.sunCache.advance(o,s,o.clock.value,!!d),d&&this.shadow(d,n),this.sites.water?.(f,this.force||i.cut);let v=this.force||i.cut,m=!v&&this.scale<.932&&t>0,g=c5(this.frame,m,m,!!d,Math.abs(this.mirrorMark-s),Math.abs(n.h-this.mirrorYaw),Math.abs(this.probeMark-s),this.frame-this.roadFrame,this.frame-this.paintFrame);(v||g&2&&this.frame-this.paintFrame>=l.paintEvery*(1+(this.lean||0)))&&(this.reflections(s),this.paintFrame=this.frame),(v||g&1&&this.frame-this.roadFrame>=l.roadEvery+(this.lean||0))&&(this.roadFrame=this.frame,this.mirror(s),this.mirrorMark=s,this.mirrorYaw=n.h),this.nature.selectPass(0),this.optics.expose(f,this.car,t,v,t===0,l.blur||this.optics.u.stream.value.z>.45),this.force=!1,this.visible(s,74,this.view.ahead),this.r.setRenderTarget(this.main);let p=l.hero?null:q2(this.car,f,!0,null);this.bands.begin(f),this.extra.visible=!0;try{this.r.render(this.scene,f)}finally{this.extra.visible=!1,this.bands.end(),p?.()}this.optics.finish(this.r),this.frame++}setSky(t){let n=new R.PMREMGenerator(this.r),r=n.fromScene(t,.02);this.env=r,this.scene.environment=r.texture,this.scene.environmentIntensity=1.45,n.dispose()}dispose(){this.gone=!0,this.extra.clear(),this.env?.dispose(),this.landscape?.worker?.terminate();let t=this.r,n=new Set,r=i=>{if((i?.isTexture||i?.isMaterial||i?.isWebGLRenderTarget||i?.isBufferGeometry)&&!n.has(i)){n.add(i);try{i.dispose()}catch{}}};this.scene?.traverse(i=>{r(i.geometry);for(let a of[].concat(i.material||[])){for(let o of Object.values(a.uniforms??{}))r(o?.value);for(let o in a)a[o]?.isTexture&&r(a[o]);r(a)}});for(let i of Object.values(this.u||{}))r(i?.value);for(let i of Object.keys(this))r(this[i]);this.scene?.clear(),t.renderLists?.dispose(),t.dispose(),t.forceContextLoss?.();for(let i of Object.keys(this))i!=="gone"&&(this[i]=null);this.hold=()=>!1}};export{w4 as Engine,p1 as LENGTH,v4 as LEVELS,z0 as LOOP,$2 as configure,O as heading,hr as ready,R4 as setBase,or as setBend,N4 as setGet,Y4 as spot,Y0 as track};

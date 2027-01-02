// The screen itself: no zooming by accident, and the phone on its side
import{phone}from'./kit.js';
const $=i=>document.getElementById(i);
// Two quick taps, or two fingers, never zoom. Should a browser do it all the same, the page goes back to its own size
export function noZoom(){const stop=e=>e.preventDefault(),opt={passive:false};
 for(const n of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(n,stop,opt);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable||e.scale!==undefined&&e.scale!==1&&e.cancelable)e.preventDefault()},opt);
 let at=0,px=0,py=0;document.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(!t||e.touches.length)return;const now=e.timeStamp,near=Math.hypot(t.clientX-px,t.clientY-py)<44;if(now-at<350&&near&&e.cancelable&&!e.target.closest?.('button,a,input,select,textarea,label,summary'))e.preventDefault();at=now;px=t.clientX;py=t.clientY},opt);
 addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},opt);
 const V=window.visualViewport,m=$('vp');if(!V||!m)return;const full=m.content;let busy=0,T=0;
 const fix=()=>{clearTimeout(T);if(V.scale<1.02||busy||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;T=setTimeout(()=>{if(V.scale<1.02)return;busy=1;m.content='width=device-width,initial-scale=1.0001,minimum-scale=1,maximum-scale=1.0001,viewport-fit=cover';setTimeout(()=>{m.content=full;scrollTo(0,0);busy=0;if(V.scale>1.02&&++tries<6)fix();else tries=0},120)},160)};let tries=0;
 V.addEventListener('resize',fix);V.addEventListener('scroll',fix);document.addEventListener('focusout',()=>setTimeout(fix,60))}
// A phone held upright: turn the picture where the browser lets us, ask where it does not
export class Turn{
 constructor(api){this.api=api;this.up=false;this.held=false;$('turnok').onclick=()=>{this.up=true;this.look();try{screen.orientation?.unlock?.()}catch(e){}};addEventListener('resize',()=>this.look());addEventListener('orientationchange',()=>setTimeout(()=>this.look(),120))}
 async full(){if(!phone)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch(e){}if(!this.up)try{await screen.orientation?.lock?.('landscape')}catch(e){}setTimeout(()=>this.look(),350)}
 look(){const want=phone&&!this.up&&innerHeight>innerWidth*1.05&&this.api.driving(),el=$('turn');if(el.hidden!==want)return;el.hidden=!want;this.api.hold(want)}}

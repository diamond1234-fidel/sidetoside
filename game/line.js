// The backup way in, for when two devices can't reach each other directly. Messages go through a free public
// message service (MQTT over a secure web socket), so it works from almost any network, a little slower.
const enc=new TextEncoder(),dec=new TextDecoder();
class Mq{ // just enough MQTT 3.1.1: connect, subscribe, publish, ping
 constructor(url,topics,on){Object.assign(this,{url,topics,on,ready:false,dead:false});this.go()}
 go(){if(this.dead)return;clearTimeout(this.wait);const old=this.ws;if(old){old.onclose=old.onmessage=old.onopen=null;try{old.close()}catch(e){}}this.ready=false;this.buf=new Uint8Array(0);let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch(e){this.wait=setTimeout(()=>this.go(),5000);return}w.binaryType='arraybuffer';
  w.onopen=()=>this.send(0x10,[...this.str('MQTT'),4,2,0,60,...this.str('sbs'+Math.random().toString(36).slice(2,14))]);w.onmessage=e=>{this.heard=performance.now();this.read(new Uint8Array(e.data))};w.onclose=()=>{this.ready=false;if(!this.dead)this.wait=setTimeout(()=>this.go(),3000)};clearInterval(this.beat);this.beat=setInterval(()=>{if(this.ready){if(performance.now()-this.heard>50000)this.go();else this.send(0xC0,[])}},20000)}
 str(s){const b=enc.encode(s);return[b.length>>8,b.length&255,...b]}
 send(h,body){if(this.ws?.readyState!==1)return;const L=[];let n=body.length;do{let b=n%128;n=n>>7;if(n)b|=128;L.push(b)}while(n);const o=new Uint8Array(1+L.length+body.length);o[0]=h;o.set(L,1);o.set(body,1+L.length);this.ws.send(o)}
 pub(topic,text){if(!this.ready)return;const t=this.str(topic),b=enc.encode(text),o=new Uint8Array(t.length+b.length);o.set(t);o.set(b,t.length);this.send(0x30,o)}
 read(x){const j=new Uint8Array(this.buf.length+x.length);j.set(this.buf);j.set(x,this.buf.length);let o=0;for(;;){if(j.length-o<2)break;let n=0,k=0,b;do{b=j[o+1+k];if(b===undefined)break;n|=(b&127)<<7*k;k++}while(b&128&&k<4);if(b===undefined||b&128||j.length<o+1+k+n)break;const h=j[o]>>4,p=j.subarray(o+1+k,o+1+k+n);o+=1+k+n;
   if(h===2){if(p[1]===0)this.send(0x82,[0,1,...this.topics.flatMap(t=>[...this.str(t),0])])}else if(h===9){this.ready=true;this.on.ready?.()}else if(h===3){const l=p[0]<<8|p[1],at=2+l+((j[o-n-1-k]>>1&3)?2:0);let d;try{d=JSON.parse(dec.decode(p.subarray(at)))}catch(e){continue}this.on.msg?.(d,dec.decode(p.subarray(2,2+l)))}}this.buf=j.slice(o)}
 check(){if(!this.ready)return;const t=performance.now();this.send(0xC0,[]);setTimeout(()=>{if(!this.dead&&this.heard<t)this.go()},4000)}
 close(){this.dead=true;clearInterval(this.beat);clearTimeout(this.wait);const w=this.ws;if(w){w.onclose=null;setTimeout(()=>{try{w.close()}catch(e){}},250)}}
}
// One person's connection through the service. Used in place of a direct one, so it has the same parts
class Line{
 constructor(mq,topic,cid,metadata){Object.assign(this,{mq,topic,cid,metadata,open:false,slow:true,h:{}})}
 on(k,f){(this.h[k]=this.h[k]||[]).push(f)}emit(k,x){for(const f of this.h[k]||[])f(x)}
 send(d){this.mq.pub(this.topic,JSON.stringify({c:this.cid,k:'d',d}))}
 close(){if(this.shut)return;this.shut=true;this.mq.pub(this.topic,JSON.stringify({c:this.cid,k:'x'}));this.open=false;this.end?.()}
}
const room=code=>'side-by-side-v5/'+code+'/';
// Host: listen on every service for people who can't get in directly
export class Desk{
 constructor(urls,code,take){this.lines=new Map();this.all=urls.map(u=>{const mq=new Mq(u,[room(code)+'host'],{ready:()=>{this.up=true;this.ready?.()},msg:d=>{const c=typeof d?.c==='string'?d.c.slice(0,24):'';if(!c)return;let l=this.lines.get(c);if(d.k==='hi'){if(l)return;l=new Line(mq,room(code)+c,c,{role:d.role==='watch'?'watch':'race'});l.end=()=>this.lines.delete(c);this.lines.set(c,l);take(l);l.open=true;l.emit('open')}else if(l&&d.k==='d')l.emit('data',d.d);else if(l&&d.k==='x'){l.shut=true;l.open=false;this.lines.delete(c);l.emit('close')}}});return mq})}
 check(){this.all.forEach(m=>m.check())}close(){this.all.forEach(m=>m.close())}
}
// Guest: knock through every service, and keep the first one that answers
export function knock(urls,code,role,take){const cid=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2,8);let done=null;const all=[],stop=()=>{for(const a of all){clearInterval(a.t);if(a.l!==done)a.mq.close()}};
 for(const u of urls){const a={};a.mq=new Mq(u,[room(code)+cid],{ready(){if(done)return;const hi=()=>a.mq.pub(room(code)+'host',JSON.stringify({c:cid,k:'hi',role}));hi();clearInterval(a.t);a.t=setInterval(hi,1500)},msg(d){if(d.k==='d'){if(!done){const l=a.l=done=new Line(a.mq,room(code)+'host',cid,{role});l.end=()=>a.mq.close();stop();take(l);l.open=true;l.emit('open')}if(done===a.l)done.emit('data',d.d)}else if(d.k==='x'&&done&&done===a.l){done.shut=true;done.open=false;a.mq.close();done.emit('close')}}});all.push(a)}
 return()=>{if(!done)stop()}}

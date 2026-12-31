// A room of one, inside this phone: the same rules as the race server, for playing against computer drivers with no internet and no waiting.
// It answers the game just as the server would, so everything else works the same. It can also be paused, which a real room can't.
export class Solo{
 constructor(on){this.on=on;this.live=true;this.solo=true;this.isHost=false;this.state='off';this.role='race';this.id=0;this.boss=true;this.code='';this.offset=0;this.rtt=0;this.bots=[];this.run=null;this.prog={}}
 now(){return performance.now()+this.offset}
 slew(){}renew(){}
 host(){this.state='linked';this.on.status?.('linked');this.on.open?.(false)}
 say(m){this.on.msg?.(m)}
 people(){this.say({k:'people',boss:0,p:[{...this.me,id:0,name:this.me?.name||'You',ready:true},...this.bots]})}
 send(m){
  if(m.k==='me')this.me=m;
  else if(m.k==='bots'){this.bots=m.l.map((b,i)=>({...b,id:i+1,bot:true,ready:true}));this.people()}
  else if(m.k==='start'){this.prog={};this.run={at:this.now()+m.delay,...m,k:'start',bots:this.bots.map(b=>b.id),r:{}};this.say(this.run)}
  else if(m.k==='done'&&this.run){const id=m.as??0;if(!this.run.r[id]){this.run.r[id]=m.r;this.say({k:'done',id,r:m.r})}}
  else if(m.k==='bp'){for(let i=0;i+4<m.l.length;i+=5)this.prog[m.l[i]]=m.l[i+1];this.order()}}
 sendState(_,p){this.prog[0]=p||0}
 order(){const R=this.run;if(!R)return;const f=i=>{const r=R.r[i];return!r?1:r.dnf?2:0};this.say({k:'ord',l:[...R.ids].sort((a,b)=>f(a)-f(b)||(f(a)===0?R.r[a].total-R.r[b].total:(this.prog[b]||0)-(this.prog[a]||0))).flatMap(i=>[i,this.prog[i]||0])})}
 leave(){this.state='off';this.on={}}
}

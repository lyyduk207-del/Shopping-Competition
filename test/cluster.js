// Thử lớp điều phối nhiều máy chủ bằng Redis giả: 2 máy chủ, 3 người chơi nối vào hai máy chủ khác nhau, rồi "giết" máy chủ chủ phòng giữa ván.
process.env.SLEEP_SCALE="0";
const R=require("../server/lib/rooms"),mkCluster=require("../server/lib/cluster");
const store=new Map(),subs=new Map();
function fake(){const c={async get(k){return store.has(k)?store.get(k):null},async set(k,v,...a){if(a.includes("NX")&&store.has(k))return null;store.set(k,v);return"OK"},async del(k){store.delete(k);return 1},async expire(){return 1},
 async publish(ch,m){(subs.get(ch)||[]).forEach(f=>setImmediate(()=>f(ch,m)));return 1},subscribe(ch){const f=[];c._h=c._h||[];subs.set(ch,(subs.get(ch)||[]).concat([(a,b)=>c._h.forEach(h=>h(a,b))]))},on(e,f){(c._h=c._h||[]).push(f)}};return c}
function inst(id,beatMs){const rooms=R.create({noDisk:true,onSave:(c,js)=>store.set("snap:"+c,js)});return{rooms,cl:mkCluster({rooms,redis:{cmd:fake(),pub:fake(),sub:fake()},id,beatMs})}}
(async()=>{const A=inst("A",40),B=inst("B",40);await new Promise(r=>setTimeout(r,60));
 let sid=0;const mk=(name,I)=>{const s={id:"s"+ ++sid,name,I,st:null,lob:null,tok:"tok"+name,errs:[],data:{},resync:0,
  emit(ev,d){if(ev=="state")s.st=d;else if(ev=="lobby")s.lob=d;else if(ev=="err")s.errs.push(d);else if(ev=="resync"){s.resync++;s.I.cl.handle(s,"rejoin",{tok:s.tok,code:s.code})}}};return s};
 const send=(s,ev,d={})=>s.I.cl.handle(s,ev,{tok:s.tok,...d}).catch(e=>{console.error("LỖI",e);process.exit(1)});
 const a=mk("a",A),b=mk("b",B),c=mk("c",B);await send(a,"create",{name:"A"});a.code=a.lob.code;
 for(const s of[b,c]){s.code=a.code;await send(s,"join",{name:s.name,code:a.code});await new Promise(r=>setTimeout(r,20));await send(s,"ready")}
 await new Promise(r=>setTimeout(r,40));await send(a,"start");
 const pickOne=x=>x[Math.random()*x.length|0];const all=[a,b,c];let steps=0,killed=false,roundAtKill=0,adopted=false;
 const act=s=>{const t=s.st;if(!t)return;if(t.pending){const p=t.pending;if(p.kind=="pick")send(s,"answer",{id:p.id,node:pickOne(p.list)});else send(s,"answer",{id:p.id,i:pickOne(p.opts.map((o,i)=>o[2]?-1:i).filter(i=>i>=0))});return}
  if(t.over||t.busy)return;if(t.turn==t.me){if(!t.drew)return send(s,"draw",{v:Math.random()<.5});return send(s,"roll")}};
 const iv=setInterval(async()=>{steps++;
  if(!killed&&steps==400&&a.st){killed=true;roundAtKill=a.st.round;console.log("→ Giết máy chủ A ở vòng",roundAtKill);await A.cl.stop();a.I=B;a.data={};a.st=null;send(a,"rejoin",{code:a.code})}
  all.forEach(s=>{if(s.st)act(s)});
  const done=b.st&&b.st.over||steps>9000;
  if(done){clearInterval(iv);const ok=killed&&b.st&&(b.st.round>roundAtKill||b.st.over)&&b.resync>0;
   console.log(ok?"ĐẠT":"KHÔNG ĐẠT",{vòng:b.st&&b.st.round,vòngKhiGiết:roundAtKill,kếtThúc:b.st&&b.st.over,resync:b.resync+c.resync,bước:steps});
   console.log("Thùng hàng khớp giữa các máy:",JSON.stringify(b.st.players.map(p=>p.cr))==JSON.stringify(c.st.players.map(p=>p.cr)));process.exit(ok?0:1)}},4)})();
process.on("unhandledRejection",e=>{console.error("UNHANDLED",e);process.exit(1)});

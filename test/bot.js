// Chạy thử cả ván bằng bot qua đúng API phòng chơi (không cần socket.io). Dùng: npm test
const rooms=require("../server/lib/rooms");
const mk=name=>{const s={name,st:null,lob:null,err:[],data:{},emit(ev,d){if(ev=="state")s.st=d;else if(ev=="lobby")s.lob=d;else if(ev=="err")s.err.push(d)}};return s};
const n=+process.argv[2]||3,B=Array.from({length:n},(_,i)=>mk("Bot"+(i+1)));
B[0].tok="t0";rooms.handle(B[0],"create",{tok:"t0",name:"Bot1"});const code=B[0].lob.code;
B.slice(1).forEach((b,i)=>{b.tok="t"+(i+1);rooms.handle(b,"join",{tok:b.tok,name:b.name,code});rooms.handle(b,"ready",{})});
rooms.handle(B[0],"start",{});
const pickOne=a=>a[Math.random()*a.length|0];let steps=0,plays=0,prompts=0;const t0=Date.now();
function act(b){const s=b.st;if(!s)return;
 if(s.pending){const p=s.pending;prompts++;if(p.kind=="pick")rooms.handle(b,"answer",{id:p.id,node:pickOne(p.list)});else{if(!p.opts){console.log("PENDING?",JSON.stringify(p));process.exit(1)}const ok=p.opts.map((o,i)=>o[2]?-1:i).filter(i=>i>=0);rooms.handle(b,"answer",{id:p.id,i:pickOne(ok)})}return}
 if(s.over||s.busy)return;
 if(s.turn==s.me){if(!s.drew)return rooms.handle(b,"draw",{v:Math.random()<.7});if(Math.random()<.12){plays++;return rooms.handle(b,"playZ",{})}if(Math.random()<.35&&s.hand.length){plays++;return rooms.handle(b,"play",{i:Math.random()*s.hand.length|0})}return rooms.handle(b,"roll",{})}
 if(Math.random()<.05&&s.hand.length){plays++;rooms.handle(b,"play",{i:Math.random()*s.hand.length|0})}}
const iv=setInterval(()=>{steps++;B.forEach(act);const s=B[0].st;
 if((s&&s.over)||steps>(+process.argv[3]||6000)){clearInterval(iv);const err=new Set(B.flatMap(b=>b.err));console.log(s&&s.over?"KẾT THÚC":"HẾT GIỚI HẠN",{vòng:s.round,thùngCònLại:s.shops.reduce((a,x)=>a+x.left,0),thắng:s.winners,bướcBot:steps,lầnDùngThẻ:plays,lựaChọn:prompts,giây:(Date.now()-t0)/1e3});console.log("Thông báo lỗi luật:",[...err].slice(0,5));
  const bad=B.find(b=>b.st.hand.length>7);if(bad)throw new Error("Vượt giới hạn thẻ");process.exit(0)}},5);
process.on("uncaughtException",e=>{console.error("LỖI",e);process.exit(1)});

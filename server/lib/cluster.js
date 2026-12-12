// Lớp điều phối nhiều máy chủ: mỗi phòng do ĐÚNG MỘT máy chủ (chủ phòng) giữ trong bộ nhớ; máy chủ khác nhận kết nối của người chơi
// sẽ chuyển tiếp sự kiện qua Redis đến máy chủ chủ phòng và chuyển kết quả ngược lại. Nếu máy chủ chủ phòng chết, máy chủ khác
// nhận phòng từ bản lưu trạng thái trong Redis (ván tiếp tục từ lần lưu gần nhất).
// Cần: redis = { cmd, pub, sub } (ba kết nối ioredis; sub chỉ dùng để subscribe).
const crypto=require("crypto");
module.exports=function cluster({rooms,redis,id=crypto.randomBytes(4).toString("hex"),beatMs=5000}){
 const{cmd,pub,sub}=redis,mine=new Map(),proxied=new Map(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const alive=async i=>!!(await cmd.get("alive:"+i)),beat=()=>cmd.set("alive:"+id,"1","EX",15);
 const send=(to,m)=>pub.publish("inst:"+to,JSON.stringify(m));
 sub.subscribe("inst:"+id);
 sub.on("message",(ch,msg)=>{let m;try{m=JSON.parse(msg)}catch(e){return}
  if(m.t=="emit"){const s=proxied.get(m.sid);if(s)s.emit(m.e,m.x);return}
  const k=m.from+"/"+m.sid;let v=mine.get(k);
  if(m.t=="dc"){if(v){rooms.disconnect(v);mine.delete(k)}return}
  if(m.t=="ev"){if(!v){v={id:k,data:{},emit:(e,x)=>send(m.from,{t:"emit",sid:m.sid,e,x})};mine.set(k,v)}rooms.handle(v,m.ev,m.d)}});
 async function reserve(){for(let i=0;i<30;i++){const c=rooms.randomCode();if(await cmd.set("room:"+c,id,"EX",172800,"NX"))return c}throw new Error("Không cấp được mã phòng")}
 async function handle(sock,ev,d={}){const s=sock.data||(sock.data={});proxied.set(sock.id,sock);
  if(s.remote)return send(s.remote.owner,{t:"ev",from:id,sid:sock.id,ev,d});
  if(ev=="create"){d.forceCode=await reserve();return rooms.handle(sock,ev,d)}
  if(ev=="join"||ev=="rejoin"){const code=String(d.code||"").toUpperCase(),owner=await cmd.get("room:"+code);
   if(owner&&owner!==id&&await alive(owner)){s.remote={owner,code};return send(owner,{t:"ev",from:id,sid:sock.id,ev,d})}
   if(!rooms.rooms.has(code)){const snap=await cmd.get("snap:"+code);if(!snap)return ev=="rejoin"?sock.emit("gone"):sock.emit("err","Không tìm thấy phòng");
    if(!(await cmd.set("adopt:"+code,id,"EX",30,"NX"))){if((d._r=(d._r||0)+1)>6)return sock.emit("err","Phòng đang được chuyển máy chủ, thử lại");await sleep(400);return handle(sock,ev,d)}
    await cmd.set("room:"+code,id,"EX",172800);rooms.restore(JSON.parse(snap));await cmd.del("adopt:"+code)}}
  return rooms.handle(sock,ev,d)}
 function disconnect(sock){const s=sock.data||{};proxied.delete(sock.id);if(s.remote)send(s.remote.owner,{t:"dc",from:id,sid:sock.id});else rooms.disconnect(sock)}
 const iv=setInterval(async()=>{try{await beat();for(const c of rooms.rooms.keys())await cmd.expire("room:"+c,172800);
  for(const[sid,s]of proxied){const r=s.data&&s.data.remote;if(r&&!(await alive(r.owner))){s.data.remote=null;s.emit("resync")}}}catch(e){console.error("cluster",e.message)}},beatMs);if(iv.unref)iv.unref();beat();
 return{id,handle,disconnect,stop(){clearInterval(iv);return cmd.del("alive:"+id)}}};

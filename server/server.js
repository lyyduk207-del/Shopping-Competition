const path=require("path"),http=require("http"),express=require("express"),{Server}=require("socket.io"),R=require("./lib/rooms"),accounts=require("./lib/accounts");
const app=express();app.use(express.static(path.join(__dirname,"..","public"),{maxAge:"7d"}));app.get("/healthz",(q,r)=>r.send("ok"));
const srv=http.createServer(app),io=new Server(srv,{maxHttpBufferSize:1e4});
let handle,disc;
if(process.env.REDIS_URL){// Chế độ nhiều máy chủ (xem README)
 const Redis=require("ioredis"),u=process.env.REDIS_URL,cmd=new Redis(u),pub=new Redis(u),sub=new Redis(u);
 const rooms=R.create({noDisk:true,onSave:(c,js)=>cmd.set("snap:"+c,js,"EX",86400),onDelete:c=>{cmd.del("room:"+c);cmd.del("snap:"+c)}});
 accounts.useStore({get:async k=>{const v=await cmd.hget("acct",k);return v?JSON.parse(v):null},set:(k,v)=>cmd.hset("acct",k,JSON.stringify(v))});
 const cl=require("./lib/cluster")({rooms,redis:{cmd,pub,sub}});setInterval(rooms.sweep,1e4).unref();
 handle=cl.handle;disc=cl.disconnect;console.log("Chế độ nhiều máy chủ, mã máy chủ:",cl.id);
}else{R.boot();handle=(s,e,d)=>R.handle(s,e,d);disc=s=>R.disconnect(s)}
const EV=["create","join","rejoin","setz","ready","start","draw","roll","play","playZ","answer","register","login"];
io.on("connection",s=>{EV.forEach(ev=>s.on(ev,async d=>{try{await handle(s,ev,d&&typeof d=="object"?d:{})}catch(e){console.error(e);s.emit("err","Lỗi máy chủ")}}));s.on("disconnect",()=>disc(s))});
const port=process.env.PORT||3000;srv.listen(port,()=>console.log("ASTRO SHOP ADVENTURE chạy tại http://localhost:"+port));

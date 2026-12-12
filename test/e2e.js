// Thử giao diện thật bằng trình duyệt (Playwright) với một bộ thay thế socket.io đơn giản (SSE). Chỉ để kiểm thử, không dùng khi chạy thật.
process.env.SLEEP_SCALE="0.05";process.env.DATA_DIR="./data-e2e";
const http=require("http"),fs=require("fs"),path=require("path"),rooms=require("../server/lib/rooms");
const PUB=path.join(__dirname,"..","public"),socks=new Map(),MIME={".html":"text/html",".js":"text/javascript",".json":"application/json",".jpg":"image/jpeg"};
const SHIM=`window.io=function(){const sid=Math.random().toString(36).slice(2),h={},o={on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,d){fetch("/_emit?sid="+sid+"&ev="+e,{method:"POST",body:JSON.stringify(d||{})})}};const es=new EventSource("/_sse?sid="+sid);es.onmessage=m=>{const[e,d]=JSON.parse(m.data);(h[e]||[]).forEach(f=>f(d))};es.onopen=()=>(h.connect||[]).forEach(f=>f());return o}`;
const srv=http.createServer((q,r)=>{const u=new URL(q.url,"http://x");
 if(u.pathname=="/socket.io/socket.io.js"){r.setHeader("content-type","text/javascript");return r.end(SHIM)}
 if(u.pathname=="/_sse"){const sid=u.searchParams.get("sid");r.writeHead(200,{"content-type":"text/event-stream","cache-control":"no-cache"});const s={data:{},emit:(e,d)=>r.write("data: "+JSON.stringify([e,d])+"\n\n")};socks.set(sid,s);q.on("close",()=>rooms.disconnect(s));return}
 if(u.pathname=="/_emit"){let b="";q.on("data",c=>b+=c);q.on("end",()=>{const s=socks.get(u.searchParams.get("sid"));try{rooms.handle(s,u.searchParams.get("ev"),JSON.parse(b||"{}"))}catch(e){console.error(e)}r.end("ok")});return}
 let f=path.join(PUB,u.pathname=="/"?"index.html":u.pathname);if(!f.startsWith(PUB)||!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader("content-type",MIME[path.extname(f)]||"application/octet-stream");fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const url="http://localhost:"+srv.address().port;const{chromium}=require(process.env.PW||"playwright");
 const br=await chromium.launch();const errs=[];const mkp=async n=>{const c=await br.newContext({viewport:{width:420,height:900}});const p=await c.newPage();p.on("pageerror",e=>errs.push(n+": "+e.message));p.on("console",m=>m.type()=="error"&&errs.push(n+" console: "+m.text()));await p.goto(url);await p.evaluate(n=>localStorage.name=n,n);await p.reload();return p};
 const A=await mkp("An"),B=await mkp("Binh");
 await A.click("text=TẠO PHÒNG");await A.waitForSelector(".code");const code=await A.textContent(".code");
 await B.fill("input[placeholder^='Mã phòng']",code);await B.click("text=THAM GIA PHÒNG");await B.waitForSelector("text=SẴN SÀNG");await B.click("text=SẴN SÀNG");
 await A.waitForSelector("text=BẮT ĐẦU");await A.click("text=BẮT ĐẦU");await A.waitForSelector("#board");await B.waitForSelector("#board");
 let turns=0;const pgs=[A,B];
 for(let i=0;i<400&&turns<40;i++){for(const p of pgs){
   const ov=await p.$("#ov");if(ov){const bs=await p.$$("#ov button:not([disabled])");await bs[bs.length-1].click();continue}
   const hl=await p.$$(".hl");if(hl.length){await hl[0].evaluate(e=>e.click());continue}
   const ch=await p.$$("#app > .c button:not([disabled])");const txt=ch.length?await Promise.all(ch.map(b=>b.textContent())):[];
   const pick=txt.findIndex(t=>/TUNG|Bốc 1/.test(t));if(pick>=0){await ch[pick].click();if(/TUNG/.test(txt[pick]))turns++;continue}
   if(txt.length&&!txt.some(t=>/TẠO|THAM/.test(t))){await ch[0].click()}}
  await A.waitForTimeout(60)}
 await A.screenshot({path:"/home/claude/e2e_A.png"});await B.screenshot({path:"/home/claude/e2e_B.png"});
 console.log("Lượt tung xúc xắc:",turns,"| lỗi trình duyệt:",errs.length?errs.slice(0,5):"không");await br.close();srv.close();process.exit(errs.length?1:0)});

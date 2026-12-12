// Quản lý phòng, người chơi, đồng bộ và lưu trạng thái. Không phụ thuộc socket.io (dễ kiểm thử).
const fs=require("fs"),path=require("path"),mkEngine=require("./engine");

const accounts=require("./accounts");
function create(opts={}){
const DATA=opts.dataDir||process.env.DATA_DIR||path.join(__dirname,"..","..","data"),rooms=new Map();
const randomCode=()=>Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.random()*24|0]).join("");
const newCode=()=>{let c;do c=Array.from({length:4},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.random()*24|0]).join("");while(rooms.has(c));return c};
const clean=n=>String(n||"").trim().slice(0,16)||"Người chơi";
const shuffle=a=>a.sort(()=>Math.random()-.5);
function mk(code){const r={code,players:[],host:null,started:false,at:Date.now()};r.eng=mkEngine({emit:(ev,d)=>r.players.forEach(p=>p.sock&&p.sock.emit(ev,d)),broadcast:()=>bcast(r)});rooms.set(code,r);return r}
const lobby=r=>({code:r.code,started:r.started,players:r.players.map(p=>({name:p.name,z:p.z,ready:p.ready||p.tok===r.host,online:!!p.sock,host:p.tok===r.host}))});
function bcast(r){r.at=Date.now();if(!r.started){r.players.forEach((p,i)=>p.sock&&p.sock.emit("lobby",{...lobby(r),me:i}));return}
const S=r.eng.S();for(const p of r.players){const q=S.p.find(x=>x.tok===p.tok);if(p.sock&&q)p.sock.emit("state",r.eng.view(q))}
if(!S.busy&&!S.p.some(q=>q.pending))save(r)}
function snapshot(r){return JSON.stringify({code:r.code,host:r.host,players:r.players.map(({tok,name,z})=>({tok,name,z})),S:r.eng.S()},(k,v)=>k=="pending"?undefined:v)}
function save(r){const js=snapshot(r);if(opts.onSave)try{opts.onSave(r.code,js)}catch(e){console.error("onSave",e.message)}if(opts.noDisk)return;try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(path.join(DATA,r.code+".json"),js)}catch(e){console.error("save",e.message)}}
function restore(o){const r=mk(o.code);r.host=o.host;r.players=o.players.map(p=>({...p,ready:true,sock:null}));r.started=true;r.eng.load(o.S);return r}
function sweep(){for(const [c,r] of rooms){const idle=Date.now()-r.at;if(r.started)for(const q of r.eng.S().p){const pl=r.players.find(x=>x.tok===q.tok);if(q.pending&&!(pl&&pl.sock)&&Date.now()-q.pending.t>12e4)r.eng.autoAnswer(q)}
if(idle>432e5&&!r.players.some(p=>p.sock)){rooms.delete(c);if(opts.onDelete)opts.onDelete(c);if(!opts.noDisk)try{fs.unlinkSync(path.join(DATA,c+".json"))}catch(e){}}}}
function boot(){if(!opts.noDisk)try{for(const f of fs.readdirSync(DATA)){if(!f.endsWith(".json"))continue;if(Date.now()-fs.statSync(path.join(DATA,f)).mtimeMs>864e5)continue;restore(JSON.parse(fs.readFileSync(path.join(DATA,f))))}}catch(e){}
setInterval(sweep,1e4).unref()}
function handle(sock,ev,d={}){const s=sock.data||(sock.data={});const fail=m=>sock.emit("err",m);
if(!s.hits||Date.now()-s.t>1e3){s.hits=0;s.t=Date.now()}if(++s.hits>30)return;
if(typeof d.tok!=="string"||d.tok.length>64)d.tok=s.tok;
if(ev=="register"||ev=="login"){if(s.auth&&Date.now()-s.auth<1500)return fail("Thử lại sau giây lát");s.auth=Date.now();accounts[ev](d.name,d.pass).then(r=>sock.emit("auth",r),e=>fail(typeof e=="string"?e:"Lỗi đăng nhập"));return}
if(ev=="create"){if(!d.tok)return;const r=mk(d.forceCode&&!rooms.has(d.forceCode)?d.forceCode:newCode());r.host=d.tok;r.players.push({tok:d.tok,name:clean(d.name),z:-1,ready:true,sock});s.code=r.code;s.tok=d.tok;return bcast(r)}
if(ev=="join"||ev=="rejoin"){if(!d.tok)return;const r=rooms.get(String(d.code||"").toUpperCase());if(!r)return ev=="rejoin"?sock.emit("gone"):fail("Không tìm thấy phòng");
let p=r.players.find(x=>x.tok===d.tok);if(!p){if(ev=="rejoin")return sock.emit("gone");if(r.started)return fail("Ván đã bắt đầu");if(r.players.length>=5)return fail("Phòng đã đủ 5 người");p={tok:d.tok,name:clean(d.name),z:-1,ready:false};r.players.push(p)}
if(p.sock&&p.sock!==sock){p.sock.data={};}p.sock=sock;s.code=r.code;s.tok=d.tok;return bcast(r)}
const r=rooms.get(s.code);if(!r)return fail("Chưa vào phòng");const p=r.players.find(x=>x.tok===s.tok);if(!p)return;
if(!r.started){
 if(ev=="setz"){const z=Math.trunc(+d.z);if(!(z>=-1&&z<24))return;if(z>=0&&r.players.some(x=>x!==p&&x.z===z))return fail("Thẻ này đã có người chọn");p.z=z;p.ready=false;return bcast(r)}
 if(ev=="ready"){p.ready=!p.ready;return bcast(r)}
 if(ev=="start"){if(p.tok!==r.host)return fail("Chỉ chủ phòng được bắt đầu");if(r.players.length<2)return fail("Cần ít nhất 2 người");if(r.players.some(x=>x.tok!==r.host&&!x.ready))return fail("Còn người chưa sẵn sàng");
  const taken=r.players.map(x=>x.z).filter(z=>z>=0),pool=shuffle([...Array(24).keys()].filter(k=>!taken.includes(k)));
  r.started=true;r.eng.newGame(r.players.map(x=>({tok:x.tok,n:x.name,z:x.z>=0?x.z:pool.pop()})));return bcast(r)}
 return}
const S=r.eng.S(),q=S.p.find(x=>x.tok===s.tok);if(!q)return;
const run=pr=>pr.catch(e=>{console.error(e);S.busy=false;S.actor=null;q.pending=null;fail("Lỗi xử lý luật, đã khôi phục lượt.");bcast(r)});
if(ev=="answer"){if(!r.eng.answer(q,d.id,d.i,d.node))fail("Lựa chọn không hợp lệ");return}
if(q.pending)return fail("Bạn đang có một lựa chọn chưa trả lời");
if(ev=="draw")return run(r.eng.doDraw(q,!!d.v));
if(ev=="roll")return run(r.eng.doRoll(q));
if(ev=="play"||ev=="playZ"){if(S.busy||S.over)return fail("Chờ hành động hiện tại kết thúc");const i=Math.trunc(+d.i);if(ev=="play"&&!(i>=0&&i<q.hand.length))return;return run(ev=="play"?r.eng.play(q,i):r.eng.playZ(q))}}
function disconnect(sock){const s=sock.data||{};const r=rooms.get(s.code);if(!r)return;const p=r.players.find(x=>x.tok===s.tok);if(p&&p.sock===sock){p.sock=null;if(!r.started&&p.tok!==r.host)r.players=r.players.filter(x=>x!==p);bcast(r)}}
return{handle,disconnect,boot,rooms,restore,sweep,randomCode}}
module.exports=Object.assign(create(),{create});

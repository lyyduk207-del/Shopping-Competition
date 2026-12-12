// Chạy từng thẻ (chức năng + cung hoàng đạo) trong nhiều tình huống ngẫu nhiên, trả lời mọi lựa chọn bằng bot, báo thẻ nào lỗi hoặc treo.
process.env.SLEEP_SCALE="0";
const mk=require("../server/lib/engine");const pick=a=>a[Math.random()*a.length|0];
function game(n=3){let E;const H={emit(){},broadcast(){const S=E.S();for(const p of S.p)if(p.pending){const pl=p.pending.payload,id=p.pending.id;setImmediate(()=>{if(!p.pending||p.pending.id!==id)return;if(pl.kind=="pick")E.answer(p,id,0,pick(pl.list));else{const ok=pl.opts.map((o,i)=>o[2]?-1:i).filter(i=>i>=0);E.answer(p,id,0===0?pick(ok):0)}})}}};
E=mk(H);E.newGame(Array.from({length:n},(_,i)=>({tok:"t"+i,n:"P"+i,z:i})));const S=E.S();const ids=Object.keys(E.N);
S.p.forEach(p=>{p.pos=pick(ids);p.cr=1+Math.random()*3|0;p.hand=Array.from({length:4},()=>S.deck.pop())});S.drew=true;return{E,S}}
const wait=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("treo >"+ms+"ms")),ms))]);
(async()=>{const bad=[];let runs=0;
const {E:E0}=game();const names=Object.keys(E0.FX),Z=Object.keys(E0.FZ).map(Number);
for(const name of names){const cid=E0.CARDS.findIndex(c=>c.n==name);for(let t=0;t<25;t++){const{E,S}=game(2+t%4);const p=S.p[0];p.hand[0]=cid;S.turn=0;if(t%5==1)p.sc=true;if(t%7==2)S.p[1].sc=true;try{await wait(E.play(p,0),3000);runs++}catch(e){bad.push([name,e.message]);break}}}
for(const z of Z){for(let t=0;t<25;t++){const{E,S}=game(2+t%4);const p=S.p[0];p.z=z;S.turn=0;if(t%5==1)p.sc=true;if(t%6==2)S.p[1].sc=true;S.last=S.p[0].hand[0];S.discard.push(S.last);try{await wait(E.playZ(p),3000);runs++}catch(e){bad.push(["Z"+z,e.message]);break}}}
console.log("Đã chạy",runs,"lần,",names.length,"thẻ chức năng,",Z.length,"thẻ cung hoàng đạo");console.log(bad.length?("LỖI: "+JSON.stringify(bad)):"Không có lỗi/treo");process.exit(bad.length?1:0)})();
process.on("unhandledRejection",e=>{console.error("UNHANDLED",e);process.exit(1)});

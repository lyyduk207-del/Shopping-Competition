// Luật chơi của ASTRO SHOP ADVENTURE (chạy trên máy chủ)
module.exports=function(H){

const SH=[["Tạp hóa",2],["Âm nhạc",1],["Làm đẹp",3],["Kẹo",1],["Thịt",1],["Tranh",1],["Rau củ",1],["Tiệm trà",3],["Lưu niệm",3],["Dược liệu",1],["Quần áo",2],["Nhà hàng",2],["Nails",3],["Kem",2],["Thể thao",3],["Giày",1],["Bánh",2],["Cắt tóc",1]];
const COL=["#e8573c","#2f7de1","#2da44e","#a05ad6","#e0a100"];
// id x y loại (S<n>=shop n, bus, bp=+1, bm=-1 ba lô, ch=-1 rương, nx=nổ shop, go3, stop, sch, skl, st, gate, tn, p)
const D=`A1 261 63 bus|A2 353 52 bp|A3 443 75 p|A4 527 71 S11|A5 614 90 bus|A6 691 76 S14|A7 775 86 bm|A8 853 87 bus|A9 933 87 nx|A10 1009 86 bp
B1 1005 163 sch|B2 1016 239 S15|B3 998 311 stop|B4 995 382 S16|B5 991 458 bm|B6 992 545 skl|B7 985 621 ch|B8 993 695 bus
C1 908 692 S2|C2 833 692 p|C3 758 697 bp|C4 674 694 sch|C5 601 703 go3|C6 518 701 S1|C7 421 703 nx|C8 337 704 S0|ST 230 720 st
D1 261 605 S0|D2 256 511 S6|D3 241 435 skl|D4 256 363 S8|D5 255 291 bp|D6 265 227 S13|D7 267 139 S12
E1 443 145 S12|E2 441 227 S13|E3 434 295 sch|E4 445 369 S8|E5 439 436 S7|E6 439 511 S6|E7 429 608 bp
G1 603 164 S11|G2 616 227 S10|G3 619 305 S9|GT 598 380 gate|G6 601 452 S7|G7 598 533 S5|G8 607 620 skl|TN 718 284 tn
F1 849 159 S14|F2 845 230 S14|F3 832 311 skl|F4 830 383 p|F5 829 457 S17|F6 815 523 S4|F7 814 608 S3`.split(/[\n|]/).map(l=>l.split(" "));
const E="A1-A2 A2-A3 A3-A4 A4-A5 A5-A6 A6-A7 A7-A8 A8-A9 A9-A10 A1-D7 D7-D6 D6-D5 D5-D4 D4-D3 D3-D2 D2-D1 D1-ST ST-C8 C8-C7 C7-C6 C6-C5 C5-C4 C4-C3 C3-C2 C2-C1 C1-B8 B8-B7 B7-B6 B6-B5 B5-B4 B4-B3 B3-B2 B2-B1 B1-A10 A3-E1 E1-E2 E2-E3 E3-E4 E4-E5 E5-E6 E6-E7 E7-C7 A5-G1 G1-G2 G2-G3 G3-GT GT-G6 G6-G7 G7-G8 G8-C5 G3-TN TN-F3 A8-F1 F1-F2 F2-F3 F3-F4 F4-F5 F5-F6 F6-F7 F7-C2".split(" ");
const N={},adj={};D.forEach(([id,x,y,t])=>{N[id]={x:x/11.7,y:y/8.28,t:t[0]=="S"?"s":t,s:t[0]=="S"?+t.slice(1):undefined};adj[id]=[]});E.forEach(e=>{const[a,b]=e.split("-");adj[a].push(b);adj[b].push(a)});
let S;const sleep=ms=>new Promise(r=>setTimeout(r,ms*(+process.env.SLEEP_SCALE>=0&&process.env.SLEEP_SCALE!==undefined&&process.env.SLEEP_SCALE!==""?+process.env.SLEEP_SCALE:1))),ids=()=>Object.keys(N);
const alive=()=>S.shops.map((s,i)=>s.dead?-1:i).filter(i=>i>=0);
const CARDS=`Đường cấm|A|Chỉ định một người chơi khác di chuyển theo hướng mình chỉ định
Đeo bám|T|Di chuyển tới ô kế bên một người chơi bất kì. Cấm dùng khi đang ở trường
Giày trượt patin|T|Di chuyển thêm 2 ô. Cấm dùng khi đang ở trường
Khai trừ|A|Huỷ bỏ một lá bài người chơi khác vừa sử dụng
Trà sữa lạc quan|A|Không bị ảnh hưởng bởi bất kì sự kiện nào trên bản đồ
Mega Sale|T|Lấy 1 thùng hàng tại 1 shop bất kì
Xúc xắc ma thuật 1|A|Ấn định con xúc xắc là số 1
Xúc xắc ma thuật 2|A|Ấn định con xúc xắc là số 2
Xúc xắc ma thuật 3|A|Ấn định con xúc xắc là số 3
Xúc xắc ma thuật 4|A|Ấn định con xúc xắc là số 4
Xúc xắc ma thuật 5|A|Ấn định con xúc xắc là số 5
Xúc xắc ma thuật 6|A|Ấn định con xúc xắc là số 6
Đạo chích|T|Rút một lá bài ngẫu nhiên từ người chơi khác và được dùng sau 1 lượt kể từ khi ăn trộm
Phép phù thuỷ|T|Đổi chỗ giữa hai người chơi bất kì trên bản đồ
Quà sinh nhật|T|Được lấy thêm 2 lá trang bị từ chồng bài
Vé máy bay|T|Di chuyển mới một shop bất kì. Cấm dùng khi đang ở trường và dùng trước khi di chuyển
Chú bé biết tuốt|T|Lật tẩy một lá bài trang bị đang ở chồng bài
Ca trực|A|Cấm một người chơi lấy thùng hàng tại 1 shop trong 1 lượt
Ăn miếng trả miếng|A|Người chơi sử dụng lá bài tấn công bạn sẽ bị hiệu ứng tương tự
Xúc xắc hoàn hảo|T|Biến số trên xúc xắc thành bất kì số nào bạn muốn
Tựu trường|A|Đưa tất cả người chơi vào trường học kể cả bạn
Bài kiểm tra A+|T|Đưa một người chơi TỐT NGHIỆP trường học, có thể dùng cho bạn
Kẻ trộm|T|Lấy một thùng hàng của người chơi khác
Tào Tháo đuổi|A|Làm một người chơi khác mất quyền di chuyển, bốc bài, dùng bài trong 1 lượt
Tết thiếu nhi|T|Tất cả người chơi bốc thêm một lá từ chồng bài
Lạnh thấu xương|A|Cấm một người chơi di chuyển dưới bất kì hình thức nào
Vé xe bus|T|Di chuyển mới trạm xe bus mà bạn muốn. Cấm dùng khi ở trường
Quá giang|A|Nhận kế một thùng hàng khi người khác lấy được shop từ 2 thùng hàng trở lên
Shark Tank|T|Các doanh nghiệp đầu tư xây lại các shop đã bị phá huỷ
Khoa học viễn tưởng|A|Phá huỷ một thiên thạch
Xếp hàng|T|Các người chơi xếp thành một hàng dọc theo hướng chỉ định
Tốc hành|T|Mỗi số trên con xúc xắc được nhân đôi giá trị
Gương phản đòn|A|Người sử dụng thẻ bài tấn công sẽ bị chính hiệu ứng của lá bài còn bạn không bị gì
Phượng hoàng tái sinh|A|Người chơi có thể hồi sinh vị trí nếu bị đá hoặc hồi sinh bất kì lá bài nào đã sử dụng
Gom đơn|A|Người chơi có thể chuyển 1 thùng hàng từ shop này sang shop khác
Hoán đổi thân phận|T|Đổi số thùng hàng với một người chơi bất kì
Sổ sinh tử|T|Đưa một người chơi về ô START
Kim bài miễn tử|A|Miễn nhiễm với mọi lá bài tấn công
Quà Giáng sinh|T|Được lấy thêm 3 lá trang bị từ chồng bài
Thiên sứ hộ mệnh|A|Bảo vệ thùng hàng khỏi trộm cướp
Quạt Ba Tiêu|T|Đẩy văng người chơi khác lên hoặc xuống 3 ô
Triệu hồi thiên thạch|T|Một thiên thạch rơi xuống ngay lập tức
Lưu ban|A|Sử dụng để một người chơi phải vào trường học lại
Học hỏi kĩ năng|T|Hoán đổi lá bài kĩ năng với một người chơi khác
Kiểm tra 1 tiết|A|Khiến một người chơi đang ở trong trường bị mất 1 lượt
Phá sản|T|Khiến một shop bất kì bị mất hết thùng hàng
Có hoạ cùng chia|A|Một người chơi được chỉ định phải chịu ảnh hưởng cùng bạn
Có phúc cùng hưởng|A|Nhận quyền lợi tương tự người được bạn chỉ định
Bài kiểm tra F-|T|Đưa một người vào trường học
Ham ăn|T|Di chuyển tới một shop đồ ăn bất kì
Sành mặc|T|Di chuyển tới một shop thời trang, phụ kiện bất kì
Tình bạn vĩnh cửu|T|Đi tới bên cạnh một người chơi khác
Đèn xanh|A|Được phép di chuyển khi bị cấm di chuyển
Khu cách ly|T|Người chơi khác không được đến gần bạn trong 3 ô
Mua 1 tặng 1|T|Được lấy 2 thùng hàng cùng một shop
Sao đỏ|T|Đưa một người khác vào trường học cùng bạn. Chỉ sử dụng khi đang ở trường
Lì xì|T|Mỗi người chơi được bốc ngẫu nhiên 1 lá bài đã sử dụng
Nhảy sào|A|Người chơi khác phải nhảy qua bạn mà không được đá. Không tính ô bạn đang đứng`.split("\n").map((l,i)=>{const[n,t,d]=l.split("|");return{id:i,n,t,d}});
const shuf=a=>a.sort(()=>Math.random()-.5);
async function draw(p){if(!S.deck.length){S.deck=shuf(S.discard);S.discard=[];if(S.deck.length)log("🔀 Xáo lại bài đã dùng thành chồng bốc.")}if(!S.deck.length){log("Hết bài để bốc.");return}await take(p,S.deck.pop())}
async function dropOne(p){if(!p.hand.length)return;const k=await choose(p.n+": bỏ 1 thẻ vào chồng rác:",p.hand.map((x,i)=>[CARDS[x].n,i]),p);S.discard.push(p.hand.splice(k,1)[0]);log(p.n+" bỏ 1 thẻ.")}
async function who(p,f){const o=S.p.filter(q=>q!==p&&(!f||f(q)));if(!o.length)return null;return o[await choose("Chọn người chơi:",o.map((q,i)=>[q.n,i]))]}
async function shopPick(f){const a=alive().filter(f||(()=>1));if(!a.length)return -1;return choose("Chọn shop:",a.map(i=>[SH[i][0]+" (x"+S.shops[i].left+")",i]))}
const FX={"Xúc xắc hoàn hảo":async()=>{S.force=await choose("Chọn số xúc xắc:",[1,2,3,4,5,6].map(k=>[k,k]));return 1},
"Tốc hành":async()=>{S.dbl=true;return 1},
"Quà sinh nhật":async p=>{await draw(p);await draw(p);return 1},
"Quà Giáng sinh":async p=>{for(let i=0;i<3;i++)await draw(p);return 1},
"Tết thiếu nhi":async()=>{for(const q of S.p)await draw(q);return 1},
"Lì xì":async()=>{for(const q of S.p){if(!S.discard.length)break;await take(q,S.discard.splice(Math.random()*S.discard.length|0,1)[0])}return 1},
"Mega Sale":async p=>{const i=await shopPick(i=>S.shops[i].left>0);if(i<0)return 0;S.shops[i].left--;p.cr++;log(p.n+" lấy 1 thùng ở "+SH[i][0]);return 1},
"Mua 1 tặng 1":async p=>{const i=await shopPick(i=>S.shops[i].left>0);if(i<0)return 0;const n=Math.min(2,S.shops[i].left);S.shops[i].left-=n;p.cr+=n;log(p.n+" lấy "+n+" thùng ở "+SH[i][0]);return 1},
"Phá sản":async()=>{const i=await shopPick(i=>S.shops[i].left>0);if(i<0)return 0;S.shops[i].left=0;log("💸 "+SH[i][0]+" mất hết thùng hàng.");return 1},
"Kẻ trộm":async p=>{const t=await who(p,q=>q.cr>0);if(!t)return 0;t.cr--;p.cr++;log(p.n+" lấy 1 thùng của "+t.n);return 1},
"Sổ sinh tử":async p=>{const t=await who(p);if(!t)return 0;t.pos="ST";log(t.n+" bị đưa về START.");return 1},
"Triệu hồi thiên thạch":async()=>{meteor();return 1},
"Chú bé biết tuốt":async()=>{const c=S.deck[S.deck.length-1];log(c===undefined?"Chồng bài trống.":"Lá trên cùng chồng bài: "+CARDS[c].n);return 1}};
for(let k=1;k<=6;k++)FX["Xúc xắc ma thuật "+k]=async()=>{S.force=k;return 1};
const SIGNS=["Ma Kết","Bảo Bình","Cự Giải","Sư Tử","Song Tử","Song Ngư","Kim Ngưu","Nhân Mã","Bạch Dương","Xử Nữ","Thiên Bình","Thiên Yết"];
const zn=z=>SIGNS[z>>1]+(z&1?" (Nữ)":" (Nam)");
async function take(p,c){if(p.hand.length>=7){const k=await choose(p.n+": đã đủ 7 thẻ chức năng, bỏ 1 thẻ cũ:",p.hand.map((x,i)=>[CARDS[x].n,i]),p);S.discard.push(p.hand.splice(k,1)[0])}p.hand.push(c);log(p.n+" nhận 1 thẻ.");await ov(p,IMG.c[c],"Bạn nhận: "+CARDS[c].n+" ("+CARDS[c].t+")")}
async function play(p,i){S.actor=p;try{return await play0(p,i)}finally{S.actor=null}}
async function play0(p,i){if(p.nc){log(p.n+" đang bị cấm dùng bài.");return}const c=CARDS[p.hand[i]],f=FX[c.n];const use=c.t=="A"?"Thẻ A: dùng bất cứ lúc nào khi đủ điều kiện.":"Thẻ T: chỉ dùng trong lượt của bạn.";if(!(await ov(p,IMG.c[c.id],c.n+" — "+use+(f?"":REACT.includes(c.n)?" ✅ Thẻ phản ứng: game tự hỏi bạn khi đủ điều kiện.":" ⚠️ Chưa lập trình hiệu ứng."),[["Dùng",1,!f||S.busy||(c.t=="T"&&(p!==S.p[S.turn]||!S.drew))],["Hủy",0]])))return;if(S.busy||(c.t=="T"&&(p!==S.p[S.turn]||!S.drew))){log("Không dùng được lúc này.");return}if(p.lk&&p.lk[c.id]>S.tc){log("Lá bài vừa rút trộm, phải chờ 1 lượt mới dùng được.");return}S.busy=true;render();p.hand.splice(i,1);if(await cancelled(p,c)){S.discard.push(c.id);S.busy=false;render();return}const ok=await f(p);S.busy=false;if(ok){S.discard.push(c.id);S.last=c.id;log("🎴 "+p.n+" dùng "+c.n);flash(IMG.c[c.id],p.n+" dùng "+c.n)}else p.hand.splice(i,0,c.id);render()}
const FZ={4:p=>FX["Mega Sale"](p),5:()=>FX["Xúc xắc hoàn hảo"](),17:async p=>{const t=await who(p,q=>q.hand.length);if(!t)return 0;S.discard.push(t.hand.splice(Math.random()*t.hand.length|0,1)[0]);log(t.n+" bị huỷ 1 lá bài.");return 1},23:async()=>{for(const q of S.p)await dropOne(q);return 1}};
async function playZ(p){S.actor=p;try{return await playZ0(p)}finally{S.actor=null}}
async function playZ0(p){const z=p.z,f=FZ[z];if(!(await ov(p,IMG.z[z],zn(z)+(p.zu?" — ĐÃ DÙNG (hồi ở ô KỸ NĂNG)":"")+(f?"":" ⚠️ Chưa lập trình hiệu ứng."),[["Dùng",1,!f||p.zu||S.busy||(!ZANY.includes(z)&&(p!==S.p[S.turn]||!S.drew))],["Hủy",0]])))return;if(S.busy||p.zu||(!ZANY.includes(z)&&(p!==S.p[S.turn]||!S.drew))){log("Không dùng được lúc này.");return}S.busy=true;render();const ok=await f(p);S.busy=false;if(ok){p.zu=true;log("✨ "+p.n+" dùng "+zn(z));flash(IMG.z[z],p.n+" dùng kỹ năng")}render()}
const FOOD=[0,3,4,6,7,11,13,16],FASH=[2,10,12,15];
async function warpShop(p,f){if(p.fz){log("Đang bị cấm di chuyển.");return 0}if(p.sc){log(p.n+" đang ở trường, không dùng được.");return 0}const i=await shopPick(f?(i=>f.includes(i)):null);if(i<0){log("Không có shop phù hợp.");return 0}const ts=ids().filter(k=>N[k].s===i);p.pos=ts.length>1?await pick(ts,"Chọn ô của shop "+SH[i][0]+":"):ts[0];log(p.n+" di chuyển tới "+SH[i][0]);render();await land(p);return 1}
async function warpBus(p,w){if(w.fz){log("Đang bị cấm di chuyển.");return 0}if(p.sc||w.sc&&w!==p){log("Không dùng được khi đang ở trường.");return 0}const b=ids().filter(k=>N[k].t=="bus"&&k!=w.pos);w.pos=await pick(b,"Chọn trạm xe bus cho "+w.n+":");log(w.n+" di chuyển tới trạm xe bus.");render();return 1}
async function nextTo(p,noSch){if(p.fz){log("Đang bị cấm di chuyển.");return 0}if(noSch&&p.sc){log(p.n+" đang ở trường, không dùng được.");return 0}const t=await who(p);if(!t)return 0;p.pos=await pick(adj[t.pos],"Chọn ô kế bên "+t.n+":");log(p.n+" di chuyển tới cạnh "+t.n);render();await land(p);return 1}
Object.assign(FX,{"Giày trượt patin":async p=>{if(p.fz){log("Đang bị cấm di chuyển.");return 0}if(p.sc){log(p.n+" đang ở trường, không dùng được.");return 0}log(p.n+" đi thêm 2 ô.");await moveBy(p,2);await land(p);return 1},
"Vé máy bay":p=>warpShop(p),"Ham ăn":p=>warpShop(p,FOOD),"Sành mặc":p=>warpShop(p,FASH),"Vé xe bus":p=>warpBus(p,p),
"Đeo bám":p=>nextTo(p,true),"Tình bạn vĩnh cửu":p=>nextTo(p,false)});
FZ[14]=p=>warpShop(p);FZ[16]=async p=>warpBus(p,S.p[await choose("Dùng cho ai?",S.p.map((q,i)=>[q.n,i]))]);
const ZANY=[3,6,8,9,10,11,17,18,22],SCH=["B1","E3","C4"];
async function guard(p,t,thief){const D=[["Kim bài miễn tử","x"],["Thiên sứ hộ mệnh","x",1],["Gương phản đòn","r"],["Ăn miếng trả miếng","b"]];
for(const [n,m,th] of D){if(th&&!thief)continue;const i=t.hand.findIndex(c=>CARDS[c].n==n);if(i<0)continue;const cid=t.hand[i];if(await ov(t,IMG.c[cid],t.n+" bị "+p.n+" tấn công. Dùng "+n+"?",[["Dùng",1],["Không",0]])){t.hand.splice(i,1);S.discard.push(cid);log("🛡️ "+t.n+" dùng "+n+".");return m=="x"?true:m}}
if(t.z===6&&!t.zu&&await ov(t,IMG.z[6],t.n+": dùng Sư Tử (Nam) để miễn nhiễm?",[["Dùng",1],["Không",0]])){t.zu=true;log("🛡️ "+t.n+" dùng Sư Tử miễn nhiễm.");return true}return false}
async function hit(p,f,thief,fn){const t=await who(p,f);if(!t)return 0;const g=await guard(p,t,thief);if(g===true)return 1;if(g=="r"){await fn(p,t);return 1}if(g=="b"){await fn(t,p);await fn(p,t);return 1}await fn(t,p);await woe(t,p,fn);return 1}
async function toSchool(t){t.sc=true;t.pos=await pick(SCH,"Chọn ô trường cho "+t.n+":");render()}
const toSch=p=>hit(p,q=>!q.sc,false,async t=>{await toSchool(t);log(t.n+" bị đưa vào trường.")});
Object.assign(FX,{"Kẻ trộm":p=>hit(p,q=>q.cr>0,true,async t=>{t.cr--;p.cr++;log(p.n+" lấy 1 thùng của "+t.n)}),
"Sổ sinh tử":p=>hit(p,null,false,async t=>{t.pos="ST";log(t.n+" bị đưa về START.")}),
"Bài kiểm tra F-":toSch,"Lưu ban":toSch,
"Sao đỏ":async p=>{if(!p.sc){log("Chỉ dùng khi đang ở trường.");return 0}return hit(p,q=>!q.sc,false,async t=>{t.sc=true;t.pos=p.pos;log(t.n+" vào trường cùng "+p.n)})},
"Bài kiểm tra A+":async p=>{const o=S.p.filter(q=>q.sc);if(!o.length){log("Không ai đang ở trường.");return 0}const t=o[await choose("Cho ai tốt nghiệp?",o.map((q,i)=>[q.n,i]))];t.sc=false;t.pos="TN";log(t.n+" TỐT NGHIỆP!");return 1},
"Kiểm tra 1 tiết":p=>hit(p,q=>q.sc,false,async t=>{t.sk=true;log(t.n+" mất 1 lượt trong trường.")}),
"Tào Tháo đuổi":p=>hit(p,null,false,async t=>{t.tt=true;log(t.n+" bị Tào Tháo đuổi: mất 1 lượt.")}),
"Lạnh thấu xương":p=>hit(p,null,false,async t=>{t.fz=true;log(t.n+" bị đóng băng: không di chuyển 1 lượt.")}),
"Ca trực":async p=>{const t=await who(p);if(!t)return 0;const i=await shopPick();if(i<0)return 0;if(await guard(p,t,false))return 1;t.cb=i;log(t.n+" không được lấy thùng ở "+SH[i][0]+" trong 1 lượt.");return 1},
"Đèn xanh":async p=>{if(!p.fz){log("Bạn đang không bị cấm di chuyển.");return 0}p.fz=false;log(p.n+" dùng Đèn xanh, được di chuyển.");return 1}});
FZ[10]=async p=>{const t=S.p[await choose("Cấm ai di chuyển?",S.p.map((q,i)=>[q.n,i]))];if(t!==p&&await guard(p,t,false))return 1;t.fz=true;log(t.n+" không thể di chuyển 1 lượt.");return 1};
FZ[18]=p=>hit(p,null,false,async t=>{t.nc=true;log(t.n+" bị cấm dùng bài 1 lượt.")});
FZ[17]=p=>hit(p,q=>q.hand.length,false,async t=>{S.discard.push(t.hand.splice(Math.random()*t.hand.length|0,1)[0]);log(t.n+" bị huỷ 1 lá bài.")});
FZ[7]=p=>hit(p,q=>q.cr>0,true,async t=>{t.cr--;if(!(await choose("Thùng hàng trả cho:",[["Tôi",0],["Một shop",1]]))){p.cr++;log(t.n+" trả 1 thùng cho "+p.n)}else{const i=await shopPick();if(i>=0){S.shops[i].left++;log(t.n+" trả 1 thùng về "+SH[i][0])}else p.cr++}});
FZ[12]=async p=>{if(!S.discard.length){log("Bài rác trống.");return 0}for(let i=0;i<2&&S.discard.length;i++){const k=await choose("Lấy lại lá nào?",S.discard.map((c,j)=>[CARDS[c].n,j]));await take(p,S.discard.splice(k,1)[0])}return 1};
async function ask(q,id,txt,z){return ov(q,z?IMG.z[id]:IMG.c[id],q.n+": "+txt,[["Dùng",1],["Không",0]])}
async function cancelled(p,c){if(c.n=="Khai trừ")return false;for(const q of S.p){if(q===p)continue;const i=q.hand.findIndex(x=>CARDS[x].n=="Khai trừ");if(i>=0&&await ask(q,q.hand[i],p.n+" vừa dùng "+c.n+". Dùng Khai trừ để huỷ?")){S.discard.push(q.hand.splice(i,1)[0]);log("🚫 "+q.n+" dùng Khai trừ: huỷ "+c.n+" của "+p.n);return true}}return false}
async function phoenix(t){const i=t.hand.findIndex(x=>CARDS[x].n=="Phượng hoàng tái sinh");if(i>=0&&await ask(t,t.hand[i],"bị đá khỏi vị trí. Dùng Phượng hoàng tái sinh để giữ nguyên vị trí?")){S.discard.push(t.hand.splice(i,1)[0]);log("🔥 "+t.n+" tái sinh, giữ nguyên vị trí.");return true}return false}
async function hitch(p,si){const s=S.shops[si];for(const q of S.p){if(q===p||s.left<1)continue;const i=q.hand.findIndex(x=>CARDS[x].n=="Quá giang");if(i>=0&&await ask(q,q.hand[i],p.n+" lấy thùng ở shop từ 2 thùng. Dùng Quá giang để nhận kế 1 thùng?")){S.discard.push(q.hand.splice(i,1)[0]);s.left--;q.cr++;log("🚌 "+q.n+" quá giang, nhận 1 thùng ở "+SH[si][0])}else if(q.z===11&&!q.zu&&await ask(q,11,"Dùng Song Ngư (Nữ) để nhận 1 thùng?",1)){q.zu=true;s.left--;q.cr++;log("✨ "+q.n+" (Song Ngư) nhận 1 thùng ở "+SH[si][0])}}}
Object.assign(FX,{"Kẻ trộm":p=>hit(p,q=>q.cr>0,true,async(t,a)=>{t.cr--;a.cr++;log(a.n+" lấy 1 thùng của "+t.n)}),
"Sổ sinh tử":p=>hit(p,null,false,async t=>{if(await phoenix(t))return;t.pos="ST";log(t.n+" bị đưa về START.")}),
"Phượng hoàng tái sinh":async p=>{if(!S.discard.length){log("Bài rác trống.");return 0}const k=await choose("Hồi sinh lá nào?",S.discard.map((c,j)=>[CARDS[c].n,j]));await take(p,S.discard.splice(k,1)[0]);return 1},
"Gom đơn":async p=>{const a=await shopPick(i=>S.shops[i].left>0);if(a<0)return 0;const b=await choose("Chuyển 1 thùng sang shop:",alive().filter(i=>i!=a).map(i=>[SH[i][0],i]));if(b==null)return 0;S.shops[a].left--;S.shops[b].left++;log("📦 Chuyển 1 thùng từ "+SH[a][0]+" sang "+SH[b][0]);return 1},
"Hoán đổi thân phận":p=>hit(p,null,false,async t=>{[p.cr,t.cr]=[t.cr,p.cr];log(p.n+" đổi số thùng hàng với "+t.n)}),
"Học hỏi kĩ năng":p=>hit(p,null,false,async t=>{[p.z,t.z]=[t.z,p.z];[p.zu,t.zu]=[t.zu,p.zu];log(p.n+" hoán đổi thẻ cung hoàng đạo với "+t.n)}),
"Phép phù thuỷ":async p=>{if(S.p.length<2)return 0;const a=await choose("Đổi chỗ người thứ nhất:",S.p.map((q,i)=>[q.n,i]));const b=await choose("Đổi chỗ với:",S.p.map((q,i)=>[q.n,i]).filter(x=>x[1]!=a));[S.p[a].pos,S.p[b].pos]=[S.p[b].pos,S.p[a].pos];log("🧙 "+S.p[a].n+" và "+S.p[b].n+" đổi chỗ.");return 1}});
const REACT=["Có hoạ cùng chia","Có phúc cùng hưởng","Khai trừ","Gương phản đòn","Ăn miếng trả miếng","Kim bài miễn tử","Thiên sứ hộ mệnh","Quá giang","Khoa học viễn tưởng","Trà sữa lạc quan"];
async function immune(p,w){if(p.imm){log("🌊 "+p.n+" không chịu ảnh hưởng sự kiện bản đồ.");return true}const i=p.hand.findIndex(x=>CARDS[x].n=="Trà sữa lạc quan");if(i>=0&&await ask(p,p.hand[i],"gặp sự kiện bản đồ ("+w+"). Dùng Trà sữa lạc quan để không bị ảnh hưởng?")){S.discard.push(p.hand.splice(i,1)[0]);log("🧋 "+p.n+" dùng Trà sữa lạc quan, không bị ảnh hưởng.");return true}return false}
Object.assign(FX,{"Shark Tank":async()=>{const d=S.shops.map((s,i)=>s.dead?i:-1).filter(i=>i>=0);if(!d.length){log("Không có shop nào bị phá huỷ.");return 0}d.forEach(i=>{S.shops[i].dead=false;S.shops[i].left=SH[i][1]});log("🏗️ Shark Tank xây lại: "+d.map(i=>SH[i][0]).join(", "));return 1},
"Tựu trường":async p=>{const k=await pick(SCH,"Chọn 1 trường cho tất cả:");for(const q of S.p){if(q!==p&&await guard(p,q,false))continue;q.sc=true;q.pos=k}log("🏫 Tựu trường: mọi người vào trường.");render();return 1},
"Triệu hồi thiên thạch":async()=>{await meteor();return 1}});
function dist(a,b){const q=[[a,0]],seen=new Set([a]);while(q.length){const[n,k]=q.shift();if(n==b)return k;for(const m of adj[n])if(!seen.has(m)){seen.add(m);q.push([m,k+1])}}return 99}
async function moveBy(p,d,by){const jmp=m=>S.p.some(q=>q!==p&&q.js&&q.pos===m);let res={};(function go(n,path,k){if(k==d&&!jmp(n)){if(!res[n])res[n]=path;return}for(const m of adj[n])if(!path.includes(m))go(m,[...path,m],jmp(m)?k:k+1)})(p.pos,[p.pos],0);
const ok=Object.keys(res).filter(k=>!S.p.some(q=>q!==p&&q.qz&&dist(q.pos,k)<=3));if(ok.length){const r2={};ok.forEach(k=>r2[k]=res[k]);res=r2}
const who=by||S.p.find(q=>q.tok===p.dirBy);p.dirBy=null;const k=await pick(Object.keys(res),"Chọn ô đích ("+d+" bước):",who||undefined);p.last=res[k];for(const m of res[k].slice(1)){p.pos=m;render();await sleep(220)}}
async function boom(i,why){const s=S.shops[i];if(s.dead)return;s.dead=true;s.left=0;log("💥 "+why+": "+SH[i][0]+" bị phá hủy!");H.emit("shake",{});
for(const p of S.p){if(N[p.pos].s===i&&!(await immune(p,"shop nổ"))){p.pos="ST";p.cr=0;log(p.n+" đứng ở shop nổ → về START, mất hết thùng.");await shareWoe(p,async u=>{if(!(await immune(u,"shop nổ"))){u.pos="ST";u.cr=0;log(u.n+" cũng về START, mất hết thùng (Có hoạ cùng chia).")}})}}}
async function meteor(){if(!S.md.length){log("Hết chồng thiên thạch: tranh nhau số thùng còn lại.");return}const i=S.md.pop();log("☄️ Lật thẻ thiên thạch: "+SH[i][0]);flash(IMG.m[i],"Thiên thạch: "+SH[i][0]);await sleep(1900);for(const q of S.p){const k=q.hand.findIndex(x=>CARDS[x].n=="Khoa học viễn tưởng");if(k>=0&&await ask(q,q.hand[k],"Thiên thạch "+SH[i][0]+" sắp rơi. Dùng Khoa học viễn tưởng để phá huỷ nó?")){S.discard.push(q.hand.splice(k,1)[0]);log("🔭 "+q.n+" phá huỷ thiên thạch! "+SH[i][0]+" an toàn.");return}}await boom(i,"Thiên thạch")}
async function land(p){const n=N[p.pos];
if(n.t=="s"){const s=S.shops[n.s];if(p.cb===n.s){log(p.n+" bị cấm lấy hàng ở "+SH[n.s][0]);return}if(!s.dead&&s.left>0){const had=s.left;s.left--;p.cr++;log(p.n+" lấy 1 thùng ở "+SH[n.s][0]);if(had>=2)await hitch(p,n.s);await bless(p,n.s);await charity(p)}else log(p.n+" không lấy được hàng ở "+SH[n.s][0]);return}
switch(n.t){
case"sch":if(await immune(p,"ô TRƯỜNG HỌC"))break;p.sc=true;log(p.n+" vào trường, cần tung 6 để ra.");await shareWoe(p,async u=>{if(await immune(u,"ô TRƯỜNG HỌC"))return;u.sc=true;u.pos=p.pos;log(u.n+" vào trường cùng "+p.n)});break;
case"bp":await draw(p);break;
case"bm":if(!(await immune(p,"ô -1 thẻ"))){await dropOne(p);await shareWoe(p,async u=>{if(!(await immune(u,"ô -1 thẻ")))await dropOne(u)})}break;
case"stop":if(await immune(p,"ô STOP"))break;p.sk=true;log(p.n+" bị STOP 1 lượt.");await shareWoe(p,async u=>{if(!(await immune(u,"ô STOP"))){u.sk=true;log(u.n+" bị STOP 1 lượt.")}});break;
case"go3":log(p.n+" đi thêm 3 ô.");await moveBy(p,3);return land(p);
case"nx":{const a=alive();if(a.length)await boom(a[Math.random()*a.length|0],"Nổ shop")}break;
case"bus":{const b=ids().filter(k=>N[k].t=="bus"&&k!=p.pos);p.pos=await pick(b,"Chọn trạm xe bus:");log(p.n+" đi xe bus.");render();break}
case"ch":if(p.cr>0&&!(await immune(p,"ô -1 thùng"))){const a=alive();if(a.length){const i=await choose("Trả 1 thùng về shop nào?",a.map(i=>[SH[i][0],i]));p.cr--;S.shops[i].left++;log(p.n+" trả 1 thùng về "+SH[i][0]);await shareWoe(p,async u=>{if(u.cr>0&&!(await immune(u,"ô -1 thùng"))){const j=await choose("Trả 1 thùng của "+u.n+" về shop nào?",alive().map(k=>[SH[k][0],k]),p);u.cr--;S.shops[j].left++;log(u.n+" trả 1 thùng về "+SH[j][0])}})}}break;
case"skl":if(p.zu){p.zu=false;log("✨ "+p.n+" hồi kỹ năng cung hoàng đạo.")}else log(p.n+" vào ô KỸ NĂNG (kỹ năng chưa dùng).");break;
case"tn":log(p.n+" đứng ở ô TỐT NGHIỆP.");break;
default:}}
async function end(){if(S.shops.reduce((a,s)=>a+s.left,0)==0)return win();S.turn=(S.turn+1)%S.p.length;S.tc=(S.tc||0)+1;S.p[S.turn].qz=false;S.p[S.turn].js=false;if(S.turn==0){S.round++;await meteor();if(S.shops.reduce((a,s)=>a+s.left,0)==0)return win()}
if(S.over)return;const q=S.p[S.turn];if(q.sk||q.tt){q.sk=q.tt=false;log(q.n+" bị mất lượt.");return end()}S.busy=false;S.drew=false;S.show=false;S.view=null;render()}

const IMG={c:new Proxy({},{get:(_,k)=>"c"+k}),m:new Proxy({},{get:(_,k)=>"m"+k}),z:new Proxy({},{get:(_,k)=>"z"+k})};
function actor(){return S.actor||S.p[S.turn]}
function sendPrompt(p,payload){return new Promise(res=>{p.pending={id:++S.pid,payload,res,t:Date.now()};render()})}
function choose(q,o,who){return sendPrompt(who||actor(),{kind:"choose",q,opts:o})}
function pick(list,msg,who){return sendPrompt(who||actor(),{kind:"pick",q:msg,list})}
function ov(who,src,cap,opts){return sendPrompt(who,{kind:"ov",src,cap,opts:opts||[["OK",1]]})}
function flash(src,cap){H.emit("flash",{src,cap})}
function log(m){S.logs.push(m);if(S.logs.length>80)S.logs.shift();render()}
let dirty=0;function render(){if(dirty)return;dirty=setTimeout(()=>{dirty=0;H.broadcast()},30)}
function answer(p,id,i,node){const pd=p.pending;if(!pd||pd.id!==id)return false;const pl=pd.payload;let v;if(pl.kind=="pick"){if(!pl.list.includes(node))return false;v=node}else{const o=pl.opts[i];if(!o||o[2])return false;v=o[1]}p.pending=null;render();pd.res(v);return true}
function autoAnswer(p){const pd=p.pending;if(!pd)return;const pl=pd.payload;if(pl.kind=="pick")answer(p,pd.id,0,pl.list[0]);else if(pl.kind=="ov")answer(p,pd.id,pl.opts.length-1);else answer(p,pd.id,0)}
function win(){S.over=true;const m=Math.max(...S.p.map(p=>p.cr)),w=S.p.filter(p=>p.cr==m).map(p=>p.n);S.winners={names:w,crates:m};log("🏆 Kết thúc! "+(w.length>1?"Đồng hạng: ":"Thắng: ")+w.join(", ")+" ("+m+" thùng)");render()}
function newGame(list){const o=shuf(list.map(x=>({tok:x.tok,n:x.n,z:x.z,zu:false,pos:"ST",cr:0,sc:false,sk:false,hand:[]})));
S={p:o,shops:SH.map(s=>({left:s[1],dead:false})),turn:0,round:1,busy:false,over:false,drew:false,md:shuf([...SH.keys()]),deck:shuf([...CARDS.keys()]),discard:[],force:null,dbl:false,logs:[],pid:0,actor:null,winners:null,tc:0,last:null,roll2:false};
S.p.forEach(p=>{for(let i=0;i<7;i++)p.hand.push(S.deck.pop())});log("Bắt đầu! Thứ tự lượt: "+S.p.map(p=>p.n).join(" → ")+". Hết thùng hàng trên bản đồ thì ván kết thúc.");return S}
async function doDraw(p,v){if(S.over||S.busy||S.drew||S.p[S.turn]!==p)return;S.busy=true;render();if(v)await draw(p);S.busy=false;S.drew=true;render()}
async function rollMove(p){let d=S.force||1+Math.random()*6|0;if(S.dbl)d*=2;if(S.force||S.dbl)log("🎴 Hiệu ứng thẻ: xúc xắc = "+d);S.force=null;S.dbl=false;H.emit("dice",{d,n:p.n});await sleep(600);log(p.n+" tung được "+d);
if(p.sc){if(d==6){p.sc=false;p.pos="TN";log(p.n+" ra khỏi trường, tới ô TỐT NGHIỆP!")}else log(p.n+" vẫn ở trong trường.");return false}
if(p.fz){log(p.n+" đang bị đóng băng, không di chuyển được.");p.fz=false;return false}
await moveBy(p,d);await land(p);return true}
async function doRoll(p){if(S.over||S.busy||!S.drew||S.p[S.turn]!==p)return;S.busy=true;render();const m=await rollMove(p);if(m&&S.roll2&&!p.sc){S.roll2=false;log("🎲 "+p.n+" gieo xúc xắc lần 2!");await rollMove(p)}S.roll2=false;p.cb=null;p.nc=false;p.imm=false;render();end()}
function view(me){const pd=me.pending;return{me:S.p.indexOf(me),turn:S.turn,round:S.round,over:S.over,busy:S.busy,drew:S.drew,shops:S.shops,md:S.md.length,deck:S.deck.length,discard:S.discard,logs:S.logs.slice(-40),winners:S.winners,
players:S.p.map(q=>({n:q.n,pos:q.pos,cr:q.cr,sc:q.sc,sk:q.sk,fz:q.fz,nc:q.nc,hc:q.hand.length,z:q.z,zu:q.zu})),hand:me.hand,pending:pd?{id:pd.id,...pd.payload}:null}}
async function shareWoe(p,apply){const i=p.hand.findIndex(x=>CARDS[x].n=="Có hoạ cùng chia");if(i<0||S.p.length<2)return;if(!(await ask(p,p.hand[i],"vừa chịu sự kiện bản đồ. Dùng Có hoạ cùng chia để một người khác chịu cùng ảnh hưởng?")))return;const o=S.p.filter(x=>x!==p);const j=await choose("Chia hoạ cho ai?",o.map((x,k)=>[x.n,k]),p);S.discard.push(p.hand.splice(i,1)[0]);const u=o[j];log("💔 "+p.n+" dùng Có hoạ cùng chia: "+u.n+" chịu cùng sự kiện.");await apply(u)}
async function landFor(t){const o=S.actor;S.actor=t;try{await land(t)}finally{S.actor=o}}
async function stealRandom(p,t,lock){if(!t.hand.length)return;const c=t.hand.splice(Math.random()*t.hand.length|0,1)[0];await take(p,c);if(lock){p.lk=p.lk||{};p.lk[c]=S.tc+S.p.length}log(p.n+" rút 1 lá bài từ "+t.n)}
async function woe(t,a,fn){const i=t.hand.findIndex(x=>CARDS[x].n=="Có hoạ cùng chia");if(i<0)return;if(!(await ask(t,t.hand[i],"vừa bị tấn công. Dùng Có hoạ cùng chia để một người khác chịu cùng hiệu ứng?")))return;const o=S.p.filter(x=>x!==t);const j=await choose("Chia hoạ cho ai?",o.map((x,k)=>[x.n,k]),t);S.discard.push(t.hand.splice(i,1)[0]);log("💔 "+t.n+" dùng Có hoạ cùng chia: "+o[j].n+" chịu cùng hiệu ứng.");await fn(o[j],a)}
async function bless(p,si){const s=S.shops[si];for(const q of S.p){if(q===p||s.left<1)continue;const i=q.hand.findIndex(x=>CARDS[x].n=="Có phúc cùng hưởng");if(i>=0&&await ask(q,q.hand[i],p.n+" vừa lấy 1 thùng ở "+SH[si][0]+". Dùng Có phúc cùng hưởng để nhận quyền lợi tương tự?")){S.discard.push(q.hand.splice(i,1)[0]);s.left--;q.cr++;log("🍀 "+q.n+" cùng hưởng, nhận 1 thùng ở "+SH[si][0])}}}
async function charity(p){for(const q of S.p){if(q===p||p.cr<1)continue;if(q.z===22&&!q.zu&&await ask(q,22,p.n+" vừa cướp được thùng hàng. Dùng Thiên Yết (Nam) để huỷ 1 thùng làm từ thiện?",1)){q.zu=true;p.cr--;log("🕊️ "+q.n+" huỷ 1 thùng của "+p.n+" để làm từ thiện.")}}}
Object.assign(FX,{"Đường cấm":p=>hit(p,null,false,async(t,a)=>{t.dirBy=a.tok;log(a.n+" sẽ chỉ định hướng đi của "+t.n+" ở lần di chuyển kế tiếp.")}),
"Đạo chích":p=>hit(p,q=>q.hand.length,false,async(t,a)=>{await stealRandom(a,t,true)}),
"Quạt Ba Tiêu":async p=>{const t=await who(p);if(!t)return 0;if(await guard(p,t,false))return 1;if(await phoenix(t))return 1;await moveBy(t,3,p);log(t.n+" bị đẩy văng 3 ô (không kích hoạt ô).");return 1},
"Xếp hàng":async p=>{let cur=await pick(ids(),"Chọn ô đầu hàng:");const path=[cur];for(let i=1;i<S.p.length;i++){const nb=adj[cur].filter(x=>!path.includes(x));if(!nb.length)break;cur=await pick(nb,"Chọn hướng xếp hàng:");path.push(cur)}const k=S.p.indexOf(p);S.p.map((q,i)=>S.p[(k+i)%S.p.length]).forEach((q,i)=>{q.pos=path[Math.min(i,path.length-1)]});log("🧍 Mọi người xếp thành một hàng.");return 1},
"Khu cách ly":async p=>{p.qz=true;log("🚧 "+p.n+" dựng Khu cách ly: người khác không được đến gần trong 3 ô.");return 1},
"Nhảy sào":async p=>{p.js=true;log("🏃 "+p.n+" dùng Nhảy sào: người khác nhảy qua, không dừng trên ô của bạn.");return 1}});
FZ[0]=async p=>{const o=S.p.filter(q=>q.sc);if(!o.length){log("Không ai đang ở trường.");return 0}const t=o[await choose("Cho ai tốt nghiệp?",o.map((q,i)=>[q.n,i]))];t.sc=false;t.pos=await pick(ids().filter(k=>N[k].t=="bus"),"Chọn trạm xe bus cho "+t.n+":");log("🎓 "+t.n+" tốt nghiệp và ra trạm xe bus.");return 1};
FZ[1]=async p=>{const t=S.p[await choose("Chỉ định hướng đi cho ai?",S.p.map((q,i)=>[q.n,i]))];if(t!==p&&await guard(p,t,false))return 1;t.dirBy=p.tok;log(p.n+" sẽ chỉ định hướng đi của "+t.n+" ở lần di chuyển kế tiếp.");return 1};
FZ[2]=p=>hit(p,q=>q.last&&q.last.length>1&&q.last[q.last.length-1]===q.pos,false,async t=>{const path=t.last.slice().reverse();t.last=null;for(const m of path.slice(1)){t.pos=m;render();await sleep(220)}log(t.n+" bị đi ngược lại đúng số ô vừa đi.");await landFor(t)});
FZ[3]=async p=>{const t=S.p[await choose("Bảo vệ ai khỏi sự kiện bản đồ?",S.p.map((q,i)=>[q.n,i]))];t.imm=true;log("🌊 "+t.n+" không chịu ảnh hưởng sự kiện bản đồ đến hết lượt kế tiếp.");return 1};
FZ[8]=async p=>{if(S.last==null){log("Chưa có lá bài nào vừa được dùng.");return 0}await take(p,S.last);log("📋 "+p.n+" sao chép "+CARDS[S.last].n);return 1};
FZ[9]=async p=>{const i=S.discard.lastIndexOf(S.last);if(S.last==null||i<0){log("Không có lá bài vừa dùng để khôi phục.");return 0}const id=S.discard.splice(i,1)[0];await take(p,id);const k=p.hand.lastIndexOf(id);S.busy=false;await play(p,k);S.busy=true;return 1};
FZ[13]=async p=>{const t=await who(p);if(!t)return 0;if(await guard(p,t,false))return 1;const d=1+Math.random()*6|0;log("🎲 "+p.n+" đổ xúc xắc hộ "+t.n+": "+d);await moveBy(t,d,p);await landFor(t);return 1};
FZ[15]=async p=>{if(p.sc){log("Đang ở trường.");return 0}S.roll2=true;log("🎲 "+p.n+" sẽ gieo xúc xắc 2 lần liên tiếp.");return 1};
FZ[19]=async p=>{const t=await who(p);if(!t)return 0;await ov(p,IMG.z[t.z],"Thẻ cung hoàng đạo của "+t.n+": "+zn(t.z)+(t.zu?" (đã dùng)":" (chưa dùng)"));return 1};
FZ[20]=async p=>{const o=S.p.filter(q=>q!==p&&q.hand.length);let n=0;for(let i=0;i<2&&o.length;i++){const t=o.splice(await choose("Rút bài của ai?",o.map((q,j)=>[q.n,j])),1)[0];if(await guard(p,t,false))continue;await stealRandom(p,t,false);n++}return n?1:0};
FZ[21]=async p=>{const t=await who(p);if(!t)return 0;if(await guard(p,t,false))return 1;if(p.sc){t.sc=true;t.pos=p.pos;log(t.n+" bị triệu hồi vào trường học chung với "+p.n)}else{t.pos=await pick(adj[p.pos],"Chọn ô bên cạnh bạn cho "+t.n+":");log(t.n+" được triệu hồi tới bên cạnh "+p.n);await landFor(t)}return 1};
return{N,adj,newGame,load:o=>{S=o;S.actor=null;S.busy=false;S.tc=S.tc||0},FX,FZ,CARDS,S:()=>S,view,doDraw,doRoll,play,playZ,answer,autoAnswer}
}

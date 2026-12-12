# Tạo bản chơi trực tiếp 1 file HTML (chơi nhiều người trên một thiết bị, chuyền máy) từ đúng mã luật của máy chủ.
import re,json,base64,os,sys
root=os.path.join(os.path.dirname(__file__),"..")
rd=lambda p:open(os.path.join(root,p),encoding="utf8").read()
html=rd("public/index.html")
m=re.search(r'<script>(.*?)</script>',html,re.S);client=m.group(1)
def R(a,b,rx=False):
    global client
    if rx:
        n=re.sub(a,lambda _:b,client,count=1,flags=re.S);assert n!=client,a[:60];client=n
    else:
        assert a in client,a[:70];client=client.replace(a,b,1)
client=client.replace("localStorage","LS")
R('const sock=io({transports:["websocket"]});','const sock=LOCALSOCK;')
R('fetch("/map.json").then(r=>r.json()).then(m=>{MAP=m;draw()});','MAP=__MAP__;setTimeout(draw,0);')
R('"background-image:url(/img/map.jpg)"','"background-image:url("+IM("map")+")"')
R('"/img/z"+me.z+".jpg"','IM("z"+me.z)');R('"/img/c"+id+".jpg"','IM("c"+id)');R('"/img/"+P.src+".jpg"','IM(P.src)');R('"/img/"+f.src+".jpg"','IM(f.src)')
R(r'function home\(R\)\{.*?\n(?=function lobbyUI)','''function home(R){const sel=el("select",{},...[2,3,4,5].map(i=>el("option",{value:i},i+" người chơi")));const rows=el("div",{});
const d2=()=>{rows.innerHTML="";for(let i=0;i<+sel.value;i++)rows.append(el("div",{style:"margin:6px 0"},el("input",{placeholder:"Người chơi "+(i+1),maxlength:16}),el("select",{},el("option",{value:-1},"🎲 Thẻ cung hoàng đạo ngẫu nhiên"),...[...Array(24).keys()].map(k=>el("option",{value:k},zn(k))))))};sel.onchange=d2;d2();
const msg=el("div",{style:"color:#e8573c"});
R.append(el("div",{cls:"box"},el("p",{},"Chơi 2–5 người trên MỘT thiết bị: chuyền máy khi đến lượt. Bài riêng của mỗi người được che bằng màn hình chuyền máy."),sel,rows,btn("BẮT ĐẦU",()=>{const ws=[...rows.children].map((w,i)=>({n:w.children[0].value.trim()||"P"+(i+1),z:+w.children[1].value}));const ch=ws.map(x=>x.z).filter(z=>z>=0);if(new Set(ch).size<ch.length){msg.textContent="Hai người không thể cùng một thẻ cung hoàng đạo.";return}startLocal(ws)}),msg))}
''',True)
R(r'function lobbyUI\(R\)\{.*?\n(?=function game)','',True)
R('setUI();function draw(){const R=$("app");R.innerHTML="";if(st&&MAP)return game(R);if(lob)return lobbyUI(R);if(!st)home(R)}','''setUI();function draw(){const R=$("app");R.innerHTML="";if(!LAST.length)return home(R);
if(COVER&&st&&!st.over){R.append(el("div",{cls:"box"},el("h2",{},"Chuyền máy cho "+st.players[st.me].n),el("p",{},"Chỉ người này nhìn màn hình để bài riêng không bị lộ."),btn("Tôi là "+st.players[st.me].n+" — xem màn hình",()=>{COVER=false;draw()})));return}
if(st&&MAP){game(R);R.append(el("div",{cls:"c"},el("span",{},"Đổi người xem:"),...LAST.map((s,i)=>btn(s.players[s.me].n,()=>{V=i;COVER=true;feed()}))),el("div",{cls:"c"},btn("Chơi ván mới",()=>{LAST.length=0;st=null;draw()})))}}''')
R('sock.on("connect",()=>{if(LS.code)emit("rejoin",{code:LS.code})});','')
R('sock.on("resync",()=>{if(LS.code)emit("rejoin",{code:LS.code})});','')
src={"engine":rd("server/lib/engine.js"),"rooms":rd("server/lib/rooms.js")}
RT='''const SRC=__SRC__,IMGS=__IMGS__,IM=n=>IMGS[n];
let V=0,COVER=false,N=0,CODE=null;const LAST=[],SOCKS=[],HND={},CACHE={};
const FS={mkdirSync(){},writeFileSync(){},readdirSync(){return[]},statSync(){return{mtimeMs:0}},unlinkSync(){},readFileSync(){throw 0}},PT={join:(...a)=>a.join("/")};
function REQ(n){if(n=="fs")return FS;if(n=="path")return PT;if(n=="./accounts")return{register:async()=>{throw"Không dùng trong bản này"},login:async()=>{throw"Không dùng trong bản này"}};if(n=="./engine")return LOAD("engine");throw new Error(n)}
function LOAD(k){if(CACHE[k])return CACHE[k].exports;const m={exports:{}};CACHE[k]=m;new Function("module","exports","require","process","__dirname",SRC[k])(m,m.exports,REQ,{env:{}},"");return m.exports}
const rooms=LOAD("rooms").create({noDisk:true});
const LOCALSOCK={on(ev,f){(HND[ev]=HND[ev]||[]).push(f)},emit(ev,d){rooms.handle(SOCKS[V],ev,d||{})}};
function feed(){(HND.state||[]).forEach(f=>f(LAST[V]))}
function route(){if(LAST.filter(Boolean).length<N)return;const byMe={};LAST.forEach((s,i)=>byMe[s.me]=i);let t=LAST.findIndex(s=>s&&s.pending);if(t<0)t=byMe[LAST[0].turn];if(t!==V&&!LAST[V].over){V=t;COVER=true}feed()}
function mkSock(i){return{id:"L"+i,data:{},emit(ev,d){if(ev=="state"){LAST[i]=d;route()}else if(ev=="lobby"){if(!CODE)CODE=d.code}else if(ev=="err"){if(i==V)toast(d)}else if(i==V)(HND[ev]||[]).forEach(f=>f(d))}}}
function startLocal(ws){N=ws.length;LAST.length=0;SOCKS.length=0;V=0;CODE=null;ws.forEach((w,i)=>SOCKS[i]=mkSock(i));
rooms.handle(SOCKS[0],"create",{tok:"L0",name:ws[0].n});for(let i=1;i<N;i++)rooms.handle(SOCKS[i],"join",{tok:"L"+i,name:ws[i].n,code:CODE});
ws.forEach((w,i)=>rooms.handle(SOCKS[i],"setz",{z:w.z}));for(let i=1;i<N;i++)rooms.handle(SOCKS[i],"ready",{});COVER=true;rooms.handle(SOCKS[0],"start",{})}
'''
imgs={}
d=os.path.join(root,"public","img")
for f in os.listdir(d):
    imgs[f[:-4]]="data:image/jpeg;base64,"+base64.b64encode(open(os.path.join(d,f),"rb").read()).decode()
RT=RT.replace("__SRC__",json.dumps(src)).replace("__IMGS__",json.dumps(imgs))
client=client.replace("__MAP__",rd("public/map.json"))
head=html[:m.start()]
head=head.replace('<script src="/socket.io/socket.io.js"></script>\n','')
head=head.replace('<title>ASTRO SHOP ADVENTURE</title>','<title>ASTRO SHOP ADVENTURE</title>\n<meta name="claude:search" content="Bản chơi trực tiếp board game ASTRO SHOP ADVENTURE cho 2–5 người trên một thiết bị: tung xúc xắc, đi trên bản đồ, cướp thùng hàng từ các shop, dùng thẻ chức năng và thẻ cung hoàng đạo, thiên thạch phá shop sau mỗi vòng. Chuyền máy giữa các người chơi. Giống cờ tỷ phú pha game bài.">')
head=head.replace('@media(prefers-color-scheme:dark){:root{','@media(prefers-color-scheme:dark){:root:not([data-theme=light]){').replace('*{box-sizing','@media(prefers-color-scheme:dark){}:root[data-theme=dark]{--bg:#17150f;--ink:#f3edd8;--card:#26231a}\n*{box-sizing',1)
head=head.replace('padding:8px env(safe-area-inset-right) 24px env(safe-area-inset-left)','padding:calc(8px + env(safe-area-inset-top,0px)) env(safe-area-inset-right,0px) calc(24px + env(safe-area-inset-bottom,0px)) env(safe-area-inset-left,0px)')
tail=html[m.end():]
LSDEF='<script>const LS=(()=>{try{localStorage.setItem("__t","1");localStorage.removeItem("__t");return localStorage}catch(e){return{removeItem(k){delete this[k]}}}})();</script>\n'
out=head+LSDEF+"<script>"+RT+client+"</script>"+tail
open(sys.argv[1],"w",encoding="utf8").write(out);print(len(out)//1024,"KB")

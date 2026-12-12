// Tài khoản đơn giản: tên + mật khẩu (băm scrypt). Mặc định lưu file; khi chạy nhiều máy chủ thì dùng useStore() để lưu chung (Redis).
const fs=require("fs"),path=require("path"),crypto=require("crypto");
const F=()=>path.join(process.env.DATA_DIR||path.join(__dirname,"..","..","data"),"accounts.json");
let A=null;const load=()=>A||(A=(()=>{try{return JSON.parse(fs.readFileSync(F()))}catch(e){return{}}})());
const save=()=>{fs.mkdirSync(path.dirname(F()),{recursive:true});fs.writeFileSync(F(),JSON.stringify(A))};
let store={get:async k=>load()[k]||null,set:async(k,v)=>{load()[k]=v;save()}};
const useStore=s=>{store=s};
const key=n=>n.trim().toLowerCase(),hash=(p,salt)=>crypto.scryptSync(p,salt,32).toString("hex");
async function register(name,pass){name=String(name||"").trim();pass=String(pass||"");if(name.length<3||name.length>16)throw"Tên từ 3 đến 16 ký tự";if(pass.length<4||pass.length>64)throw"Mật khẩu từ 4 ký tự";const k=key(name);if(await store.get(k))throw"Tên này đã có người dùng";const salt=crypto.randomBytes(16).toString("hex"),tok="u"+crypto.randomBytes(24).toString("hex");await store.set(k,{name,salt,hash:hash(pass,salt),tok});return{name,tok}}
async function login(name,pass){const a=await store.get(key(String(name||"")));if(!a)throw"Sai tên hoặc mật khẩu";const h=Buffer.from(hash(String(pass||""),a.salt),"hex");if(!crypto.timingSafeEqual(h,Buffer.from(a.hash,"hex")))throw"Sai tên hoặc mật khẩu";return{name:a.name,tok:a.tok}}
module.exports={register,login,useStore};

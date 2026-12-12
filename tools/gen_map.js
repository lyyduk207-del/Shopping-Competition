const e=require("../server/lib/engine")({emit(){},broadcast(){}});const m={};for(const k in e.N)m[k]={x:e.N[k].x,y:e.N[k].y,s:e.N[k].s};require("fs").writeFileSync(__dirname+"/../public/map.json",JSON.stringify(m));console.log(Object.keys(m).length,"nút")

const ed=[];for(const a in e.adj)for(const b of e.adj[a])if(a<b)ed.push([a,b]);require("fs").writeFileSync(__dirname+"/../public/edges.json",JSON.stringify(ed));console.log(ed.length,"cạnh")

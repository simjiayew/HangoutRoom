const http=require("http"), fs=require("fs");
const page=fs.readFileSync(__dirname+"/index.html");
const people=new Map();
http.createServer((req,res)=>{
  if(req.method==="POST"&&req.url==="/sync"){
    let body="";
    req.on("data",d=>{body+=d;if(body.length>4000)req.destroy()});
    req.on("end",()=>{
      let m; try{m=JSON.parse(body)||{}}catch(e){m={}}
      const now=Date.now();
      if(typeof m.id==="string"&&m.s&&(people.has(m.id)||people.size<20)) people.set(m.id,{s:m.s,t:now});
      for(const [id,v] of people) if(now-v.t>10000) people.delete(id);
      res.setHeader("Content-Type","application/json");
      res.end(JSON.stringify([...people].filter(([id])=>id!==m.id).map(([peer,v])=>({peer,presence:v.s}))));
    });
    return;
  }
  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.end(page);
}).listen(process.env.PORT||3000);

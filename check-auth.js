const http = require('http');
const BASE = {host:'localhost',port:3000};
function req(method,path,token,body){
  return new Promise((res,rej)=>{
    const options={...BASE,path,method,headers:{'Content-Type':'application/json'}};
    if(token) options.headers.Authorization='Bearer '+token;
    const r=http.request(options,rsp=>{let d='';rsp.on('data',c=>d+=c);rsp.on('end',()=>res({status:rsp.statusCode,data:d}));});
    r.on('error',rej);
    if(body) r.write(JSON.stringify(body));
    r.end();
  });
}
(async()=>{
  try{
    const u='tmp'+Date.now()+'@x.com';
    await req('POST','/api/auth/register',null,{name:'u',email:u,password:'123456'});
    const login=await req('POST','/api/auth/login',null,{email:u,password:'123456'});
    const token=JSON.parse(login.data).token;
    const noAuth=await req('GET','/api/groups/');
    const withAuth=await req('GET','/api/groups/',token);
    console.log('noAuth',noAuth.status,noAuth.data);
    console.log('withAuth',withAuth.status,withAuth.data);
  } catch(e){console.error('err',e);}
})();
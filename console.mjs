import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {loadReport} from './evidence.mjs';
import {readGate} from './sonar.mjs';
export {buildReport} from './evidence.mjs';

const files=new Map([
  ['/', ['index.html','text/html']],
  ['/console.css',['console.css','text/css']],
  ['/client.mjs',['client.mjs','text/javascript']]
]);

async function getGate(){
  const url='https://api.github.com/repos/RafalW3bCraft/account-desk-nightshift/commits/main';
  const response=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:'error'});
  if(!response.ok) throw new Error('GitHub main unavailable');
  return readGate((await response.json()).sha);
}

function gateCache(){
  let expires=0;
  let request;
  return ()=>{
    if(Date.now()>=expires){
      expires=Date.now()+60000;
      request=getGate().catch(()=>({status:'unverified'}));
    }
    return request;
  };
}

function send(res,code,body,type='application/json'){
  res.writeHead(code,{'content-type': type+'; charset=utf-8',
    'cache-control':'no-store','x-content-type-options':'nosniff',
    'content-security-policy':"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    'referrer-policy':'no-referrer'});
  res.end(type==='application/json'?JSON.stringify(body):body);
}

export function serve(report=loadReport) {
  const gate=gateCache();
  return createServer(async(req,res)=>{
    if(req.method!=='GET') return send(res,405,{error:'Read only'});
    const path=req.url.split('?')[0];
    try {
      if(path==='/healthz')return send(res,200,{ok:true});
      if(path==='/api/report')return send(res,200,report());
      if(path==='/api/gate')return send(res,200,await gate());
      const asset=files.get(path);
      if(!asset)return send(res,404,{error:'Unknown page'});
      const [file,type]=asset;
      return send(res,200,readFileSync(new URL(file,import.meta.url)),type);
    }catch{
      return send(res,503,{error:'Evidence unavailable'});
    }
  });
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  loadReport();
  const port=Number(process.env.PORT||3000);
  serve().listen(port,process.env.RENDER==='true'?'0.0.0.0':'127.0.0.1',()=>console.log('Night Shift listening on port',port));
}

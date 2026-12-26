import { createServer } from 'node:http';
import { mkdirSync,readFileSync,statSync } from 'node:fs';
import { dirname,resolve,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import worker from '../src/worker.js';
import { createLocalDB } from './local-db.mjs';
const root=fileURLToPath(new URL('../public',import.meta.url));
const path=process.env.DB_PATH||fileURLToPath(new URL('../.local/tasklooma.sqlite',import.meta.url));
if(path!==':memory:')mkdirSync(dirname(path),{recursive:true});const db=createLocalDB(path);
const port=Number(process.env.PORT||8787),host=process.env.HOST||'127.0.0.1';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8'};
const ASSETS={async fetch(req){try{const url=new URL(req.url),pathname=decodeURIComponent(url.pathname),p=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!p.startsWith(root+ '/')||p.endsWith('/_headers'))return new Response('Unavailable',{status:404});if(!statSync(p).isFile())return new Response('Not found',{status:404});return new Response(readFileSync(p),{headers:{'content-type':types[extname(p)]||'application/octet-stream'}});}catch{return new Response('Not found',{status:404});}}};
createServer(async(req,res)=>{
 try{const url='http://'+(req.headers.host||'localhost:'+port)+req.url;
  const headers=new Headers(req.headers); headers.set('cf-connecting-ip',req.socket.remoteAddress||'local');
  const init={method:req.method,headers};
  if(!['GET','HEAD'].includes(req.method)){init.body=Readable.toWeb(req);init.duplex='half';}
  const response=await worker.fetch(new Request(url,init),{DB:db,ASSETS});
  res.writeHead(response.status,Object.fromEntries(response.headers));if(response.body)Readable.fromWeb(response.body).pipe(res);else res.end();
 }catch(e){res.writeHead(500);res.end('Local server error');}
}).listen(port,host,()=>console.log('TaskLooma local dev available on http://'+host+':'+port+' (SQLite; no AI binding)'));

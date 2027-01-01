// Local preview of the public example directory. Only explicitly allowed resources are served.
import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const types={'.jpg':'image/jpeg','.md':'text/markdown; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
export async function preview(port=0){
  const root=await realpath(fileURLToPath(new URL('../docs/',import.meta.url)));
  const server=createServer(async(req,res)=>{
    const fail=code=>{res.writeHead(code,{'content-type':'text/plain'});res.end('Preview unavailable');};
    try{
      if(!['GET','HEAD'].includes(req.method))return fail(405);
      const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname);
      const file=pathname==='/'?'index.html':pathname.slice(1);
      const type=types[extname(file)];
      if(!type || !/^(?:(?:media|fonts|proof)\/)?[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(file))return fail(404);
      const full=await realpath(resolve(root,file));
      if(!full.startsWith(root+sep))return fail(404);
      const content=await readFile(full);
      res.writeHead(200,{'content-type':type,'content-length':content.length,'cache-control':'no-store','x-content-type-options':'nosniff'});
      res.end(req.method==='HEAD'?undefined:content);
    }catch{fail(404);}
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok);});
  const url='http://127.0.0.1:'+server.address().port+'/';
  const close=()=>new Promise(ok=>{server.close(ok);server.closeIdleConnections?.();});
  return {server,url,close};
}
if(process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {url}=await preview(Number(process.env.PORT||4173));
  console.log('Lamp study   '+url+'\nBrief builder   '+url+'brief.html'+'\nHouse tour   '+url+'courtyard.html'+'\nHow to apply   '+url+'apply.html'+'\nStore   '+url+'textile.html');
}

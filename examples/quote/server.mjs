// Local teaching fixture. A fixed sample buyer sends only a fictional SKU and a quantity.
// The SQLite data lasts for the life of this process. No leads, prices or emails are sent.
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

export async function quotePreview(port=0){
  const html=await readFile(new URL('index.html',import.meta.url));
  const db=new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE products(sku TEXT PRIMARY KEY, pack INTEGER NOT NULL);
    INSERT INTO products VALUES ('TILE-A',4),('TILE-B',6);
    CREATE TABLE quotes(
      id INTEGER PRIMARY KEY,
      buyer TEXT NOT NULL,
      request_key TEXT NOT NULL,
      sku TEXT NOT NULL REFERENCES products(sku),
      qty INTEGER NOT NULL CHECK(qty>0),
      UNIQUE(buyer,request_key)
    );`);
  const product=db.prepare('SELECT pack FROM products WHERE sku=?');
  const add=db.prepare('INSERT INTO quotes(buyer,request_key,sku,qty) VALUES (?,?,?,?) ON CONFLICT(buyer,request_key) DO NOTHING');
  const find=db.prepare('SELECT id,sku,qty FROM quotes WHERE buyer=? AND request_key=?');
  const server=createServer(async(req,res)=>{
    function reply(code,body){
      res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});
      res.end(JSON.stringify(body));
    }
    if(req.url==='/'&&req.method==='GET'){
      res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(html);return;
    }
    if(req.url!=='/quotes'||req.method!=='POST')return reply(404,{message:'No such route.'});
    const host='127.0.0.1:'+server.address().port;
    if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))
      return reply(403,{message:'Open the local demo.'});
    if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415,{message:'Expected a JSON request.'});
    const key=req.headers['idempotency-key'],buyer='demo-buyer';
    if(!/^[a-zA-Z0-9-]{8,72}$/.test(key||''))return reply(400,{message:'Missing or invalid request key.'});
    let body;
    try{
      let bytes=0;const parts=[];
      for await(const part of req){bytes+=part.length;if(bytes>1024)return reply(413,{message:'Request too large.'});parts.push(part)}
      body=JSON.parse(Buffer.concat(parts).toString('utf8'));
    }catch{return reply(400,{message:'Invalid JSON.'})}
    if(!body||Object.keys(body).sort().join(',')!=='qty,sku'||typeof body.sku!=='string'||!Number.isSafeInteger(body.qty))
      return reply(422,{message:'Choose a tile and enter a whole number.'});
    const {sku,qty}=body;
    try{
      const previous=find.get(buyer,key);
      if(previous){
        if(previous.sku!==sku||previous.qty!==qty)return reply(409,{message:'This request key was used for another selection.'});
        return reply(200,{...previous,replayed:true});
      }
      const item=product.get(sku);
      if(!item)return reply(422,{message:'Unknown tile.'});
      if(qty<item.pack||qty>120||qty%item.pack)
        return reply(422,{message:'Choose a multiple of '+item.pack+' up to 120.'});
      // No asynchronous work between the insert and read. The unique key also guards the write.
      const row=add.run(buyer,key,sku,qty);
      const stored=find.get(buyer,key);
      if(stored.sku!==sku||stored.qty!==qty)return reply(409,{message:'Different selection for this key.'});
      reply(row.changes?201:200,{...stored,replayed:!row.changes});
    }catch{reply(503,{message:'Try the same request again.'})}
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)});
  return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>new Promise(done=>server.close(()=>{db.close();done()}))};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {url}=await quotePreview(4174);console.log('Local tile quote exercise   '+url);
}

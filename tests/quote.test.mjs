import test from 'node:test';
import assert from 'node:assert/strict';
import {quotePreview} from '../examples/quote/server.mjs';
test('pack sizes, duplicate submission, body conflict and distinct requests',async t=>{
  const {url,close}=await quotePreview();t.after(close);
  const send=(body,key='same-0001')=>fetch(url+'quotes',{method:'POST',headers:{'content-type':'application/json','idempotency-key':key},body:JSON.stringify(body)});
  const a={sku:'TILE-A',qty:8};
  assert.equal((await send({...a,qty:7})).status,422);
  assert.equal((await send({...a,price:1})).status,422);
  assert.equal((await send({...a,sku:'unknown'})).status,422);
  const pair=await Promise.all([send(a),send(a)]);
  assert.deepEqual(pair.map(r=>r.status).sort(),[200,201]);
  const [one,two]=await Promise.all(pair.map(r=>r.json()));
  assert.equal(one.id,two.id);
  assert.equal((await send({...a,qty:16})).status,409);
  const next=await send({sku:'TILE-B',qty:18},'next-0001');
  assert.equal(next.status,201);assert.notEqual((await next.json()).id,one.id);
});

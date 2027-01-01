import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile,readdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {edition} from '../tools/portable.mjs';
import {preview} from '../tools/preview.mjs';
import {screens,localURL,hasFailures} from '../skills/website-design-studio/scripts/viewport-audit.mjs';

const base='skills/website-design-studio',read=f=>readFile(f,'utf8');
test('one-file edition contains the correct skill and all guides',async()=>{
  const {guide}=await edition();
  assert.equal(await read('website-design-studio.md'),guide);
  assert.equal(await read('docs/website-design-studio.md'),guide);
  for(const file of [base+'/SKILL.md','website-design-studio.md']){
    const content=await read(file);
    assert.match(content,/^---\nname: website-design-studio\ndescription: ".+"\n---\n/);
    assert.ok(content.split('\n').length<500);
    assert.equal((content.match(/^## \d\./gm)||[]).length,6);
  }
  assert.ok(Buffer.byteLength(guide)<65536);
  assert.equal((guide.match(/^## [A-G] ·/gm)||[]).length,7);
  assert.equal((guide.match(/^### \d\d ·/gm)||[]).length,30);
  assert.doesNotMatch(guide,/\]\(references\/|scripts\/viewport-audit|\/workspace\//);
  assert.match(guide,/motion and 3D guide \(section F\)/);
});
test('all industry columns flow into the offline brief builder',async()=>{
  const {businesses}=await edition();
  assert.equal(businesses.length,30);
  assert.equal(await read('docs/industries.js'),'window.studioBriefs = '+JSON.stringify(businesses,null,2)+';\n');
  for(const word of ['Restaurant','Café','JCB','Jewellery','Saree','Full-stack','Real estate','Vendor','portfolio']){
    assert.ok(businesses.some(([name])=>name.includes(word)),word);
  }
  assert.equal((await read('examples/briefs.md')).match(/^### \d\d ·/gm).length,13);
});
test('relative Markdown links resolve',async()=>{
  const refs=(await readdir(base+'/references')).map(f=>base+'/references/'+f);
  assert.equal(refs.length,7);
  for(const file of ['README.md','APPLY.md','CONTRIBUTING.md','examples/briefs.md','examples/verification.md',base+'/SKILL.md',...refs,'website-design-studio.md']){
    for(const [,target] of (await read(file)).matchAll(/\]\(([^)]+)\)/g)){
      if(!/^(https?:|#)/.test(target))await access(resolve(dirname(file),target.split('#')[0]));
    }
  }
});
test('static pages contain local assets, accessible stills and deferred scenes',async()=>{
  for(const page of ['index','courtyard','brief','textile','apply']){
    const html=await read('docs/'+page+'.html');
    assert.equal(html.match(/<h1\b/g).length,1);
    assert.match(html,/name="viewport"/);
    assert.doesNotMatch(html,/<script[^>]*src="viewer\.js"|src="https?:/);
    if(['index','courtyard','textile'].includes(page)){
      const loader=page==='index'?'tour':page;
      const edition=html.match(/<script[^>]*src="[^"]+[.]js[?]edition=([0-9]+)"/)?.[1];
      assert.ok(edition,page+' needs a versioned loader');
      assert.ok((await read('docs/'+loader+'.js')).includes('viewer.js?edition='+edition));
    }
    const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
      if(path.startsWith('https://'))continue;
      if(path.startsWith('#'))assert.ok(ids.includes(path.slice(1)),path);
      else await access('docs/'+path.split(/[?#]/)[0]);
    }
    for(const [tag] of html.matchAll(/<img [^>]+>/g))assert.match(tag,/alt="[^"]+"/);
  }
  const media=await readdir('docs/media');
  for(const name of ['court-frames','lamp-frames','silk-frames','atelier','silk','border','lookbook','anjali','court-0','court-1','court-2','court-3',
    'mira-poppy','mira-moss','mira-chalk','detail-1','detail-2','detail-3']){
    assert.ok(media.includes(name+'.webp'),name+' missing');
  }
  for(const f of media)assert.equal((await readFile('docs/media/'+f)).subarray(8,12).toString(),'WEBP');
  const graphic=await readFile('examples/cover.png');
  assert.deepEqual([graphic.readUInt32BE(16),graphic.readUInt32BE(20)],[1280,640]);
});
test('font files, viewer and third-party notices are present',async()=>{
  for(const font of ['dm-mono','italiana','manrope']){
    assert.equal((await readFile('docs/fonts/'+font+'.woff2')).subarray(0,4).toString(),'wOF2');
  }
  const notices=await read('docs/fonts/NOTICES.txt');
  for(const file of ['DM-Mono','Italiana','Manrope'])assert.ok(notices.includes((await read('notices/'+file+'.txt')).trim()));
  const viewer=await read('docs/viewer.js');
  assert.ok(viewer.includes((await read('notices/Three.txt')).trim()));
  assert.match(viewer,/createSilk/);assert.match(viewer,/createWalk/);assert.match(viewer,/createStage/);
});
test('viewport audit rules and local target guard',()=>{
  assert.equal(screens.length,11);
  assert.equal(localURL('http://localhost:4173'),'http://localhost:4173/');
  assert.throws(()=>localURL('https://example.com/'));
  assert.throws(()=>localURL('file:///index.html'));
  assert.throws(()=>localURL('https://name@localhost:4173'));
  assert.ok(!hasFailures([{errors:[],pageOverflow:0}]));
  for(const row of [{errors:['error']},{pageOverflow:3},{missingAlt:['img']},{brokenImages:['img']}]){
    assert.ok(hasFailures([{errors:[],...row}]));
  }
});
test('local preview serves the complete demo folder and excludes other folders',async t=>{
  const site=await preview();t.after(site.close);
  for(const path of ['','index.html','brief.html','courtyard.html','textile.html','apply.html','website-design-studio.md','proof/quote.jpg','fonts/italiana.woff2','viewer.js','media/court-0.webp']){
    const r=await fetch(site.url+path,{method:'HEAD'});assert.equal(r.status,200,path);
    assert.ok(Number(r.headers.get('content-length'))>0);
  }
  assert.equal((await fetch(site.url+'package.json')).status,404);
  assert.equal((await fetch(site.url+'examples/quote/server.mjs')).status,404);
  assert.equal((await fetch(site.url,{method:'POST'})).status,405);
});

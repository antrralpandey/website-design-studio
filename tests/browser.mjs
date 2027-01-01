import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {preview} from '../tools/preview.mjs';
import {audit, hasFailures, screens} from '../skills/website-design-studio/scripts/viewport-audit.mjs';

export async function check(browser,folder='reports/integration-'+Date.now()){
  const site=await preview(), issues=[];
  const desk={viewport:{width:1366,height:768},reducedMotion:'no-preference'};
  const phone={viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'};
  async function run(name,settings,fn){
    const page=await browser.newPage(settings);
    page.setDefaultTimeout(17000);
    page.on('pageerror',e=>issues.push(name+' '+e.message));
    page.on('request',r=>{if(!r.url().startsWith(site.url)&&!r.url().startsWith('blob:'))issues.push('Unexpected request '+r.url())});
    try{await fn(page);console.log('PASS',name)}finally{await page.close()}
  }
  const text=(p,sel,part)=>p.waitForFunction(([s,t])=>document.querySelector(s).textContent.includes(t),[sel,part]);
  const view=async p=>{
    await p.locator('#launch').focus();await p.keyboard.press('Enter');
    await p.waitForFunction(()=>!document.querySelector('#model').hidden||document.querySelector('#launch').textContent.includes('Retry'));
    assert.ok(await p.locator('#model').isVisible(),'Live 3D requires WebGL 2. Fallback tests run separately.');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.view),'0');
  };
  try{
    await run('brief across all industries, form, clipboard fallback, download and reset',phone,async p=>{
      await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));
      await p.goto(site.url+'brief.html');
      const list=await p.evaluate(()=>window.studioBriefs);
      assert.equal(list.length,30);
      for(const [i,[name,question,journey,art,mobile,edge]] of list.entries()){
        await p.selectOption('#industry',String(i));
        assert.equal(await p.textContent('#topic'),name);
        const prompt=await p.inputValue('#output');
        for(const line of [question,journey,art,mobile,edge])assert.ok(prompt.includes(line),name+' missing '+line);
      }
      await p.selectOption('#industry','19');await p.selectOption('#language',{label:'Hinglish'});
      await p.selectOption('#motion','object');await p.selectOption('#scope','app');
      await p.fill('#brand','Model & Parts <West>');await p.fill('#market','ગુજરાતી and English');
      await p.fill('#goal','Ask for an equipment quote');
      const prompt=await p.inputValue('#output');
      for(const term of ['Hinglish','JCB','Three.js','ગુજરાતી','full-stack','<West>','equipment quote'])assert.ok(prompt.includes(term));
      await p.tap('#copy');await text(p,'#feedback','selected');
      assert.equal(await p.locator('#output').evaluate(e=>e.selectionEnd-e.selectionStart),prompt.length);
      const [file]=await Promise.all([p.waitForEvent('download'),p.tap('#save')]);
      assert.equal((await readFile(await file.path(),'utf8')).trim(),prompt);
      await p.tap('#clear');await text(p,'#topic','Saree');
      assert.equal(await p.inputValue('#brand'),'');
      await p.selectOption('#motion','still');await p.selectOption('#scope','research');
      assert.match(await p.inputValue('#output'),/Keep the experience static/);
      assert.match(await p.inputValue('#output'),/Stop before implementation/);
    });
    await run('brief copy and internal navigation',desk,async p=>{
      await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.saved=s}}}));
      await p.goto(site.url);await p.click('header .kit');await p.click('#copy');await text(p,'#feedback','Copied');
      assert.equal(await p.evaluate(()=>window.saved),await p.inputValue('#output'));
      await p.click('header .kit');assert.ok(await p.isVisible('#poster'));
    });
    await run('no scripting, dimensions and stills', {...desk,javaScriptEnabled:false},async p=>{
      await p.goto(site.url);assert.equal(await p.locator('[data-chapter] img').count(),3);
      assert.ok(await p.isVisible('#poster')&&!(await p.isVisible('#launch')));
      await p.click('.stagehead a');await p.waitForURL('**/#specs');
    });
    await run('failed bundle and retry',desk,async p=>{
      await p.route('**/viewer.js*',r=>r.abort());await p.goto(site.url);
      await p.click('#launch');await text(p,'#notice','unavailable');
      assert.ok(await p.isVisible('#poster')&&await p.isEnabled('#launch'));
      await p.unroute('**/viewer.js*');await view(p);
    });
    await run('WebGL disabled, angle and light frames for all three demos',phone,async p=>{
      await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get.call(this,k,...args)};});
      await p.goto(site.url);await p.tap('#launch');await text(p,'#notice','unavailable');
      await p.check('input[value=chalk]');await text(p,'#selection','Chalk');
      assert.ok(await p.isVisible('#model'));
      await p.tap('#light');await text(p,'#light','off');
      await p.tap('#right');await p.tap('#lens');await text(p,'#lens','97 mm');
      await p.tap('#close');assert.ok(await p.isVisible('#poster'));
      await p.goto(site.url+'courtyard.html');await p.tap('#walkmode');await text(p,'#hint','Pre-rendered');
      await p.tap('[data-lens="50"]');await p.getByRole('button',{name:'Hills'}).tap();await text(p,'#viewname','Hills');
      await p.goto(site.url+'textile.html');await p.getByRole('button',{name:'3D silk'}).tap();await text(p,'#progress','Pre-rendered');
      await p.tap('#sunset');await text(p,'#sunset','Golden');await p.focus('#spin');await p.keyboard.press('End');
      await text(p,'#degrees','35°');await p.keyboard.press('Escape');assert.ok(await p.isVisible('#portrait'));
    });
    await run('desktop WebGL, lazy loading, controls, scroll both ways, exit and re-entry',desk,async p=>{
      let liveRequests=0;
      p.on('request',r=>{if(new URL(r.url()).pathname.endsWith('/viewer.js'))liveRequests++});
      await p.goto(site.url);assert.equal(liveRequests,0);
      await p.check('input[value=moss]');await text(p,'#selection','Moss');
      assert.match(await p.getAttribute('#poster','src'),/moss/);
      await view(p);assert.equal(liveRequests,1);
      await p.click('#lens');await text(p,'#lens','97 mm');
      await p.click('#lens');await text(p,'#lens','68 mm');
      await p.click('[data-view="2"]');await text(p,'#chapter','Diffuser');
      await p.click('#light');await text(p,'#light','off');
      await p.click('#right');await p.click('#left');await p.click('#reset');await text(p,'#light','on');
      const b=await p.locator('#model').boundingBox();
      assert.ok(b.width>140&&b.height>140);
      const x=b.x+b.width/2,y=b.y+b.height/2;
      assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y).id,[x,y]),'model');
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+60,y-15,{steps:4});await p.mouse.up();
      for(const [n,caption] of [[1,'Shade'],[2,'Diffuser'],[3,'Dial'],[1,'Shade']]){
        await p.locator('[data-chapter="'+n+'"]').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await text(p,'#chapter',caption);
      }
      await p.evaluate(()=>scrollTo(0,0));await text(p,'#chapter','Overview');
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'launch');
      await view(p);assert.equal(liveRequests,1);
      await p.emulateMedia({reducedMotion:'reduce'});await text(p,'#notice','off');
      await p.click('#close');assert.ok(await p.isVisible('#poster'));
    });
    await run('small touch screen, manual camera and context loss',phone,async p=>{
      await p.goto(site.url);await view(p);await text(p,'#notice','off');
      await p.tap('[data-view="3"]');await text(p,'#chapter','Dial');
      assert.equal(await p.locator('#model').evaluate(e=>getComputedStyle(e).touchAction),'pan-y pinch-zoom');
      assert.ok(await p.locator('#tools').evaluate(e=>e.scrollWidth<=e.clientWidth));
      await p.setViewportSize({width:844,height:390});
      await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await text(p,'#chapter','Dial');
      await p.evaluate(()=>document.getElementById('model').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
      await text(p,'#notice','context was lost');assert.ok(await p.isVisible('#poster'));
    });
    await run('courtyard stills, manual jump, scroll, Escape and plan',desk,async p=>{
      const errors=[];
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
      await p.goto(site.url+'courtyard.html');
      await p.getByRole('button',{name:'Pool'}).click();
      assert.match(await p.getAttribute('#still','src'),/court-2/);
      await p.locator('#walkmode').focus();await p.keyboard.press('Enter');
      await text(p,'#walkmode','Exit');
      assert.ok(await p.isVisible('#space'));await text(p,'#viewname','Pool');
      for(const lens of [35,50]){
        const btn=p.locator('[data-lens="'+lens+'"]');await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
      }
      await p.click('#reframe');assert.equal(await p.locator('[data-lens="24"]').getAttribute('aria-pressed'),'true');
      await p.getByRole('button',{name:'Entry'}).click();await text(p,'#viewname','Entry');
      for(const [i,caption] of [[1,'Court'],[2,'Pool'],[3,'Hills'],[1,'Court'],[0,'Entry']]){
        await p.locator('.stop').nth(i).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await text(p,'#viewname',caption);
      }
      await p.keyboard.press('Escape');assert.ok(await p.isVisible('#still'));
      await p.click('.lead a');await p.waitForURL('**/courtyard.html#plan');assert.ok(await p.isVisible('#plan svg'));
      assert.deepEqual(errors,[]);
    });
    await run('courtyard reduced motion, touch controls and failed bundle',phone,async p=>{
      await p.route('**/viewer.js*',r=>r.abort());await p.goto(site.url+'courtyard.html');
      await p.tap('#walkmode');await text(p,'#hint','unavailable');
      await p.getByRole('button',{name:'Hills'}).tap();await text(p,'#viewname','Hills');
      await p.unroute('**/viewer.js*');await p.tap('#walkmode');await text(p,'#hint','off');
      await p.getByRole('button',{name:'Court'}).tap();await text(p,'#viewname','Court');
      await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await text(p,'#viewname','Court');
      await p.tap('#walkmode');assert.ok(await p.isVisible('#still'));
    });
    await run('silk orbit, light change, zoom, stills and WebGL loss',phone,async p=>{
      await p.goto(site.url+'textile.html');
      await p.tap('#magnify');assert.equal(await p.getAttribute('#magnify','aria-pressed'),'true');
      await p.getByRole('button',{name:'Drape'}).tap();assert.match(await p.getAttribute('#portrait','src'),/anjali/);
      await p.getByRole('button',{name:'3D silk'}).tap();
      await p.waitForSelector('#pallu');await p.tap('#sunset');await text(p,'#sunset','Golden');
      await p.tap('#macro');await text(p,'#macro','−');
      await p.focus('#spin');await p.keyboard.press('End');await text(p,'#degrees','35°');
      const size=await p.locator('#pallu').boundingBox();
      assert.ok(size.width>200&&size.height>200);
      await p.evaluate(()=>document.querySelector('#pallu').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
      await text(p,'#progress','unavailable');assert.match(await p.getAttribute('#portrait','src'),/border/);
      assert.ok(await p.isVisible('#portrait'));
    });
    await run('silk without script bundle keeps the gallery and bag',phone,async p=>{
      await p.route('**/viewer.js*',r=>r.abort());await p.goto(site.url+'textile.html');
      await p.getByRole('button',{name:'3D silk'}).tap();await text(p,'#progress','unavailable');
      await p.getByRole('button',{name:'Look',exact:true}).tap();
      assert.match(await p.getAttribute('#portrait','src'),/lookbook/);
      await p.tap('#add');await text(p,'#total','₹8,400');
    });
    await run('saree mobile gallery, finish, edit, stock and removal',phone,async p=>{
      await p.goto(site.url+'textile.html');
      await p.getByRole('button',{name:'Border'}).tap();
      assert.equal(await p.locator('.crop').getAttribute('data-focus'),'2');
      await p.check('input[value=hem]');await text(p,'#price','₹8,750');
      await p.tap('#add');await text(p,'#total','₹8,750');
      await p.keyboard.press('Escape');assert.ok(!await p.isVisible('#bag'));
      await p.check('input[value=standard]');await text(p,'#add','Update bag');
      await p.tap('#add');await text(p,'#total','₹8,400');await p.tap('#close');
      await p.tap('#stock');assert.ok(await p.isDisabled('#add'));await text(p,'#bagView','Bag (0)');
      await p.tap('#stock');await p.tap('#add');await p.tap('#remove');
      await text(p,'#bagView','Bag (0)');assert.ok(await p.isVisible('#empty'));
    });
    await run('apply page examples, install and project prompts, download',phone,async p=>{
      await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.saved=s}}}));
      await p.goto(site.url+'apply.html');
      await p.click('[aria-label="Show saree store"]');assert.equal(await p.getAttribute('#openShot','href'),'textile.html');
      await p.click('#openShot');await p.waitForURL('**/textile.html');
      await p.click('.how');await p.waitForURL('**/apply.html#projects');
      await p.locator('details').evaluateAll(list=>list.forEach(node=>node.open=true));
      for(const btn of await p.locator('button[data-copy]').all()){
        await btn.click();
        const target=await btn.getAttribute('data-copy');
        assert.equal(await p.evaluate(()=>window.saved),(await p.textContent('#'+target)).trim());
      }
      const [file]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')]);
      assert.equal(file.suggestedFilename(),'SKILL.md');
      assert.equal(await readFile(await file.path(),'utf8'),await readFile(new URL('../website-design-studio.md',import.meta.url),'utf8'));
    });
    await run('manual prompt selection if clipboard permission is unavailable',desk,async p=>{
      await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
      await p.goto(site.url+'apply.html');await p.click('[data-copy="setupText"]');
      await text(p,'#copied','selected');
      assert.equal(await p.evaluate(()=>String(getSelection())),await p.textContent('#setupText'));
    });
    if(Number(process.versions.node.split('.')[0])>=24){
      const {quotePreview}=await import('../examples/quote/server.mjs');
      const api=await quotePreview();
      try{
        const p=await browser.newPage(phone);
        try{
          p.setDefaultTimeout(8000);p.on('pageerror',e=>issues.push(e.message));
          await p.goto(api.url);
          await p.selectOption('#sku','TILE-B');await p.fill('#qty','8');
          await p.tap('button');await text(p,'output','multiple of 6');
          await p.fill('#qty','18');await p.tap('button');await text(p,'output','Saved locally');
          await p.tap('button');await text(p,'output','Already saved');
          await text(p,'output','Request 1');
          await p.fill('#qty','24');await p.tap('button');await text(p,'output','Request 2');
          console.log('PASS local quote, validation, replay and changed quantity');
        }finally{await p.close()}
        const rows=await audit(browser,api.url,resolve(folder,'quote'));
        assert.ok(!hasFailures(rows)&&rows.length===screens.length);
        console.log('PASS quote',rows.length,'viewports');
      }finally{await api.close()}
    }else console.log('Use Node 24+ to include the optional quote example.');
    assert.deepEqual(issues,[]);
    for(const [name,path] of [['lamp',''],['brief','brief.html'],['courtyard','courtyard.html'],['textile','textile.html'],['apply','apply.html']]){
      const runs=await audit(browser,site.url+path,resolve(folder,name));
      assert.equal(runs.length,screens.length);
      if(hasFailures(runs))console.log(runs.filter(r=>hasFailures([r])));
      assert.ok(!hasFailures(runs),name+' viewport check');
      for(const r of runs){
        assert.equal(r.h1,1);
        const warnings=[...r.smallTargets,...r.labelCandidates,...r.offscreenCandidates];
        if(warnings.length)console.log('Review',name,r.width,warnings);
      }
      console.log('PASS',name,runs.length,'viewports');
    }
    console.log('Visual reports',folder);
  }finally{await site.close()}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {chromium}=await import('playwright');
  const browser=await chromium.launch();
  try{await check(browser)}finally{await browser.close()}
}

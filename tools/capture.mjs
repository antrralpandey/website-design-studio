// Make the public evidence from real local pages and fictional records only.
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {preview} from './preview.mjs';
import {quotePreview} from '../examples/quote/server.mjs';
export async function capture(browser){
  const web=await preview(),api=await quotePreview();
  const folder=fileURLToPath(new URL('../docs/proof/',import.meta.url));
  await mkdir(folder,{recursive:true});
  const states=[];
  async function exercise(url,small,fn){
    const page=await browser.newPage({viewport:small?{width:390,height:844}:{width:1440,height:900},hasTouch:small});
    try{
      page.setDefaultTimeout(18000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);await page.evaluate(()=>document.fonts.ready);
      const snap=async name=>{
        await page.evaluate(async()=>{
          await Promise.all([...document.images].filter(el=>el.loading!=='lazy').map(el=>el.decode()));
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        });
        await page.screenshot({path:resolve(folder,name+'.jpg'),quality:92,animations:'disabled'});
        states.push(name);
      };
      await fn(page,snap);
      assert.deepEqual(errors,[]);
    }finally{await page.close()}
  }
  try{
    await exercise(web.url,false,async(p,snap)=>{
      await p.click('input[value=moss]');await p.click('#launch');await p.waitForSelector('#model');
      assert.equal(await p.textContent('#selection'),'Moss');
      await snap('mira');
      await p.click('[data-view="2"]');
      await p.waitForFunction(()=>document.querySelector('#chapter').textContent.includes('Diffuser'));
      await snap('diffuser');
    });
    await exercise(web.url+'courtyard.html',false,async(p,snap)=>{
      await p.click('#walkmode');await p.waitForSelector('#space');
      await snap('courtyard');
      await p.locator('.stop').nth(2).evaluate(node=>node.scrollIntoView({block:'center'}));
      await p.waitForFunction(()=>document.querySelector('#viewname').textContent.includes('Pool'));
      await snap('pool');
      await p.locator('.stop').nth(3).evaluate(node=>node.scrollIntoView({block:'center'}));
      await p.waitForFunction(()=>document.querySelector('#viewname').textContent.includes('Hills'));
      await snap('hills');
    });
    await exercise(web.url+'textile.html',false,async(p,snap)=>{
      await p.check('input[value=hem]');assert.equal(await p.textContent('#price'),'₹8,750');
      await snap('anjali');
      await p.getByRole('button',{name:'3D silk'}).click();
      await p.waitForSelector('#pallu');
      await p.click('#sunset');
      await p.waitForFunction(()=>document.querySelector('#sunset').textContent==='Golden hour');
      await snap('silk');
    });
    await exercise(web.url+'textile.html',true,async(p,snap)=>{
      await p.check('input[value=hem]');await p.tap('#add');await p.waitForSelector('dialog[open]');
      assert.equal(await p.textContent('#total'),'Total ₹8,750');
      await snap('bag');
    });
    await exercise(web.url+'brief.html',false,async(p,snap)=>{
      await p.fill('#brand','Anjali');await p.fill('#goal','Inspect the border and choose a finish');
      await p.selectOption('#language',{label:'Hinglish'});await snap('builder');
    });
    await exercise(api.url,false,async(p,snap)=>{
      await p.selectOption('#sku','TILE-B');await p.fill('#qty','18');await p.click('button');
      await p.waitForFunction(()=>document.querySelector('output').textContent.includes('Saved locally'));
      await p.click('button');
      await p.waitForFunction(()=>document.querySelector('output').textContent.includes('Already saved'));
      await snap('quote');
    });
    console.log(browser.version(),states);
  } finally {await api.close();await web.close()}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {chromium}=await import('playwright');
  const browser=await chromium.launch();
  try{await capture(browser)}finally{await browser.close()}
}

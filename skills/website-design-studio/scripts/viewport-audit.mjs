// A local visual smoke test. Never submit the site’s forms or alter its data.
import {createRequire} from 'node:module';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdir, writeFile} from 'node:fs/promises';

export const screens = [
  [320,568],[390,844],[430,932],[844,390],[768,1024],[1024,768],
  [1280,720],[1366,768],[1440,900],[1920,1080],[2560,1440]
];
export function localURL(raw) {
  const u = new URL(raw);
  if (!['http:', 'https:'].includes(u.protocol) || !['localhost','127.0.0.1','[::1]'].includes(u.hostname)
      || u.username || u.password) throw new Error('Supply a local http(s) preview address without credentials.');
  return u.href;
}
export async function audit(browser, raw, output, widths=screens) {
  const url = localURL(raw);
  const dir = resolve(output);
  await mkdir(dir,{recursive:true});
  const reports = [];
  for (const [width,height] of widths) {
    const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor:1,
      hasTouch:width<=1024, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',e=>errors.push(String(e.message).slice(0,180)));
    try {
      const response=await page.goto(url,{waitUntil:'load',timeout:20000});
      if (response && !response.ok()) errors.push('HTTP '+response.status());
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      });
      const info=await page.evaluate(()=>{
        const width=document.documentElement.clientWidth;
        const visible=el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
        const describe=el=>el.localName+(el.id?'#'+el.id:'')+' '+(el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,44);
        const nodes=Array.from(document.querySelectorAll('main,header,footer,h1,h2,img,button,input,select,textarea,a[href],canvas')).filter(visible);
        const outside=nodes.filter(el=>{const b=el.getBoundingClientRect();return b.left < -1 || b.right > width+1;});
        const controls=nodes.filter(el=>el.matches('button,a[href],input,textarea,select'));
        return {
          title:document.title, pageOverflow:Math.max(0,document.documentElement.scrollWidth-width),
          h1:document.querySelectorAll('h1').length,
          offscreenCandidates:outside.slice(0,15).map(describe),
          missingAlt:[...document.querySelectorAll('img:not([alt])')].map(describe),
          brokenImages:nodes.filter(el=>el.matches('img')&&el.complete&&el.naturalWidth===0&&el.currentSrc).map(describe),
          smallTargets:controls.filter(el=>{const r=el.getBoundingClientRect();return Math.min(r.width,r.height)<24;}).slice(0,18).map(describe),
          labelCandidates:controls.filter(el=>!(el.textContent.trim()||el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||
            el.labels?.length||el.querySelector('img[alt]')||el.matches('input[type=submit],input[type=button]'))).map(describe)
        };
      });
      const screenshot=width+'x'+height+'.png';
      await page.screenshot({path:join(dir,screenshot),fullPage:true,animations:'disabled',timeout:20000});
      reports.push({width,height,screenshot,...info,errors});
    } catch(e){reports.push({width,height,errors:[...errors,String(e.message).slice(0,200)]});}
    finally {await page.close();}
  }
  await writeFile(join(dir,'audit.json'),JSON.stringify(reports,null,2)+'\n');
  return reports;
}
export function hasFailures(rows) {
  return rows.some(r=>r.errors.length || r.pageOverflow>1 || r.missingAlt?.length || r.brokenImages?.length);
}
export function browserLibrary() {
  for(const path of [import.meta.url,pathToFileURL(resolve('package.json')).href]){
    try { return createRequire(path)('playwright'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  }
  throw new Error('Add playwright to the project and install its Chromium browser before running the audit.');
}
async function main(){
  const [, ,raw,output]=process.argv;
  if(!raw){console.log('node viewport-audit.mjs http://127.0.0.1:4173/ ./reports');return;}
  const url=localURL(raw);
  const folder=join(output||'./reports','run-'+Date.now());
  const b=await browserLibrary().chromium.launch();
  try{
    const rows=await audit(b,url,folder);
    console.table(rows.map(r=>({viewport:r.width+'x'+r.height,overflow:r.pageOverflow,errors:r.errors.length,
      alt:r.missingAlt?.length,broken:r.brokenImages?.length,review:r.smallTargets?.length})));
    console.log('Review the screenshots and warnings in',folder);
    if(hasFailures(rows))process.exitCode=1;
  } finally {await b.close();}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)
  main().catch(e=>{console.error(e.message);process.exitCode=1;});

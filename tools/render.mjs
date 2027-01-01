// Render the original demo geometry in a local WebGL-capable Chromium.
import {writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {preview} from './preview.mjs';

const save=(file,url)=>writeFile(fileURLToPath(new URL('../'+file,import.meta.url)), Buffer.from(url.split(',')[1],'base64'));
export async function render(browser,{coverOnly=false}={}){
  const site=await preview();
  try{
    if(!coverOnly){
      for(const [type,w,h,d] of [['mira',1100,1100,1.2],['detail',900,900,1.45],['court',1600,1000,1]]){
        const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:d});
        try{
          await page.goto(site.url);
          await page.setContent('<style>*{margin:0}</style><canvas style="display:block;width:100vw;height:100vh"></canvas>');
          await page.addScriptTag({path:fileURLToPath(new URL('../docs/viewer.js',import.meta.url))});
          await page.evaluate(async type=>{
            const c=document.querySelector('canvas');
            const maps=await StudioLamp.studioAtlas();
            window.obj=type==='court'?StudioLamp.createWalk(c,console.error,maps):StudioLamp.createStage(c,console.error,maps);
          },type);
          // The Poppy and entrance campaign stills are separate editorial artwork.
          const states=type==='mira'?['moss','chalk']:[1,2,3];
          for(const value of states){
            const result=await page.evaluate(([type,value])=>{
              const c=document.querySelector('canvas');
              obj.render(type==='court'?StudioLamp.viewStops[value]:type==='detail'?{progress:value}:{finish:value});
              return c.toDataURL('image/webp',type==='court'?.89:.94);
            },[type,value]);
            await save('docs/media/'+type+'-'+value+'.webp',result);
          }
          await page.evaluate(()=>obj.dispose());
        }finally{await page.close()}
      }
    }
    const page=await browser.newPage({viewport:{width:1280,height:640}});
    try{
      await page.goto(site.url);
      const graphic=await page.evaluate(async()=>{
        const c=document.createElement('canvas');c.width=1280;c.height=640;
        const ctx=c.getContext('2d');
        await Promise.all(['400 95px Italiana','600 26px Manrope','700 22px Manrope','400 17px DMMono'].map(f=>document.fonts.load(f)));
        const photo=new Image();photo.src='media/mira-poppy.webp';await photo.decode();
        const clay='#a7381f', ink='#202e28';
        ctx.fillStyle='#faf7ee';ctx.fillRect(0,0,1280,640);
        ctx.save();ctx.beginPath();ctx.rect(698,0,582,640);ctx.clip();
        const g=ctx.createRadialGradient(925,234,0,979,352,440);
        g.addColorStop(0,'#fff6e6');g.addColorStop(1,'#e4dac6');ctx.fillStyle=g;ctx.fillRect(698,0,582,640);
        ctx.drawImage(photo,669,0,640,640);
        ctx.restore();
        function write(str,x,y,font,col=ink,track=0){
          ctx.font=font;ctx.letterSpacing=track+'px';ctx.fillStyle=col;ctx.fillText(str,x,y);
        }
        ctx.fillStyle=clay;
        for(const [x,y,w,h] of [[0,0,9,17],[0,20,9,11],[12,0,19,8],[12,11,10,20],[25,11,6,20]])ctx.fillRect(55+x,50+y,w,h);
        write('AGENT SKILL    /    01',104,73,'400 18px DMMono',ink,1.3);
        write('Website',50,241,'400 104px Italiana',ink,-3.2);
        write('Design Studio',50,345,'400 98px Italiana',ink,-3.3);
        ctx.beginPath();ctx.arc(51+ctx.measureText('Design Studio').width+11,339,6.4,0,2*Math.PI);ctx.fillStyle=clay;ctx.fill();
        write('Plan, design and test responsive',55,418,'600 30px Manrope',ink,-.9);
        write('websites with AI agents.',55,459,'600 30px Manrope',ink,-.9);
        ctx.fillStyle='#bdbaad';ctx.fillRect(55,531,586,1);
        write('30 BUSINESS TYPES',55,580,'400 17px DMMono',clay,.42);
        write('11 VIEWPORTS',296,580,'400 17px DMMono',clay,.42);
        write('THREE.JS DEMOS',496,580,'400 17px DMMono',clay,.42);
        write('MIRA   /   PRODUCT STUDY',733,45,'400 15px DMMono','#fff9ee',.5);
        write('01',1206,45,'400 15px DMMono','#fff9ee');
        return c.toDataURL('image/png');
      });
      await save('examples/cover.png',graphic);
    }finally{await page.close()}
  }finally{await site.close()}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {chromium}=await import('playwright');
  const browser=await chromium.launch();
  try{await render(browser,{coverOnly:process.argv.includes('--cover-only')})}finally{await browser.close()}
}

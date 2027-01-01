// Optional stills mode on devices without a WebGL 2 context.
// Each tile is a separate camera or lighting pass of the same scene.
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {preview} from './preview.mjs';

export async function frames(browser){
  const server=await preview();
  try{
    for(const [type,width,height,cols,rows] of [
      ['court',864,540,4,3],['silk',624,688,5,2],['lamp',640,640,6,6]
    ]){
      const tab=await browser.newPage({viewport:{width,height}});
      try{
        await tab.goto(server.url);
        await tab.evaluate(()=>{document.body.innerHTML='<canvas style="position:fixed;inset:0;width:100%;height:100%"></canvas>'});
        await tab.addScriptTag({url:server.url+'viewer.js'});
        const data=await tab.evaluate(async({type,width,height,cols,rows})=>{
          const c=document.querySelector('canvas'),img=document.createElement('canvas');
          img.width=width*cols;img.height=height*rows;
          const ctx=img.getContext('2d'),api=window.StudioLamp;
          const fail=message=>{throw Error(message)};
          const engine=type==='court'?api.createWalk(c,fail,await api.studioAtlas()):
            type==='lamp'?api.createStage(c,fail,await api.studioAtlas()):api.createSilk(c,fail,await api.silkSample());
          for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){
            if(type==='court')engine.render(api.viewStops[i],[24,35,50][r]);
            else if(type==='silk')engine.render({angle:(i-2)*.30543,light:r});
            else engine.render({progress:i<4?i:0,angle:i===4?-1.12:i===5?1.12:0,
              finish:['poppy','moss','chalk'][Math.floor(r/2)],light:r%2===0});
            ctx.drawImage(c,i*width,r*height,width,height);
          }
          engine.dispose();return img.toDataURL('image/webp',.82);
        },{type,width,height,cols,rows});
        await writeFile(new URL('../docs/media/'+type+'-frames.webp',import.meta.url),Buffer.from(data.split(',')[1],'base64'));
        console.log(type,rows*cols,'rendered views');
      }finally{await tab.close()}
    }
  }finally{await server.close()}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {chromium}=await import('playwright');
  const browser=await chromium.launch();
  try{await frames(browser)}finally{await browser.close()}
}

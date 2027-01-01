import * as T from 'three';

// Keep the four swatches on the same origin. Decode once, after the user opts in.
async function decode(name){
  const img=new Image();
  img.src='media/'+name+'.webp';
  await img.decode();
  return img;
}
export async function studioAtlas(){
  const img=await decode('atelier');
  const tiles={};
  for(const [i,name] of ['hills','wood','stone','earth'].entries()){
    const size=Math.floor(img.naturalWidth/2),pad=4;
    const c=document.createElement('canvas');
    c.width=c.height=size-2*pad;
    c.getContext('2d').drawImage(img,-size*(i%2)-pad,-size*Math.floor(i/2)-pad);
    tiles[name]=c;
  }
  return tiles;
}
export const silkSample=()=>decode('silk');
export function surface(image,u=1,v=1){
  const texture=new T.Texture(image);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;
  texture.repeat.set(u,v);
  texture.anisotropy=4;texture.needsUpdate=true;
  return texture;
}
export function seeded(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
export function freeScene(scene,gl,extras=[]){
  const owned=new Set(extras);
  scene.traverse(o=>{
    if(o.geometry)owned.add(o.geometry);
    if(o.isInstancedMesh)owned.add(o);
    for(const mat of [o.material].flat()){
      if(!mat)continue;
      owned.add(mat);
      for(const tex of Object.values(mat))if(tex?.isTexture)owned.add(tex);
    }
  });
  for(const item of owned)item.dispose();
  gl.dispose();
}

// Drive a single camera move on demand. Native scroll or a new action interrupts it.
export function move(from,to,draw,ms=780){
  let frame=0;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const start=performance.now();
  function step(now){
    const t=reduce.matches||from===to?1:Math.min(1,Math.max(0,(now-start)/ms));
    draw(t===1?to:from+(to-from)*t*t*(3-2*t));
    if(t<1)frame=requestAnimationFrame(step);
  }
  step(start);
  return ()=>cancelAnimationFrame(frame);
}

// No WebGL context is required for this mode. Do not interpolate pixels
// between poses. Pick the closest frame, and crop only for zoom or pan.
export async function createFrames(canvas,type){
  const sheet=await decode(type+'-frames');
  const ctx=canvas.getContext('2d');
  if(!ctx)throw Error('Canvas unavailable');
  const [cols,rows]=type==='lamp'?[6,6]:type==='court'?[4,3]:[5,2];
  const tw=sheet.naturalWidth/cols,th=sheet.naturalHeight/rows;
  function draw(column,row,zoom=1,pan=0){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(1.75,window.devicePixelRatio||1);
    const dw=Math.round(w*ratio),dh=Math.round(h*ratio);
    if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh}
    const factor=(type==='lamp'?Math.min(dw/tw,dh/th):Math.max(dw/tw,dh/th))*zoom;
    const sw=Math.min(tw,dw/factor),sh=Math.min(th,dh/factor);
    ctx.fillStyle='#24180f';ctx.fillRect(0,0,dw,dh);ctx.imageSmoothingQuality='high';
    ctx.drawImage(sheet,tw*column+(tw-sw)*(.5-pan),th*row+(th-sh)*.5,sw,sh,
      (dw-sw*factor)/2,(dh-sh*factor)/2,sw*factor,sh*factor);
  }
  return {
    stills:true,
    render(state,lens,pan=0){
      if(type==='court'){
        const index=state<.215?0:state<.565?1:state<.85?2:3;
        draw(index,[24,35,50].indexOf(lens),1+Math.abs(pan)*.58,pan*1.6);return;
      }
      if(type==='silk'){
        draw(2+Math.round(state.angle/.30543),state.light,state.zoom);return;
      }
      const pose=Math.round(state.progress);
      const column=pose||((state.angle<-.24)?4:state.angle>.24?5:0);
      const row=['poppy','moss','chalk'].indexOf(state.finish)*2+Number(!state.light);
      draw(column,row,state.zoom);
      return Math.round([68,85,58,88][pose]*state.zoom);
    },
    dispose(){ctx.clearRect(0,0,canvas.width,canvas.height);sheet.removeAttribute('src')}
  };
}

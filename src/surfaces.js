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

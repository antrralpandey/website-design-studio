// An original architectural study of a shaded passage and an open court.
import * as T from 'three';
import {placeCamera} from './rail.js';
export {viewStops} from './rail.js';

export function createWalk(canvas,onFailure){
  const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.07,95);
  const look=new T.Vector3();
  gl.outputColorSpace=T.SRGBColorSpace;
  gl.shadowMap.enabled=true;
  gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate=false;
  gl.shadowMap.needsUpdate=true;
  let seed=2407;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // A small deterministic grain gives the plaster a scale. No external textures.
  function grain(tile=false){
    const paper=document.createElement('canvas');
    paper.width=paper.height=512;
    const ctx=paper.getContext('2d'),raw=ctx.createImageData(512,512);
    for(let i=0;i<raw.data.length;i+=4){
      const v=222+Math.floor(32*random());
      raw.data[i]=v;raw.data[i+1]=v;raw.data[i+2]=v;raw.data[i+3]=255;
    }
    ctx.putImageData(raw,0,0);
    for(let i=0;i<1200;i++){
      ctx.fillStyle='rgba(90,76,52,'+(random()*.11)+')';
      ctx.fillRect(random()*512,random()*512,1+random()*7,1+random()*2);
    }
    if(tile){ctx.strokeStyle='#9e9480';ctx.lineWidth=2;ctx.strokeRect(0,0,512,512)}
    const tex=new T.CanvasTexture(paper);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.repeat.set(tile?11:2,tile?16:2);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  const plaster=grain(),tile=grain(true);
  const paint=(color,map=plaster)=>new T.MeshStandardMaterial({color,map,roughness:.97});
  const clay=paint(0xc0663b), fawn=paint(0xe8cda7), ground=paint(0xebd6b9,tile);
  const sand=paint(0xf1dfbe),limestone=paint(0xe6bf8e),brown=paint(0x563324,null);
  const teak=paint(0x894d29,null),steel=paint(0x312820,null);
  const add=(geometry,material,x,y,z,shadows=true)=>{
    const obj=new T.Mesh(geometry,material);
    obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=shadows;scene.add(obj);
    return obj;
  };
  const cube=new T.BoxGeometry();
  function block(mat,x0,x1,y0,y1,z0,z1){
    const m=add(cube,mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
    m.scale.set(x1-x0,y1-y0,z1-z0);return m;
  }
  const sky=add(new T.SphereGeometry(72,40,32),
    new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
      vertexShader:'varying float elevation; void main(){elevation=position.y/72.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying float elevation;void main(){vec3 col=mix(vec3(.98,.88,.70),vec3(.18,.52,.76),smoothstep(-.08,.64,elevation));gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\n}'}),0,0,0,false);
  const light=new T.DirectionalLight(0xffebce,2.18);
  light.position.set(7.8,10,4.45);light.target.position.set(0,0,1);
  Object.assign(light.shadow.camera,{near:.3,far:40,left:-12,right:12,top:12,bottom:-12});
  light.shadow.camera.updateProjectionMatrix();light.castShadow=true;
  light.shadow.mapSize.set(1536,1536);light.shadow.normalBias=.014;light.shadow.bias=-.00012;
  scene.add(light,light.target,new T.HemisphereLight(0xfff7ec,0xe4b697,1.72));
  // Court boundary, limestone floor, entry and shaded slats.
  block(ground,-8,8,-.14,0,-8,15);
  block(clay,-8,-2.6,0,5.6,3.65,6.55);
  block(sand,1.85,7.5,0,3.96,3.65,5.36);
  block(sand,-2.6,1.85,3.26,3.96,3.65,5.36);
  block(clay,-6.4,-6,0,4.9,-6,4);
  block(fawn,6,6.45,0,3.5,-6,4);
  block(brown,2.35,3.97,.025,3.15,5.36,5.45);
  for(let i=0;i<20;i++)block(i%3?teak:brown,2.38+i*.079,2.443+i*.079,.04,3.12,5.45,5.5);
  block(steel,2.49,2.53,.82,1.5,5.48,5.6);
  block(limestone,1.93,6.1,0,.25,5.75,6.37);
  block(sand,1.93,6.1,.25,.35,5.75,6.37);
  // Offset portico with gaps that let a pattern of light reach the paving.
  block(steel,-2.65,4,3.07,3.18,8.05,8.2);
  for(const x of [-2.6,1.82,3.8])block(steel,x,x+.087,0,3.14,8.06,8.16);
  for(let i=0;i<19;i++)block(teak,-2.74+i*.37,-2.61+i*.37,3.18,3.32,5.3,8.42);
  // A real opening through the rear wall. Hills are outside the court.
  const wall=new T.Shape();
  wall.moveTo(-6.4,0);wall.lineTo(6.45,0);wall.lineTo(6.45,5.95);wall.lineTo(-6.4,5.95);wall.closePath();
  const circle=new T.Path();
  circle.absarc(.38,3.26,1.87,0,Math.PI*2,true);wall.holes.push(circle);
  add(new T.ExtrudeGeometry(wall,{depth:.37,bevelEnabled:false,curveSegments:80}),clay,0,0,-5.82);
  const range=[0xc1ad92,0x918c76,0x737965];
  for(let n=0;n<3;n++){
    const hill=new T.Shape();
    hill.moveTo(-35,-4);
    for(let j=0;j<=48;j++){
      const x=-35+j*1.5;
      hill.lineTo(x,5.6-n*1.5+1.45*Math.sin(x*.21+2*n)+.9*Math.cos(x*.32+n)+random()*.4);
    }
    hill.lineTo(37,-4);hill.closePath();
    add(new T.ShapeGeometry(hill),new T.MeshBasicMaterial({color:range[n],side:T.DoubleSide}),0,0,-31+n*6,false);
  }
  // Long raised water basin and stone coping. A low roughness surface catches the sun.
  block(limestone,1.07,5.88,0,.35,-5.4,2.6);
  const water=new T.MeshStandardMaterial({color:0x508a87,roughness:.29,metalness:.07});
  // Static ripples. They need no independent animation clock.
  const ripples=new Uint8Array(256*256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const a=x/256*Math.PI*2,b=y/256*Math.PI*2;
    ripples[y*256+x]=Math.round(119+49*Math.sin(10*b+2*Math.sin(3*a+b))+39*Math.sin(17*b+Math.cos(7*a+b))+11*Math.cos(4*a+31*b));
  }
  const waves=new T.DataTexture(ripples,256,256,T.RedFormat);
  waves.wrapS=waves.wrapT=T.RepeatWrapping;waves.repeat.set(3,6);
  waves.minFilter=waves.magFilter=T.LinearFilter;waves.needsUpdate=true;
  water.bumpMap=waves;water.bumpScale=.043;
  water.metalness=.05;
  water.emissive.setHex(0x1e3531);
  block(water,1.22,5.74,.35,.39,-5.24,2.44);
  for(const [x0,x1] of [[1.06,1.23],[5.73,5.9]])block(sand,x0,x1,.35,.48,-5.43,2.63);
  for(const [z0,z1] of [[2.43,2.63],[-5.43,-5.23]])block(sand,1.23,5.73,.35,.48,z0,z1);
  for(let i=0;i<10;i++){
    const x=-6+i*.29;
    block(limestone,x,x+.29,0,2-i*.2,-4.87,-2.6);
    block(sand,x,x+.3,1.95-i*.2,2-i*.2,-4.87,-2.6);
  }
  block(fawn,-6,-4.25,0,.48,-1.4,2.95);
  block(sand,-6,-4.23,.48,.58,-1.43,2.98);
  // A stylised desert planting. Batch the leaves to keep draw calls down.
  const leafGeo=new T.SphereGeometry(1,6,5);
  const leaves=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({roughness:1}),200);
  const dummy=new T.Object3D();
  for(let cluster=0;cluster<4;cluster++){
    const [x,y,z,scale]=[[-4.83,.58,-.3,1.3],[-4.87,.58,1.4,.85],[5.12,0,7.12,1.58],[-3.65,0,7.25,1.12]][cluster];
    for(let i=0;i<50;i++){
      const id=50*cluster+i, a=i*2.39996, u=i/50;
      const len=scale*(.56+random()*.42);
      dummy.position.set(x+Math.sin(a)*u*.48*scale,y+(.57-u*.35)*len,z+Math.cos(a)*u*.48*scale);
      dummy.rotation.set(0,a,-.12-u*1.25,'YXZ');
      dummy.rotation.y-=Math.PI*.5;
      dummy.scale.set(.085*scale,len*.63,.024*scale);dummy.updateMatrix();
      leaves.setMatrixAt(id,dummy.matrix);leaves.setColorAt(id,new T.Color().setHSL(.21+random()*.06,.2,.1+random()*.11));
    }
  }
  leaves.castShadow=leaves.receiveShadow=true;scene.add(leaves);
  let stopped=false,w=0,h=0,density=0;
  const lost=e=>{e.preventDefault();onFailure('The tour paused. Use the still views below.')};
  canvas.addEventListener('webglcontextlost',lost);
  return {
    render(t){
      if(stopped||!canvas.clientWidth||!canvas.clientHeight)return;
      const a=canvas.clientWidth,b=canvas.clientHeight,d=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(2100000/(a*b)));
      if(w!==a||h!==b||density!==d){
        w=a;h=b;density=d;gl.setPixelRatio(d);gl.setSize(w,h,false);
        camera.aspect=w/h;
        camera.fov=T.MathUtils.clamp(47+(1.5-w/h)*13,41,68);
        camera.updateProjectionMatrix();
      }
      placeCamera(camera,t,look);sky.position.copy(camera.position);gl.render(scene,camera);
    },
    dispose(){
      if(stopped)return;stopped=true;
      canvas.removeEventListener('webglcontextlost',lost);
      const owned=new Set([plaster,tile,leaves,waves]);
      scene.traverse(obj=>{if(obj.geometry)owned.add(obj.geometry);if(obj.material)owned.add(obj.material)});
      for(const x of owned)x.dispose();
      light.shadow.dispose();gl.dispose();
    }
  };
}

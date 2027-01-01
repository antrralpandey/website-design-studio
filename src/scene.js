// An original rotational solid, expressed in model units. One unit represents 10 cm.
import * as T from 'three';
import {surface,seeded,freeScene} from './surfaces.js';
export {studioAtlas,silkSample,move,createFrames} from './surfaces.js';

export const colours = {poppy:0xc4250b, moss:0x246049, chalk:0xe6d3b1};
const p = Math.PI;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>a+(b-a)*t;
function makeLamp(){
  const model=new T.Group();
  const shell=new T.MeshPhysicalMaterial({color:colours.poppy,metalness:.23,roughness:.36,clearcoat:.66,clearcoatRoughness:.105});
  const brass=new T.MeshStandardMaterial({color:0xdaa762,metalness:.9,roughness:.24});
  const rubber=new T.MeshStandardMaterial({color:0x241c15,roughness:.87});
  const dark=new T.MeshStandardMaterial({color:0x342d24,roughness:.55,metalness:.31});
  const diffuser=new T.MeshStandardMaterial({color:0xfff2ce,emissive:0xffc576,emissiveIntensity:1.1,roughness:.51});
  const rib=new T.MeshStandardMaterial({color:0xe5b462,metalness:.86,roughness:.31});
  const add=(geo,mat,parent=model)=>{
    const m=new T.Mesh(geo,mat);
    parent.add(m);
    return m;
  };
  const lathe=(pts,mat,parent=model,segments=96)=>add(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),segments),mat,parent);
  const cylinder=(r,h,y,mat)=>{const m=add(new T.CylinderGeometry(r,r,h,80),mat);m.position.y=y;return m};
  const ring=(r,t,y,mat)=>{
    const o=add(new T.TorusGeometry(r,t,12,96),mat);
    o.rotation.x=p/2;o.position.y=y;
  };
  cylinder(.8,.06,.032,rubber);
  lathe([[0,.045],[.79,.045],[.85,.055],[.895,.08],[.91,.12],[.91,.245],[.895,.285],[.85,.32],[.75,.335],[.54,.34],[.41,.37],[.34,.42],[.31,.5],[.31,.55],[0,.55]],shell);
  ring(.905,.009,.145,brass);
  cylinder(.295,.09,.555,brass);
  // Fine longitudinal flutes catch the environment reflections without a texture.
  function flutes(r,h,count,y,depth,material,parent){
    const g=new T.CylinderGeometry(r,r,h,count*10,1,true);
    const a=g.getAttribute('position');
    for(let i=0;i<a.count;i++){
      const q=(i%(count*10+1))*2*p/(count*10);
      const rad=r+depth*Math.cos(q*count);
      a.setXYZ(i,Math.sin(q)*rad,a.getY(i),Math.cos(q)*rad);
    }
    g.computeVertexNormals();
    const m=add(g,material,parent);m.position.y=y;return m;
  }
  cylinder(.245,1.66,1.415,brass);
  flutes(.265,1.66,64,1.415,.008,rib,model);
  for(const y of [.61,2.174])ring(.269,.015,y,brass);
  cylinder(.32,.11,2.215,dark);
  // A radial control on a shallow mounting. Its ridges and pointer rotate with the body.
  const dial=new T.Group();model.add(dial);dial.position.set(.41,.345,.45);
  lathe([[0,0],[.132,0],[.146,.018],[.142,.049],[0,.049]],dark,dial,64);
  flutes(.131,.12,32,.104,.0048,brass,dial);
  lathe([[0,.045],[.127,.045],[.131,.16],[.118,.174],[0,.174]],brass,dial,64);
  const pointer=add(new T.BoxGeometry(.011,.003,.075),rubber,dial);
  pointer.position.set(.016,.175,.065);pointer.rotation.y=.25;
  for(let n=-5;n<=5;n++){
    const mark=add(new T.BoxGeometry(.005,.006,n%5===0?.037:.021),brass);
    const a=n*.28+2.4;
    const x=.41+.18*Math.sin(a), z=.45-.18*Math.cos(a);
    mark.position.set(x,.341+(Math.min(.75,Math.max(.54,Math.hypot(x,z)))-.54)*(-.005/.21),z);
    mark.rotation.y=-a;
  }
  // Opal lens, rolled lip, then the outside of the spun shade.
  lathe([[0,2.175],[.33,2.175],[.97,2.192],[1.34,2.245],[1.48,2.292],[1.493,2.32]],diffuser);
  const curve=[[1.475,2.278],[1.493,2.24],[1.525,2.227],[1.553,2.236],[1.565,2.259]];
  for(let k=0;k<=42;k++){
    const a=k*p/84;
    curve.push([1.566*Math.cos(a),2.273+1.15*Math.sin(a)]);
  }
  lathe(curve,shell,model,128);ring(1.538,.013,2.232,brass);
  cylinder(.153,.045,3.432,dark);
  lathe([[0,3.445],[.139,3.445],[.138,3.493],[.125,3.508],[.091,3.513],[0,3.513]],brass);
  // The cord exits at the back and lies on the ground.
  const points=[[.41,.145,-.62],[.86,.087,-.98],[1.49,.031,-1.045],[2.15,.031,-.6],[2.76,.031,-.3],[3.7,.031,-.62],[5.4,.031,-1.6]].map(q=>new T.Vector3(...q));
  const cord=new T.CatmullRomCurve3(points);
  add(new T.TubeGeometry(cord,72,.025,8,false),rubber);
  return {model,shell,diffuser,cord,brass,rib};
}
function pool(scene,colour,opacity,x,z,width,depth){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d'), grad=ctx.createRadialGradient(96,96,0,96,96,96);
  for(const [u,a] of [[0,1],[.32,.83],[.55,.46],[.8,.1],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,192,192);
  const m=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({
    color:colour,map:new T.CanvasTexture(canvas),transparent:true,opacity,depthWrite:false,toneMapped:false
  }));
  m.position.set(x,.001,z);m.rotation.x=-p/2;scene.add(m);return m;
}
// Cool window panes and two warmer studio flags reflected in the enamel.
// The virtual set is baked to a filtered radiance map once per session.
function studioLights(gl){
  const room=new T.Scene();
  room.background=new T.Color(0x211811);
  function panel(x,y,z,w,h,color,power){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    m.material.color.multiplyScalar(power);m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m);
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const m=new T.Mesh(new T.PlaneGeometry(1.28,1.56),new T.MeshBasicMaterial({side:T.DoubleSide,color:0xb6daff}));
    m.material.color.multiplyScalar(3.2-j*.5);
    m.rotation.y=p/2;m.position.set(-4.7,5.9-j*1.7,-1+i*1.43);
    room.add(m);
  }
  panel(4.2,4.1,-2.5,1.3,4.6,0xffc085,5.2);
  panel(1,6,2,4,2,0xffeacc,1.25);
  panel(3,.3,3,.6,4,0xffe9c2,2.5);
  panel(-1.9,1.7,4.6,2.3,1.2,0xffe5c5,1.1);
  panel(-.2,-4,0,10,10,0xca7844,.45);
  const pm=new T.PMREMGenerator(gl);
  const env=pm.fromScene(room,0,.1,22,{size:256});pm.dispose();
  room.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  return env;
}

// An out-of-focus room behind the real tabletop. It stays outside the focal plane.
function readingRoom(atlas){
  const c=document.createElement('canvas');c.width=1280;c.height=960;
  const g=c.getContext('2d'),rand=seeded(159);
  g.fillStyle='#2b2419';g.fillRect(0,0,1280,960);
  g.globalAlpha=.17;g.drawImage(atlas.earth,0,0,1280,960);g.globalAlpha=1;
  g.drawImage(atlas.hills,0,0,620,620,0,0,366,960);
  g.fillStyle='rgba(8,27,59,.81)';g.fillRect(0,0,368,960);
  g.fillStyle='#0b0e12';
  for(const x of [148,345])g.fillRect(x,0,23,960);
  for(const y of [165,375,585,795])g.fillRect(0,y,366,20);
  g.fillStyle='#170e07';g.fillRect(922,0,380,960);
  for(let j=0;j<6;j++){
    for(let i=0;i<10;i++){
      g.fillStyle=['#453020','#995b2b','#2f2926','#70381a','#775437'][i%5];
      g.fillRect(960+i*30,155*j+27*rand(),18+8*rand(),124);
    }
  }
  for(let i=0;i<90;i++){
    const x=rand()<.5?rand()*329:980+rand()*300;
    g.beginPath();g.arc(x,rand()*960,2+rand()*12,0,p*2);
    g.fillStyle='rgba(255,181,90,'+(.07+rand()*.55)+')';g.fill();
  }
  const blur=document.createElement('canvas');blur.width=1280;blur.height=960;
  const ctx=blur.getContext('2d');ctx.filter='blur(8px)';ctx.drawImage(c,-16,-16,1312,992);
  return surface(blur);
}
export function createStage(canvas,onFailure,atlas){
  const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;
  gl.toneMappingExposure=1.02;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.045,72);
  const env=studioLights(gl);
  scene.environment=env.texture;scene.environmentIntensity=.76;
  scene.background=new T.Color(0x211a15);
  const {model,shell,diffuser,cord,rib,brass}=makeLamp();scene.add(model);
  const plane=(w,h,mat)=>{const obj=new T.Mesh(new T.PlaneGeometry(w,h),mat);scene.add(obj);return obj};
  const wood=surface(atlas.wood,3,2.6);
  const table=plane(30,22,new T.MeshStandardMaterial({
    color:0xd7c4a5,map:wood,bumpMap:wood,bumpScale:.012,roughness:.52,metalness:.06
  }));
  table.rotation.x=-p/2;table.position.z=7;
  const backdrop=plane(10.5,8.25,new T.MeshBasicMaterial({map:readingRoom(atlas),color:0xbfbdb9,toneMapped:false}));
  backdrop.position.set(0,2.8,-4.08);
  // Soft penumbra at the base, narrow cable shadow and the glow on the far wall.
  const wallLight=pool(scene,0xff9a35,.28,0,-4.025,7,6);wallLight.rotation.x=0;wallLight.position.y=.46;
  wallLight.material.blending=T.AdditiveBlending;
  const shade=pool(scene,0x180b03,.59,.36,-.04,3.4,2.75);shade.renderOrder=1;
  const foot=pool(scene,0x090401,.89,0,0,2.58,2.58);foot.renderOrder=2;
  const contact=pool(scene,0x040302,.98,0,0,2.12,2.12);contact.renderOrder=3;
  const shadow=new T.Mesh(new T.TubeGeometry(cord,80,.039,8,false),
    new T.MeshBasicMaterial({color:0x100804,opacity:.63,transparent:true,depthWrite:false}));
  shadow.scale.y=.07;shadow.position.x=.014;shadow.renderOrder=2;model.add(shadow);
  const halo=pool(scene,0xffa12e,.26,0,-.38,6.1,5.6);
  halo.material.blending=T.AdditiveBlending;
  const grain=document.createElement('canvas');grain.width=grain.height=512;
  const ctx=grain.getContext('2d'),noise=ctx.createImageData(512,512),random=seeded(106);
  for(let i=0;i<noise.data.length;i+=4){
    const a=188+67*random();noise.data.set([a,a,a,255],i);
  }
  ctx.putImageData(noise,0,0);
  const lacquer=surface(grain,4,1);
  lacquer.colorSpace=T.NoColorSpace;
  shell.roughnessMap=lacquer;shell.bumpMap=lacquer;shell.bumpScale=.0016;
  const key=new T.DirectionalLight(0xffe7cd,1.24);key.position.set(-4,6,6);scene.add(key);
  const rim=new T.DirectionalLight(0xffc080,.96);rim.position.set(5,4,-5);scene.add(rim);
  const back=new T.DirectionalLight(0x9bc8ff,1.15);back.position.set(-5,2,-4);scene.add(back);
  // The ring of downlights spreads energy across the desk and around the flutes.
  const lightRig=new T.Group();scene.add(lightRig);
  for(let n=0;n<4;n++){
    const phi=n*p/2+.46;
    const led=new T.SpotLight(0xffc476,5.8,6.8,1.0,.88,1.76);
    led.position.set(.89*Math.cos(phi),2.12,.89*Math.sin(phi));
    led.target.position.set(.76*Math.cos(phi),0,.76*Math.sin(phi));lightRig.add(led,led.target);
  }
  const glint=new T.Mesh(new T.TorusGeometry(1.504,.015,12,128),
    new T.MeshBasicMaterial({color:0xffdc89,toneMapped:false}));
  glint.rotation.x=p/2;glint.position.y=2.222;lightRig.add(glint);
  const bounce=new T.PointLight(0xffa343,1.65,4.1,1.6);bounce.position.set(.26,1.86,1.08);lightRig.add(bounce);
  const down=new T.SpotLight(0xffdf91,11,5,1.08,1,1.8);
  down.position.set(0,1.86,-.6);down.target.position.set(0,0,-1.52);
  lightRig.add(down,down.target);
  const poses=[
    // Framing height, point of interest, elevation, azimuth, lens in mm
    [4.50,1.71,.145,-.14,68],
    [2.14,2.83,.20,.52,85],
    [2.46,1.97,-.265,1.18,58],
    [1.50,.47,.48,.36,88]
  ];
  let stopped=false,prevW=0,prevH=0,prevDPR=0;
  const lost=e=>{e.preventDefault();onFailure('The 3D context was lost. The still image remains available.')};
  canvas.addEventListener('webglcontextlost',lost);
  function render({progress=0,angle=0,tilt=0,light=true,finish='poppy',zoom=1}={}){
    if(stopped)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2100000/(w*h)));
    if(w!==prevW||h!==prevH||prevDPR!==d){
      gl.setPixelRatio(d);gl.setSize(w,h,false);camera.aspect=w/h;
      prevW=w;prevH=h;prevDPR=d;
    }
    const a=clamp(progress,0,3),idx=Math.min(2,Math.floor(a)),f=a-idx;
    const [height,targetY,vert,az,lens]=poses[idx].map((v,i)=>mix(v,poses[idx+1][i],f));
    const radius=height*lens/24*Math.max(1,(.81+Math.min(a,1)*.09)/camera.aspect);
    const pitch=clamp(vert+tilt,Math.asin(Math.min(1,(.09-targetY)/radius)),1.04);
    camera.fov=2*Math.atan(12/(lens*zoom))*180/p;camera.updateProjectionMatrix();
    camera.position.set(0,targetY+radius*Math.sin(pitch),radius*Math.cos(pitch));
    camera.lookAt(0,targetY,0);
    model.rotation.y=angle-az;
    shell.color.setHex(colours[finish]??colours.poppy);
    diffuser.emissiveIntensity=light?2.1:0;
    for(const m of [rib,brass]){
      m.emissive.setHex(0xff8e24);m.emissiveIntensity=light?.052:0;
    }
    lightRig.visible=wallLight.visible=halo.visible=light;
    gl.render(scene,camera);
    return Math.round(lens*zoom);
  }
  function dispose(){
    if(stopped)return;stopped=true;canvas.removeEventListener('webglcontextlost',lost);
    freeScene(scene,gl,[env]);
  }
  return {render,dispose};
}
export {createWalk,viewStops} from './courtyard.js';
export {createSilk} from './silk.js';

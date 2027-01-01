// An original rotational solid, expressed in model units. One unit represents 10 cm.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const colours = {poppy:0xbd3714, moss:0x34594b, chalk:0xd8c6a2};
const p = Math.PI;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>a+(b-a)*t;
function makeLamp(){
  const model=new T.Group();
  const shell=new T.MeshStandardMaterial({color:colours.poppy,metalness:.32,roughness:.445});
  const brass=new T.MeshStandardMaterial({color:0xc09956,metalness:.82,roughness:.29});
  const rubber=new T.MeshStandardMaterial({color:0x241c15,roughness:.87});
  const dark=new T.MeshStandardMaterial({color:0x342d24,roughness:.55,metalness:.31});
  const diffuser=new T.MeshStandardMaterial({color:0xfff2ce,emissive:0xffc576,emissiveIntensity:1.1,roughness:.51});
  const rib=new T.MeshStandardMaterial({color:0xd8a25b,metalness:.58,roughness:.32});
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
    const g=new T.CylinderGeometry(r,r,h,count*5,1,true);
    const a=g.getAttribute('position');
    for(let i=0;i<a.count;i++){
      const q=(i%(count*5+1))*2*p/(count*5);
      const rad=r+depth*Math.cos(q*count);
      a.setXYZ(i,Math.sin(q)*rad,a.getY(i),Math.cos(q)*rad);
    }
    g.computeVertexNormals();
    const m=add(g,material,parent);m.position.y=y;return m;
  }
  cylinder(.245,1.66,1.415,brass);
  flutes(.265,1.66,48,1.415,.009,rib,model);
  for(const y of [.61,2.174])ring(.269,.015,y,brass);
  cylinder(.32,.11,2.215,dark);
  // A radial control on a shallow mounting. Its ridges and pointer rotate with the body.
  const dial=new T.Group();model.add(dial);dial.position.set(.41,.345,.45);
  lathe([[0,0],[.132,0],[.146,.018],[.142,.049],[0,.049]],dark,dial,64);
  flutes(.131,.12,32,.104,.0048,brass,dial);
  lathe([[0,.045],[.127,.045],[.131,.16],[.118,.174],[0,.174]],brass,dial,64);
  const pointer=add(new T.BoxGeometry(.011,.003,.075),rubber,dial);
  pointer.position.set(.016,.175,.065);pointer.rotation.y=.25;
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
  return {model,shell,diffuser,cord};
}
function pool(scene,colour,opacity,x,z,width,depth){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d'), grad=ctx.createRadialGradient(96,96,0,96,96,96);
  for(const [u,a] of [[0,1],[.32,.83],[.55,.46],[.8,.1],[1,0]])grad.addColorStop(u,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,192,192);
  const m=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({
    color:colour,map:new T.CanvasTexture(canvas),transparent:true,opacity,depthWrite:false,toneMapped:false
  }));
  m.position.set(x,-.008,z);m.rotation.x=-p/2;scene.add(m);return m;
}
export function createStage(canvas,onFailure){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.055,65);
  const sky=new RoomEnvironment();
  const pmrem=new T.PMREMGenerator(renderer);
  const env=pmrem.fromScene(sky,.055,.1,50,{size:128});
  scene.environment=env.texture;scene.environmentIntensity=.46;
  sky.dispose();pmrem.dispose();
  const {model,shell,diffuser,cord}=makeLamp();scene.add(model);
  const poolLight=pool(scene,0xffce7d,.45,0,0,6.9,6.9);
  poolLight.renderOrder=1;
  const cloud=pool(scene,0x673514,.22,.62,-.08,4.75,3.45);cloud.renderOrder=2;
  const contact=pool(scene,0x3f230e,.58,0,0,2.92,2.92);contact.renderOrder=3;
  const foot=pool(scene,0x2f221b,.8,.03,0,2.2,2.2);foot.renderOrder=4;
  const shadow=new T.Mesh(new T.TubeGeometry(cord,64,.029,6,false),new T.MeshBasicMaterial({color:0x402814,opacity:.15,transparent:true}));
  shadow.scale.y=.07;shadow.position.x=.022;shadow.renderOrder=2;model.add(shadow);
  const key=new T.DirectionalLight(0xffedd9,1.8);key.position.set(-5,8,5);scene.add(key);
  const rim=new T.DirectionalLight(0xffecc6,.82);rim.position.set(3,6,-4);scene.add(rim);
  const glow=new T.PointLight(0xffab50,1.7,5,1.65);glow.position.set(0,1.88,.73);scene.add(glow);
  const poses=[
    [8.75,1.66,.26,-.24],
    [6.62,2.67,.12,.46],
    [5.35,1.87,-.2,1.16],
    [5.65,.70,.37,.33]
  ];
  let stopped=false, prevW=0,prevH=0,prevDPR=0;
  const lost=e=>{e.preventDefault();onFailure('The 3D context was lost. The still image remains available.')};
  canvas.addEventListener('webglcontextlost',lost);
  function render({progress=0,angle=0,tilt=0,light=true,finish='poppy',zoom=1}={}){
    if(stopped)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(1.65,window.devicePixelRatio||1,Math.sqrt(1700000/(w*h)));
    if(w!==prevW||h!==prevH||prevDPR!==d){
      renderer.setPixelRatio(d);renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
      prevW=w;prevH=h;prevDPR=d;
    }
    const a=clamp(progress,0,3),idx=Math.min(2,Math.floor(a)),f=a-idx;
    const [dist,targetY,vert,az]=poses[idx].map((v,i)=>mix(v,poses[idx+1][i],f*f*(3-2*f)));
    const radius=dist*Math.max(1,.88/camera.aspect)/zoom;
    const pitch=clamp(vert+tilt,-.31,1.04);
    camera.position.set(0,targetY+radius*Math.sin(pitch),radius*Math.cos(pitch));
    camera.lookAt(0,targetY,0);
    model.rotation.y=angle-az;
    shell.color.setHex(colours[finish]??colours.poppy);
    diffuser.emissiveIntensity=light?1.2:0;
    poolLight.visible=glow.visible=light;
    renderer.render(scene,camera);
  }
  function dispose(){
    if(stopped)return;
    stopped=true;canvas.removeEventListener('webglcontextlost',lost);
    const owned=new Set();
    scene.traverse(o=>{
      if(o.geometry)owned.add(o.geometry);
      if(o.material){owned.add(o.material);if(o.material.map)owned.add(o.material.map);}
    });
    for(const res of owned)res.dispose();
    env.dispose();renderer.dispose();
  }
  return {render,dispose};
}

export {createWalk,viewStops} from './courtyard.js';

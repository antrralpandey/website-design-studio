// A hanging sample of the pallu. The weave is an albedo map. Folds, hem,
// thread bundles, cast shadows and highlights are all in model space.
import * as T from 'three';
import {freeScene,surface,seeded} from './surfaces.js';

export function createSilk(canvas,onFailure,image){
  const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(25,1,.1,60);
  const rand=seeded(1941),map=surface(image);
  const fabric=new T.MeshPhysicalMaterial({map,bumpMap:map,bumpScale:.004,
    roughness:.5,sheen:.68,sheenRoughness:.45,sheenColor:0xef8060,side:T.DoubleSide,
    specularColor:0xffba76,metalness:.08,vertexColors:true});
  // Golden thread has a stronger directional highlight than dyed silk.
  fabric.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      float thread=smoothstep(.042,.46,diffuseColor.g);
      roughnessFactor=mix(roughnessFactor,.29,thread);
      metalnessFactor=mix(.04,.46,thread);
    `);
  };
  function fold(u,v){
    const x=(u-.5)*4.4,y=v*5.2;
    const phase=x*7.33+.70*Math.sin(y*1.21+x*1.04)+.25*Math.sin(2*x+1.5*y);
    const ridge=.215*Math.sin(phase)+.064*Math.sin(phase*2.03+.7)+.038*Math.cos(x*3.5-4*y);
    const sag=.12*Math.cos(3.6*x+.45)+.07*Math.sin(7*x);
    return new T.Vector3(x+.22*Math.sin(y*.86),y+.23*x+sag-.38,ridge*(1+.17*Math.cos(.78*y))+x*x*.044);
  }
  const geo=new T.PlaneGeometry(1,1,260,152);
  const {uv,position}=geo.attributes,colors=[];
  for(let i=0;i<position.count;i++){
    const point=fold(uv.getX(i),uv.getY(i));
    position.setXYZ(i,point.x,point.y,point.z);
    const value=T.MathUtils.clamp(.83+point.z*.75,.43,1);
    colors.push(value,value,value);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const cloth=new T.Mesh(geo,fabric);cloth.receiveShadow=cloth.castShadow=true;
  scene.add(cloth);
  const tassels=new T.Group();scene.add(tassels);
  const red=new T.MeshStandardMaterial({color:0x800f0d,roughness:.55});
  const gold=new T.MeshStandardMaterial({color:0xffb84a,metalness:.49,roughness:.3});
  const strands=[],threadColors=[];
  for(let i=0;i<19;i++){
    const start=fold((i+.5)/19,0),group=new T.Group();
    group.position.copy(start);group.rotation.z=(rand()-.5)*.16;tassels.add(group);
    const add=(geometry,y,material)=>{
      const o=new T.Mesh(geometry,material);o.position.y=y;
      o.castShadow=o.receiveShadow=true;group.add(o);
    };
    add(new T.CylinderGeometry(.018,.03,.12,12),-.035,red);
    add(new T.CylinderGeometry(.036,.04,.077,16),-.119,gold);
    add(new T.CylinderGeometry(.031,.081,.29,20),-.298,red);
    for(let j=0;j<54;j++){
      const a=j*2.39996;
      const c=new T.Color().setHSL(.006,.82,.075+rand()*.18);
      const x=Math.cos(a),z=Math.sin(a),end=-.43-rand()*.048;
      const tip=new T.Vector3(.083*x,end,.083*z).applyQuaternion(group.quaternion).add(start);
      strands.push(start.x+.032*x,start.y-.13,start.z+.032*z,tip.x,tip.y,tip.z);
      threadColors.push(c.r,c.g,c.b,c.r,c.g,c.b);
    }
  }
  const strandGeo=new T.BufferGeometry();
  strandGeo.setAttribute('position',new T.Float32BufferAttribute(strands,3));
  strandGeo.setAttribute('color',new T.Float32BufferAttribute(threadColors,3));
  scene.add(new T.LineSegments(strandGeo,new T.LineBasicMaterial({vertexColors:true})));
  scene.background=new T.Color(0x2e1815);
  const back=new T.Mesh(new T.PlaneGeometry(24,18),new T.MeshStandardMaterial({color:0x673e2d}));
  back.position.z=-.68;back.receiveShadow=true;scene.add(back);
  const sun=new T.DirectionalLight(0xffebcd,2.64);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{near:.1,far:19,left:-3.2,right:3.2,top:3.7,bottom:-3.7});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.009;
  const fill=new T.HemisphereLight(0xfff4e9,0xf9cab2,1.3);
  const edge=new T.DirectionalLight(0xffc978,1.65);edge.position.set(4,4,1.3);scene.add(sun,fill,edge);
  let lastLight=null,stopped=false;
  const lost=e=>{e.preventDefault();onFailure()};
  canvas.addEventListener('webglcontextlost',lost);
  return {
    render({angle=0,light=0,zoom=1}={}){
      if(stopped)return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(1700000/(w*h)));
      if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){
        gl.setPixelRatio(d);gl.setSize(w,h,false);
      }
      if(light!==lastLight){
        sun.color.setHex(light?0xffcd84:0xfff1de);
        sun.position.set(light?5.1:-3.8,light?1.7:3.1,light?2.9:4.6);
        fill.intensity=light?1.05:1.49;edge.intensity=light?1.1:.66;
        gl.shadowMap.needsUpdate=true;lastLight=light;
      }
      cam.aspect=w/h;
      const radius=7.2,center=.62-(zoom-1)*.20;
      cam.position.set(radius*Math.sin(angle),center+.28,radius*Math.cos(angle));
      cam.lookAt(0,center,0);cam.fov=2*Math.atan(12/(54*zoom*Math.max(1,cam.aspect/1.14)))*180/Math.PI;
      cam.updateProjectionMatrix();gl.render(scene,cam);
    },
    dispose(){
      if(stopped)return;stopped=true;canvas.removeEventListener('webglcontextlost',lost);
      freeScene(scene,gl,[sun.shadow]);
    }
  };
}

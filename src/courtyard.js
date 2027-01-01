// Court House, dimensions in metres. Render only when a viewpoint changes.
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {surface,seeded,freeScene} from './surfaces.js';
import {placeCamera} from './rail.js';
export {viewStops} from './rail.js';

// Planar mirror with perturbed reflection coordinates, teal absorption and
// Fresnel weighting. The projected scene is rebuilt from the current camera.
function basin(){
  const shader={...Reflector.ReflectorShader,fragmentShader:`
    varying vec4 vUv;
    uniform sampler2D tDiffuse;
    varying vec2 location;
    varying vec3 sight;
    void main(){
      vec2 p=location*vec2(4.52,7.68);
      float a=sin(p.y*48.+sin(p.x*7.+p.y*9.)*2.1+cos(p.x*19.));
      float b=sin(79.*p.y+14.*p.x+cos(p.x*11.-p.y*9.)*3.);
      float c=sin(17.*p.x-36.*p.y+sin(p.y*19.)*2.+a*.65);
      float d=sin(21.*p.y+cos(p.x*8.)+b*.54);
      vec2 deflect=vec2(c*.6+a*.33,a+b*.7+d*.67);
      vec2 co=vUv.xy/vUv.w+deflect*vec2(.003,.007);
      vec3 reflection=texture2D(tDiffuse,clamp(co,vec2(.002),vec2(.998))).rgb;
      float fresnel=pow(1.-abs(normalize(sight).y),3.);
      float shine=pow(max(0.,1.-abs(.36*a+.22*b+.12*c+.30*d)),22.);
      vec3 bed=mix(vec3(.012,.115,.127),vec3(.028,.295,.285),smoothstep(-1.,2.,a*.4+b*.3+c*.3));
      bed+=vec3(.04,.07,.065)*shine;
      float edge=min(min(p.x,4.52-p.x),min(p.y,7.68-p.y));
      vec3 col=mix(bed,reflection,.18+.59*fresnel);
      col*=.47+.53*smoothstep(0.,.21,edge);
      col+=vec3(1.1,.92,.61)*pow(max(0.,(a+b+c+d)*.25),24.);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`};
  shader.vertexShader='varying vec2 location; varying vec3 sight;\n'+shader.vertexShader.replace(
    'void main() {','void main() { location=uv; sight=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;');
  const mirror=new Reflector(new T.PlaneGeometry(4.52,7.68),{shader,textureWidth:640,textureHeight:448,multisample:0,clipBias:.002});
  mirror.position.set(3.48,.399,-1.4);mirror.rotation.x=-Math.PI/2;
  return mirror;
}

export function createWalk(canvas,onFailure,atlas){
  const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.07,95),look=new T.Vector3();
  gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;
  gl.toneMappingExposure=1.04;
  gl.shadowMap.enabled=true;
  gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate=false;
  gl.shadowMap.needsUpdate=true;
  const random=seeded(2407);
  const plaster=surface(atlas.earth,.275,.29),limestoneMap=surface(atlas.stone,2.2,2.2);
  const tiles=document.createElement('canvas');tiles.width=tiles.height=1024;
  const pen=tiles.getContext('2d');
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){
    pen.drawImage(atlas.stone,random()*190,random()*190,420,420,x*342,y*342,343,343);
    pen.fillStyle='rgba(250,236,215,'+(.34+.19*random())+')';pen.fillRect(x*342,y*342,343,343);
    pen.strokeStyle='#997c60';pen.lineWidth=1.25;pen.strokeRect(x*342,y*342,342,342);
  }
  const tile=surface(tiles,4,6),teakMap=surface(atlas.wood,1,.14);
  teakMap.center.set(.5,.5);teakMap.rotation=Math.PI/2;
  const paint=(color,map=null,bumpScale=.008)=>new T.MeshStandardMaterial({
    color,map,bumpMap:map,bumpScale,roughness:.84
  });
  const clay=paint(0xdac9bf,plaster,.014),fawn=paint(0xe1d6c8,limestoneMap),ground=paint(0xe0ded8,tile,.008);
  const sand=paint(0xfff8ed,limestoneMap),limestone=paint(0xd5b8a1,limestoneMap),brown=paint(0x4a2d1b);
  const teak=paint(0xfff3d8,teakMap),steel=paint(0x27231e);
  const timber=paint(0xffedce,surface(atlas.wood,1.35,.36));
  const sideClay=paint(0xd8c7b7,surface(atlas.earth,1.7,1.9));
  // Contact shading for intersections in this fixed plan. The pool also
  // throws a soft, broken pattern of reflected light on the terracotta.
  for(const mat of [clay,sideClay,ground,fawn,limestone,sand]){
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 posW;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nposW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader='varying vec3 posW;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 q=posW;
        float height=max(0.,q.y);
        float wall=abs(q.z+5.45);
        float joins=min(min(wall,abs(6.-abs(q.x))),min(
          length(max(vec2(q.x+2.6,abs(q.z-5.1)-1.45),vec2(0.))),
          length(max(vec2(1.85-q.x,abs(q.z-4.5)-.86),vec2(0.)))));
        float poolEdge=length(max(abs(q.xz-vec2(3.48,-1.40))-vec2(2.42,4.03),vec2(0.)));
        float stairs=length(max(abs(q.xz-vec2(-4.55,-3.73))-vec2(1.45,1.15),vec2(0.)));
        float plant=length(q.xz-vec2(-2.84,-4.66));
        float dist=height<.001?min(min(joins,poolEdge),min(plant,stairs)):height;
        float occlusion=.50*exp(-6.*dist)+.14*exp(-1.6*dist);
        if(wall<.001)occlusion+=.16*exp(-1.5*abs(6.-abs(q.x)));
        outgoingLight*=1.-occlusion;
        vec2 v=q.xy*vec2(4.2,7.7);
        float lines=sin(v.x+sin(2.*v.y)+sin(v.y+v.x*.8)*2.)+cos(v.y+cos(v.x*.7)*3.);
        float area=exp(-.27*pow(abs(q.x-3.95),2.)-1.1*pow(abs(q.y-1.05),2.)-wall*9.);
        outgoingLight+=vec3(1.,.65,.19)*area*(.10+.23*exp(-abs(lines)*4.2));
        #include <opaque_fragment>`);
    };
  }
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
  scene.background=new T.Color(0xf7d2ad);
  const sky=atlas.hills,skyCtx=sky.getContext('2d');
  const haze=skyCtx.createLinearGradient(0,0,0,sky.height*.25);
  haze.addColorStop(0,'#8ea9bf');haze.addColorStop(1,'rgba(142,169,191,0)');
  skyCtx.fillStyle=haze;skyCtx.fillRect(0,0,sky.width,sky.height);
  const horizon=surface(sky);
  horizon.repeat.set(4,2);horizon.offset.set(-1.5,-.5);horizon.wrapT=T.ClampToEdgeWrapping;
  add(new T.PlaneGeometry(201,74),new T.MeshBasicMaterial({map:horizon,toneMapped:false}),7.5,6.6,-25,false);
  const light=new T.DirectionalLight(0xffd398,3.1);
  light.position.set(6.7,8,6.5);light.target.position.set(0,0,1);
  Object.assign(light.shadow.camera,{near:.1,far:36,left:-11,right:11,top:11,bottom:-11});
  light.shadow.camera.updateProjectionMatrix();light.castShadow=true;
  light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.013;light.shadow.bias=-.00012;
  scene.add(light,light.target,new T.HemisphereLight(0xfff5ef,0xe0a27c,1.37));
  // Court boundary, limestone floor, entry and shaded slats.
  block(ground,-8,8,-.14,0,-8,15);
  block(sideClay,-8,-2.6,0,5.6,3.65,6.55);
  block(sand,1.85,7.5,0,3.96,3.65,5.36);
  block(sand,-2.6,1.85,3.26,3.96,3.65,5.36);
  block(sideClay,-6.4,-6,0,4.9,-6,4);
  block(fawn,6,6.45,0,3.5,-6,4);
  block(brown,2.35,3.97,.025,3.15,5.36,5.45);
  for(let i=0;i<20;i++)block(i%3?teak:brown,2.38+i*.079,2.443+i*.079,.04,3.12,5.45,5.5);
  block(steel,2.49,2.53,.82,1.5,5.48,5.6);
  block(limestone,1.93,6.1,0,.25,5.75,6.37);
  block(sand,1.93,6.1,.25,.35,5.75,6.37);
  // Offset portico with gaps that let a pattern of light reach the paving.
  block(steel,-2.65,4,3.07,3.18,8.05,8.2);
  for(const x of [-2.6,1.82,3.8])block(steel,x,x+.087,0,3.14,8.06,8.16);
  for(let i=0;i<19;i++)block(timber,-2.74+i*.37,-2.61+i*.37,3.18,3.32,5.3,8.42);
  // A real opening through the rear wall. Hills are outside the court.
  const wall=new T.Shape();
  wall.moveTo(-6.4,0);wall.lineTo(6.45,0);wall.lineTo(6.45,5.95);wall.lineTo(-6.4,5.95);wall.closePath();
  const circle=new T.Path();
  circle.absarc(.38,2.95,1.84,0,Math.PI*2,true);wall.holes.push(circle);
  add(new T.ExtrudeGeometry(wall,{depth:.37,bevelEnabled:false,curveSegments:80}),clay,0,0,-5.82);
  // Sconce, bronze mounts and a light that actually spills onto the jamb.
  const brass=paint(0x8a5627);
  for(const [y,r,h,mat] of [[1.99,.058,.41,new T.MeshBasicMaterial({color:0xffecb4})],[2.215,.067,.049,brass],[1.765,.067,.049,brass]]){
    add(new T.CylinderGeometry(r,r,h,24),mat,2.10,y,5.46);
  }
  const bulb=new T.PointLight(0xffb856,1.12,1.75,1.72);bulb.position.set(2.1,2,5.66);scene.add(bulb);
  const fill=new T.PointLight(0xffc87d,3.2,6);fill.position.set(3.38,2.14,7.4);scene.add(fill);
  const water=basin();scene.add(water);
  block(limestone,1.07,5.88,0,.35,-5.4,2.6);
  for(const [x0,x1] of [[1.06,1.23],[5.73,5.9]])block(sand,x0,x1,.35,.48,-5.43,2.63);
  for(const [z0,z1] of [[2.43,2.63],[-5.43,-5.23]])block(sand,1.23,5.73,.35,.48,z0,z1);
  for(let i=0;i<10;i++){
    const x=-6+i*.29;
    block(limestone,x,x+.29,0,2-i*.2,-4.87,-2.6);
    block(sand,x,x+.3,1.95-i*.2,2-i*.2,-4.87,-2.6);
  }
  block(fawn,-6,-4.25,0,.48,-1.4,2.95);
  block(sand,-6,-4.23,.48,.58,-1.43,2.98);
  // Branches taper towards clusters of narrow olive leaves. Batch the fine
  // geometry so the reflected scene can reuse the same instance buffers.
  const stems=[],foliage=[],up=new T.Vector3(0,1,0),dummy=new T.Object3D();
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  function twig(start,end,r){
    if(r>.015&&start.distanceTo(end)>.21){
      const bend=start.clone().lerp(end,.52).add(vec(random()-.5,random()-.5,random()-.5).multiplyScalar(start.distanceTo(end)*.19));
      twig(start,bend,r);twig(bend,end,r*.91);return;
    }
    const diff=end.clone().sub(start);
    dummy.position.copy(start).lerp(end,.5);
    dummy.scale.set(r,diff.length()*1.08,r);dummy.quaternion.setFromUnitVectors(up,diff.normalize());
    dummy.updateMatrix();stems.push(dummy.matrix.clone());
  }
  function branch(pos,dir,r,depth){
    const end=pos.clone().add(dir);
    twig(pos,end,r);
    if(depth>0){
      const phi=random()*6.28;
      for(let i=0;i<(depth>2?3:4);i++){
        const a=phi+i*2.4,l=dir.length()*(.56+.26*random());
        const heading=vec(Math.cos(a),random()*1.32,Math.sin(a)*.64);
        heading.addScaledVector(dir,.7/dir.length()).normalize().multiplyScalar(l);
        branch(end,heading,r*.54,depth-1);
      }
      return;
    }
    for(let i=0;i<26;i++){
      const offset=vec(random()-.5,random()-.5,random()-.5).multiplyScalar(.45);
      dummy.position.copy(end).add(offset).addScaledVector(dir,-random()*.8);
      dummy.rotation.set(random()*3.1,random()*3.1,random()*3.1);
      dummy.scale.set(.013+random()*.014,.038+random()*.047,.013);
      dummy.updateMatrix();
      foliage.push([dummy.matrix.clone(),new T.Color().setHSL(.16+random()*.092,.26+random()*.28,.038+random()*.21)]);
    }
  }
  for(const [x,y,z,h] of [[-3.04,0,-4.97,1.02],[-3.92,0,7.86,1.06],[-5,.58,1,.81],[5.63,0,6.66,1.05]]){
    const root=vec(x,y,z),joint=vec(x+.19,h*.63,z+.12);
    twig(root,joint,.166*h);twig(joint,vec(x-.13,h*1.04,z),.114*h);
    branch(vec(x-.13,h*1.04,z),vec(-.32*h,1.06*h,.1*h),.108*h,4);
    branch(joint,vec(.4*h,1.18*h,.09*h),.087*h,3);
    branch(joint,vec(-.94*h,.8*h,.36*h),.077*h,3);
    branch(vec(x-.13,h*1.04,z),vec(-.42*h,.42*h,.41*h),.065*h,3);
  }
  const bark=new T.InstancedMesh(new T.CylinderGeometry(.85,1,1,8),paint(0xc8b293,teakMap),stems.length);
  stems.forEach((m,i)=>bark.setMatrixAt(i,m));
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,.01,0,0,1,0,-1,.01,0],3));
  leaf.setIndex([0,1,2,0,2,3]);leaf.computeVertexNormals();
  const leaves=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),foliage.length);
  foliage.forEach(([m,color],i)=>{leaves.setMatrixAt(i,m);leaves.setColorAt(i,color)});
  const shoot=new T.PlaneGeometry(2,1,2,9),v=shoot.attributes.position;
  for(let k=0;k<v.count;k++){
    const y=v.getY(k)+.5,x=v.getX(k);
    v.setXYZ(k,x*(1-y*y),y,.28*y*y-.04*Math.abs(x));
  }
  shoot.computeVertexNormals();
  const agave=new T.InstancedMesh(shoot,new T.MeshStandardMaterial({side:T.DoubleSide}),420);
  let id=0;
  for(const [x,y,z,scale] of [[-3.19,0,8.37,1.16],[-3.07,0,7.12,.77],[-4.83,.58,-.3,1.3],[-4.87,.58,1.4,.85],
    [4.59,0,7.45,1.52],[-2.49,0,-4.6,.68],[-2.06,0,-4.23,.49]]){
    for(let j=0;j<60;j++){
      const t=j/60,a=j*2.39996;
      dummy.position.set(x+.055*Math.cos(a),y,z+.055*Math.sin(a));
      dummy.rotation.set(.02+t*.99,a,.12,'YXZ');
      dummy.scale.set(.066*scale,scale*(.56+random()*.48),scale);
      dummy.updateMatrix();agave.setMatrixAt(id,dummy.matrix);
      agave.setColorAt(id++,new T.Color().setHSL(.19+random()*.135,.2,.04+random()*.21));
    }
  }
  for(const obj of [agave,bark,leaves]){obj.castShadow=obj.receiveShadow=true;scene.add(obj)}
  foliage.length=stems.length=0;
  let stopped=false,w=0,h=0,density=0;
  const lost=e=>{e.preventDefault();onFailure('The tour paused. Use the still views below.')};
  canvas.addEventListener('webglcontextlost',lost);
  return {
    render(t,lens=24,pan=0){
      if(stopped||!canvas.clientWidth||!canvas.clientHeight)return;
      const a=canvas.clientWidth,b=canvas.clientHeight,d=Math.min(1.75,window.devicePixelRatio||1,Math.sqrt(2000000/(a*b)));
      if(w!==a||h!==b||density!==d){
        w=a;h=b;density=d;gl.setPixelRatio(d);gl.setSize(w,h,false);camera.aspect=w/h;
      }
      // A 24 mm sensor height, with additional vertical room on narrow screens.
      camera.fov=T.MathUtils.radToDeg(2*Math.atan((10.45/lens)*T.MathUtils.clamp(1.46/camera.aspect,1,1.48)));
      camera.updateProjectionMatrix();placeCamera(camera,t,look);
      camera.rotateY(pan);
      gl.render(scene,camera);
    },
    dispose(){
      if(stopped)return;stopped=true;
      canvas.removeEventListener('webglcontextlost',lost);
      freeScene(scene,gl,[water,light.shadow]);
    }
  };
}

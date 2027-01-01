import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera, Vector3} from 'three';
import {sampleRail,viewStops,placeCamera} from '../src/rail.js';

test('camera route stays above the paving and avoids the pool, walls, posts, plants and steps',()=>{
  const blocks=[[-8,-2.6,3.65,6.55],[1.85,7.5,3.65,5.36],[-6.4,-6,-6,4],[6,6.45,-6,4],
    [-6.4,6.45,-5.82,-5.45],[-6,-3.09,-4.87,-2.6],[1.06,5.9,-5.43,2.63],[-6,-3.82,-1.6,3],
    [-4.97,-2.32,5.76,8.65],[3.58,6.9,5.4,8.79],[1.93,6.1,5.75,6.37],
    ...[-2.6,1.82,3.8].map(x=>[x,x+.087,8.06,8.16])];
  const cam=new PerspectiveCamera(47,1.6,.07,95),scratch=new Vector3();
  let previous=null,minimum=Infinity;
  for(let i=0;i<=1000;i++){
    const t=i/1000;
    const {eye,look}=sampleRail(t);
    placeCamera(cam,t,scratch);
    assert.ok(eye.distanceTo(cam.position)<1e-7);
    assert.ok(Math.abs(eye.y-1.58)<1e-6&&eye.distanceTo(look)>2);
    assert.ok(cam.quaternion.toArray().every(Number.isFinite));
    if(previous)assert.ok(previous.distanceTo(eye)<.019);
    previous=eye;
    for(const [x1,x2,z1,z2] of blocks){
      const dx=Math.max(x1-eye.x,0,eye.x-x2),dz=Math.max(z1-eye.z,0,eye.z-z2);
      minimum=Math.min(minimum,Math.hypot(dx,dz));
    }
  }
  assert.ok(minimum>.35,'Less than 35 cm of model clearance along the route');
});
test('the four numbered stops match the schematic and out-of-range scroll clamps',()=>{
  const markers=[[-1.64,12.2],[-.64,6.33],[-.38,2.61],[-2.76,-.62]];
  viewStops.forEach((t,i)=>{
    const {x,z}=sampleRail(t).eye;
    assert.ok(Math.hypot(markers[i][0]-x,markers[i][1]-z)<.02);
  });
  assert.deepEqual(sampleRail(-1),sampleRail(0));assert.deepEqual(sampleRail(1.7),sampleRail(1));
});

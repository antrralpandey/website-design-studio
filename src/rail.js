// Fictional courtyard, in metres. +Y is up. The entry is on the positive Z side.
// A separate target path keeps the horizon stable as the visitor changes direction.
import {Vector3,CatmullRomCurve3,MathUtils} from 'three';

export const viewStops=[0,.43,.7,1];
const path=points=>new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'centripetal');
const position=path([
  [-1.64,1.58,12.2],[-.93,1.58,8.45],[-.52,1.58,5.28],
  [-.35,1.58,2.94],[-.72,1.58,1.4],[-1.91,1.58,.08],[-2.76,1.58,-.62]
]);
const target=path([
  [-.02,2.08,3],[-.32,1.95,-1.12],[-.2,1.86,-4.22],
  [.55,1.88,-5.25],[1.52,2.1,-5.48],[1.15,2.42,-5.5],[.28,2.95,-5.6]
]);
export function sampleRail(t,eye=new Vector3(),look=new Vector3()){
  const progress=MathUtils.clamp(t,0,1);
  position.getPointAt(progress,eye);
  target.getPointAt(progress,look);
  // Hold eye height while turning towards the near edge of the reflecting pool.
  const focus=MathUtils.smoothstep(progress,.43,.7)*(1-MathUtils.smoothstep(progress,.7,.98));
  look.lerp(new Vector3(2.92,1.13,-3.2),focus);
  return {eye,look};
}
export function placeCamera(camera,t,scratch){
  const {look}=sampleRail(t,camera.position,scratch);
  camera.up.set(0,1,0);
  camera.lookAt(look);
}

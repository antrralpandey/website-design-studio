(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('model'), stage = $('viewer'), poster = $('poster');
  const start = $('launch'), tools = $('tools'), note = $('notice');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const roomy = matchMedia('(min-width:901px) and (min-height:681px)');
  const chapters = [...document.querySelectorAll('.intro,[data-chapter]')];
  const views = [...document.querySelectorAll('[data-view]')];
  const labels = ['Overview','Shade','Diffuser','Dial'];
  const names = {poppy:'Poppy',moss:'Moss',chalk:'Chalk'};
  const state = {angle:0,tilt:0,progress:0,light:true,finish:'poppy',zoom:1};
  let scene, handle=0, inView=true, hold=null, drag=null, request=null, opening=false;
  let cancel=()=>{};
  function applyFinish(value) {
    if(!Object.hasOwn(names,value)) return;
    state.finish=value;
    $('finish').textContent=$('selection').textContent=names[value];
    poster.src='media/mira-'+value+'.webp';
    poster.alt=names[value]+' finish on the domed Mira lamp with a fluted brass column';
    schedule();
  }
  function tracked(){return roomy.matches && !motion.matches}
  function preference(){
    cancel();document.body.classList.toggle('reduced',motion.matches);
    if(scene) {
      hold=null;
      state.progress=0;
      note.textContent=scene.stills?'WebGL 2 unavailable. Pre-rendered views · Choose Whole for three angles.':tracked()?'Scroll through the details or choose a view.':'Choose a view below the lamp. Scroll motion is off.';
      schedule();
    }
  }
  function syncUI(){
    const i=Math.round(state.progress);
    $('chapter').textContent='0'+(i+1)+' / '+labels[i];
    for(const el of views)el.setAttribute('aria-pressed',String(Number(el.dataset.view)===i));
    $('light').textContent=state.light?'Lamp on':'Lamp off';
    $('light').setAttribute('aria-pressed',String(state.light));
  }
  function scrollPosition(){
    const rect=stage.getBoundingClientRect();
    const centre=rect.top+rect.height/2;
    const stops=chapters.map(item=>{const r=item.getBoundingClientRect();return r.top+r.height/2;});
    if(centre<=stops[0])return 0;
    for(let i=1;i<stops.length;i++)if(centre<=stops[i]){
      return i-1+(centre-stops[i-1])/Math.max(1,stops[i]-stops[i-1]);
    }
    return stops.length-1;
  }
  function frame(){
    handle=0;
    if(!scene || document.hidden || !inView)return;
    if(hold!==null && Math.abs(scrollY-hold)>36){hold=null;cancel()}
    if(tracked() && hold===null && !drag)state.progress=scrollPosition();
    try {
      const lens=scene.render(state);
      $('lens').textContent=lens+' mm · '+(state.zoom===1?'Zoom +':'Zoom −');
      $('lens').setAttribute('aria-pressed',String(state.zoom>1));syncUI();
    }
    catch {exit('The live view stopped. Use the stills or try again.');}
  }
  function schedule(){
    if(scene && !handle && !document.hidden && inView)handle=requestAnimationFrame(frame);
  }
  function loadViewer(){
    if(window.StudioLamp)return Promise.resolve(window.StudioLamp);
    if(!request)request=new Promise((ok,fail)=>{
      const script=document.createElement('script');
      const timer=setTimeout(()=>{script.remove();fail(new Error('Load timeout'));},14000);
      script.async=true;script.src='viewer.js?edition=2';
      script.onerror=()=>{clearTimeout(timer);script.remove();fail(new Error('Unavailable'));};
      script.onload=()=>{clearTimeout(timer);ok(window.StudioLamp);};
      document.head.append(script);
    }).catch(err=>{request=null;throw err;});
    return request;
  }
  function reset(){
    cancel();Object.assign(state,{angle:0,tilt:0,progress:0,light:true,zoom:1});
    hold=scrollY;drag=null;
    syncUI();schedule();
  }
  function exit(message='',restore=false){
    cancel();cancelAnimationFrame(handle);handle=0;$('lens').hidden=true;
    scene?.dispose();scene=null;drag=null;
    document.body.classList.remove('live');
    tools.hidden=canvas.hidden=true;
    poster.hidden=$('caption').hidden=false;
    start.hidden=false;start.disabled=false;
    start.textContent=message?'Retry 3D':'Explore in 3D';
    note.textContent=message;
    $('chapter').textContent='01 / Overview';
    if(restore)start.focus();
  }
  async function enter(){
    if(opening||scene)return;
    opening=true;start.disabled=true;start.textContent='Loading 3D…';
    try{
      const engine=await loadViewer();
      const webgl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
      scene=webgl?engine.createStage(canvas,message=>exit(message,true),await engine.studioAtlas())
        :await engine.createFrames(canvas,'lamp');
      $('lens').hidden=false;
      document.body.classList.add('live');
      tools.hidden=canvas.hidden=false;
      $('caption').hidden=poster.hidden=start.hidden=true;
      reset();
      scene.render(state);
      note.textContent=scene.stills?'WebGL 2 unavailable. Pre-rendered views · Choose Whole for three angles.':tracked()?'Scroll through the details, drag sideways or use the view buttons.':'Choose a view below the lamp. Scroll motion is off.';
      if(!tracked())stage.scrollIntoView({block:'center',behavior:'instant'});
      views[0].focus({preventScroll:true});
    }catch{
      exit('3D is unavailable here. All finishes and detail stills remain available.',true);
    }finally{opening=false;start.disabled=false;}
  }
  $('finishes').hidden=start.hidden=false;
  $('finishes').addEventListener('change',e=>applyFinish(e.target.value));
  start.addEventListener('click',enter);
  $('close').addEventListener('click',()=>exit('',true));
  $('reset').addEventListener('click',reset);
  $('lens').addEventListener('click',()=>{state.zoom=state.zoom>1?1:1.42;schedule()});
  $('light').addEventListener('click',()=>{state.light=!state.light;schedule();});
  for(const button of views)button.addEventListener('click',()=>{
    cancel();hold=scrollY;state.tilt=0;state.angle=0;state.zoom=1;
    cancel=window.StudioLamp.move(state.progress,Number(button.dataset.view),value=>{
      state.progress=value;schedule();
    },640);
  });
  for(const [id,direction] of [['left',-1],['right',1]])
    $(id).addEventListener('click',()=>{if(scene?.stills){
        state.progress=0;hold=scrollY;cancel();
        state.angle=((Math.sign(state.angle)+direction+4)%3)-1;
      }else state.angle+=direction*Math.PI/6;
      schedule()});
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancel();drag={x:e.clientX,y:e.clientY,angle:state.angle,tilt:state.tilt};
    if(scene?.stills){state.progress=0;hold=scrollY}
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    state.angle=drag.angle+(e.clientX-drag.x)*.013;
    if(scene?.stills)state.angle=Math.max(-1,Math.min(1,state.angle));
    if(e.pointerType==='mouse')state.tilt=Math.max(-.42,Math.min(.67,drag.tilt+(e.clientY-drag.y)*.005));
    schedule();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scene)exit('',true);});
  for(const pref of [motion,roomy])pref.addEventListener('change',preference);
  preference();
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(stage);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;if(inView)schedule();
  },{rootMargin:'72px'}).observe(stage);
  window.addEventListener('pagehide',e=>{if(!e.persisted)exit()});
  window.addEventListener('pageshow',()=>{applyFinish(document.querySelector('input[name="finish"]:checked')?.value || 'poppy');schedule()});
})();

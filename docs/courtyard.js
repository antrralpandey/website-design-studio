(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const stage=document.querySelector('.frame'), still=$('still'), canvas=$('space');
  const toggle=$('walkmode'),choices=[...document.querySelectorAll('.pick button')];
  const stops=[...document.querySelectorAll('.stop')];
  const alt=[still.alt,...document.querySelectorAll('.stop img')].map(i=>typeof i==='string'?i:i.alt);
  const follow=matchMedia('(min-width:981px) and (min-height:721px) and (prefers-reduced-motion:no-preference)');
  let engine,walk,position=0,hold=null,frame=0,visible=true;
  const lenses=[...document.querySelectorAll('[data-lens]')];
  let lens=24,pan=0,drag=null,cancel=()=>{};
  const optics=$('optics');
  function label(index){
    $('viewname').textContent='0'+(index+1)+' / '+choices[index].textContent;
    choices.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
  }
  function atRest(index){
    position=index;label(index);still.src='media/court-'+index+'.webp';still.alt=alt[index];
  }
  function compute(){
    const rect=stage.getBoundingClientRect(), focus=rect.top+rect.height/2;
    const steps=stops.map(stop=>{const r=stop.getBoundingClientRect();return r.top+r.height/2});
    if(focus<=steps[0])return 0;
    for(let i=1;i<steps.length;i++)if(steps[i]>=focus){
      return i-1+(focus-steps[i-1])/Math.max(1,steps[i]-steps[i-1]);
    }
    return 3;
  }
  function draw(){
    frame=0;if(!walk||!visible||document.hidden)return;
    if(hold!==null&&Math.abs(hold-scrollY)>40){hold=null;cancel();pan=0}
    if(follow.matches&&hold===null)position=compute();
    const i=Math.min(2,Math.floor(position)),s=engine.viewStops;
    const progress=s[i]+(position-i)*(s[i+1]-s[i]);
    try{walk.render(progress,lens,pan);label(Math.round(position))}
    catch{stop('The live view stopped. Choose a still or retry.')}
  }
  function schedule(){
    if(!frame&&walk&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function adapt(){
    if(walk){
      cancel();hold=scrollY;
      position=Math.round(position);
      $('hint').textContent=walk.stills?'Pre-rendered views · Choose a lens or stop.':follow.matches?'Scroll to walk · Drag to look around.':'Drag to look around. Scroll motion is off.';
      schedule();
    }
  }
  function stop(message=''){
    cancel();drag=null;optics.hidden=true;cancelAnimationFrame(frame);frame=0;
    walk?.dispose();walk=null;
    document.body.classList.remove('touring');
    canvas.hidden=true;still.hidden=false;
    atRest(Math.round(position));
    toggle.textContent=message?'Retry 3D':'Start 3D walk';
    toggle.disabled=false;
    $('hint').textContent=message||'Choose a still view or start the 3D walk.';
  }
  function load(){
    if(window.StudioLamp)return Promise.resolve(window.StudioLamp);
    return new Promise((ok,fail)=>{
      const script=document.createElement('script');
      const timer=setTimeout(()=>{script.remove();fail(new Error('timeout'))},14000);
      script.src='viewer.js?edition=2';
      script.onload=()=>{clearTimeout(timer);ok(window.StudioLamp)};
      script.onerror=()=>{clearTimeout(timer);script.remove();fail(new Error('unavailable'))};
      document.head.append(script);
    });
  }
  toggle.addEventListener('click',async()=>{
    if(walk){stop();return}
    toggle.disabled=true;toggle.textContent='Loading 3D…';
    try{
      engine=await load();
      const webgl=canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'});
      walk=webgl?engine.createWalk(canvas,stop,await engine.studioAtlas())
        :await engine.createFrames(canvas,'court');
      optics.hidden=false;resetOptics();
      document.body.classList.add('touring');
      canvas.hidden=false;still.hidden=true;
      toggle.textContent='Exit 3D';
      if(!follow.matches)stage.scrollIntoView({block:'center',behavior:'instant'});
      adapt();cancelAnimationFrame(frame);draw();
    }catch{stop('3D unavailable. All four stills are ready.')}
    finally{toggle.disabled=false;toggle.focus({preventScroll:true})}
  });
  choices.forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(!walk){atRest(i);return}
    cancel();hold=scrollY;pan=0;
    cancel=engine.move(position,i,value=>{position=value;schedule()},680+Math.abs(position-i)*280);
  }));
  function chooseLens(mm){
    lens=mm;
    for(const btn of lenses)btn.setAttribute('aria-pressed',String(Number(btn.dataset.lens)===mm));
    schedule();
  }
  function resetOptics(){pan=0;chooseLens(24)}
  for(const btn of lenses)btn.addEventListener('click',()=>chooseLens(Number(btn.dataset.lens)));
  $('reframe').addEventListener('click',resetOptics);
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancel();hold=scrollY;drag={x:e.clientX,origin:pan};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    pan=Math.max(-.29,Math.min(.29,drag.origin+(e.clientX-drag.x)*.0019*24/lens));schedule();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=null);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&walk){stop();toggle.focus()}});
  follow.addEventListener('change',adapt);
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',schedule);
  if('ResizeObserver' in window)new ResizeObserver(schedule).observe(stage);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()},{rootMargin:'64px'}).observe(stage);
  window.addEventListener('pagehide',e=>{if(!e.persisted)stop()});
  window.addEventListener('pageshow',schedule);
  document.querySelector('.railbar').hidden=false;
  $('hint').textContent='Choose a still view or start the 3D walk.';
})();

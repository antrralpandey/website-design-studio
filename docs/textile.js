(() => {
  const el = id => document.getElementById(id);
  const views = [...document.querySelectorAll('.choose button')];
  const bag = el('bag');
  const cost = hem => hem ? 8750 : 8400;
  const money = amount => '₹'+amount.toLocaleString('en-IN');
  const selected = () => document.querySelector('input:checked').value === 'hem';
  let item = null, available = true;
  const crop=document.querySelector('.crop'),img=el('portrait'),canvas=el('pallu');
  const stills=[
    ['lookbook',img.alt],
    ['anjali','Crimson silk draped over sandstone with a floral indigo border and red tassels'],
    ['border','Close-up of gold threads, indigo rosettes and the tassel binding']
  ];
  const spin=el('spin'),zoom=el('magnify'),message=el('progress');
  const state={angle:0,light:0,zoom:1};
  let viewer,requestID=0,pending=0,drag=null;
  function highlight(which){
    crop.dataset.focus=String(which);
    views.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===which)));
  }
  function magnify(on){
    zoom.setAttribute('aria-pressed',String(on));crop.classList.toggle('magnified',on);
    crop.style.setProperty('--x','50%');crop.style.setProperty('--y','55%');
  }
  function still(which,reason=''){
    requestID++;cancelAnimationFrame(pending);pending=0;drag=null;
    viewer?.dispose();viewer=null;message.textContent=reason;
    img.hidden=zoom.hidden=false;canvas.hidden=el('lighting').hidden=el('orbiter').hidden=true;
    const [file,alt]=stills[which];img.src='media/'+file+'.webp';img.alt=alt;
    magnify(false);highlight(which);
  }
  function fallback(){
    still(2,'3D unavailable. See the border detail or try again.');
  }
  function draw(){
    pending=0;
    if(!viewer||document.hidden)return;
    el('degrees').textContent=spin.value+'°';state.angle=Number(spin.value)*Math.PI/180;
    el('sunset').textContent=state.light?'Golden hour':'Daylight';
    el('sunset').setAttribute('aria-pressed',String(Boolean(state.light)));
    el('macro').textContent=state.zoom>1?'Zoom −':'Zoom +';
    el('macro').setAttribute('aria-pressed',String(state.zoom>1));
    try{viewer.render(state)}catch{fallback()}
  }
  function queue(){
    if(viewer&&!pending)pending=requestAnimationFrame(draw);
  }
  async function open(){
    if(viewer)return;
    const id=++requestID;
    message.textContent='Loading the silk sample…';
    try{
      if(!window.StudioLamp)await new Promise((ok,fail)=>{
        const js=document.createElement('script');
        const timeout=setTimeout(()=>{js.remove();fail()},14000);
        js.src='viewer.js?edition=2';js.onload=()=>{clearTimeout(timeout);ok()};
        js.onerror=()=>{clearTimeout(timeout);js.remove();fail()};
        document.head.append(js);
      });
      const webgl=canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'});
      const sample=webgl?await window.StudioLamp.silkSample():await window.StudioLamp.createFrames(canvas,'silk');
      if(requestID!==id){sample.dispose?.();return}
      viewer=webgl?window.StudioLamp.createSilk(canvas,fallback,sample):sample;
      spin.step=viewer.stills?'17.5':'1';
      spin.value=0;state.light=0;state.zoom=1;
      canvas.hidden=el('lighting').hidden=el('orbiter').hidden=false;
      img.hidden=zoom.hidden=true;message.textContent=viewer.stills?'Pre-rendered':'';highlight(3);draw();
    }catch{if(id===requestID)fallback()}
  }
  views.forEach((button,i)=>button.onclick=()=>i===3?open():still(i));
  zoom.hidden=false;
  zoom.onclick=()=>magnify(!crop.classList.contains('magnified'));
  function aim(e){
    const rect=crop.getBoundingClientRect();
    crop.style.setProperty('--x',(e.clientX-rect.left)/rect.width*100+'%');
    crop.style.setProperty('--y',(e.clientY-rect.top)/rect.height*100+'%');
  }
  img.onclick=e=>{magnify(!crop.classList.contains('magnified'));aim(e)};
  img.onpointermove=e=>{if(crop.classList.contains('magnified')&&e.pointerType==='mouse')aim(e)};
  el('sunset').onclick=()=>{state.light=1-state.light;queue()};
  el('macro').onclick=()=>{state.zoom=state.zoom===1?1.64:1;queue()};
  spin.oninput=queue;
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag=[e.clientX,Number(spin.value)];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    spin.value=drag[1]+(drag[0]-e.clientX)*80/canvas.clientWidth;queue();
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||bag.open)return;
    if(viewer){still(2);views[2].focus({preventScroll:true})}
    else magnify(false);
  });
  document.addEventListener('visibilitychange',queue);
  window.addEventListener('resize',queue);
  if('ResizeObserver' in window)new ResizeObserver(queue).observe(crop);
  window.addEventListener('pagehide',e=>{if(viewer&&!e.persisted)still(2)});
  function update(message){
    el('price').textContent=money(cost(selected()));
    el('bagView').textContent='Bag ('+(item===null?0:1)+')';
    el('add').disabled=!available;
    el('add').textContent=!available?'Sold out':item===null?'Add to bag':selected()===item?'View bag':'Update bag';
    el('stock').textContent=available?'Simulate sold out':'Restore stock';
    el('notice').textContent=message||(!available?'This piece has sold. Try another selection.':selected()?'Allow 3 extra days for the finished hem.':'One piece in this sample catalogue.');
    el('line').hidden=item===null;
    el('empty').hidden=item!==null;
    el('detail').textContent=item?'Fall & pico':'As woven';
    el('total').textContent=item===null?'':'Total '+money(cost(item));
  }
  el('add').onclick=()=>{
    if(!available)return;
    item=selected();update('One saree in your bag.');bag.showModal();
  };
  el('options').onchange=()=>update();
  el('stock').onclick=()=>{
    available=!available;
    const removed=!available&&item!==null;
    if(!available)item=null;
    update(removed?'Sold out. The unavailable item was removed from your bag.':'');
  };
  el('remove').onclick=()=>{item=null;update('Saree removed.');el('back').focus()};
  el('bagView').onclick=()=>bag.showModal();
  el('close').onclick=el('back').onclick=()=>bag.close();
  for(const element of [el('stock'),el('options'),el('bagView'),document.querySelector('.choose')])element.hidden=false;
  update();
})();

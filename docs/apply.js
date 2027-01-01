(() => {
  const byID=id=>document.getElementById(id);
  const examples=[
    ['courtyard','courtyard','Court House','Court House demo with its interactive camera controls'],
    ['anjali','textile','Anjali','Saree product page with a chosen finish and updated price'],
    ['mira','index','Mira 01','The 3D lamp in moss green with its controls']
  ];
  const buttons=[...byID('shots').querySelectorAll('button')];
  byID('shots').hidden=false;
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    const [image,file,label,alt]=examples[i];
    byID('featured').src='proof/'+image+'.jpg';
    byID('featured').alt=alt;byID('demoLink').textContent='0'+(i+1)+' / '+label+' · Open demo';
    byID('openShot').href=byID('demoLink').href=file+'.html';
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }));
  let handle;
  for(const button of document.querySelectorAll('[data-copy]')){
    button.hidden=false;
    button.addEventListener('click',async()=>{
      const target=byID(button.dataset.copy),message=byID('copied');
      try{
        await navigator.clipboard.writeText(target.textContent.trim());
        message.textContent='Copied. Paste it into your '+(['tests','cmd'].includes(target.id)?'terminal.':'agent.');
      }catch{
        const region=document.createRange();region.selectNodeContents(target);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(region);
        message.textContent='Text selected. Choose Copy on your device.';
      }
      clearTimeout(handle);handle=setTimeout(()=>{message.textContent=''},3200);
    });
  }
})();

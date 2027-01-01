(() => {
  const el = id => document.getElementById(id);
  const views = [...document.querySelectorAll('.choose button')];
  const bag = el('bag');
  const cost = hem => hem ? 8750 : 8400;
  const money = amount => '₹'+amount.toLocaleString('en-IN');
  const selected = () => document.querySelector('input:checked').value === 'hem';
  let item = null, available = true;
  views.forEach((button,i) => button.onclick = () => {
    document.querySelector('.crop').dataset.focus = String(i);
    views.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)));
  });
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

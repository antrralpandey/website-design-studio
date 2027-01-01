(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const list=window.studioBriefs;
  if(!Array.isArray(list)||!list.length){$('problem').hidden=false;return;}
  const industry=$('industry'), form=$('settings'), output=$('output');
  const scopes={
    research:'Deliver a research memo and three contrasting theme directions. Pick one with a trade-off and a validation plan. Stop before implementation.',
    design:'Design the core screens, states and original graphics. Hand over tokens and responsive specifications. Stay at the design stage.',
    build:'Implement the responsive website in the project stack. Complete the primary path, error recovery and navigation. Label any prototype or missing integration clearly.',
    redesign:'Audit the existing website and implement a focused redesign. Preserve good behaviours, approved assets, URLs and integrations. Compare matching before and after states.',
    app:'Build the smallest complete full-stack journey. Define roles, data, migrations, API, UI states and recovery. Exercise writes, permission boundaries and retry safety on isolated fixtures.',
    audit:'Review the existing interface. Report specific problems, evidence, impact, prioritised fixes and retests. Leave the files unchanged.'
  };
  const motion={
    fit:'Choose the simplest motion that helps the visitor understand a decision. Explain the choice.',
    still:'Keep the experience static. Use named views, diagrams or stills and immediate state changes. Leave out scroll animation and 3D.',
    micro:'Limit animation to brief feedback on an action. Use an immediate alternative for reduced motion.',
    object:'Include an opt-in Three.js product viewer using an approved model or a clearly labelled original study. Include named camera angles, finish selection where relevant, rotation buttons, reset, exit, a loading failure path and matching static views.',
    story:'Include a cinematic scroll sequence. Storyboard distinct wide, medium and detail views with a useful caption and static equivalent for each. Preserve native scrolling, skip, reverse, reduced motion and a short-screen fallback.',
    room:'Plan a measured 3D space tour in Three.js. Use a floor plan, eye-level path, separate look target, tested clearances, chapter jumps, a skip link, stills and an accessible room list. State which views are conceptual.'
  };
  list.forEach(([title],index)=>industry.add(new Option(title,String(index),index===5,index===5)));
  if(industry.selectedIndex<0)industry.selectedIndex=0;
  const val=id=>$(id).value.trim().replace(/\s+/g,' ');
  function refresh(){
    const i=industry.selectedIndex;
    const [title,question,journey,art,phone,edge]=list[i];
    $('topic').textContent=title;
    $('count').textContent=String(i+1).padStart(2,'0')+' / '+list.length;
    const scope=val('scope');
    const making=['build','redesign','app'].includes(scope);
    const noMotion=val('motion')==='still';
    const brief=[
      'Use the website-design-studio skill. Reply in '+val('language')+'.',
      'Project — '+(val('brand')||'A fictional sample brand')+' · '+title+'.',
      Boolean(val('market'))&&'Audience, market and site languages — '+val('market'),
      Boolean(val('goal'))&&'Primary action — '+val('goal'),
      Boolean(val('style'))&&'Approved direction and constraints — '+val('style'),
      '',
      scopes[scope],
      '',
      'Research first. '+question+' Use supplied material and relevant first-party sources. If browsing is allowed, compare peers and cite dated links. Separate findings from assumptions. Never invent claims, reviews or prices.',
      '',
      'Adapt this proposed journey to the brief. '+journey,
      noMotion?'Derive a still composition from a product, place or process specific to this business.':'Possible visual direction — '+art,
      'Small screens — '+phone,
      'Failure and recovery — '+edge,
      '',
      'Compare distinct layouts, typography, colour and graphic treatments against the primary action. Keep approved brand assets intact.',
      motion[val('motion')]+(making?'':' Treat this as a design or review requirement only.'),
      '',
      (making?'Test':'Plan checks for')+' phone, tablet, short laptop and desktop layouts from 320 to 2560 CSS px. Include zoom, keyboard, touch, reduced motion and failed assets. State what was actually verified. Keep work local and use sandbox data.'
    ];
    output.value=brief.filter(line=>line!==false).join('\n').replace(/\n{3,}/g,'\n\n').trim();
    output.scrollTop=0;
    $('feedback').textContent='';
  }
  form.addEventListener('input',refresh);
  form.addEventListener('change',refresh);
  form.addEventListener('reset',()=>requestAnimationFrame(refresh));
  form.addEventListener('submit',e=>e.preventDefault());
  $('copy').addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(output.value);
      $('feedback').textContent='Copied. Paste into your agent with the skill attached.';
    } catch {
      output.focus();output.select();output.setSelectionRange(0,output.value.length);
      $('feedback').textContent='Prompt selected. Choose Copy on your device or save the text file.';
    }
  });
  $('save').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([output.value+'\n'],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.download='website-brief.txt';link.href=url;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
    $('feedback').textContent='If the file did not download, use Copy prompt.';
  });
  window.addEventListener('pageshow',refresh);
  document.querySelector('.builder').hidden=false;
  refresh();
})();

// Generate the self-contained reading copy from the same source as the modular skill.
import {readFile} from 'node:fs/promises';

const root=new URL('../skills/website-design-studio/',import.meta.url);
const read=file=>readFile(new URL(file,root),'utf8');
const sectionIds=['research','industries','art-direction','responsive','engineering','motion-3d','review'];
export function rows(markdown){
  const items=markdown.split('\n').filter(s=>s.startsWith('| **')).map(line=>{
    const fields=line.split('|').slice(1,-1).map(v=>v.trim().replaceAll('**',''));
    if(fields.length!==6||fields.some(f=>!f))throw new Error('Review business columns in '+line);
    return fields;
  });
  if(!items.length||new Set(items.map(([title])=>title)).size!==items.length)throw new Error('Expect distinct business patterns');
  return items;
}
export async function edition(){
  let base=await read('SKILL.md');
  const sections=[],topics=[];
  let businesses=[];
  for(const [i,id] of sectionIds.entries()){
    const letter=String.fromCharCode(65+i);
    let part=(await read('references/'+id+'.md')).trim();
    const title=part.split('\n')[0].slice(2);
    if(id==='industries'){
      businesses=rows(part);
      const blocks=businesses.map(([name,question,journey,visual,mobile,check],j)=>
        '## '+String(j+1).padStart(2,'0')+' · '+name+'\n'+
        '- '+question+' '+journey+'\n'+
        '- **Visual.** '+visual+' **Phone.** '+mobile+'\n'+
        '- **Check.** '+check);
      part=part.split('\n| Business')[0].trimEnd().replace('one row','one pattern')+'\n\n'+blocks.join('\n\n');
    }
    const ref='](references/'+id+'.md)';
    if(!base.includes(ref))throw new Error('Missing skill link to '+id);
    base=base.replace(/\[([^\]]+)\]\(references\/([a-z0-9-]+)\.md\)/g,(original,caption,refId)=>refId===id?caption+' (section '+letter+')':original);
    topics.push('**'+letter+'** '+title);
    sections.push(part.replace(/^(#+) /gm,'#$1 ').replace(/^## /,'## '+letter+' · '));
  }
  base=base.replace(/When bundled, run .*?if that helper is unavailable\./,'Use a local test browser when available. Capture a screenshot per size and record page overflow, broken images, accessible names and console errors. Try the core task manually too.');
  if(base.includes('](references/')) throw new Error('Unresolved local reference');
  base=base.replace('Choose a row','Choose a pattern');
  const nav='This edition includes all seven guides. Follow the six steps below, then consult the relevant sections by letter.\n\n'+topics.map(t=>'- '+t).join('\n');
  base=base.replace('## 1. Match the request',nav+'\n\n## 1. Match the request');
  return {businesses, guide:[base.trim(),...sections].join('\n\n')+'\n'};
}

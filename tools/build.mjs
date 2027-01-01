import {build} from 'esbuild';
import {readFile, writeFile} from 'node:fs/promises';
import {edition} from './portable.mjs';
const license=(await readFile('notices/Three.txt','utf8')).trim();
await build({
  entryPoints:['src/scene.js'], bundle:true, minify:true, format:'iife',
  globalName:'StudioLamp', target:['es2020'], outfile:'docs/viewer.js',
  legalComments:'inline', banner:{js:'/*! Three.js r180\n'+license+'\n*/'}
});
const {businesses,guide}=await edition();
await writeFile('docs/industries.js','window.studioBriefs = '+JSON.stringify(businesses,null,2)+';\n');
await writeFile('website-design-studio.md',guide);
await writeFile('docs/website-design-studio.md',guide);
const notices=await Promise.all(['Manrope','Italiana','DM-Mono'].map(async name=>'--- '+name+' ---\n'+(await readFile('notices/'+name+'.txt','utf8')).trim()));
await writeFile('docs/fonts/NOTICES.txt',notices.join('\n\n')+'\n');

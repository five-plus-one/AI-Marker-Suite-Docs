import fs from 'node:fs/promises';
import {refreshReleaseSnapshot} from './release-manifests.mjs';

const file=new URL('./release-notes.json',import.meta.url);
const saved=await fs.readFile(file,'utf8').catch(()=>'');
let snapshot={};
try{snapshot=JSON.parse(saved)}catch{}
const notes=await refreshReleaseSnapshot(snapshot,(channel,error)=>{
 console.warn(`Using saved ${channel} release notes: ${error.message}`);
});
const serialized=JSON.stringify(notes,null,2)+'\n';
if(saved!==serialized)await fs.writeFile(file,serialized);
console.log(`Release notes: stable ${notes.stable.version}; preview ${notes.preview.version}`);

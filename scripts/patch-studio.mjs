import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export function patchStudio(source){
 const importLine='import { loadState, saveState } from "../lib/storage";';
 const hook='              setChildIndex(nextChildIndex(childIndex, routine.steps.length));';
 const marker='              if (!shared) recordNovaRoutineStep(routine, childIndex, workspace.active);';
 if(source.includes(marker)&&source.includes('import { recordNovaRoutineStep }'))return source;
 if(source.split(importLine).length!==2||source.split(hook).length!==2)throw Error('Studio source differs from the reviewed version. No changes made to StudioApp.tsx.');
 return source.replace(importLine,importLine+'\nimport { recordNovaRoutineStep } from "../lib/nova-day-bridge";').replace(hook,marker+'\n'+hook);
}
export async function installStudioBridge(root){const f=path.join(root,'sen','routine-studio-v2','components','StudioApp.tsx');const source=await readFile(f,'utf8');const patched=patchStudio(source);if(patched!==source){await writeFile(f,patched);console.log('Golden Steps: added one guarded local completion hook.');}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){await installStudioBridge(fileURLToPath(new URL('..',import.meta.url)));}

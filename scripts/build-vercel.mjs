import {installVoice} from './nova-voice.mjs';
import {cp, mkdir, readFile, writeFile, rm, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildLessonCatalogue} from '../public/lesson-catalogue.js';
import {spawnSync} from 'node:child_process';
import {buildCatalogue,walk,safeFile} from './content.mjs';
import {readSenCatalogue} from './sen-catalogue.mjs';
import {readRoutineIcons} from './routine-icons.mjs';
import {installStudioBridge} from './patch-studio.mjs';
export const appRoutes=['my-day','library','connect','dev','dev/claim','learning','practice','games','quiet','calendar','parent','settings','progress','who'];
const assetExt=new Set(['.js','.mjs','.css','.json','.svg','.png','.jpg','.jpeg','.webp','.gif','.mp3','.ogg','.wav','.woff','.woff2','.pdf','.ico','.webmanifest','.mp4','.webm','.vtt']);
async function copy(src,dst){await mkdir(path.dirname(dst),{recursive:true});await cp(src,dst,{recursive:true});}
async function copySafe(root,rel,out){const f=await safeFile(root,rel);if(!f)throw Error('Missing or unsafe content: '+rel);await copy(f,path.join(out,rel));}
export async function assemble(root,studioExport,{requireComplete=true}={}){
 const dist=path.join(root,'dist'),publicDir=path.join(root,'public'),sen=path.join(root,'sen'),bank=path.join(sen,'ks2 DONE'),runtime=path.join(root,'.nova-runtime');
 const catalogue=await buildCatalogue(root);catalogue.senLessons=await readSenCatalogue(root);const routineIcons=await readRoutineIcons(root);
 if(requireComplete){if(catalogue.lessons.length<1200||catalogue.games.length!==35||!catalogue.fun.length||Object.keys(routineIcons).length<100)throw Error('Incomplete source catalogue: '+JSON.stringify(catalogue.stats)+'; '+catalogue.warnings.join('; '));}
 for(const page of ['studio.html','print.html'])if(!(await stat(path.join(studioExport,page))).isFile())throw Error('Missing exported studio page '+page);
 await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});await copy(studioExport,dist);
 // Next's public root is replaced by the approved NOVA homepage. Other exported pages remain intact.
 for(const f of ['app.js','style.css','sen.css','sen-week.js','lesson-catalogue.js','learning-picker.js','skills-library.js','gs-library.css','home.css','home.js','home-animations.css','home-animations.js','brand.svg','home.html','today-board.html','today-board.css','today-board.js','today-board-model.js','spelling-centre.html','spelling-centre.js','spelling-centre.css','spelling-core.js','spelling-lists.js','account.html','account.js','account-page.js','account-gate.js','account-sync.js','account.css','supabase-browser.js','visual-experience.css','visual-home.css','visual-studio.css','billing.css','billing.js','billing-config.js','billing-account.js'])await copy(path.join(publicDir,f),path.join(dist,f));
 if(requireComplete)await copy(path.join(publicDir,'art'),path.join(dist,'art'));
 await copy(path.join(publicDir,'home.html'),path.join(dist,'index.html'));
 await writeFile(path.join(dist,'billing-config.js'),'window.GS_BILLING_ENFORCED='+String(process.env.GS_BILLING_ENABLED==='true'&&process.env.GS_PAID_CONTENT_VERIFIED==='true')+';');
 await copy(path.join(publicDir,'index.html'),path.join(dist,'workspace.html'));
 await mkdir(path.join(dist,'api'),{recursive:true});await writeFile(path.join(dist,'api','catalog.json'),JSON.stringify({...catalogue,hosted:true,routineIcons}));await writeFile(path.join(dist,'api','lessons.json'),JSON.stringify(buildLessonCatalogue({lessons:catalogue.lessons,senLessons:catalogue.senLessons})));
 for(const item of [...catalogue.lessons,...catalogue.extras]){const rel=item.relative||decodeURIComponent(item.url.slice('/lessons/'.length));await copySafe(bank,rel,path.join(dist,'lessons'));}
 const senDir=path.join(sen,'nova-sen-lessons-all-completed');
 for(const topic of catalogue.senLessons)if(topic.file)await copySafe(senDir,topic.file,path.join(dist,'sen-lessons'));
 // Preserve relative paths for lesson images/audio/scripts without deploying other HTML lessons or archives.
 for(const rel of await walk(bank))if(assetExt.has(path.extname(rel).toLowerCase()))await copySafe(bank,rel,path.join(dist,'lessons'));
 for(const dir of ['games','fun']){await mkdir(path.join(dist,dir),{recursive:true});await copy(path.join(runtime,dir),path.join(dist,dir));}
 for(const item of catalogue.curriculum){const rel=decodeURIComponent(item.url.slice('/curriculum/'.length));await copySafe(sen,rel,path.join(dist,'curriculum'));}
 // Disable the original root-scoped offline cache for this combined hosted app; do not cache learner content.
 await writeFile(path.join(dist,'sw.js'),`self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.delete('golden-steps-shell-v1').then(()=>self.registration.unregister())));`);
 await writeFile(path.join(dist,'robots.txt'),'User-agent: *\nDisallow: /\n');
 await rm(path.join(dist,'sitemap.xml'),{force:true});
 console.log('Hosted catalogue:',catalogue.stats,'artwork:',Object.keys(routineIcons).length,'warnings:',catalogue.warnings);
 for(const f of ['nova-voice.js','nova-recordings.js'])await copy(path.join(publicDir,f),path.join(dist,f));
 try{await stat(path.join(publicDir,'nova-recordings'));await copy(path.join(publicDir,'nova-recordings'),path.join(dist,'nova-recordings'));}catch(e){if(e.code!=='ENOENT')throw e;}
 await installVoice(dist);
 return catalogue;
}
export async function build(root){
 const studio=path.join(root,'sen','routine-studio-v2');await installStudioBridge(root);
 const executable=path.join(studio,'node_modules','next','dist','bin','next');
 // Keep Next client-side Home links pointed at the public homepage, not the retired standalone landing page.
 const rootPage=path.join(studio,'app','page.tsx');const original=await readFile(rootPage,'utf8');
 const metadataFiles=await Promise.all(['robots.ts','sitemap.ts'].map(async name=>{const file=path.join(studio,'app',name);return {file,source:await readFile(file,'utf8')};}));
 const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||'https://nova-golden-steps.vercel.app';
 try{
  await writeFile(rootPage,`"use client";import {useEffect} from "react";export default function Home(){useEffect(()=>{window.location.replace("/home.html")},[]);return <main><a href="/home.html">Return to NOVA Golden Steps</a></main>}`);
  for(const {file,source} of metadataFiles)if(!/export\s+const\s+dynamic\b/.test(source))await writeFile(file,source+'\nexport const dynamic = "force-static";\n');
  const result=spawnSync(process.execPath,[executable,'build'],{cwd:studio,stdio:'inherit',env:{...process.env,NOVA_STATIC_EXPORT:'1',NEXT_TELEMETRY_DISABLED:'1',NEXT_PUBLIC_SITE_URL:siteUrl,NEXT_PUBLIC_WAITLIST_URL:'',NEXT_PUBLIC_STRIPE_FAMILY_MONTHLY_LINK:'',NEXT_PUBLIC_STRIPE_FAMILY_YEARLY_LINK:''}});
  if(result.error||result.status!==0)throw Error('Routine Studio static export failed: '+(result.error?.message||result.status));
 }finally{await writeFile(rootPage,original);for(const {file,source} of metadataFiles)await writeFile(file,source);}
 return assemble(root,path.join(studio,'out'));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await build(fileURLToPath(new URL('..',import.meta.url)));

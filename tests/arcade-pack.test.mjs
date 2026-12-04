import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,copyFile,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {Script} from 'node:vm';
import {extractGames,gameNames,sensoryNames} from '../scripts/content.mjs';

test('arcade rebuild lists and prepares the 30 originals plus all five Sensory v3 games',async()=>{
 const repo=fileURLToPath(new URL('..',import.meta.url));
 const temp=await mkdtemp(path.join(tmpdir(),'nova-arcade-test-'));
 const src=path.join(temp,'sen'),runtime=path.join(temp,'out');
 const archives=['NOVA-SEN-V3-30-Games-Production.zip','NOVA-Sensory-Games-v3.zip'];
 try {
  await mkdir(path.join(src,'arcade-overrides'),{recursive:true});await mkdir(runtime,{recursive:true});
  for(const name of archives)await copyFile(path.join(repo,'sen',name),path.join(src,name));
  for(const name of ['letter-trace.html','dot-to-dot-animals.html'])await copyFile(path.join(repo,'sen','arcade-overrides',name),path.join(src,'arcade-overrides',name));
  const warnings=[];const games=await extractGames(path.join(src,archives[0]),runtime,warnings);
  assert.deepEqual(warnings,[]);assert.equal(games.length,35);
  assert.deepEqual(games.map(g=>g.id),[...gameNames,...sensoryNames]);
  const index=await readFile(path.join(runtime,'games','index.html'),'utf8');
  assert.equal((index.match(/<li><a href=/g)||[]).length,35);
  for(const g of games){
   const html=await readFile(path.join(runtime,...decodeURI(g.url).split('/').filter(Boolean)),'utf8');
   assert.match(html,/data-nova-arcade-polish/);
   assert.match(html,/nova-arcade-exit/);
   assert.match(html,/aria-label.{0,12}Game controls/);
   for(const script of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new Script(script[1],{filename:g.id});
   assert.match(index,new RegExp(g.id.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'\\.html'));
  }
 }finally{await rm(temp,{recursive:true,force:true})}
});

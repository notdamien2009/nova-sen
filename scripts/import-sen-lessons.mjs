// Rebuild the SEN lesson folder and catalogue.
// Run again when a newer zip arrives (quiz fixes included):
//   node scripts/import-sen-lessons.mjs --zip path/to/lessons.zip --csv path/to/lesson-plan.csv
// With no --zip, the HTML already in sen/nova-sen-lessons-all-completed is kept
// and the catalogue is rebuilt from lesson-plan.csv in that folder.
import {mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {zipEntries} from './content.mjs';
import {parseCsv, catalogueFromRows, listLessonFiles} from './sen-catalogue.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dest = path.join(root, 'sen', 'nova-sen-lessons-all-completed');
const cataloguePath = path.join(root, 'public', 'content', 'sen-catalogue.json');

function arg(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] || '' : '';
}
function safeRelative(name) {
  const relative = name.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!relative || relative.split('/').some(part => !part || part === '.' || part === '..')) return '';
  const base = relative.split('/').pop();
  if (base === 'index.html' || !base.endsWith('.html') || !base.startsWith('SEN-')) return '';
  return relative;
}
async function extractZip(zipPath) {
  const bytes = await readFile(zipPath);
  const entries = zipEntries(bytes, {maxTotal:120 * 1024 * 1024, maxEntry:8 * 1024 * 1024});
  await rm(dest, {recursive:true, force:true});
  await mkdir(dest, {recursive:true});
  let count = 0;
  for (const entry of entries) {
    const relative = safeRelative(entry.name);
    if (!relative) continue;
    const target = path.join(dest, relative);
    await mkdir(path.dirname(target), {recursive:true});
    const data = entry.extract();
    if (!Buffer.isBuffer(data) && !(data instanceof Uint8Array)) throw Error('Bad lesson entry ' + relative);
    await writeFile(target, data);
    count++;
  }
  if (!count) throw Error('The zip has no SEN lesson HTML files.');
  return count;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const zip = arg('--zip');
  const csvArg = arg('--csv');
  if (zip) {
    const count = await extractZip(path.resolve(zip));
    console.log(`Extracted ${count} lesson files.`);
  } else {
    await mkdir(dest, {recursive:true});
  }
  const csvPath = csvArg ? path.resolve(csvArg) : path.join(dest, 'lesson-plan.csv');
  const csvText = await readFile(csvPath, 'utf8');
  if (csvArg) await writeFile(path.join(dest, 'lesson-plan.csv'), csvText);
  const files = await listLessonFiles(dest);
  const catalogue = catalogueFromRows(parseCsv(csvText), files);
  await mkdir(path.dirname(cataloguePath), {recursive:true});
  await writeFile(cataloguePath, JSON.stringify({version:1, topics:catalogue.topics}));
  const levels = catalogue.topics.reduce((sum, topic) => sum + Object.keys(topic.levels).length, 0);
  console.log(`Catalogue: ${catalogue.topics.length} topics, ${levels} levels.`);
  console.log(`Wrote ${path.relative(root, cataloguePath)}`);
  if (catalogue.warnings.length) {
    console.log('Warnings:');
    for (const warning of catalogue.warnings) console.log(' - ' + warning);
    process.exitCode = 1;
  } else console.log('Run this again when a new lesson zip arrives, then commit the lesson folder and the catalogue.');
}

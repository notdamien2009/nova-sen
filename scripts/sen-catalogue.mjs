import {readdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {STRAND_EMOJI} from '../public/sen-week.js';

const TIER = {'T1 Explore':'explore', 'T2 Build':'build', 'T3 Apply':'apply'};

export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const source = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {field += '"'; i++;}
        else quoted = false;
      } else field += char;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ',') {row.push(field); field = '';}
    else if (char === '\n') {row.push(field); rows.push(row); row = []; field = '';}
    else if (char !== '\r') field += char;
  }
  if (field.length || row.length) {row.push(field); rows.push(row);}
  const [header, ...body] = rows.filter(item => item.some(cell => cell.trim()));
  if (!header) return [];
  const keys = header.map(key => key.replace(/^\uFEFF/, '').trim());
  return body.map(cells => Object.fromEntries(keys.map((key, index) => [key, cells[index] ?? ''])));
}
function cleanTitle(title) {
  return String(title || '').replace(/\s*\((Explore|Build|Apply)\)\s*$/i, '').trim();
}
export function fileForTopic(topicId, files) {
  const hits = (files || []).filter(file => {
    const base = file.split('/').pop();
    return base.startsWith(`${topicId}-`) && base.endsWith('.html') && base !== 'index.html';
  });
  hits.sort((a, b) => a.length - b.length || a.localeCompare(b));
  return hits[0] || '';
}
const enc = value => value.split('/').map(encodeURIComponent).join('/');
export function catalogueFromRows(rows, files) {
  const topics = new Map();
  const warnings = [];
  for (const row of rows || []) {
    const topicId = String(row['topic id'] || '').trim();
    const tier = TIER[String(row.tier || '').trim()];
    if (!/^SEN-[A-Z]+-\d{3}$/.test(topicId) || !tier) {
      warnings.push(`Skipped row ${row.id || topicId || '(blank)'}`);
      continue;
    }
    if (!topics.has(topicId)) {
      const strand = String(row.strand || '').trim();
      topics.set(topicId, {
        id:topicId,
        title:cleanTitle(row['lesson title']),
        strand,
        unit:String(row.unit || '').trim(),
        emoji:STRAND_EMOJI[strand] || '📘',
        file:'',
        url:'',
        levels:{},
      });
    }
    const topic = topics.get(topicId);
    if (!topic.title) topic.title = cleanTitle(row['lesson title']);
    topic.levels[tier] = {
      objective:String(row['learning objective'] || '').trim(),
      vocab:String(row['key vocab/symbols'] || '').trim(),
      activity:String(row['activity type'] || '').trim(),
    };
  }
  const list = [...topics.values()];
  for (const topic of list) {
    topic.file = fileForTopic(topic.id, files);
    topic.url = topic.file ? `/sen-lessons/${enc(topic.file)}` : '';
    if (!topic.file) warnings.push(`No lesson file for ${topic.id}`);
    for (const tier of ['explore', 'build', 'apply']) if (!topic.levels[tier]) warnings.push(`${topic.id} is missing ${tier}`);
  }
  return {version:1, topics:list, warnings};
}
export async function listLessonFiles(dir) {
  const out = [];
  async function walk(current) {
    let items;
    try {items = await readdir(current, {withFileTypes:true});}
    catch (error) {if (error.code === 'ENOENT') return; throw error;}
    for (const item of items) {
      if (item.name.startsWith('.')) continue;
      const full = path.join(current, item.name);
      if (item.isDirectory()) await walk(full);
      else if (item.isFile() && item.name.endsWith('.html') && item.name !== 'index.html') out.push(path.relative(dir, full).split(path.sep).join('/'));
    }
  }
  await walk(dir);
  return out.sort();
}
export async function readSenCatalogue(project) {
  try {
    const raw = await readFile(path.join(project, 'public', 'content', 'sen-catalogue.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.topics) ? parsed.topics : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

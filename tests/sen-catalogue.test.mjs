import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {catalogueFromRows, fileForTopic, parseCsv} from '../scripts/sen-catalogue.mjs';

const csv = `id,strand,unit,tier,lesson title,learning objective,key vocab/symbols,activity type,topic id,batch
SEN-COM-001-T1,Communication & Interaction,Listening & attention,T1 Explore,Looking and listening (Explore),"Turns towards a sound, then waits.","look; listen, wait",Tap,SEN-COM-001,2
SEN-COM-001-T2,Communication & Interaction,Listening & attention,T2 Build,Looking and listening (Build),Finds the picture.,look,Choose,SEN-COM-001,2
SEN-COM-001-T3,Communication & Interaction,Listening & attention,T3 Apply,Looking and listening (Apply),Repeats the key word.,look,Tick,SEN-COM-001,2
BAD,Nope,Nope,T9 Weird,Skip,Skip,Skip,Skip,NOPE,1
`;

test('csv quotes and tier rows become one topic with a file', () => {
  const rows = parseCsv('\uFEFF' + csv);
  assert.equal(rows.length, 4);
  assert.equal(rows[0]['learning objective'], 'Turns towards a sound, then waits.');
  assert.equal(rows[0]['key vocab/symbols'], 'look; listen, wait');
  const files = ['batch-2/SEN-COM-001-looking-and-listening.html', 'index.html', 'batch-9/SEN-COM-001-looking-and-listening-copy.html'];
  assert.equal(fileForTopic('SEN-COM-001', files), 'batch-2/SEN-COM-001-looking-and-listening.html');
  const catalogue = catalogueFromRows(rows, files);
  assert.equal(catalogue.topics.length, 1);
  const topic = catalogue.topics[0];
  assert.equal(topic.title, 'Looking and listening');
  assert.equal(topic.emoji, '💬');
  assert.equal(topic.url, '/sen-lessons/batch-2/SEN-COM-001-looking-and-listening.html');
  assert.equal(topic.levels.explore.objective, 'Turns towards a sound, then waits.');
  assert.ok(topic.levels.build && topic.levels.apply);
  assert.equal(catalogue.warnings.length, 1);
});

test('the imported library has one file for every topic', async () => {
  const file = new URL('../public/content/sen-catalogue.json', import.meta.url);
  const catalogue = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(catalogue.topics.length, 100);
  assert.equal(new Set(catalogue.topics.map(topic => topic.id)).size, 100);
  for (const topic of catalogue.topics) {
    assert.equal(Object.keys(topic.levels).sort().join(), 'apply,build,explore');
    assert.ok(topic.file && topic.url.startsWith('/sen-lessons/'));
    await access(new URL(`../../sen/nova-sen-lessons-all-completed/${topic.file}`, file));
  }
});

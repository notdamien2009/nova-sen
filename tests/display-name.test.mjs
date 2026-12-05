import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

/* The helper lives in public/account.js (browser script). Pull the function out and evaluate it in isolation. */
const src = readFileSync(new URL('../public/account.js', import.meta.url), 'utf8');
const start = src.indexOf('function displayName(');
assert.ok(start > 0, 'displayName helper exists in account.js');
const end = src.indexOf('const routines={', start);
const displayName = new Function(`${src.slice(start, end)}; return displayName;`)();

test('strips year groups and totals from child-facing names', () => {
  assert.equal(displayName('NOVA Times Tables Y3 Y4 · Pack 1 of 2'), 'Times Tables · Pack 1');
  assert.equal(displayName('Year 3 · Lesson 1'), 'Lesson 1');
  assert.equal(displayName('NOVA Times Tables Y5 Y6'), 'Times Tables');
  assert.equal(displayName('Maths · Lesson 4 of 50'), 'Maths · Lesson 4');
  assert.equal(displayName('Years 3-4 spelling list'), 'spelling list');
  assert.equal(displayName('Fractions (Year 5)'), 'Fractions');
  assert.equal(displayName('KS2 Reading Y4'), 'Reading');
  assert.equal(displayName('Set 2 of 6'), 'Set 2');
  assert.equal(displayName('Y3/4 Fun Pack'), 'Fun Pack');
});

test('leaves ordinary names alone and never returns undefined', () => {
  assert.equal(displayName('Choosing \u2018a\u2019 or \u2018an\u2019'), 'Choosing \u2018a\u2019 or \u2018an\u2019');
  assert.equal(displayName('Brush teeth'), 'Brush teeth');
  assert.equal(displayName('Spelling'), 'Spelling');
  assert.equal(displayName(undefined), '');
  assert.equal(displayName(null), '');
  assert.equal(displayName('Year 3'), '');
  assert.equal(displayName('Yesterday'), 'Yesterday');
  assert.equal(displayName('Pack 1 of 2'), 'Pack 1');
});

test('child-facing My Day / spelling / learning code no longer prints years or totals', () => {
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.ok(!/Lesson \$\{res\.index\} of \$\{res\.total\}/.test(app));
  assert.ok(!/Pack \$\{list\.indexOf\(nx\)\+1\} of/.test(app));
  assert.ok(!app.includes('<span class="eyebrow">YEAR ${year}</span>'));
  assert.ok(!app.includes(' · Year ${l.year}</span><h3>'));
  assert.ok(!app.includes('<label>Learning level<select id="year">'));
  const sp = readFileSync(new URL('../public/spelling-centre.js', import.meta.url), 'utf8');
  assert.ok(!/\?\.short \|\| 'Spelling'\)\} \u00b7/.test(sp));
});

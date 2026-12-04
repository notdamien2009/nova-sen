import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {CLAIM_LIMIT, codesMatch, handler, summarizeAccounts} from '../lib/dev-access.mjs';

const ownerId = 'a0000000-0000-4000-8000-000000000001';
const otherId = 'b0000000-0000-4000-8000-000000000002';
const env = {GS_SUPABASE_SERVICE_ROLE_KEY:'service-secret', NOVA_DEV_CLAIM_CODE:'correct-horse-battery'};
const site = 'https://nova-golden-steps.vercel.app';
const json = (data, status = 200) => new Response(data == null ? null : JSON.stringify(data), {status, headers:{'Content-Type':'application/json'}});
const person = (id, email) => ({id, email, email_confirmed_at:'2026-12-01T00:00:00Z', created_at:new Date().toISOString(), last_sign_in_at:'2026-12-04T12:00:00Z'});

function mockBackend(t, state) {
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (url, opts = {}) => {
    const method = opts.method || 'GET';
    seen.push(url + ' ' + method);
    if (String(url).endsWith('/auth/v1/user')) {
      const token = String(opts.headers?.Authorization || '').slice(7);
      if (token === 'owner') return json(person(ownerId, 'owner@example.invalid'));
      if (token === 'other') return json(person(otherId, 'other@example.invalid'));
      return json({message:'nope'}, 401);
    }
    if (String(url).includes('/sen_developer_owner')) {
      if (method === 'GET') return json(state.owner ? [{user_id:state.owner}] : []);
      if (state.owner) return json({code:'23505'}, 409);
      state.owner = JSON.parse(opts.body).user_id;
      return json([{user_id:state.owner}], 201);
    }
    if (String(url).includes('/sen_developer_claim_attempts')) {
      if (method === 'GET') return json(Array.from({length:state.attempts}, (_, index) => ({id:index + 1})));
      state.attempts += 1;
      return new Response(null, {status:201});
    }
    if (String(url).includes('/admin/users')) return json({users:state.users});
    if (String(url).includes('parent_profiles')) return json(state.profiles);
    if (String(url).includes('golden_steps_billing')) return json(state.billing);
    if (String(url).includes('family_workspace')) return json(state.workspaces);
    if (String(url).includes('sen_week_plans')) return json(state.weeks);
    throw Error('Unexpected ' + method + ' ' + url);
  });
  return seen;
}
function claim(code, token = 'owner', origin = site) {
  return handler(new Request(site + '/api/dev/claim', {method:'POST', headers:{Authorization:'Bearer ' + token, Origin:origin, 'Content-Type':'application/json'}, body:JSON.stringify({code})}), env);
}

test('claim code comparison accepts only the same code', () => {
  assert.equal(codesMatch('correct-horse-battery', 'correct-horse-battery'), true);
  assert.equal(codesMatch('correct-horse-battery', 'correct-horse-batteries'), false);
  assert.equal(codesMatch('short', 'a much longer secret code'), false);
  assert.equal(codesMatch('', 'correct-horse-battery'), false);
});

test('the first signed-in claim stores that user and a second claim is rejected', async (t) => {
  const state = {owner:'', attempts:0, users:[], profiles:[], billing:[], workspaces:[], weeks:[]};
  mockBackend(t, state);
  const first = await claim('correct-horse-battery');
  assert.equal(first.status, 200);
  assert.equal(state.owner, ownerId);
  assert.equal((await claim('correct-horse-battery')).status, 404);
  assert.equal((await claim('correct-horse-battery', 'other')).status, 404);
  assert.equal(state.owner, ownerId);
  assert.equal((await handler(new Request(site + '/api/dev/claim', {headers:{Authorization:'Bearer other', Origin:site}}), env)).status, 404);
});

test('a wrong code does not claim the page and too many tries are limited', async (t) => {
  const state = {owner:'', attempts:0, users:[], profiles:[], billing:[], workspaces:[], weeks:[]};
  mockBackend(t, state);
  assert.equal((await claim('nope')).status, 403);
  assert.equal(state.owner, '');
  assert.equal(state.attempts, 1);
  state.attempts = CLAIM_LIMIT.perUser;
  assert.equal((await claim('correct-horse-battery')).status, 429);
  assert.equal(state.owner, '');
});

test('only the stored owner can open developer routes', async (t) => {
  const state = {
    owner:ownerId,
    attempts:0,
    users:[person(ownerId, 'owner@example.invalid'), person(otherId, 'other@example.invalid')],
    profiles:[{user_id:ownerId, display_name:'Damien'}],
    billing:[{user_id:ownerId, paid_plan:'single', paid_until:new Date(Date.now() + 86400000).toISOString(), trial_ends_at:'2020-01-01T00:00:00Z'}],
    workspaces:[{user_id:ownerId, snapshot:{'nova-sen:family:v2':{profiles:[{name:'Secret Child'}, {name:'Second Child'}]}}}],
    weeks:[{user_id:ownerId}],
  };
  const seen = mockBackend(t, state);
  const headers = {Authorization:'Bearer other', Origin:site};
  assert.equal((await handler(new Request(site + '/api/dev/who', {headers}), env)).status, 404);
  assert.equal((await handler(new Request(site + '/api/dev/users', {headers}), env)).status, 404);
  assert.equal(seen.some(line => line.includes('/admin/users')), false);
  const who = await handler(new Request(site + '/api/dev/who', {headers:{Authorization:'Bearer owner', Origin:site}}), env);
  assert.equal(who.status, 200);
  assert.equal((await who.json()).owner, true);
  const listed = await handler(new Request(site + '/api/dev/users?q=damien', {headers:{Authorization:'Bearer owner', Origin:site}}), env);
  assert.equal(listed.status, 200);
  const body = await listed.json();
  const text = JSON.stringify(body);
  assert.equal(body.accounts.length, 1);
  assert.equal(body.accounts[0].email, 'owner@example.invalid');
  assert.equal(body.accounts[0].name, 'Damien');
  assert.equal(body.accounts[0].learners, 2);
  assert.equal(body.accounts[0].hasWeekPlan, true);
  assert.equal(body.accounts[0].plan, 'paid single');
  assert.equal(body.series.length, 30);
  assert.equal(body.totals.accounts, 2);
  assert.doesNotMatch(text, /Secret Child|Second Child|snapshot/);
});

test('claim stays closed without a service key or a code', async (t) => {
  mockBackend(t, {owner:'', attempts:0, users:[], profiles:[], billing:[], workspaces:[], weeks:[]});
  assert.equal((await handler(new Request(site + '/api/dev/claim', {method:'POST', headers:{Authorization:'Bearer owner', Origin:site}, body:'{"code":"correct-horse-battery"}'}), {})).status, 404);
  assert.equal((await handler(new Request(site + '/api/dev/who', {headers:{Authorization:'Bearer owner', Origin:site}}), {NOVA_DEV_CLAIM_CODE:'x'})).status, 404);
  assert.equal((await handler(new Request(site + '/api/dev/claim', {method:'POST', headers:{Origin:site}, body:'{}'}), env)).status, 401);
});

test('account summaries count learners without copying their names', () => {
  const now = Date.parse('2026-12-04T15:00:00Z');
  const summary = summarizeAccounts({
    users:[{id:ownerId, email:'owner@example.invalid', created_at:'2026-12-04T09:00:00Z', last_sign_in_at:'2026-12-04T10:00:00Z'}],
    profiles:[{user_id:ownerId, display_name:'Damien'}],
    workspaces:[{user_id:ownerId, snapshot:{'nova-sen:family:v2':{profiles:[{name:'Secret Child'}]}}}],
    weekUserIds:[ownerId],
    now,
  });
  assert.equal(summary.totals.today, 1);
  assert.equal(summary.accounts[0].learners, 1);
  assert.equal(JSON.stringify(summary).includes('Secret Child'), false);
});

test('the owner table is locked to the service role and the page is not in the public nav', () => {
  const sql = readFileSync(new URL('../supabase/sen_developer_owner.sql', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /revoke all on table public\.sen_developer_owner from public, anon, authenticated/);
  assert.match(sql, /grant select, insert, update, delete on table public\.sen_developer_owner to service_role/);
  assert.doesNotMatch(sql, /to authenticated/);
  assert.match(sql, /delete from public\.sen_developer_owner/);
  assert.match(app, /if\(devOwner\)items\.push\(\['\/dev','Developer'/);
  assert.match(app, /\/dev\/claim/);
  const nav = app.slice(app.indexOf('const nav='), app.indexOf('let devOwner'));
  assert.doesNotMatch(nav, /Developer/);
  const storage = new Map();
  const root = {innerHTML:'', addEventListener(){}};
  const ctx = vm.createContext({console, Date, Math, Set, Map, JSON, Intl, URL, URLSearchParams, Blob, setTimeout, clearTimeout, setInterval, clearInterval, location:{pathname:'/dev', hostname:'localhost', search:''}, history:{pushState(){}}, document:{querySelector:s => s === '#app' ? root : s === '#announcement' ? {textContent:''} : null, documentElement:{dataset:{}, style:{setProperty(){}}}, title:''}, window:{NovaAccount:{key:k => k, addEventListener(){}, scrollTo(){}}, addEventListener(){}, scrollTo(){}}, localStorage:{getItem:k => storage.get(k) || null, setItem:(k, v) => storage.set(k, v)}, fetch:() => new Promise(() => {})});
  vm.runInContext(app, ctx);
  vm.runInContext("current='/dev';devChecked=true;devOwner=false;render();", ctx);
  assert.match(root.innerHTML, /Page not found/);
  assert.doesNotMatch(root.innerHTML, /Users and sign-ups|Try a lesson/);
  vm.runInContext("devOwner=true;devInfo={version:'0.6.0',commit:''};devUsers={accounts:[],series:[],totals:{accounts:0,today:0,days7:0,days30:0},page:1,pageSize:20,total:0};render();", ctx);
  assert.match(root.innerHTML, /Users and sign-ups/);
  assert.match(root.innerHTML, />Developer</);
});

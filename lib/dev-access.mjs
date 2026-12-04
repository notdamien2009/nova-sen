import {createHash, timingSafeEqual} from 'node:crypto';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');
const SUPABASE_URL = 'https://tkbhjbpiiierhjhjfjdd.supabase.co';
const PUBLIC_KEY = 'sb_publishable_O16OX_55Ran6205HJOhw5w_5QAuwih3';
export const CLAIM_LIMIT = {windowMs: 15 * 60 * 1000, perUser: 5, perIp: 20};
const PAGE_SIZE = 20;
const USER_PAGE = 200;
const USER_PAGES = 10;

export function codesMatch(provided, expected) {
  const left = createHash('sha256').update(String(provided ?? ''), 'utf8').digest();
  const right = createHash('sha256').update(String(expected ?? ''), 'utf8').digest();
  return timingSafeEqual(left, right);
}
export function hashIp(ip) {
  return createHash('sha256').update('nova-sen-claim|' + String(ip || '')).digest('hex');
}
export function serviceKey(env) {
  return env?.GS_SUPABASE_SERVICE_ROLE_KEY || env?.SUPABASE_SERVICE_ROLE_KEY || '';
}
function response(body, status = 200) {
  return new Response(body == null ? null : JSON.stringify(body), {status, headers:{'Content-Type':'application/json', 'Cache-Control':'no-store, private', 'X-Content-Type-Options':'nosniff'}});
}
function failure(message, status) {
  const error = Error(message);
  error.http = status;
  return error;
}
function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const first = forwarded.split(',')[0].trim().slice(0, 80);
  return first.replace(/[^\w.:-]/g, '') || 'local';
}
function sameOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {return origin === new URL(request.url).origin;} catch {return false;}
}
async function readJson(response) {
  try {return await response.json();} catch {return null;}
}
async function authUser(token) {
  if (!token || token.length > 8000) throw failure('Sign in first.', 401);
  let result;
  try {
    result = await fetch(SUPABASE_URL + '/auth/v1/user', {headers:{apikey:PUBLIC_KEY, Authorization:'Bearer ' + token}, signal:AbortSignal.timeout(10000)});
  } catch {throw failure('Sign in first.', 401);}
  const user = await readJson(result);
  if (!result.ok || !/^[0-9a-f-]{36}$/i.test(user?.id || '') || !user.email || !user.email_confirmed_at) throw failure('Sign in with your confirmed parent account.', 401);
  return user;
}
function dbHeaders(key, prefer) {
  return {apikey:key, Authorization:'Bearer ' + key, 'Content-Type':'application/json', ...(prefer ? {Prefer:prefer} : {})};
}
async function db(key, path, method = 'GET', body, prefer) {
  const result = await fetch(SUPABASE_URL + '/rest/v1/' + path, {method, headers:dbHeaders(key, prefer), signal:AbortSignal.timeout(10000), ...(body ? {body:JSON.stringify(body)} : {})});
  const data = await readJson(result);
  return {ok:result.ok, status:result.status, data};
}
async function ownerRow(key) {
  const result = await db(key, 'sen_developer_owner?id=eq.1&select=user_id');
  if (!result.ok) throw failure('Developer access is not available.', 404);
  const row = Array.isArray(result.data) ? result.data[0] : null;
  return row?.user_id || '';
}
async function attemptCount(key, filter, since) {
  const result = await db(key, 'sen_developer_claim_attempts?select=id&' + filter + '&created_at=gte.' + encodeURIComponent(since));
  if (!result.ok || !Array.isArray(result.data)) throw failure('Developer access is not available.', 404);
  return result.data.length;
}
function bearer(request) {
  const header = request.headers.get('Authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}
function dayKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}
export function billingLabel(row, now) {
  if (!row) return 'none';
  const paidUntil = Date.parse(row.paid_until);
  if (['single', 'multi'].includes(row.paid_plan) && Number.isFinite(paidUntil) && paidUntil > now) return 'paid ' + row.paid_plan;
  const trialEnd = Date.parse(row.trial_ends_at);
  if (Number.isFinite(trialEnd) && trialEnd > now) return 'trial';
  if (Number.isFinite(trialEnd)) return 'trial ended';
  return 'none';
}
export function learnerCount(snapshot) {
  const family = snapshot?.['nova-sen:family:v2'];
  return Array.isArray(family?.profiles) ? family.profiles.length : 0;
}
export function summarizeAccounts({users = [], profiles = [], billing = [], workspaces = [], weekUserIds = [], now = Date.now(), query = '', page = 1, pageSize = PAGE_SIZE} = {}) {
  const names = new Map(profiles.map(row => [row.user_id, String(row.display_name || '').slice(0, 80)]));
  const plans = new Map(billing.map(row => [row.user_id, billingLabel(row, now)]));
  const learners = new Map(workspaces.map(row => [row.user_id, learnerCount(row.snapshot)]));
  const weeks = new Set(weekUserIds);
  const start = new Date(now);
  const today = dayKey(start);
  const days = [];
  for (let i = 29; i >= 0; i--) days.push(dayKey(start.getTime() - i * 86400000));
  const counts = Object.fromEntries(days.map(day => [day, 0]));
  let todayCount = 0, days7 = 0, days30 = 0;
  const accounts = users.map(user => {
    const signed = user.created_at || '';
    const key = signed ? dayKey(signed) : '';
    if (key && Object.hasOwn(counts, key)) counts[key] += 1;
    const age = signed ? now - Date.parse(signed) : Infinity;
    if (key === today) todayCount += 1;
    if (age <= 7 * 86400000) days7 += 1;
    if (age <= 30 * 86400000) days30 += 1;
    return {
      email:String(user.email || ''),
      name:names.get(user.id) || '',
      signedUp:signed,
      lastSignIn:user.last_sign_in_at || '',
      plan:plans.get(user.id) || 'none',
      learners:learners.get(user.id) || 0,
      hasWeekPlan:weeks.has(user.id),
    };
  });
  const needle = String(query || '').trim().toLowerCase().slice(0, 80);
  const filtered = needle ? accounts.filter(row => (row.email + ' ' + row.name).toLowerCase().includes(needle)) : accounts;
  const current = Math.max(1, Math.floor(Number(page) || 1));
  const startRow = (current - 1) * pageSize;
  return {
    totals:{accounts:accounts.length, today:todayCount, days7, days30},
    series:days.map(date => ({date, count:counts[date]})),
    page:current,
    pageSize,
    total:filtered.length,
    accounts:filtered.slice(startRow, startRow + pageSize),
  };
}
async function listAuthUsers(key) {
  const users = [];
  for (let page = 1; page <= USER_PAGES; page++) {
    const result = await fetch(SUPABASE_URL + '/auth/v1/admin/users?page=' + page + '&per_page=' + USER_PAGE, {headers:{apikey:key, Authorization:'Bearer ' + key}, signal:AbortSignal.timeout(10000)});
    const data = await readJson(result);
    if (!result.ok || !Array.isArray(data?.users)) throw failure('Accounts could not be loaded.', 503);
    users.push(...data.users);
    if (data.users.length < USER_PAGE) break;
  }
  return users;
}
async function requireOwner(request, env) {
  if (!sameOrigin(request)) throw failure('Use the NOVA SEN website.', 403);
  const key = serviceKey(env);
  if (!key) throw failure('Not found.', 404);
  const user = await authUser(bearer(request));
  const owner = await ownerRow(key);
  if (!owner || owner !== user.id) throw failure('Not found.', 404);
  return {user, key};
}
async function claim(request, env) {
  if (!sameOrigin(request)) throw failure('Use the NOVA SEN website.', 403);
  const key = serviceKey(env);
  const code = env?.NOVA_DEV_CLAIM_CODE || '';
  if (!key || !code) throw failure('Not found.', 404);
  const user = await authUser(bearer(request));
  if (request.method === 'GET') {
    const owner = await ownerRow(key);
    if (owner) throw failure('Not found.', 404);
    return new Response(null, {status:204, headers:{'Cache-Control':'no-store, private'}});
  }
  if (request.method !== 'POST') throw failure('Not found.', 404);
  const text = await request.text();
  if (text.length > 2000) throw failure('Not found.', 404);
  let body; try {body = JSON.parse(text || '{}');} catch {throw failure('Not found.', 404);}
  const provided = String(body.code ?? '').slice(0, 200);
  if (await ownerRow(key)) throw failure('Not found.', 404);
  const since = new Date(Date.now() - CLAIM_LIMIT.windowMs).toISOString();
  const ip = hashIp(clientIp(request));
  const [byUser, byIp] = await Promise.all([
    attemptCount(key, 'user_id=eq.' + user.id, since),
    attemptCount(key, 'ip_hash=eq.' + ip, since),
  ]);
  if (byUser >= CLAIM_LIMIT.perUser || byIp >= CLAIM_LIMIT.perIp) throw failure('Too many tries. Wait a while and try again.', 429);
  const recorded = await db(key, 'sen_developer_claim_attempts', 'POST', {user_id:user.id, ip_hash:ip}, 'return=minimal');
  if (!recorded.ok) throw failure('Not found.', 404);
  if (!codesMatch(provided, code)) throw failure('That code was not accepted.', 403);
  const inserted = await db(key, 'sen_developer_owner', 'POST', {id:1, user_id:user.id}, 'return=representation');
  if (!inserted.ok) throw failure('Not found.', 404);
  return response({ok:true});
}
async function who(request, env) {
  const {user} = await requireOwner(request, env);
  return response({owner:true, userId:user.id, version:pkg.version, commit:process.env.VERCEL_GIT_COMMIT_SHA || ''});
}
async function users(request, env) {
  const {key} = await requireOwner(request, env);
  const url = new URL(request.url);
  const [authUsers, profiles, billing, workspaces, weeks] = await Promise.all([
    listAuthUsers(key),
    db(key, 'parent_profiles?select=user_id,display_name'),
    db(key, 'golden_steps_billing?select=user_id,paid_plan,paid_until,trial_ends_at'),
    db(key, 'family_workspace?select=user_id,snapshot'),
    db(key, 'sen_week_plans?select=user_id'),
  ]);
  const summary = summarizeAccounts({
    users:authUsers,
    profiles:profiles.ok ? profiles.data : [],
    billing:billing.ok ? billing.data : [],
    workspaces:workspaces.ok ? workspaces.data : [],
    weekUserIds:(weeks.ok ? weeks.data : []).map(row => row.user_id),
    query:url.searchParams.get('q') || '',
    page:url.searchParams.get('page') || 1,
  });
  return response(summary);
}
export async function handler(request, env = process.env) {
  try {
    const path = new URL(request.url).pathname.replace(/\/$/, '');
    if (path.endsWith('/claim')) return await claim(request, env);
    if (request.method !== 'GET') throw failure('Not found.', 404);
    if (path.endsWith('/who')) return await who(request, env);
    if (path.endsWith('/users')) return await users(request, env);
    throw failure('Not found.', 404);
  } catch (error) {
    const status = error.http || 404;
    const hidden = status === 404 || !error.http;
    return response({error:hidden ? 'Not found.' : error.message}, status);
  }
}

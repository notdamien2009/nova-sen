// One clean list of every lesson in NOVA Golden Steps, for My Learning, the Routine Studio timetable and My Day.
// Pure data helpers: no DOM, no network. Loaded in the browser as an ES module (also sets window.LessonCatalogue)
// and imported by server.mjs, scripts/build-vercel.mjs and the Node tests.
//
// Lesson record (same shape for every lesson):
//   id        'maths-y3-l001' (school lessons) or 'SEN-COM-001' (everyday skills)
//   kind      'ks2' | 'sen'
//   subject   'Maths' | 'English' | 'Science' | 'Geography' | 'History' | 'Everyday skills'
//   subjectSlug 'maths' | 'english' | 'science' | 'geography' | 'history' | 'everyday'
//   title     plain-English lesson title
//   topic     everyday skills: the unit ('Listening & attention'); school lessons: ''
//   strand    everyday skills: the strand ('Communication & Interaction'); school lessons: ''
//   year      3 to 6 for school lessons, null for everyday skills
//   number    lesson number inside its subject and year (school lessons), else 0
//   emoji     one emoji for cards
//   url       content path (open it through contentUrl() in app.js, or use link instead)
//   link      deep link that opens exactly this lesson: /learning?lesson=<id>  (&tier=explore|build|apply for everyday skills)
//   tiers     [] for school lessons; ['explore','build','apply'] (those that exist) for everyday skills

export const SUBJECTS = [
  {id: 'Maths', slug: 'maths', label: 'Maths', emoji: '🔢', kind: 'ks2', blurb: 'Numbers, shapes and sums'},
  {id: 'English', slug: 'english', label: 'English', emoji: '📖', kind: 'ks2', blurb: 'Reading, writing and words'},
  {id: 'Science', slug: 'science', label: 'Science', emoji: '🔬', kind: 'ks2', blurb: 'How things work'},
  {id: 'Geography', slug: 'geography', label: 'Geography', emoji: '🌍', kind: 'ks2', blurb: 'Places, maps and weather'},
  {id: 'History', slug: 'history', label: 'History', emoji: '🏛️', kind: 'ks2', blurb: 'People and times from the past'},
  {id: 'Everyday skills', slug: 'everyday', label: 'Everyday skills', emoji: '🧩', kind: 'sen', blurb: 'Communication, life skills and feelings'},
];
export const YEARS = [3, 4, 5, 6];
export const SENSORY_TIERS = ['explore', 'build', 'apply'];
export const subjectById = id => SUBJECTS.find(s => s.id === id || s.slug === id) || null;

export function lessonLink(id, tier) {
  const base = `/learning?lesson=${encodeURIComponent(id)}`;
  return SENSORY_TIERS.includes(tier) ? `${base}&tier=${tier}` : base;
}

export function buildLessonCatalogue({lessons = [], senLessons = []} = {}) {
  const records = [];
  for (const item of lessons) {
    const subject = subjectById(item?.subject);
    if (!subject || subject.kind !== 'ks2' || !item.id) continue;
    records.push({
      id: item.id, kind: 'ks2', subject: subject.id, subjectSlug: subject.slug,
      title: item.title || `${subject.label} lesson ${item.number}`,
      topic: '', strand: '', year: Number(item.year) || null, number: Number(item.number) || 0,
      emoji: subject.emoji, url: item.url || '', link: lessonLink(item.id), tiers: [],
    });
  }
  const everyday = subjectById('Everyday skills');
  for (const item of senLessons) {
    if (!item?.id) continue;
    records.push({
      id: item.id, kind: 'sen', subject: everyday.id, subjectSlug: everyday.slug, title: item.title || item.id,
      topic: item.unit || '', strand: item.strand || '', year: null, number: 0,
      emoji: item.emoji || everyday.emoji, url: item.url || '', link: lessonLink(item.id),
      tiers: SENSORY_TIERS.filter(tier => item.levels?.[tier]),
    });
  }
  records.sort((a, b) => SUBJECTS.findIndex(s => s.id === a.subject) - SUBJECTS.findIndex(s => s.id === b.subject)
    || (a.year || 0) - (b.year || 0) || a.number - b.number || a.id.localeCompare(b.id));
  return {version: 1, subjects: summariseSubjects(records), lessons: records};
}

export function summariseSubjects(records) {
  return SUBJECTS.map(subject => {
    const mine = records.filter(r => r.subject === subject.id);
    const years = Object.fromEntries(YEARS.map(y => [y, mine.filter(r => r.year === y).length]));
    return {id: subject.id, slug: subject.slug, label: subject.label, emoji: subject.emoji, kind: subject.kind,
      blurb: subject.blurb, count: mine.length, years, status: mine.length ? 'ready' : 'soon'};
  });
}

export function findLesson(records, id) {
  return (records || []).find(r => r.id === id) || null;
}

/** Filter by subject, year (school lessons), strand (everyday skills) and a plain-English search. */
export function filterLessons(records, {subject = '', year = 0, strand = '', q = ''} = {}) {
  const query = String(q || '').trim().toLowerCase();
  return (records || []).filter(r => {
    if (subject && r.subject !== subject) return false;
    if (strand && strand !== 'All' && r.strand !== strand) return false;
    if (query) {
      const blob = `${r.title} ${r.topic} ${r.strand} ${r.subject} ${r.year ? 'year ' + r.year : ''} ${r.number ? 'lesson ' + r.number : ''}`.toLowerCase();
      return blob.includes(query);
    }
    if (year && r.kind === 'ks2' && r.year !== Number(year)) return false;
    return true;
  });
}

export function strandsOf(records) {
  const out = [];
  for (const r of records || []) if (r.strand && !out.includes(r.strand)) out.push(r.strand);
  return out;
}

const LessonCatalogue = {SUBJECTS, YEARS, SENSORY_TIERS, subjectById, lessonLink, buildLessonCatalogue, summariseSubjects, findLesson, filterLessons, strandsOf};
if (typeof window !== 'undefined') window.LessonCatalogue = LessonCatalogue;
export default LessonCatalogue;
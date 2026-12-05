from pathlib import Path
p = Path("public/spelling-core.js")
t = p.read_text(encoding="utf-8")
a = "import {LISTS, listById, setById, wordIndex, defaultListFor} from './spelling-lists.js';"
b = "import {LISTS, listById, setById, wordIndex, defaultListFor, GROUPS, soundsOf, soundsLabel, SOURCE_NOTE, DEFAULT_LIST, placementWords, nextPlacementList, PLACEMENT_ORDER, PLACEMENT_PASS} from './spelling-lists.js';"
assert a in t, "import missing"
t = t.replace(a, b, 1)
old = """export function ensure(profile) {
  const s = profile.spelling && typeof profile.spelling === 'object' && !Array.isArray(profile.spelling) ? profile.spelling : {};
  s.version = 1;
  if (!listById(s.list)) s.list = defaultListFor(profile);
  if (!s.current || typeof s.current !== 'object') s.current = {};
  if (!s.sets || typeof s.sets !== 'object') s.sets = {};
  if (!Array.isArray(s.needsPractice)) s.needsPractice = [];
  if (!Array.isArray(s.history)) s.history = [];
  if (!s.complete || typeof s.complete !== 'object') s.complete = {};
  profile.spelling = s;
  return s;
}"""
neu = """const LEGACY_SET = {'starter-1': 'p1-1', 'starter-2': 'p1-2', 'starter-3': 'p1-3'};
/** Move old Starter lists onto Level 1. School year lists already in use are left as they are. */
export function migrateSpelling(s) {
  if (!s || typeof s !== 'object') return s;
  if (s.list === 'starter') s.list = DEFAULT_LIST;
  if (s.current && typeof s.current === 'object' && s.current.starter) {
    const mapped = LEGACY_SET[s.current.starter] || 'p1-1';
    if (!s.current.p1) s.current.p1 = mapped;
    delete s.current.starter;
    if (s.list === 'starter' || !s.list) s.list = DEFAULT_LIST;
  }
  if (!listById(s.list)) s.list = defaultListFor();
  return s;
}

export function ensure(profile) {
  const s = profile.spelling && typeof profile.spelling === 'object' && !Array.isArray(profile.spelling) ? profile.spelling : {};
  s.version = 1;
  if (!s.current || typeof s.current !== 'object') s.current = {};
  if (!s.sets || typeof s.sets !== 'object') s.sets = {};
  if (!Array.isArray(s.needsPractice)) s.needsPractice = [];
  if (!Array.isArray(s.history)) s.history = [];
  if (!s.complete || typeof s.complete !== 'object') s.complete = {};
  migrateSpelling(s);
  if (!listById(s.list)) s.list = defaultListFor(profile);
  profile.spelling = s;
  return s;
}"""
assert old in t, "ensure missing"
t = t.replace(old, neu, 1)
oldEx = "export {LISTS, listById, setById, defaultListFor};"
newEx = "export {LISTS, listById, setById, defaultListFor, GROUPS, soundsOf, soundsLabel, SOURCE_NOTE, DEFAULT_LIST, placementWords, nextPlacementList, PLACEMENT_ORDER, PLACEMENT_PASS};"
assert oldEx in t, "export missing"
t = t.replace(oldEx, newEx, 1)
p.write_text(t, encoding="utf-8")
print("core ok")

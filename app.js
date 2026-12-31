'use strict';
/*
 * DayPlanner: a gentle, open-source day planner.
 * MIT License. Everything is stored in this browser (localStorage). The only outside connection
 * is an optional, read-only Google Calendar sync that each person chooses to turn on.
 */

/* ---------- helpers ---------- */
const KEY = 'dayplanner.v1';
// Earlier builds were called DayPlanner: move any data saved under the old key.
try { const old = localStorage.getItem('daybloom.v1'); if (old && !localStorage.getItem(KEY)) localStorage.setItem(KEY, old); localStorage.removeItem('daybloom.v1'); } catch (e) { /* storage unavailable */ }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const fmtDate = (s, o = { weekday: 'short', month: 'short', day: 'numeric' }) => parseYmd(s).toLocaleDateString(undefined, o);
const fmtTime = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
const mmss = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const sum = a => a.reduce((x, y) => x + y, 0);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const weekStart = s => { const d = parseYmd(s); return addDays(s, -((d.getDay() + 6) % 7)); }; // Monday
function money(n) {
  const c = S.settings.currency || '$';
  const v = Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? '−' : '') + c + v;
}
function dueLabel(d) {
  const t = today();
  if (d === t) return 'Today';
  if (d === addDays(t, 1)) return 'Tomorrow';
  if (d === addDays(t, -1)) return 'Yesterday';
  return fmtDate(d);
}

/* ---------- constants ---------- */
const AREAS = { work: 'Work', home: 'Home', personal: 'Me' };
const MOODS = [['😣', 'Rough'], ['😕', 'Meh'], ['😐', 'Okay'], ['🙂', 'Good'], ['😄', 'Great']];
const CATS = ['Groceries', 'Home', 'Kids', 'Eating out', 'Transport', 'Health', 'Beauty', 'Fun', 'Bills', 'Work', 'Gifts', 'Other'];
const THEMES = {
  blossom: ['Blossom', '#c76b85'], peach: ['Peach', '#d9805f'], sand: ['Sand', '#a67c52'], sage: ['Sage', '#5f8a6e'],
  ocean: ['Ocean', '#3f7ea6'], lavender: ['Lavender', '#8467b5'], night: ['Night', '#e39ab0'], cocoa: ['Cocoa', '#d8a47f'],
};
const LINES = [
  'One small thing a day is enough.',
  'You don’t have to do it all today.',
  'Done is lovely. Perfect is optional.',
  'Rest is part of the plan.',
  'Drink some water. You’re doing great.',
  'Be as kind to yourself as you are to everyone else.',
  'A slow day still counts.',
  'Start with the easiest thing.',
  'You’re allowed to say no to something today.',
  'Little steps, every day, add up to a lot.',
];
const NAV = [
  ['today', 'Today'], ['calendar', 'Calendar'], ['tasks', 'Tasks'], ['habits', 'Habits'],
  ['journal', 'Journal'], ['money', 'Money'], ['books', 'Books'], ['goals', 'Dreams'],
  ['focus', 'Focus'], ['reset', 'Sunday reset'], ['settings', 'Settings'],
];
// Hand-drawn line icons (24×24, stroke = currentColor)
const ICON_PATHS = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="8" cy="15" r=".6"/><circle cx="12" cy="15" r=".6"/>',
  tasks: '<rect x="3" y="3" width="18" height="18" rx="6"/><path d="m8 12.2 2.8 2.8L16.5 9"/>',
  habits: '<path d="M12 21v-8.5"/><path d="M12 12.5c0-4.4 3-7.5 8.5-7.5 0 5.2-3.2 7.5-8.5 7.5Z"/><path d="M12 15c0-3.4-2.6-5.6-7.5-5.6 0 4 2.7 5.6 7.5 5.6Z"/>',
  journal: '<path d="M6 3.5h10.5A2.5 2.5 0 0 1 19 6v14.5H7.5A2.5 2.5 0 0 1 5 18V4.5a1 1 0 0 1 1-1Z"/><path d="M5 18a2.5 2.5 0 0 1 2.5-2.5H19M9.5 8h5.5"/>',
  money: '<path d="M5 7.5V6.5A2.5 2.5 0 0 1 7.5 4H17v3.5"/><rect x="3" y="7.5" width="18" height="12.5" rx="3.5"/><path d="M21 12h-4a1.8 1.8 0 0 0 0 3.6h4"/>',
  books: '<rect x="3" y="4" width="4.5" height="16" rx="1.2"/><rect x="9" y="4" width="4.5" height="16" rx="1.2"/><path d="m15.2 5.6 3.9-1 2.7 14.6-3.9 1Z"/>',
  goals: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9Z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z"/>',
  focus: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2M9.5 2.5h5M19 6l1.3-1.3"/>',
  reset: '<path d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1Z"/>',
  settings: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="3.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z"/><path d="M9.5 20.5v-6h5v6"/>',
  heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>',
  drop: '<path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5Z"/>',
  mood: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.2a4.2 4.2 0 0 0 7 0"/><circle cx="9" cy="10" r=".7"/><circle cx="15" cy="10" r=".7"/>',
  chevL: '<path d="m14.5 6-6 6 6 6"/>', chevR: '<path d="m9.5 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  guide: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5Z"/><path d="M12 6.5v13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>',
};
const icon = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[k] || ''}</svg>`;
const SCENES = { sky: 'Living sky', aurora: 'Aurora', petals: 'Petals', rain: 'Cozy rain', plain: 'Plain' };

/* ---------- editions & the settings file (planner.config.js) ----------
   The owner edits planner.config.js; every value is validated here, so a typo falls back to
   the built-in defaults instead of breaking the app. Each person's own choices are kept
   unless the owner changes that same setting (see syncConfig). */
const ALL_PAGES = ['today', 'calendar', 'tasks', 'habits', 'journal', 'money', 'books', 'goals', 'focus', 'reset'];
const PAGE_DEFAULT = { today: 'Today', calendar: 'Calendar', tasks: 'Tasks', habits: 'Habits', journal: 'Journal', money: 'Money', books: 'Books', goals: 'Goals', focus: 'Focus', reset: 'Weekly reset', guide: 'Guide', settings: 'Settings' };
const ALL_CARDS = ['plan', 'mood', 'work', 'life', 'habits', 'tracker', 'care', 'money', 'reading', 'focus'];
const CARD_NAMES = { plan: 'Today’s plan', mood: 'How are you?', work: 'Work tasks', life: 'Other tasks', habits: 'Habits', tracker: 'Daily counter', care: 'Checklist', money: 'Money left', reading: 'Reading', focus: 'Focus minutes' };
const DEFAULT_TRACKER = { name: 'Water', emoji: '💧', unit: 'glass', units: 'glasses', goal: 8, kind: 'goal', style: 'glass', color: '#5b9bd5' };
const TRACKER_PRESETS = [
  DEFAULT_TRACKER,
  { name: 'Coffee', emoji: '☕', unit: 'cup', units: 'cups', goal: 3, kind: 'limit', style: 'glass', color: '#8b5a3c' },
  { name: 'Tea', emoji: '🍵', unit: 'cup', units: 'cups', goal: 4, kind: 'goal', style: 'glass', color: '#8fae5d' },
  { name: 'Walks', emoji: '🚶', unit: 'walk', units: 'walks', goal: 3, kind: 'goal', style: 'emoji', color: '#5b9bd5' },
  { name: 'Stretch breaks', emoji: '🧘', unit: 'break', units: 'breaks', goal: 4, kind: 'goal', style: 'emoji', color: '#5b9bd5' },
  { name: 'Fruit & veg', emoji: '🥦', unit: 'portion', units: 'portions', goal: 5, kind: 'goal', style: 'emoji', color: '#5b9bd5' },
];
// Short labels: no characters that could start HTML or break out of an attribute.
const safe = (v, n) => (typeof v === 'string' ? v.slice(0, n).replace(/[<>"`\\]/g, '').trim() : '');
const safeList = (v, max, n) => (Array.isArray(v) ? v : []).map(x => safe(x, n)).filter(Boolean).slice(0, max);
const BUILTIN = {
  label: 'Personal', theme: 'blossom', scene: 'sky', pages: ALL_PAGES, pageNames: { goals: 'Dreams', reset: 'Sunday reset' },
  areas: { ...AREAS }, todayCards: ALL_CARDS, tracker: DEFAULT_TRACKER, reviewDay: 0, careTitle: 'Take care of you',
  care: ['Eat a real lunch', 'Step outside for 10 minutes', 'Stretch for 5 minutes', 'Text someone I love', 'Phone down by 10pm'],
  habits: [['🧘', 'Move my body'], ['📖', 'Read'], ['💊', 'Vitamins'], ['🧴', 'Skincare']],
  categories: [...CATS], hints: ['dentist fri 3pm', 'work: send the deck by tomorrow', 'groceries $42', '2 glasses of water', 'read 15 pages', 'call mom sunday'],
  lines: [...LINES], welcome: 'This is your space for the day, your work and you. Everything stays on this device.',
};
const FIELD = {
  label: (v, d) => safe(v, 24) || d,
  theme: (v, d) => (Object.keys(THEMES).includes(v) ? v : d),
  scene: (v, d) => (Object.keys(SCENES).includes(v) ? v : d),
  pages: (v, d) => { const a = [...new Set((Array.isArray(v) ? v : []).filter(p => ALL_PAGES.includes(p)))]; if (!a.length) return [...d]; if (!a.includes('today')) a.unshift('today'); return a; },
  pageNames: (v, d) => (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k in PAGE_DEFAULT).map(([k, x]) => [k, safe(x, 24)]).filter(([, x]) => x)) : { ...d }),
  areas: (v, d) => { v = v && typeof v === 'object' ? v : {}; return { work: safe(v.work, 20) || d.work, home: safe(v.home, 20) || d.home, personal: safe(v.personal, 20) || d.personal }; },
  todayCards: (v, d) => (Array.isArray(v) ? [...new Set(v.filter(c => ALL_CARDS.includes(c)))] : [...d]),
  tracker: (v, d) => {
    const t = v && typeof v === 'object' ? v : {};
    const n = Number(t.goal);
    return { name: safe(t.name, 20) || d.name, emoji: safe(t.emoji, 8) || d.emoji, unit: safe(t.unit, 16) || d.unit, units: safe(t.units, 16) || safe(t.unit, 16) || d.units,
      goal: Number.isFinite(n) ? Math.min(30, Math.max(1, Math.round(n))) : d.goal, kind: ['goal', 'limit'].includes(t.kind) ? t.kind : d.kind,
      style: ['glass', 'emoji'].includes(t.style) ? t.style : d.style, color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : d.color };
  },
  reviewDay: (v, d) => (Number.isInteger(v) && v >= 0 && v <= 6 ? v : d),
  careTitle: (v, d) => safe(v, 40) || d,
  care: (v, d) => (Array.isArray(v) ? safeList(v, 20, 120) : [...d]),
  habits: (v, d) => (Array.isArray(v) ? v.filter(Array.isArray).map(h => [safe(h[0], 8) || '🌸', safe(h[1], 80)]).filter(h => h[1]).slice(0, 20) : d.map(h => [...h])),
  categories: (v, d) => { const a = safeList(v, 30, 24); if (!a.length) return [...d]; if (!a.includes('Other')) a.push('Other'); return a; },
  hints: (v, d) => (Array.isArray(v) ? safeList(v, 8, 60) : [...d]),
  lines: (v, d) => { const a = safeList(v, 100, 160); return a.length ? a : [...d]; },
  welcome: (v, d) => safe(v, 300) || d,
};
function normEdition(e, d = BUILTIN) { e = e && typeof e === 'object' ? e : {}; const out = {}; for (const k in FIELD) out[k] = FIELD[k](e[k], d[k]); return out; }
const EDITIONS = (() => {
  const cfg = window.PLANNER_CONFIG && typeof window.PLANNER_CONFIG === 'object' ? window.PLANNER_CONFIG : {}, out = {};
  for (const [k, v] of Object.entries(cfg)) if (/^[a-z][a-z0-9]{1,19}$/.test(k)) { try { out[k] = normEdition(v); } catch (e) { /* skip a broken edition */ } }
  if (!out.personal) out.personal = normEdition({});
  return out;
})();
// A gift link can open the planner as a given edition: index.html?edition=work
// If the settings file failed to load (for example a typo), planners keep their current setup untouched.
const CONFIG_OK = !!(window.PLANNER_CONFIG && typeof window.PLANNER_CONFIG === 'object');
const START_EDITION = (() => { const e = new URLSearchParams(location.search).get('edition'); return e && EDITIONS[e] ? e : null; })();
// Settings the owner's file keeps in step (each person's planner stores its own copy).
const SYNC = ['theme', 'scene', 'pages', 'pageNames', 'areas', 'todayCards', 'tracker', 'reviewDay', 'careTitle', 'care', 'categories', 'hints', 'lines', 'welcome'];

/* ---------- state ---------- */
function defaults(edition = START_EDITION || 'personal') {
  const ed = EDITIONS[edition] || EDITIONS.personal;
  const fromEd = Object.fromEntries(SYNC.filter(k => k !== 'care').map(k => [k, structuredClone(ed[k])]));
  return {
    version: 1,
    settings: { name: '', welcomed: false, edition: EDITIONS[edition] ? edition : 'personal', cfgSnap: '', accent: '', bg: '', budget: 2000, currency: '$', reminders: false, privateNotifs: true, autoLock: 10, backupEvery: 7, lastBackup: null, focusMin: 25, breakMin: 5,
      glass: true, glassAlpha: 62, glassBlur: 22, menu: 'left', menuCompact: false, motion: 'auto', font: 'classic', density: 'cozy', ...fromEd },
    tasks: [], events: [], expenses: [], books: [], goals: [], resets: {}, days: {},
    gcal: { connected: false, account: '', syncedAt: 0, events: [] },
    habits: ed.habits.map(([icon, name]) => ({ id: uid(), name, icon, log: {} })),
    care: ed.care.map(text => ({ id: uid(), text })),
  };
}
/* ---------- validation: every load and import goes through here ----------
   Saved data is treated as untrusted: anything that isn't the expected shape is dropped,
   so a tampered backup file can't inject code into the page. */
const RE = {
  id: /^[a-z0-9]{4,24}$/, date: /^\d{4}-\d{2}-\d{2}$/, time: /^([01]\d|2[0-3]):[0-5]\d$/,
  img: /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+=*$/, hex: /^#[0-9a-f]{6}$/i,
  email: /^[^\s@<>"'`]{1,64}@[^\s@<>"'`]{1,190}$/, gid: /^[A-Za-z0-9_@.-]{1,200}$/,
  // only video-call links from well-known services, and links back to Google Calendar
  join: /^https:\/\/(meet\.google\.com|([a-z0-9-]+\.)*zoom\.us|teams\.microsoft\.com|teams\.live\.com|([a-z0-9-]+\.)*webex\.com)\/[^\s"'<>`]{0,400}$/,
  glink: /^https:\/\/(www\.google\.com\/calendar|calendar\.google\.com)\/[^\s"'<>`]{0,600}$/,
};
const str = (v, max = 500) => (typeof v === 'string' ? v.slice(0, max) : '');
const plainText = (v, max) => str(v, max).replace(/[<>&"'`\\]/g, '');
const okId = v => (typeof v === 'string' && RE.id.test(v) ? v : uid());
const okDate = v => (typeof v === 'string' && RE.date.test(v) ? v : null);
const okTime = v => (typeof v === 'string' && RE.time.test(v) ? v : null);
const okImg = v => (typeof v === 'string' && v.length < 4e6 && RE.img.test(v) ? v : '');
const okNum = (v, min, max, d) => { if (v === null || v === undefined || v === '') return d; const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };
const okEnum = (v, list, d) => (list.includes(v) ? v : d);
const arr = v => (Array.isArray(v) ? v : []);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const datedEntries = v => Object.entries(obj(v)).filter(([k]) => RE.date.test(k));
// One synced Google Calendar event, reduced to the few fields DayPlanner shows.
function cleanGEvent(e) {
  e = obj(e);
  const id = typeof e.id === 'string' && RE.gid.test(e.id) ? e.id : null, date = okDate(e.date);
  if (!id || !date) return null;
  return {
    id, date, end: okDate(e.end) || date, time: okTime(e.time), endTime: okTime(e.endTime),
    title: str(e.title, 300) || 'Busy', location: str(e.location, 200),
    join: typeof e.join === 'string' && RE.join.test(e.join) ? e.join : '',
    link: typeof e.link === 'string' && RE.glink.test(e.link) ? e.link : '',
  };
}
function sanitize(input) {
  const d = obj(input), base = defaults(), b = base.settings, s = obj(d.settings);
  const area = v => okEnum(v, Object.keys(AREAS), 'personal');
  const log = v => Object.fromEntries(datedEntries(v).map(([k, x]) => [k, typeof x === 'number' ? okNum(x, 0, 1e5, 0) : !!x]));
  return {
    version: 1,
    settings: {
      name: plainText(s.name, 60), welcomed: !!s.welcomed,
      accent: RE.hex.test(s.accent) ? s.accent : '', bg: okImg(s.bg),
      // keep the planner's edition even if the settings file is briefly broken, so nobody is switched by a typo
      edition: typeof s.edition === 'string' && /^[a-z][a-z0-9]{1,19}$/.test(s.edition) ? s.edition : b.edition, cfgSnap: str(s.cfgSnap, 60000),
      ...Object.fromEntries(SYNC.filter(k => k !== 'care').map(k => [k, FIELD[k](s[k], b[k])])),
      // planners made before the counter was customisable kept a water goal
      ...(s.tracker === undefined && s.waterGoal ? { tracker: { ...b.tracker, goal: okNum(s.waterGoal, 1, 30, b.tracker.goal) } } : {}),
      budget: okNum(s.budget, 0, 1e9, b.budget), currency: plainText(s.currency, 3) || '$',
      reminders: !!s.reminders, privateNotifs: s.privateNotifs === undefined ? b.privateNotifs : !!s.privateNotifs,
      focusMin: okNum(s.focusMin, 5, 120, b.focusMin), breakMin: okNum(s.breakMin, 1, 60, b.breakMin),
      glass: s.glass === undefined ? b.glass : !!s.glass,
      glassAlpha: okNum(s.glassAlpha, 15, 100, b.glassAlpha), glassBlur: okNum(s.glassBlur, 0, 40, b.glassBlur),
      menu: okEnum(s.menu, ['left', 'right', 'top', 'bottom'], b.menu), menuCompact: !!s.menuCompact,
      motion: okEnum(s.motion, ['auto', 'full', 'gentle', 'off'], b.motion), font: okEnum(s.font, ['classic', 'modern', 'rounded'], b.font),
      density: okEnum(s.density, ['cozy', 'compact'], b.density), autoLock: okNum(s.autoLock, 0, 240, b.autoLock),
      backupEvery: okNum(s.backupEvery, 0, 90, b.backupEvery), lastBackup: okDate(s.lastBackup),
    },
    tasks: arr(d.tasks).map(obj).map(x => ({ id: okId(x.id), title: str(x.title, 300) || 'Untitled', area: area(x.area), due: okDate(x.due), star: !!x.star, done: !!x.done, doneAt: okDate(x.doneAt), notes: str(x.notes, 5000), created: okNum(x.created, 0, 1e14, Date.now()) })),
    events: arr(d.events).map(obj).map(e => ({ id: okId(e.id), title: str(e.title, 300) || 'Event', date: okDate(e.date) || today(), time: okTime(e.time), area: area(e.area), notes: str(e.notes, 5000) })),
    gcal: (() => { const g = obj(d.gcal); return { connected: !!g.connected, account: RE.email.test(g.account) ? g.account : '', syncedAt: okNum(g.syncedAt, 0, 1e14, 0), events: arr(g.events).slice(0, 1500).map(cleanGEvent).filter(Boolean) }; })(),
    expenses: arr(d.expenses).map(obj).map(e => ({ id: okId(e.id), amount: okNum(e.amount, 0, 1e9, 0), desc: str(e.desc, 200) || 'Expense', cat: safe(e.cat, 24) || 'Other', date: okDate(e.date) || today() })),
    books: arr(d.books).map(obj).map(x => ({ id: okId(x.id), title: str(x.title, 200) || 'Book', author: str(x.author, 200), pages: okNum(x.pages, 0, 1e5, 0), read: okNum(x.read, 0, 1e5, 0), log: log(x.log), started: okDate(x.started), finished: okDate(x.finished) })),
    goals: arr(d.goals).map(obj).map(g => ({ id: okId(g.id), title: str(g.title, 200) || 'Dream', next: str(g.next, 300), img: okImg(g.img), done: !!g.done, created: okDate(g.created) })),
    resets: Object.fromEntries(datedEntries(d.resets).map(([k, v]) => { v = obj(v); return [k, { wins: str(v.wins, 3000), wait: str(v.wait, 3000), next: arr(v.next).slice(0, 3).map(x => str(x, 200)), me: str(v.me, 300), saved: okDate(v.saved) }]; })),
    habits: (Array.isArray(d.habits) ? d.habits : base.habits).map(obj).map(h => ({ id: okId(h.id), name: str(h.name, 80) || 'Habit', icon: plainText(h.icon, 8) || '🌸', log: log(h.log) })),
    care: (Array.isArray(d.care) ? d.care : base.care).map(obj).map(c => ({ id: okId(c.id), text: str(c.text, 120) })).filter(c => c.text),
    days: Object.fromEntries(datedEntries(d.days).map(([k, v]) => { v = obj(v); return [k, {
      water: okNum(v.water, 0, 50, 0), mood: okNum(v.mood, 0, 4, null), moodNote: str(v.moodNote, 300), journal: str(v.journal, 20000),
      grateful: str(v.grateful, 300), sleep: okNum(v.sleep, 0, 24, null), focus: okNum(v.focus, 0, 1440, 0), care: arr(v.care).filter(x => typeof x === 'string' && RE.id.test(x)) }]; })),
  };
}

/* ---------- optional passcode lock (AES-256-GCM, key from PBKDF2-SHA-256) ----------
   With a passcode set, everything is stored encrypted. The key only ever lives in memory
   while unlocked, and the passcode itself is never stored anywhere. */
const vault = { key: null, salt: null, locked: false, fails: 0, waitUntil: 0, seq: 0 };
const PBKDF2_ROUNDS = 600000;
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pass, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ROUNDS, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function sealData(data, key, salt) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(data)));
  return JSON.stringify({ dayplanner: 'encrypted', v: 1, kdf: 'PBKDF2-SHA256', rounds: PBKDF2_ROUNDS, salt: b64(salt), iv: b64(iv), data: b64(ct) });
}
async function openSealed(wrapper, pass) {
  const salt = unb64(wrapper.salt), key = await deriveKey(pass, salt);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(wrapper.iv) }, key, unb64(wrapper.data));
  return { data: JSON.parse(new TextDecoder().decode(pt)), key, salt };
}
const isSealed = w => w && (w.dayplanner === 'encrypted' || w.daybloom === 'encrypted') && typeof w.salt === 'string' && typeof w.iv === 'string' && typeof w.data === 'string';
function storedWrapper() { try { const w = JSON.parse(localStorage.getItem(KEY) || 'null'); return isSealed(w) ? w : null; } catch (e) { return null; } }

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const d = JSON.parse(raw);
    if (isSealed(d)) { vault.locked = true; return defaults(); } // placeholder until unlocked
    return sanitize(d);
  } catch (e) { console.error('Could not load saved data', e); return defaults(); }
}
let S = load();

/* Keep a planner in step with planner.config.js. A snapshot of what the file said last time is
   stored with the planner; only settings the owner has changed since then are applied, so each
   person's own customisations survive. A planner that has never synced keeps its look and list. */
function syncConfig({ keepOwn = false } = {}) {
  const st = S.settings, ed = EDITIONS[st.edition];
  if (!CONFIG_OK || !ed) return false; // settings file missing or broken: change nothing
  let snap; try { snap = JSON.parse(st.cfgSnap || 'null'); } catch (e) { snap = null; }
  const fresh = !snap || typeof snap !== 'object'; if (fresh) snap = {};
  let changed = false;
  for (const k of SYNC) {
    const v = JSON.stringify(ed[k]);
    if (snap[k] === v) continue;
    snap[k] = v; changed = true;
    if (fresh && keepOwn && ['theme', 'scene', 'care'].includes(k)) continue;
    if (k === 'care') { const old = new Map(S.care.map(c => [c.text, c.id])); S.care = ed.care.map(text => ({ id: old.get(text) || uid(), text })); }
    else st[k] = structuredClone(ed[k]);
  }
  if (changed) st.cfgSnap = JSON.stringify(snap);
  return changed;
}
const syncedFor = new WeakSet();
function ensureSynced() {
  if (vault.locked || syncedFor.has(S)) return;
  syncedFor.add(S);
  if (syncConfig({ keepOwn: S.settings.welcomed })) save();
  // finish a Google sign-in that came back while the planner was locked or loading
  if (gPending) { const p = gPending; gPending = null; setTimeout(() => gAccept(p)); }
  else setTimeout(gMaybeSync);
}
// Shared lists follow the planner's own settings.
function applyLabels() {
  const st = S.settings;
  Object.assign(AREAS, st.areas);
  CATS.splice(0, CATS.length, ...st.categories);
  LINES.splice(0, LINES.length, ...st.lines);
}
const pageName = k => S.settings.pageNames[k] || PAGE_DEFAULT[k];
const pageOn = k => k === 'guide' || k === 'settings' || S.settings.pages.includes(k);
const navPages = () => [...S.settings.pages, 'guide', 'settings'];
const cardOn = k => S.settings.todayCards.includes(k) && ({ money: 'money', reading: 'books', habits: 'habits', focus: 'focus' }[k] ? pageOn({ money: 'money', reading: 'books', habits: 'habits', focus: 'focus' }[k]) : true);

function save() {
  if (vault.locked) return false; // never overwrite encrypted data with the placeholder
  try {
    if (vault.key) {
      const seq = ++vault.seq, key = vault.key, salt = vault.salt;
      sealData(S, key, salt).then(blob => { if (seq === vault.seq && vault.key === key) localStorage.setItem(KEY, blob); })
        .catch(() => toast('Couldn’t save. Storage may be full: try removing a photo.'));
    } else localStorage.setItem(KEY, JSON.stringify(S));
    return true;
  } catch (e) { toast('Couldn’t save. Storage may be full: try removing a photo.'); return false; }
}
function commit() { save(); render(); }
function lockNow() {
  if (!vault.key) return;
  clearTimeout(saveTimer); save();
  vault.key = null; vault.salt = null; vault.locked = true;
  S = defaults(); ui.undo = null;
  timer.running = false; clearInterval(timerIv);
  $('#modal')?.open && $('#modal').close();
  render();
}
// Auto-lock after a period without activity
let lastActive = Date.now();
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { lastActive = Date.now(); }, { passive: true }));
setInterval(() => {
  const m = S.settings.autoLock;
  if (vault.key && m > 0 && Date.now() - lastActive > m * 60000) lockNow();
}, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearTimeout(saveTimer); save(); }
  else if (vault.key && S.settings.autoLock > 0 && Date.now() - lastActive > S.settings.autoLock * 60000) lockNow();
});
const dayRec = d => (S.days[d] ||= {});
let saveTimer;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); };

const ui = {
  calMonth: today().slice(0, 8) + '01', calSel: today(), taskFilter: 'all',
  moneyMonth: today().slice(0, 7), journalDate: today(), undo: null, refocus: null, after: [],
};

/* ---------- derived data ---------- */
// Google Calendar events (read-only) join the planner's own events wherever events appear.
const gArea = () => (S.settings.edition === 'personal' ? 'personal' : 'work');
const gEvents = () => (S.gcal && S.gcal.connected ? S.gcal.events.map(e => ({ ...e, g: true, area: gArea() })) : []);
const allEvents = () => [...S.events, ...gEvents()];
const eventsOn = d => [...S.events.filter(e => e.date === d), ...gEvents().filter(e => (e.time ? e.date === d : e.date <= d && d <= e.end))]
  .sort((a, b) => (a.time || '00').localeCompare(b.time || '00'));
function taskSort(a, b) {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (!!a.star !== !!b.star) return a.star ? -1 : 1;
  if ((a.due || '9') !== (b.due || '9')) return (a.due || '9').localeCompare(b.due || '9');
  return a.created - b.created;
}
function habitStats(h) {
  // Streak with grace days: every 7 check-ins earn one free miss (max 3 banked).
  const log = h.log || {};
  const days = Object.keys(log).filter(k => log[k]).sort();
  const t = today();
  let streak = 0, best = 0, freezes = 0, count = 0;
  if (!days.length) return { streak, best, freezes, total: 0 };
  for (let d = days[0]; d <= t; d = addDays(d, 1)) {
    if (log[d]) { streak++; count++; if (count % 7 === 0) freezes = Math.min(3, freezes + 1); }
    else if (d !== t) { if (freezes > 0) freezes--; else streak = 0; }
    best = Math.max(best, streak);
  }
  return { streak, best, freezes, total: count };
}
const currentBook = () => S.books.find(b => !b.finished);

/* ---------- backups ----------
   Always encrypted (AES-256-GCM). On phones the share sheet lets people save straight to
   iCloud Drive / Google Drive; on laptops it downloads so they can keep it in a synced folder. */
const hasData = () => S.tasks.length + S.events.length + S.expenses.length + S.books.length + S.goals.length + Object.keys(S.days).length > 0;
function daysSince(d) { return d ? Math.round((parseYmd(today()) - parseYmd(d)) / 864e5) : Infinity; }
const backupDue = () => S.settings.backupEvery > 0 && hasData() && daysSince(S.settings.lastBackup) >= S.settings.backupEvery;
async function deliverBackup(content) {
  const name = `dayplanner-backup-${today()}.json`;
  const file = new File([content], name, { type: 'application/json' });
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'DayPlanner backup' }); return markBackedUp(); }
    catch (e) { if (e.name === 'AbortError') return false; /* otherwise fall back to a download */ }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return markBackedUp();
}
function markBackedUp() {
  S.settings.lastBackup = today(); save();
  toast('🔒 Encrypted backup saved. Keep it in iCloud Drive, Google Drive or OneDrive.');
  return true;
}
/* ---------- Google Calendar (optional, read-only) ----------
   How it stays private:
   • No Google code runs inside DayPlanner. People sign in on Google's own page (a pop-up), which
     sends back a short-lived token that can only READ calendar events.
   • The token lives in memory and in this tab's session storage only, never in saved data or backups.
   • Events travel from Google straight to this device; there is no DayPlanner server.
   • The security policy lets the app contact Google's calendar service and nothing else. */
const GOOGLE = (() => {
  const g = window.PLANNER_GOOGLE && typeof window.PLANNER_GOOGLE === 'object' ? window.PLANNER_GOOGLE : {};
  const id = typeof g.clientId === 'string' ? g.clientId.trim() : '';
  return { clientId: /^[0-9]{5,20}-[a-z0-9]{10,64}\.apps\.googleusercontent\.com$/.test(id) ? id : '' };
})();
const G_SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
const G_API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
const gAuth = { token: '', exp: 0, busy: false, error: '' };
let gPending = null;
try { const s = JSON.parse(sessionStorage.getItem('dp.g') || 'null'); if (s && typeof s.token === 'string' && s.exp > Date.now()) { gAuth.token = s.token; gAuth.exp = s.exp; } } catch (e) { /* ignore */ }
const gOn = () => !!(GOOGLE.clientId && S.gcal && S.gcal.connected);
const gTokenOk = () => !!gAuth.token && gAuth.exp > Date.now() + 30000;
const gAgo = () => { const m = Math.round((Date.now() - S.gcal.syncedAt) / 60000); return !S.gcal.syncedAt ? 'not yet' : m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : fmtDate(ymd(new Date(S.gcal.syncedAt))); };

function gSignIn() {
  if (!GOOGLE.clientId) return;
  const nonce = b64(crypto.getRandomValues(new Uint8Array(18))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const redirect = new URL('oauth.html', location.href); redirect.hash = ''; redirect.search = '';
  const url = mode => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: GOOGLE.clientId, redirect_uri: redirect.href, response_type: 'token', scope: G_SCOPE,
    include_granted_scopes: 'true', state: `${nonce}.${mode}`, ...(S.gcal.account ? { login_hint: S.gcal.account } : {}),
  });
  sessionStorage.setItem('dp.g.state', nonce);
  const w = window.open(url('p'), 'dp-google', 'popup,width=500,height=660');
  if (!w) { // pop-ups blocked (or a phone home-screen app): sign in in this tab and come back
    sessionStorage.setItem('dp.g.return', location.hash || '#/today');
    location.href = url('r');
  }
}
// Accept a sign-in result only if it answers the request this tab made (the "state" check).
function gAccept(d) {
  d = obj(d);
  const want = sessionStorage.getItem('dp.g.state');
  if (!want || d.state !== want) return;
  if (vault.locked) { gPending = d; return; } // finish after the planner is unlocked
  sessionStorage.removeItem('dp.g.state');
  if (d.error || !d.token) { gAuth.error = d.error === 'access_denied' ? 'Google access wasn’t allowed.' : 'Google sign-in didn’t finish. Try again.'; render(); return; }
  if (!/^[A-Za-z0-9._~+/=-]{20,4096}$/.test(d.token) || !String(d.scope).includes('calendar')) { gAuth.error = 'Google didn’t give calendar access.'; render(); return; }
  gAuth.token = d.token;
  gAuth.exp = Date.now() + okNum(d.expires, 60, 3600, 3600) * 1000;
  sessionStorage.setItem('dp.g', JSON.stringify({ token: gAuth.token, exp: gAuth.exp }));
  gAuth.error = '';
  S.gcal.connected = true;
  gSync({ quiet: false });
}
if ('BroadcastChannel' in window) new BroadcastChannel('dp-oauth').addEventListener('message', ev => gAccept(ev.data));
addEventListener('storage', ev => { if (ev.key === 'dp.oauth.msg' && ev.newValue) { try { gAccept(JSON.parse(ev.newValue)); } catch (e) { /* ignore */ } } });
try { const h = sessionStorage.getItem('dp.g.handoff'); if (h) { sessionStorage.removeItem('dp.g.handoff'); gPending = JSON.parse(h); } } catch (e) { /* ignore */ }

function gForget() { gAuth.token = ''; gAuth.exp = 0; sessionStorage.removeItem('dp.g'); }
function fromGoogle(it) {
  it = obj(it);
  if (it.status === 'cancelled' || it.eventType === 'workingLocation') return null;
  if (arr(it.attendees).some(a => a && a.self && a.responseStatus === 'declined')) return null;
  const s = obj(it.start), en = obj(it.end), hm = x => `${pad(x.getHours())}:${pad(x.getMinutes())}`;
  let date, end, time = null, endTime = null;
  if (s.dateTime) { const a = new Date(s.dateTime), b = new Date(en.dateTime || s.dateTime); if (isNaN(a)) return null; date = ymd(a); time = hm(a); end = isNaN(b) ? date : ymd(b); endTime = isNaN(b) ? null : hm(b); }
  else if (s.date) { date = s.date; end = typeof en.date === 'string' && RE.date.test(en.date) ? addDays(en.date, -1) : s.date; }
  else return null;
  const video = arr(obj(it.conferenceData).entryPoints).find(p => p && p.entryPointType === 'video');
  return cleanGEvent({ id: it.id, date, end, time, endTime, title: it.summary, location: it.location, join: it.hangoutLink || (video && video.uri), link: it.htmlLink });
}
async function gSync({ quiet = true } = {}) {
  if (!gOn() || vault.locked || gAuth.busy) return false;
  if (!gTokenOk()) { gForget(); if (!quiet) gSignIn(); else render(); return false; }
  gAuth.busy = true;
  try {
    const items = []; let pageToken = '', account = '';
    for (let page = 0; page < 5; page++) {
      const q = new URLSearchParams({
        timeMin: parseYmd(addDays(today(), -14)).toISOString(), timeMax: parseYmd(addDays(today(), 90)).toISOString(),
        singleEvents: 'true', orderBy: 'startTime', maxResults: '500',
        fields: 'summary,nextPageToken,items(id,status,eventType,summary,location,start,end,hangoutLink,htmlLink,conferenceData/entryPoints(entryPointType,uri),attendees(self,responseStatus))',
        ...(pageToken ? { pageToken } : {}),
      });
      const res = await fetch(`${G_API}?${q}`, { headers: { Authorization: `Bearer ${gAuth.token}` }, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' });
      if (res.status === 401 || res.status === 403) { gForget(); gAuth.error = res.status === 403 ? 'Google said no. Your organisation may need to allow DayPlanner.' : ''; render(); return false; }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = obj(await res.json());
      items.push(...arr(data.items)); account = data.summary; pageToken = typeof data.nextPageToken === 'string' ? data.nextPageToken : '';
      if (!pageToken) break;
    }
    S.gcal.events = items.map(fromGoogle).filter(Boolean).slice(0, 1500);
    if (RE.email.test(account)) S.gcal.account = account;
    S.gcal.syncedAt = Date.now(); gAuth.error = '';
    commit();
    if (!quiet) toast(`📅 Google Calendar updated · ${plural(S.gcal.events.filter(e => e.date >= today()).length, 'upcoming event')}`);
    return true;
  } catch (e) {
    gAuth.error = 'Couldn’t reach Google just now. It will try again.';
    if (!quiet) toast(gAuth.error);
    return false;
  } finally { gAuth.busy = false; }
}
// Quietly refresh while a valid token exists: on open, on return to the app, and every 10 minutes.
function gMaybeSync() { if (gOn() && gTokenOk() && Date.now() - S.gcal.syncedAt > 4 * 60000) gSync(); }
setInterval(gMaybeSync, 10 * 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') gMaybeSync(); });
// Small status line + button shown with the calendar.
function gStatus() {
  if (!GOOGLE.clientId) return '';
  if (!S.gcal.connected) return `<button class="link g-connect" data-act="gConnect">📅 Connect Google Calendar</button>`;
  return gTokenOk()
    ? `<span class="g-status muted small" title="Updates automatically">Google · ${gAgo()}</span>`
    : `<button class="chip g-sync" data-act="gUpdate" title="Google asks for a quick sign-in after an hour away">↻ Update from Google</button>`;
}

// Ask the browser not to clear DayPlanner's storage when space runs low.
function askPersistentStorage() { try { navigator.storage?.persist?.(); } catch (e) { /* optional */ } }

/* ---------- quick capture: type it like you'd say it ---------- */
const DAYNAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function extractWhen(s) {
  let date = null, time = null, str = ' ' + s + ' ';
  const cut = m => { str = str.replace(m, ' '); };
  let m;
  // time
  if ((m = str.match(/\s(?:at\s+|@\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)\b/i))) {
    let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12;
    if (h < 24 && +(m[2] || 0) < 60) { time = `${pad(h)}:${m[2] || '00'}`; cut(m[0]); }
  } else if ((m = str.match(/\s(?:at\s+|@\s*)?([01]?\d|2[0-3]):([0-5]\d)\b/))) {
    time = `${pad(+m[1])}:${m[2]}`; cut(m[0]);
  } else if ((m = str.match(/\s(?:at\s+)?noon\b/i))) { time = '12:00'; cut(m[0]); }
  // date
  const t = today();
  if ((m = str.match(/\s(?:on\s+|by\s+|due\s+)?(today|tonight)\b/i))) { date = t; if (/tonight/i.test(m[1]) && !time) time = '19:00'; cut(m[0]); }
  else if ((m = str.match(/\s(?:on\s+|by\s+|due\s+)?(tomorrow|tmrw|tmr)\b/i))) { date = addDays(t, 1); cut(m[0]); }
  else if ((m = str.match(/\sin\s+(\d+)\s+(day|week)s?\b/i))) { date = addDays(t, +m[1] * (/week/i.test(m[2]) ? 7 : 1)); cut(m[0]); }
  else if ((m = str.match(/\s(?:on\s+|by\s+|due\s+)?(next\s+)?(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(?:day|nesday|rsday|urday)?\b/i))) {
    const want = DAYNAMES.indexOf(m[2].slice(0, 3).toLowerCase());
    const now = parseYmd(t).getDay();
    let diff = (want - now + 7) % 7;
    if (m[1] && diff === 0) diff = 7; // "next fri" on a Friday means a week from today
    date = addDays(t, diff); cut(m[0]);
  } else if ((m = str.match(/\s(?:on\s+|by\s+|due\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/i))) {
    date = nearestDate(MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()), +m[2]); cut(m[0]);
  } else if ((m = str.match(/\s(?:on\s+|by\s+|due\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i))) {
    date = nearestDate(MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()), +m[1]); cut(m[0]);
  } else if ((m = str.match(/\s(?:on\s+|by\s+|due\s+)?(\d{1,2})\/(\d{1,2})\b/))) {
    date = nearestDate(+m[1] - 1, +m[2]); cut(m[0]);
  }
  const rest = str.replace(/\s(on|at|by|due)\s*$/i, ' ').replace(/\s+/g, ' ').trim();
  return { date, time, rest };
}
function nearestDate(month, day) {
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  const t = parseYmd(today());
  let d = new Date(t.getFullYear(), month, day);
  if (d < t) d = new Date(t.getFullYear() + 1, month, day);
  return ymd(d);
}
const WORDS_WORK = /\b(meeting|email|e-mail|client|vendor|supplier|contract|budget|forecast|quarter|q[1-4]|kpi|okrs?|sprint|ticket|jira|demo|stakeholder|customer|sales|follow ?up|onboarding|agenda|minutes|status update|deck|slides|report|boss|manager|presentation|invoice|standup|stand-up|project|deadline|office|proposal|review|spreadsheet|zoom|teams|call with|1:1|one on one|interview|payroll|timesheet)\b/i;
const WORDS_HOME = /\b(groceries|grocery|laundry|clean|dishes|vacuum|kids?|school|daycare|vet|dog|cat|plumber|bills?|rent|mortgage|garden|cook|dinner|lunches|pick ?up|drop ?off|trash|repair|mom|dad|family)\b/i;
const guessArea = s => WORDS_WORK.test(s) ? 'work' : WORDS_HOME.test(s) ? 'home' : S.settings.edition === 'personal' ? 'personal' : 'work';
function guessCat(s) {
  const map = [
    [/grocer|market|costco|trader|aldi|walmart|target|food/i, 'Groceries'], [/coffee|lunch|dinner|restaurant|cafe|takeout|pizza|sushi|starbucks|brunch/i, 'Eating out'],
    [/gas|fuel|uber|lyft|parking|train|bus|toll|car/i, 'Transport'], [/doctor|dentist|pharmacy|meds|gym|yoga|therapy/i, 'Health'],
    [/hair|nails|salon|makeup|skincare|spa/i, 'Beauty'], [/kid|school|daycare|toy|diaper/i, 'Kids'], [/rent|electric|water bill|internet|phone|insurance|bill|netflix|spotify|subscription/i, 'Bills'],
    [/gift|present|birthday/i, 'Gifts'], [/movie|concert|book|game|fun|trip/i, 'Fun'], [/ikea|furniture|home|decor|clean/i, 'Home'], [/office|work|supplies/i, 'Work'],
    // work-style categories (used when the planner has them)
    [/meal|lunch|dinner|coffee|restaurant|cafe/i, 'Meals'], [/flight|hotel|uber|lyft|taxi|train|parking|mileage|travel/i, 'Travel'],
    [/software|license|licence|subscription|saas|app/i, 'Software'], [/course|training|conference|workshop|book/i, 'Training'], [/office|supplies|paper|printer|desk/i, 'Supplies'],
  ];
  for (const [re, c] of map) if (re.test(s) && CATS.includes(c)) return c;
  return 'Other';
}
const aOrAn = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + esc(w.toLowerCase());
const escRe = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Example phrases follow the person's own counter (switch coffee → tea and "coffee +1" becomes "tea +1").
function liveHints() {
  const st = S.settings, base = (EDITIONS[st.edition] || {}).tracker, tr = st.tracker;
  if (!base || base.name.toLowerCase() === tr.name.toLowerCase()) return st.hints;
  const re = new RegExp(`\\b${escRe(base.name)}\\b`, 'i'), units = new RegExp(`\\b${escRe(base.units)}\\b`, 'i');
  return st.hints.map(h => (re.test(h) ? h.replace(re, tr.name.toLowerCase()).replace(units, tr.units) : h));
}
// The daily counter: "2 glasses of water", "a coffee", "coffee +1", "tea 2"
function trackerMatch(s) {
  const tr = S.settings.tracker, nm = escRe(tr.name.toLowerCase());
  const units = [escRe(tr.unit), escRe(tr.units), 'glass(?:es)?', 'cups?', 'mugs?', 'bottles?', 'shots?'].join('|');
  const m = s.match(new RegExp(`^(?:drank\\s+|had\\s+)?(\\d+|an?|one)\\s*(?:(?:${units})\\s*(?:of\\s+)?)?${nm}(?:e?s)?$`, 'i'))
    || s.match(new RegExp(`^${nm}(?:e?s)?\\s*(?:\\+\\s*|\\s)(\\d+)$`, 'i'));
  if (!m) return null;
  return { type: 'water', n: /^\d+$/.test(m[1]) ? Math.min(30, +m[1]) : 1 };
}
function parseCapture(raw) {
  let s = raw.trim();
  if (!s) return null;
  let area = null, m;
  // "work: …" or "#home" picks an area; the planner's own area names work too
  const words = { work: 'work', home: 'home', me: 'personal', personal: 'personal' };
  for (const [k, v] of Object.entries(AREAS)) words[v.toLowerCase()] = k;
  const alt = Object.keys(words).map(escRe).join('|');
  if ((m = s.match(new RegExp(`^(${alt})\\s*:\\s*`, 'i'))) || (m = s.match(new RegExp(`\\s#(${alt})\\b`, 'i')))) {
    area = words[m[1].toLowerCase()];
    s = s.replace(m[0], ' ').trim();
  }
  const tracked = trackerMatch(s);
  if (tracked) return tracked;
  if ((m = s.match(/^read\s+(\d+)\s*(?:pages?|pgs?|p)\b/i))) return { type: 'read', n: +m[1] };
  if ((m = s.match(/^slept\s+(\d+(?:\.\d+)?)\s*(?:h|hrs?|hours?)?$/i))) return { type: 'sleep', h: +m[1] };
  const cur = (S.settings.currency || '$').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if ((m = s.match(new RegExp(`(?:^|\\s)(?:spent\\s+)?(?:${cur}|\\$)\\s?(\\d+(?:[.,]\\d{1,2})?)(?=\\s|$)`, 'i'))) ||
      (m = s.match(/(?:^|\s)(\d+(?:\.\d{1,2})?)\s?(?:dollars|bucks|usd)(?=\s|$)/i))) {
    const amount = parseFloat(m[1].replace(',', '.'));
    const desc = s.replace(m[0], ' ').replace(/^\s*(spent|on|for)\s+/i, '').replace(/\s+(on|for)\s*$/i, '').replace(/\s+/g, ' ').trim() || 'Expense';
    return { type: 'expense', amount, desc: desc[0].toUpperCase() + desc.slice(1), cat: guessCat(desc) };
  }
  const low = s.toLowerCase().replace(/^(did|done|finished|completed)\s+/, '');
  const habit = S.habits.find(h => low === h.name.toLowerCase() || (/^(did|done|finished|completed)\s/i.test(s) && h.name.toLowerCase().includes(low)));
  if (habit) return { type: 'habit', habit };
  const w = extractWhen(s);
  const title = w.rest ? w.rest[0].toUpperCase() + w.rest.slice(1) : '';
  if (!title) return null;
  if (w.time) return { type: 'event', title, date: w.date || today(), time: w.time, area: area || guessArea(title) };
  return { type: 'task', title, due: w.date, area: area || guessArea(title) };
}
function describeCapture(p) {
  if (!p) return '';
  switch (p.type) {
    case 'task': return `→ To do · ${AREAS[p.area]}${p.due ? ' · ' + dueLabel(p.due) : ''}`;
    case 'event': return `→ Calendar · ${dueLabel(p.date)} at ${fmtTime(p.time)}`;
    case 'expense': return `→ Money · ${money(p.amount)} · ${p.cat}`;
    case 'water': return `→ ${S.settings.tracker.name} · +${p.n}`;
    case 'read': return currentBook() ? `→ Books · ${p.n} pages of ${currentBook().title}` : '→ Books · add a book first';
    case 'sleep': return `→ Sleep · ${p.h} h`;
    case 'habit': return `→ Habits · ${p.habit.name} ✓`;
  }
}
function applyCapture(p) {
  const t = today();
  ui.undo = JSON.stringify(S);
  switch (p.type) {
    case 'task': S.tasks.push({ id: uid(), title: p.title, area: p.area, due: p.due, star: false, done: false, created: Date.now() }); return `Added to To do (${AREAS[p.area]})`;
    case 'event': S.events.push({ id: uid(), title: p.title, date: p.date, time: p.time, area: p.area }); return `On the calendar: ${dueLabel(p.date)} at ${fmtTime(p.time)}`;
    case 'expense': S.expenses.push({ id: uid(), amount: p.amount, desc: p.desc, cat: p.cat, date: t }); return `${money(p.amount)} · ${p.cat}. ${money(S.settings.budget - monthSpent(t.slice(0, 7)))} left this month`;
    case 'water': { const d = dayRec(t), tr = S.settings.tracker; d.water = (d.water || 0) + p.n; return `${tr.emoji} ${d.water} of ${tr.goal}${tr.kind === 'limit' ? ' max' : ''} ${d.water === 1 ? tr.unit : tr.units} today`; }
    case 'read': { const b = currentBook(); if (!b) { ui.undo = null; return 'Add a book on the Books page first.'; } return logPages(b, p.n); }
    case 'sleep': dayRec(t).sleep = p.h; return `Sleep logged: ${p.h} h`;
    case 'habit': p.habit.log[t] = true; return `${p.habit.icon} ${p.habit.name}: done for today`;
  }
}
const monthSpent = mo => sum(S.expenses.filter(e => e.date.startsWith(mo)).map(e => e.amount));
function logPages(b, n) {
  const t = today();
  b.log ||= {};
  b.log[t] = (b.log[t] || 0) + n;
  b.read = Math.min(b.pages || Infinity, (b.read || 0) + n);
  if (b.pages && b.read >= b.pages && !b.finished) { b.finished = t; return `🎉 You finished ${b.title}!`; }
  return `📖 ${b.read}${b.pages ? ' / ' + b.pages : ''} pages of ${b.title}`;
}

/* ---------- toasts, sound, notifications ---------- */
let toastTimer;
function toast(msg, undo = false) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-act="undo">Undo</button>' : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 3500);
}
function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.25);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.25 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.25 + 0.6);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * 0.25); o.stop(ctx.currentTime + i * 0.25 + 0.7);
    });
  } catch (e) { /* sound is optional */ }
}
// In-page toast + chime, plus a system notification if the person allowed them.
// `systemText` lets callers show less on the lock screen than in the app (private notifications).
function notify(title, body, systemText = null) {
  chime();
  toast(`${title} · ${body}`);
  const [t, b] = systemText || [title, body];
  systemNotify(t, b);
}
async function systemNotify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body, icon: 'icon.svg', badge: 'icon.svg', tag: 'dayplanner-' + Date.now() };
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (reg) return await reg.showNotification(title, opts); // needed on Android and installed apps
  } catch (e) { /* fall through */ }
  try { new Notification(title, opts); } catch (e) { /* not supported here */ }
}
/* ---------- motion & celebrations ---------- */
function motionLevel() {
  const m = S.settings.motion;
  if (m === 'auto') return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'full';
  return m;
}
const cssVar = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
function centerOf(el) {
  if (!el) return [innerWidth / 2, innerHeight / 3];
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}
function confetti([x, y] = centerOf(), n = 70) {
  if (motionLevel() !== 'full') return;
  const colors = [cssVar('--accent'), cssVar('--work'), cssVar('--home'), '#f3c78a', '#ffffff'];
  const layer = document.createElement('div');
  layer.className = 'fx';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 240;
    p.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${(Math.cos(a) * v).toFixed(0)}px;--dy:${(Math.sin(a) * v - 160).toFixed(0)}px;--r:${(Math.random() * 900 - 450).toFixed(0)}deg;--d:${(1 + Math.random() * 0.9).toFixed(2)}s;width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 9}px;border-radius:${Math.random() < 0.35 ? '50%' : '2px'}`;
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 2200);
}
function floatUp([x, y], text) {
  if (motionLevel() === 'off') return;
  const s = document.createElement('span');
  s.className = 'float-up'; s.textContent = text;
  s.style.left = x + 'px'; s.style.top = y + 'px';
  document.body.append(s);
  setTimeout(() => s.remove(), 1300);
}
// Run something against the freshly rendered DOM (e.g. a "pop" on the item just changed)
const after = fn => ui.after.push(fn);
const popSel = (sel, cls = 'pop') => after(() => $(sel)?.classList.add(cls));

const notified = new Set();
function checkReminders() {
  if (!S.settings.reminders) return;
  const now = new Date(), t = today();
  for (const e of eventsOn(t)) {
    if (e.date !== t || !e.time) continue;
    const [h, m] = e.time.split(':').map(Number);
    const at = new Date(); at.setHours(h, m, 0, 0);
    const diff = (at - now) / 60000, key = e.id + e.date + e.time;
    if (diff <= 10 && diff > -1 && !notified.has(key)) {
      notified.add(key);
      const when = diff > 1 ? 'In ' + Math.round(diff) + ' minutes' : 'Now';
      notify(e.title, `${when} · ${fmtTime(e.time)}`, S.settings.privateNotifs ? ['DayPlanner', `${when}: something on your calendar`] : null);
    }
  }
}
setInterval(checkReminders, 30000);

/* ---------- focus timer ---------- */
const timer = { mode: 'focus', remaining: S.settings.focusMin * 60, total: S.settings.focusMin * 60, running: false, end: 0, task: '' };
let timerIv = null;
function timerLen(mode) { return (mode === 'focus' ? S.settings.focusMin : S.settings.breakMin) * 60; }
function timerStart() {
  if (timer.running) return;
  timer.end = Date.now() + timer.remaining * 1000; timer.running = true;
  clearInterval(timerIv); timerIv = setInterval(timerTick, 500); render();
}
function timerPause() { timer.running = false; clearInterval(timerIv); render(); }
function timerReset(mode = timer.mode) {
  timer.running = false; clearInterval(timerIv);
  timer.mode = mode; timer.total = timer.remaining = timerLen(mode); render();
}
function timerTick() {
  timer.remaining = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
  if (timer.remaining > 0) return updateTimerUI();
  clearInterval(timerIv); timer.running = false;
  if (timer.mode === 'focus') {
    const d = dayRec(today()); d.focus = (d.focus || 0) + Math.round(timer.total / 60); save();
    notify('Focus session done 🌿', `Take a ${S.settings.breakMin}-minute break.`);
    timer.mode = 'break';
  } else { notify('Break’s over', 'Ready for another round?'); timer.mode = 'focus'; }
  timer.total = timer.remaining = timerLen(timer.mode);
  render();
}
function updateTimerUI() {
  const s = mmss(timer.remaining);
  $$('[data-timer]').forEach(el => { el.textContent = s; });
  const ring = $('#timerRing');
  if (ring) ring.style.setProperty('--p', (1 - timer.remaining / timer.total).toFixed(4));
  document.title = timer.running ? `${s} · ${timer.mode === 'focus' ? 'Focus' : 'Break'} · DayPlanner` : 'DayPlanner';
}

/* ---------- images ---------- */
function readImage(file, max = 1000) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = rej; img.src = r.result;
    };
    r.onerror = rej; r.readAsDataURL(file);
  });
}

/* ---------- shared UI pieces ---------- */
function taskRow(x) {
  const over = x.due && x.due < today() && !x.done;
  return `<li class="task ${x.done ? 'done' : ''}">
    <button class="check" data-act="toggleTask" data-id="${x.id}" aria-label="${x.done ? 'Mark not done' : 'Mark done'}: ${esc(x.title)}">${x.done ? '✓' : ''}</button>
    <button class="ttl" data-act="editTask" data-id="${x.id}" title="Edit">${esc(x.title)}${x.notes ? ' <span class="muted">·&nbsp;note</span>' : ''}</button>
    <span class="tag ${x.area}">${AREAS[x.area]}</span>
    ${x.due ? `<span class="due ${over ? 'over' : ''}">${dueLabel(x.due)}</span>` : ''}
    <button class="star ${x.star ? 'on' : ''}" data-act="starTask" data-id="${x.id}" aria-label="${x.star ? 'Unstar' : 'Star'}" aria-pressed="${!!x.star}">★</button>
    <button class="icon-btn" data-act="delTask" data-id="${x.id}" aria-label="Delete ${esc(x.title)}">×</button>
  </li>`;
}
function eventRow(e, showDate = false) {
  if (e.g) return `<li class="event g-event">
    <span class="when">${e.time ? fmtTime(e.time) : 'All day'}${showDate ? `<small>${dueLabel(e.date)}</small>` : e.endTime && e.time ? `<small>to ${fmtTime(e.endTime)}</small>` : ''}</span>
    <span class="bar ${e.area}"></span>
    ${e.link ? `<a class="ttl" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer" title="Open in Google Calendar">${esc(e.title)}</a>` : `<span class="ttl">${esc(e.title)}</span>`}
    ${e.join ? `<a class="btn join" href="${esc(e.join)}" target="_blank" rel="noopener noreferrer" aria-label="Join ${esc(e.title)}">Join</a>` : ''}
    <span class="g-badge" title="From Google Calendar" aria-label="From Google Calendar">G</span>
  </li>`;
  return `<li class="event">
    <span class="when">${e.time ? fmtTime(e.time) : 'All day'}${showDate ? `<small>${dueLabel(e.date)}</small>` : ''}</span>
    <span class="bar ${e.area}"></span>
    <button class="ttl" data-act="editEvent" data-id="${e.id}" title="Edit">${esc(e.title)}</button>
    <button class="icon-btn" data-act="delEvent" data-id="${e.id}" aria-label="Delete ${esc(e.title)}">×</button>
  </li>`;
}
const areaOptions = sel => Object.entries(AREAS).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v}</option>`).join('');
const empty = msg => `<p class="empty">${msg}</p>`;
function moodPicker(date) {
  const cur = (S.days[date] || {}).mood;
  return `<div class="moods" role="group" aria-label="Mood">${MOODS.map(([f, l], i) =>
    `<button class="mood ${cur === i ? 'on' : ''}" data-act="mood" data-date="${date}" data-i="${i}" aria-pressed="${cur === i}" title="${l}"><span>${f}</span><small>${l}</small></button>`).join('')}</div>`;
}

/* ---------- today's progress flower ---------- */
function dayProgress(t) {
  const rec = S.days[t] || {};
  const tasks = S.tasks.filter(x => (x.due && x.due <= t && !x.done) || x.doneAt === t);
  const tDone = tasks.filter(x => x.done).length;
  // Only what this planner actually shows counts towards the flower.
  const habits = pageOn('habits') ? S.habits : [], care = cardOn('care') ? S.care : [];
  const tr = S.settings.tracker, counts = cardOn('tracker') && tr.kind === 'goal', mood = cardOn('mood');
  const hDone = habits.filter(h => h.log[t]).length;
  const cDone = (rec.care || []).filter(id => care.some(c => c.id === id)).length;
  const water = Math.min(tr.goal, rec.water || 0);
  const done = tDone + hDone + cDone + (counts ? water / tr.goal * 2 : 0) + (mood && rec.mood != null ? 1 : 0);
  const total = tasks.length + habits.length + care.length + (counts ? 2 : 0) + (mood ? 1 : 0);
  return { pct: total ? Math.min(1, done / total) : 0, done: Math.round(done), total };
}
function flowerSvg(pct) {
  const petals = 8, open = Math.round(pct * petals);
  return `<svg class="flower" viewBox="-50 -50 100 100" aria-hidden="true">
    ${Array.from({ length: petals }, (_, i) => `<ellipse class="petal ${i < open ? 'on' : ''}" style="--i:${i}" cx="0" cy="-22" rx="11" ry="20" transform="rotate(${i * 45})"/>`).join('')}
    <circle class="core" r="11"/>
  </svg>`;
}

// The DayPlanner logo: a playful calendar page with a check mark and a twinkling sparkle.
let logoN = 0;
function logoSvg() {
  const id = 'dpl' + (++logoN);
  return `<svg class="dp-logo" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset=".5" stop-color="#ff4f8b"/><stop offset="1" stop-color="#7c5cff"/></linearGradient>
      <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f8b"/><stop offset="1" stop-color="#7c5cff"/></linearGradient>
    </defs>
    <rect width="100" height="100" rx="24" fill="url(#${id}b)"/>
    <circle cx="20" cy="78" r="3" fill="#fff" opacity=".55"/><circle cx="14" cy="30" r="2" fill="#fff" opacity=".6"/>
    <g class="page"><g transform="rotate(-8 50 54)">
      <rect x="25" y="31" width="54" height="50" rx="10" fill="#2a2465" opacity=".18"/>
      <rect x="23" y="27" width="54" height="50" rx="10" fill="#fff"/>
      <path d="M33 27h34a10 10 0 0 1 10 10v5H23v-5a10 10 0 0 1 10-10z" fill="#2a2465"/>
      <rect x="35" y="20" width="6" height="13" rx="3" fill="#ffd166"/><rect x="59" y="20" width="6" height="13" rx="3" fill="#ffd166"/>
      <path class="tick" d="M37 59l8 8 18-19" fill="none" stroke="url(#${id}c)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </g></g>
    <path class="spark" d="M81 8q2 9 10 11q-8 2-10 11q-2-9-10-11q8-2 10-11z" fill="#ffd166"/>
  </svg>`;
}

/* ---------- views ---------- */
const VIEWS = {};

VIEWS.today = () => {
  const t = today(), st = S.settings, rec = S.days[t] || {};
  const hr = new Date().getHours();
  const greet = hr < 5 ? 'Still up' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const doy = Math.floor((parseYmd(t) - new Date(parseYmd(t).getFullYear(), 0, 0)) / 864e5);
  const open = S.tasks.filter(x => !x.done && ((x.due && x.due <= t) || x.star));
  const doneToday = S.tasks.filter(x => x.done && x.doneAt === t);
  const work = open.filter(x => x.area === 'work').sort(taskSort);
  const life = open.filter(x => x.area !== 'work').sort(taskSort);
  const evs = eventsOn(t), next = allEvents().filter(e => e.date > t && e.date <= addDays(t, 7)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).slice(0, 4);
  const water = rec.water || 0;
  const careDone = rec.care || [];
  const left = st.budget - monthSpent(t.slice(0, 7));
  const book = currentBook();
  const reviewDay = pageOn('reset') && parseYmd(t).getDay() === st.reviewDay;
  const A = st.areas, tr = st.tracker;
  const lim = tr.kind === 'limit', slots = Math.max(tr.goal, water) + (lim && water >= tr.goal ? 1 : 0);

  const CARDS = {
    plan: () => `
    <section class="card span2">
      <div class="card-head"><h2>${icon("calendar")}Today’s plan</h2><span class="head-actions">${gStatus()}${pageOn('calendar') ? '<a href="#/calendar" class="link">Calendar</a>' : ''}</span></div>
      ${evs.length ? `<ul class="list">${evs.map(e => eventRow(e)).join('')}</ul>` : empty('Nothing scheduled. The day is yours.')}
      ${next.length ? `<h3 class="mini">Coming up this week</h3><ul class="list compact">${next.map(e => eventRow(e, true)).join('')}</ul>` : ''}
    </section>`,
    mood: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("mood")}How are you?</h2></div>
      ${moodPicker(t)}
      <input class="soft-input" placeholder="A line about today, if you like" value="${esc(rec.moodNote || '')}" data-input="dayField" data-date="${t}" data-field="moodNote" aria-label="Note about your mood">
    </section>`,
    work: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("work")}${esc(A.work)}</h2><span class="muted">${work.length} open</span></div>
      ${work.length ? `<ul class="list">${work.map(taskRow).join('')}</ul>` : empty(`Nothing due. Star ⭐ a task to pin it here.`)}
      <form data-form="quickTask" data-area="work" class="inline-add"><input name="title" placeholder="+ Add ${aOrAn(A.work)} task" aria-label="Add ${aOrAn(A.work)} task"></form>
      <button class="link copy-standup" data-act="copyStandup">${icon('copy')}Copy my standup</button>
    </section>`,
    life: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("home")}${esc(A.home)} &amp; ${esc(A.personal.toLowerCase())}</h2><span class="muted">${life.length} open</span></div>
      ${life.length ? `<ul class="list">${life.map(taskRow).join('')}</ul>` : empty('All clear here.')}
      <form data-form="quickTask" data-area="home" class="inline-add"><input name="title" placeholder="+ Add ${aOrAn(A.home)} or ${esc(A.personal.toLowerCase())} task" aria-label="Add a task"></form>
      ${doneToday.length ? `<p class="muted small">✓ ${plural(doneToday.length, 'thing')} done today. Nice.</p>` : ''}
    </section>`,
    habits: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("habits")}${esc(pageName('habits'))}</h2><a href="#/habits" class="link">All</a></div>
      <div class="habit-chips">
        ${S.habits.map(h => { const on = !!h.log[t]; const s = habitStats(h); return `
          <button class="habit-chip ${on ? 'on' : ''}" data-act="habitToggle" data-id="${h.id}" data-date="${t}" aria-pressed="${on}">
            <span class="hi">${h.icon}</span><span>${esc(h.name)}</span>${s.streak > 1 ? `<small>🔥${s.streak}</small>` : ''}
          </button>`; }).join('') || empty(`Add one on the ${esc(pageName('habits'))} page.`)}
      </div>
    </section>`,
    tracker: () => `
    <section class="card">
      <div class="card-head"><h2><span class="tr-emoji" aria-hidden="true">${tr.emoji}</span>${esc(tr.name)}</h2><span class="muted ${lim && water > tr.goal ? 'over-text' : ''}">${water} / ${tr.goal}${lim ? ' max' : ''}</span></div>
      <div class="glasses st-${tr.style}" style="--fill:${tr.color}">
        ${Array.from({ length: slots }, (_, i) => `<button class="glass ${i < water ? 'full' : ''} ${lim && i >= tr.goal ? 'over' : ''}" data-act="water" data-n="${i + 1}" aria-label="${i + 1} ${esc(i ? tr.units : tr.unit)}">${tr.style === 'emoji' ? `<span>${tr.emoji}</span>` : ''}</button>`).join('')}
      </div>
      ${!lim && water >= tr.goal ? `<p class="muted small">Goal reached ${tr.emoji}</p>` : ''}
      ${lim ? `<p class="muted small">${water > tr.goal ? 'Past today’s limit. Maybe some water next?' : `Aim for ${tr.goal} or fewer today.`}</p>` : ''}
    </section>`,
    care: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("heart")}${esc(st.careTitle)}</h2><a href="#/settings" class="link">Edit</a></div>
      <ul class="care">
        ${S.care.map(c => `<li><label><input type="checkbox" data-change="care" data-id="${c.id}" ${careDone.includes(c.id) ? 'checked' : ''}><span>${esc(c.text)}</span></label></li>`).join('') || empty('Add items in Settings.')}
      </ul>
    </section>`,
    money: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("money")}${esc(pageName('money'))}</h2><a href="#/money" class="link">Details</a></div>
      <p class="big ${left < 0 ? 'neg' : ''}" data-count="${left}" data-fmt="money">${money(left)}</p>
      <p class="muted small">left to spend this month</p>
    </section>`,
    reading: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("books")}Reading</h2><a href="#/books" class="link">Shelf</a></div>
      ${book ? `
        <p class="book-title">${esc(book.title)}</p>
        ${book.pages ? `<div class="progress"><span style="width:${Math.round((book.read || 0) / book.pages * 100)}%"></span></div><p class="muted small">${book.read || 0} of ${book.pages} pages</p>` : ''}
        <form data-form="logPages" data-id="${book.id}" class="row"><input name="n" type="number" min="1" placeholder="Pages read" aria-label="Pages read"><button class="btn">Log</button></form>`
        : empty('<a href="#/books">Add the book you’re reading</a>')}
    </section>`,
    focus: () => `
    <section class="card">
      <div class="card-head"><h2>${icon("focus")}${esc(pageName('focus'))}</h2><a href="#/focus" class="link">Timer</a></div>
      <p class="big"><span data-count="${rec.focus || 0}">${rec.focus || 0}</span><small> min</small></p>
      <p class="muted small">of deep work today</p>
      ${timer.running ? `<p class="small">⏳ <span data-timer>${mmss(timer.remaining)}</span> running</p>` : `<button class="btn" data-act="startFocus">Start ${S.settings.focusMin} minutes</button>`}
    </section>`,
  };

  const prog = dayProgress(t);
  return `
  <header class="hero">
    <div class="hero-text">
      <p class="eyebrow">${fmtDate(t, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      <h1>${greet}${st.name ? `, <span class="name">${esc(st.name)}</span>` : ''}.</h1>
      <p class="sub">${esc(LINES[doy % LINES.length] || '')}</p>
    </div>
    <div class="bloom card" title="${prog.done} of ${prog.total} small things done today">
      ${flowerSvg(prog.pct)}
      <div><b data-count="${Math.round(prog.pct * 100)}">${Math.round(prog.pct * 100)}</b><span>%</span><small>${st.edition === 'personal' ? 'of today in bloom' : 'of today done'}</small></div>
    </div>
  </header>

  ${!st.welcomed ? `
  <section class="card welcome">
    <h2>Welcome to DayPlanner ${st.edition === 'personal' ? '🌸' : '👋'}</h2>
    <p>${esc(st.welcome)} What should it call you?</p>
    <form data-form="welcome" class="row">
      <input name="name" placeholder="Your name" autocomplete="given-name" aria-label="Your name">
      <button class="btn primary">Let’s begin</button>
    </form>
    <a class="link" href="#/guide">New here? Read the 2-minute guide →</a>
  </section>` : ''}

  ${st.welcomed && backupDue() ? `<div class="card banner backup-banner"><span>🔒</span><span><b>${st.lastBackup ? `It’s been ${plural(daysSince(st.lastBackup), 'day')} since your last backup.` : 'Keep your planner safe.'}</b> Save an encrypted copy to iCloud, Google Drive or OneDrive in case this browser’s data is ever cleared.</span><button class="btn primary" data-act="exportData">Back up now</button></div>` : ''}
  ${reviewDay ? `<a class="card banner" href="#/reset"><span>🧺</span><span><b>It’s ${fmtDate(t, { weekday: 'long' })}.</b> Take ten minutes for your ${esc(pageName('reset').toLowerCase())}: what went well, what can wait, what’s next.</span><span class="go">Start →</span></a>` : ''}

  <form data-form="capture" class="capture" autocomplete="off">
    <label for="capture" class="sr-only">What’s on your mind?</label>
    <input id="capture" name="q" placeholder="What’s on your mind? Type it the way you’d say it…">
    <button class="btn primary">Add</button>
    <p class="capture-preview" id="capturePreview" aria-live="polite"></p>
  </form>
  <div class="hints">
    ${liveHints().map(h => `<button class="hint" data-act="hint" data-q="${esc(h)}">${esc(h)}</button>`).join('')}
  </div>

  <div class="grid">${st.todayCards.filter(cardOn).map(k => CARDS[k]()).join('')}</div>`;
};

VIEWS.calendar = () => {
  const t = today();
  const base = parseYmd(ui.calMonth), y = base.getFullYear(), mo = base.getMonth();
  const start = new Date(y, mo, 1 - new Date(y, mo, 1).getDay());
  const cells = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const sel = ui.calSel, evs = eventsOn(sel), due = S.tasks.filter(x => x.due === sel).sort(taskSort);
  const wd = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i).toLocaleDateString(undefined, { weekday: 'short' }));
  return `
  <header class="page-head">
    <h1>${base.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1>
    <div class="row">${gStatus()}<button class="btn" data-act="calMove" data-n="-1" aria-label="Previous month">‹</button><button class="btn" data-act="calToday">Today</button><button class="btn" data-act="calMove" data-n="1" aria-label="Next month">›</button></div>
  </header>
  <div class="cal-layout">
    <div class="card cal">
      <div class="cal-grid">
        ${wd.map(w => `<div class="wd">${w}</div>`).join('')}
        ${cells.map(d => {
          const ds = ymd(d), de = eventsOn(ds), dt = S.tasks.filter(x => x.due === ds && !x.done).length;
          return `<button class="cell ${d.getMonth() !== mo ? 'out' : ''} ${ds === t ? 'today' : ''} ${ds === sel ? 'sel' : ''}" data-act="calSel" data-date="${ds}" aria-label="${fmtDate(ds, { weekday: 'long', month: 'long', day: 'numeric' })}, ${plural(de.length, 'event')}, ${plural(dt, 'task')}">
            <span class="dn">${d.getDate()}</span>
            ${de.slice(0, 2).map(e => `<span class="ev ${e.area}">${esc(e.title)}</span>`).join('')}
            ${de.length > 2 ? `<span class="more">+${de.length - 2} more</span>` : ''}
            ${dt ? `<span class="tk">${dt} to do</span>` : ''}
          </button>`; }).join('')}
      </div>
    </div>
    <aside class="card">
      <h2>${fmtDate(sel, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
      ${evs.length ? `<ul class="list">${evs.map(e => eventRow(e)).join('')}</ul>` : empty('No events.')}
      <form data-form="addEvent" class="stack">
        <input name="title" placeholder="Add an event" required aria-label="Event title">
        <div class="row"><input name="time" type="time" aria-label="Time"><select name="area" aria-label="Area">${areaOptions('personal')}</select><button class="btn primary">Add</button></div>
      </form>
      <h3 class="mini">Due this day</h3>
      ${due.length ? `<ul class="list">${due.map(taskRow).join('')}</ul>` : empty('Nothing due.')}
    </aside>
  </div>`;
};

VIEWS.tasks = () => {
  const t = today(), f = ui.taskFilter;
  let list = S.tasks.filter(x => f === 'done' ? x.done : !x.done && (f === 'all' || x.area === f || (f === 'starred' && x.star)));
  list.sort(taskSort);
  const groups = f === 'done'
    ? [['Done', list.sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''))]]
    : [['Overdue', list.filter(x => x.due && x.due < t)], ['Today', list.filter(x => x.due === t)],
       ['Coming up', list.filter(x => x.due && x.due > t)], ['Someday', list.filter(x => !x.due)]];
  const count = k => S.tasks.filter(x => !x.done && (k === 'all' || x.area === k || (k === 'starred' && x.star))).length;
  return `
  <header class="page-head"><h1>${esc(pageName('tasks'))}</h1></header>
  <form data-form="addTask" class="card add-task">
    <input name="title" placeholder="What needs doing?" required aria-label="Task">
    <select name="area" aria-label="Area">${areaOptions(f in AREAS ? f : 'work')}</select>
    <input name="due" type="date" aria-label="Due date">
    <label class="chk"><input type="checkbox" name="star"> ★ Priority</label>
    <button class="btn primary">Add</button>
  </form>
  <div class="tabs" role="tablist">
    ${[['all', 'All'], ['work', 'Work'], ['home', 'Home'], ['personal', 'Me'], ['starred', '★ Starred'], ['done', 'Done']].map(([k, l]) =>
      `<button role="tab" class="tab ${f === k ? 'on' : ''}" aria-selected="${f === k}" data-act="taskFilter" data-f="${k}">${l}${k !== 'done' ? ` <small>${count(k)}</small>` : ''}</button>`).join('')}
  </div>
  ${groups.filter(([, l]) => l.length).map(([h, l]) => `<section class="card"><h2>${h} <small class="muted">${l.length}</small></h2><ul class="list">${l.map(taskRow).join('')}</ul></section>`).join('') || `<div class="card">${empty(f === 'done' ? 'Nothing finished yet.' : 'Nothing here. Enjoy it. 🌿')}</div>`}
  ${f === 'done' && list.length ? `<button class="btn ghost" data-act="clearDone">Clear finished tasks</button>` : ''}`;
};

VIEWS.habits = () => {
  const t = today(), days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  return `
  <header class="page-head"><h1>${esc(pageName('habits'))}</h1></header>
  <p class="lede">Missing a day doesn’t reset everything. Every 7 check-ins earn you a free day off (up to 3 saved), so one busy Tuesday won’t break your streak.</p>
  <form data-form="addHabit" class="card row">
    <input name="icon" class="emoji-in" value="🌸" maxlength="4" aria-label="Icon (emoji)">
    <input name="name" placeholder="New habit, e.g. Walk after lunch" required aria-label="Habit name">
    <button class="btn primary">Add habit</button>
  </form>
  ${S.habits.map(h => { const s = habitStats(h); return `
    <section class="card habit">
      <div class="habit-top">
        <span class="hi big-ico">${h.icon}</span>
        <div class="grow"><h2>${esc(h.name)}</h2>
          <p class="muted small">🔥 ${plural(s.streak, 'day')} streak · best ${s.best} · ${s.total} total${s.freezes ? ` · ${'❄️'.repeat(s.freezes)} saved` : ''}</p></div>
        <button class="icon-btn" data-act="delHabit" data-id="${h.id}" aria-label="Delete habit ${esc(h.name)}">×</button>
      </div>
      <div class="dots">
        ${days.map(d => `<button class="dot ${h.log[d] ? 'on' : ''} ${d === t ? 'is-today' : ''}" data-act="habitToggle" data-id="${h.id}" data-date="${d}" aria-pressed="${!!h.log[d]}" aria-label="${esc(h.name)} on ${fmtDate(d)}"><small>${parseYmd(d).toLocaleDateString(undefined, { weekday: 'narrow' })}</small><span>${parseYmd(d).getDate()}</span></button>`).join('')}
      </div>
    </section>`; }).join('') || `<div class="card">${empty('No habits yet. Start with one tiny one.')}</div>`}`;
};

VIEWS.journal = () => {
  const d = ui.journalDate, r = S.days[d] || {}, t = today();
  const past = Object.entries(S.days).filter(([k, v]) => v.journal || v.mood != null || v.grateful).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 40);
  return `
  <header class="page-head">
    <h1>${esc(pageName('journal'))}</h1>
    <div class="row"><button class="btn" data-act="journalMove" data-n="-1" aria-label="Previous day">‹</button>
      <input type="date" value="${d}" max="${t}" data-change="journalDate" aria-label="Journal date">
      <button class="btn" data-act="journalMove" data-n="1" ${d >= t ? 'disabled' : ''} aria-label="Next day">›</button></div>
  </header>
  <section class="card journal">
    <h2>${dueLabel(d) === 'Today' ? 'How was today?' : fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
    ${moodPicker(d)}
    <label class="field"><span>A few lines (or just one)</span>
      <textarea rows="6" data-input="dayField" data-date="${d}" data-field="journal" placeholder="What happened, what you felt, what you want to remember…">${esc(r.journal || '')}</textarea></label>
    <div class="row wrap">
      <label class="field grow"><span>Something I’m grateful for</span><input data-input="dayField" data-date="${d}" data-field="grateful" value="${esc(r.grateful || '')}"></label>
      <label class="field"><span>Hours of sleep</span><input type="number" step="0.5" min="0" max="24" data-input="dayField" data-date="${d}" data-field="sleep" value="${r.sleep ?? ''}" style="width:7rem"></label>
    </div>
    <p class="muted small">Saves as you type. Only you can see this. It never leaves this device.</p>
  </section>
  <h2 class="section-title">Past entries</h2>
  ${past.length ? `<div class="entries">${past.map(([k, v]) => `
    <button class="card entry" data-act="journalGo" data-date="${k}">
      <span class="e-mood">${v.mood != null ? MOODS[v.mood][0] : '·'}</span>
      <span class="grow"><b>${fmtDate(k, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</b><br><span class="muted">${esc((v.journal || v.moodNote || v.grateful || '').slice(0, 120)) || '&nbsp;'}</span></span>
    </button>`).join('')}</div>` : `<div class="card">${empty('Your entries will collect here.')}</div>`}`;
};

VIEWS.money = () => {
  const mo = ui.moneyMonth, st = S.settings;
  const list = S.expenses.filter(e => e.date.startsWith(mo)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const spent = sum(list.map(e => e.amount)), left = st.budget - spent, pct = st.budget ? Math.min(100, spent / st.budget * 100) : 0;
  const byCat = Object.entries(list.reduce((a, e) => (a[e.cat] = (a[e.cat] || 0) + e.amount, a), {})).sort((a, b) => b[1] - a[1]);
  const [y, m] = mo.split('-').map(Number), isNow = mo === today().slice(0, 7);
  const daysLeft = new Date(y, m, 0).getDate() - new Date().getDate() + 1;
  return `
  <header class="page-head">
    <h1>${esc(pageName('money'))}</h1>
    <div class="row"><button class="btn" data-act="moneyMove" data-n="-1" aria-label="Previous month">‹</button>
      <span class="pill">${new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
      <button class="btn" data-act="moneyMove" data-n="1" aria-label="Next month">›</button></div>
  </header>
  <div class="grid">
    <section class="card span2">
      <p class="muted small">Left to spend</p>
      <p class="huge ${left < 0 ? 'neg' : ''}" data-count="${left}" data-fmt="money">${money(left)}</p>
      <div class="progress ${pct > 90 ? 'warn' : ''}"><span style="width:${pct}%"></span></div>
      <p class="muted small">${money(spent)} spent of a ${money(st.budget)} monthly budget${isNow && left > 0 ? ` · about ${money(left / daysLeft)} a day for the rest of the month` : ''}</p>
      <form data-form="budget" class="row"><label class="field"><span>Monthly budget</span><input name="budget" type="number" min="0" step="1" value="${st.budget}"></label><button class="btn">Update</button></form>
    </section>
    <section class="card">
      <h2>Where it went</h2>
      ${byCat.length ? `<ul class="bars">${byCat.map(([c, v]) => `<li><span>${esc(c)}</span><span class="b"><i style="width:${(v / byCat[0][1] * 100).toFixed(1)}%"></i></span><span class="num">${money(v)}</span></li>`).join('')}</ul>` : empty('No spending yet this month.')}
    </section>
  </div>
  <form data-form="addExpense" class="card add-task">
    <input name="amount" type="number" step="0.01" min="0" placeholder="Amount" required aria-label="Amount" style="max-width:9rem">
    <input name="desc" placeholder="What for?" aria-label="Description">
    <select name="cat" aria-label="Category"><option value="">Auto category</option>${CATS.map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <input name="date" type="date" value="${isNow ? today() : mo + '-01'}" aria-label="Date">
    <button class="btn primary">Add</button>
  </form>
  <section class="card">
    <h2>Spending <small class="muted">${list.length}</small></h2>
    ${list.length ? `<ul class="list">${list.map(e => `<li class="expense"><span class="when">${fmtDate(e.date, { month: 'short', day: 'numeric' })}</span><span class="grow">${esc(e.desc)}</span><span class="tag">${esc(e.cat)}</span><span class="num">${money(e.amount)}</span><button class="icon-btn" data-act="delExpense" data-id="${e.id}" aria-label="Delete ${esc(e.desc)}">×</button></li>`).join('')}</ul>` : empty('Add spending as you go, or type “coffee $5” on the Today page.')}
  </section>`;
};

VIEWS.books = () => {
  const reading = S.books.filter(b => !b.finished), done = S.books.filter(b => b.finished).sort((a, b) => b.finished.localeCompare(a.finished));
  const yr = today().slice(0, 4), thisYear = done.filter(b => b.finished.startsWith(yr)).length;
  const pagesYear = sum(S.books.flatMap(b => Object.entries(b.log || {}).filter(([k]) => k.startsWith(yr)).map(([, v]) => v)));
  const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return `
  <header class="page-head"><h1>${esc(pageName('books'))}</h1><span class="pill">${plural(thisYear, 'book')} · ${pagesYear} pages in ${yr}</span></header>
  <form data-form="addBook" class="card add-task">
    <input name="title" placeholder="Book title" required aria-label="Book title">
    <input name="author" placeholder="Author" aria-label="Author">
    <input name="pages" type="number" min="1" placeholder="Pages" aria-label="Total pages" style="max-width:7rem">
    <button class="btn primary">Add to shelf</button>
  </form>
  <h2 class="section-title">Reading now</h2>
  ${reading.length ? `<div class="grid">${reading.map(b => `
    <section class="card book">
      <div class="cover" style="--h:${hue(b.title)}"><span>${esc(b.title)}</span></div>
      <div class="grow">
        <h3>${esc(b.title)}</h3><p class="muted small">${esc(b.author || '')}</p>
        ${b.pages ? `<div class="progress"><span style="width:${Math.round((b.read || 0) / b.pages * 100)}%"></span></div><p class="muted small">${b.read || 0} / ${b.pages} pages</p>` : `<p class="muted small">${b.read || 0} pages read</p>`}
        <form data-form="logPages" data-id="${b.id}" class="row"><input name="n" type="number" min="1" placeholder="Pages" aria-label="Pages read"><button class="btn">Log</button></form>
        <div class="row small"><button class="link" data-act="finishBook" data-id="${b.id}">Mark finished</button><button class="link" data-act="delBook" data-id="${b.id}">Remove</button></div>
      </div>
    </section>`).join('')}</div>` : `<div class="card">${empty('What are you reading? Add it above.')}</div>`}
  <h2 class="section-title">Finished</h2>
  ${done.length ? `<div class="shelf">${done.map(b => `<div class="spine" style="--h:${hue(b.title)}" title="${esc(b.title)}, finished ${fmtDate(b.finished)}"><span>${esc(b.title)}</span></div>`).join('')}</div>` : `<div class="card">${empty('Finished books will line up here.')}</div>`}`;
};

VIEWS.goals = () => `
  <header class="page-head"><h1>${esc(pageName('goals'))}</h1></header>
  <p class="lede">Pin up what you want, and give each one a small next step.</p>
  <form data-form="addGoal" class="card add-task">
    <input name="title" placeholder="Something you want (a trip, a skill, a feeling)" required aria-label="Goal">
    <input name="next" placeholder="Next small step" aria-label="Next step">
    <label class="btn file">📷 Photo<input type="file" name="img" accept="image/*" hidden></label>
    <button class="btn primary">Pin it</button>
  </form>
  <div class="board">
    ${S.goals.map(g => `
      <article class="card goal ${g.done ? 'done' : ''}">
        ${g.img ? `<img src="${g.img}" alt="">` : `<div class="goal-ph">✨</div>`}
        <div class="goal-body">
          <h3>${esc(g.title)}</h3>
          <label class="field"><span>Next step</span><input value="${esc(g.next || '')}" data-input="goalNext" data-id="${g.id}"></label>
          <div class="row small"><button class="link" data-act="goalDone" data-id="${g.id}">${g.done ? 'Reopen' : 'I did it 🎉'}</button><button class="link" data-act="goalTask" data-id="${g.id}">Next step → To do</button><button class="link" data-act="delGoal" data-id="${g.id}">Remove</button></div>
        </div>
      </article>`).join('') || `<div class="card">${empty('Your board is empty. Pin your first dream above.')}</div>`}
  </div>`;

VIEWS.focus = () => {
  const t = today(), st = S.settings;
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const mins = week.map(d => (S.days[d] || {}).focus || 0), mx = Math.max(60, ...mins);
  const work = S.tasks.filter(x => !x.done && x.area === 'work').sort(taskSort);
  return `
  <header class="page-head"><h1>${esc(pageName('focus'))}</h1></header>
  <div class="grid">
    <section class="card span2 focus-card">
      <div class="tabs center">
        <button class="tab ${timer.mode === 'focus' ? 'on' : ''}" data-act="timerMode" data-m="focus">Focus · ${st.focusMin}m</button>
        <button class="tab ${timer.mode === 'break' ? 'on' : ''}" data-act="timerMode" data-m="break">Break · ${st.breakMin}m</button>
      </div>
      <div class="ring ${timer.running ? 'running' : ''} ${timer.mode}" id="timerRing" style="--p:${(1 - timer.remaining / timer.total).toFixed(4)}"><span data-timer>${mmss(timer.remaining)}</span></div>
      <label class="field center-field"><span>Working on</span>
        <input list="workTasks" value="${esc(timer.task)}" data-input="timerTask" placeholder="Pick a task or type one">
        <datalist id="workTasks">${work.map(x => `<option value="${esc(x.title)}">`).join('')}</datalist></label>
      <div class="row center">
        ${timer.running ? `<button class="btn primary lg" data-act="timerPause">Pause</button>` : `<button class="btn primary lg" data-act="timerStart">${timer.remaining < timer.total ? 'Resume' : 'Start'}</button>`}
        <button class="btn lg" data-act="timerReset">Reset</button>
      </div>
      <div class="row center small">
        ${[[25, 5], [50, 10], [15, 3]].map(([f, b]) => `<button class="link" data-act="timerPreset" data-f="${f}" data-b="${b}">${f}/${b}</button>`).join(' · ')}
      </div>
    </section>
    <section class="card">
      <h2>This week</h2>
      <div class="week-bars">${week.map((d, i) => `<div><span class="wb"><i style="height:${(mins[i] / mx * 100).toFixed(1)}%"></i></span><small>${parseYmd(d).toLocaleDateString(undefined, { weekday: 'narrow' })}</small><small class="muted">${mins[i] || ''}</small></div>`).join('')}</div>
      <p class="muted small">${sum(mins)} minutes of focus in the last 7 days</p>
      <p class="muted small">Turn on reminders in Settings to get a ping when a session ends, even in another tab.</p>
    </section>
  </div>`;
};

VIEWS.reset = () => {
  const t = today(), ws = weekStart(t), days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const r = S.resets[ws] || {};
  const elapsed = days.filter(d => d <= t);
  const tasksDone = S.tasks.filter(x => x.done && days.includes(x.doneAt)).length;
  const checks = sum(S.habits.map(h => elapsed.filter(d => h.log[d]).length));
  const habitPct = S.habits.length ? Math.round(checks / (S.habits.length * elapsed.length) * 100) : 0;
  const spent = sum(S.expenses.filter(e => days.includes(e.date)).map(e => e.amount));
  const focus = sum(days.map(d => (S.days[d] || {}).focus || 0));
  const moods = days.map(d => (S.days[d] || {}).mood).filter(v => v != null);
  const avgMood = moods.length ? MOODS[Math.round(sum(moods) / moods.length)][0] : '·';
  const pages = sum(S.books.flatMap(b => days.map(d => (b.log || {})[d] || 0)));
  const nextWeek = allEvents().filter(e => e.date > days[6] && e.date <= addDays(days[6], 7)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const past = Object.entries(S.resets).filter(([k]) => k !== ws).sort((a, b) => b[0].localeCompare(a[0]));
  return `
  <header class="page-head"><h1>${esc(pageName('reset'))}</h1><span class="pill">Week of ${fmtDate(ws, { month: 'short', day: 'numeric' })}</span></header>
  <p class="lede">Ten quiet minutes to close the week. Look back, let some things go, and pick what matters next.</p>
  <div class="stats">
    <div class="card stat"><b>${tasksDone}</b><span>tasks done</span></div>
    ${pageOn('habits') ? `<div class="card stat"><b>${habitPct}%</b><span>${esc(pageName('habits').toLowerCase())} kept</span></div>` : ''}
    ${cardOn('mood') || pageOn('journal') ? `<div class="card stat"><b>${avgMood}</b><span>average mood</span></div>` : ''}
    <div class="card stat"><b>${focus}</b><span>focus minutes</span></div>
    ${pageOn('books') ? `<div class="card stat"><b>${pages}</b><span>pages read</span></div>` : ''}
    ${pageOn('money') ? `<div class="card stat"><b>${money(spent)}</b><span>spent</span></div>` : ''}
  </div>
  <form data-form="reset" class="card stack">
    <label class="field"><span>What went well this week?</span><textarea name="wins" rows="3">${esc(r.wins || '')}</textarea></label>
    <label class="field"><span>What can wait (or be let go)?</span><textarea name="wait" rows="2">${esc(r.wait || '')}</textarea></label>
    <fieldset class="field"><legend>Three things that matter next week</legend>
      ${[0, 1, 2].map(i => `<input name="next${i}" value="${esc((r.next || [])[i] || '')}" placeholder="${i + 1}." aria-label="Priority ${i + 1}">`).join('')}
    </fieldset>
    <label class="field"><span>One thing I’ll do just for me</span><input name="me" value="${esc(r.me || '')}"></label>
    <div class="row"><button class="btn primary">Save my reset</button><label class="chk"><input type="checkbox" name="toTasks"> Add the three to my to-do list for Monday</label></div>
  </form>
  ${nextWeek.length ? `<section class="card"><h2>Already on next week’s calendar</h2><ul class="list compact">${nextWeek.map(e => eventRow(e, true)).join('')}</ul></section>` : ''}
  ${past.length ? `<h2 class="section-title">Past weeks</h2>${past.map(([k, v]) => `<details class="card"><summary>Week of ${fmtDate(k, { month: 'short', day: 'numeric', year: 'numeric' })}</summary>
    ${v.wins ? `<p><b>Went well:</b> ${esc(v.wins)}</p>` : ''}${v.wait ? `<p><b>Let go:</b> ${esc(v.wait)}</p>` : ''}
    ${(v.next || []).filter(Boolean).length ? `<p><b>Next:</b> ${(v.next || []).filter(Boolean).map(esc).join(' · ')}</p>` : ''}${v.me ? `<p><b>For me:</b> ${esc(v.me)}</p>` : ''}</details>`).join('')}` : ''}`;
};

/* Guide: what the planner can do, written for whichever pages this planner has. */
const PAGE_HELP = {
  today: 'Your day at a glance: what’s on, what’s due and the small daily things. Type anything into the box at the top.',
  calendar: 'A month view of your events. Tap a day to see it or add something.',
  tasks: 'Everything to do, sorted by area and due date. Star ⭐ a task to pin it to Today.',
  habits: 'Daily routines with streaks. Every 7 check-ins earn a free pass for a missed day.',
  journal: 'A private daily note with mood and sleep. Past days collect underneath.',
  money: 'Spending against a monthly budget, with automatic categories.',
  books: 'Your reading shelf. Log pages and see what you’ve read this year.',
  goals: 'Bigger goals, each with one clear next step.',
  focus: 'A focus timer with breaks. Focus minutes add up on Today and in the weekly review.',
  reset: 'Ten minutes to close the week: what went well, what can wait, and three priorities for next week.',
};
VIEWS.guide = () => {
  const st = S.settings, tr = st.tracker, work = st.edition !== 'personal';
  const examples = liveHints().map(h => [h, describeCapture(parseCapture(h)).replace(/^→\s*/, '').replace('add a book first', 'pages of the book you’re reading')]).filter(([, r]) => r);
  const ua = navigator.userAgent;
  const install = /iPhone|iPad/.test(ua) ? 'In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>.'
    : /Android/.test(ua) ? 'In Chrome, tap <b>⋮</b>, then <b>Install app</b>.' : 'In Chrome or Edge, click the <b>install</b> icon at the right of the address bar. On a phone: Safari → Share → Add to Home Screen, or Chrome → ⋮ → Install app.';
  return `
  <header class="page-head"><h1>${esc(pageName('guide'))}</h1><span class="pill">2-minute read</span></header>
  <p class="lede">DayPlanner keeps ${work ? 'your workday' : 'your day'} in one calm place. Here’s what it can do and how to get the most from it.</p>

  <section class="card stack guide">
    <h2>🚀 Start in three steps</h2>
    <ol class="steps">
      <li><b>Say hello.</b> On <a href="#/today">Today</a>, tell it your name.</li>
      <li><b>Type things the way you’d say them</b> into “What’s on your mind?”. It works out whether it’s a task, an event${pageOn('money') ? ', some spending' : ''} or your ${esc(tr.name.toLowerCase())} count.</li>
      <li><b>Keep it handy.</b> ${install}</li>
    </ol>
  </section>

  <section class="card stack guide">
    <h2>⚡ Quick capture</h2>
    ${examples.length ? `<ul class="examples">${examples.map(([h, r]) => `<li><code>${esc(h)}</code><span>→ ${esc(r)}</span></li>`).join('')}</ul>` : ''}
    <ul class="tips">
      <li>Add a day (<i>tomorrow</i>, <i>fri</i>, <i>next mon</i>, <i>dec 3</i>) to set a due date.</li>
      <li>Add a time (<i>3pm</i>, <i>9:30am</i>) and it goes on the calendar instead.</li>
      <li>Start with <i>${esc(st.areas.work.toLowerCase())}:</i>, <i>${esc(st.areas.home.toLowerCase())}:</i> or <i>${esc(st.areas.personal.toLowerCase())}:</i> to choose the area.</li>
      <li>Type <i>a ${esc(tr.name.toLowerCase())}</i> or <i>${esc(tr.name.toLowerCase())} +2</i> to count your ${esc(tr.name.toLowerCase())}.</li>
      ${pageOn('habits') ? `<li>Type a ${esc(pageName('habits').toLowerCase().replace(/s$/, ''))}’s name to tick it off for today.</li>` : ''}
      <li>Made a mistake? Tap <b>Undo</b> on the message that pops up.</li>
    </ul>
  </section>

  <section class="card stack guide">
    <h2>🗂️ Your pages</h2>
    <ul class="page-help">${st.pages.map(p => `<li><span class="ph-ico">${icon(p)}</span><span><b>${esc(pageName(p))}</b><br><span class="muted">${PAGE_HELP[p]}</span></span></li>`).join('')}</ul>
  </section>

  ${cardOn('work') || pageOn('focus') || pageOn('reset') ? `<section class="card stack guide">
    <h2>💼 ${work ? 'Tips for the workday' : 'Handy extras'}</h2>
    <ul class="tips">
      ${cardOn('work') ? `<li><b>Copy my standup</b> (under ${esc(st.areas.work)} on Today) copies what you finished, what’s next and today’s meetings, ready to paste into Teams, Slack or email.</li>` : ''}
      <li><b>Star ⭐</b> the few tasks that matter most so they stay pinned to Today.</li>
      ${pageOn('focus') ? `<li>Block out deep work with the <b>${esc(pageName('focus'))}</b> timer (${st.focusMin} minutes, then a ${st.breakMin}-minute break).</li>` : ''}
      ${pageOn('reset') ? `<li>Every ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][st.reviewDay]} a reminder invites you to the <b>${esc(pageName('reset'))}</b>. It can add next week’s three priorities straight to your task list.</li>` : ''}
    </ul>
  </section>` : ''}

  ${GOOGLE.clientId ? `<section class="card stack guide">
    <h2>📅 Your Google Calendar</h2>
    <ul class="tips">
      <li><b>Settings → Google Calendar → Connect</b>, then sign in with your ${work ? 'work ' : ''}Google account. ${S.gcal.connected ? '<b>You’re connected ✓</b>' : ''}</li>
      <li>Your meetings then appear on Today and in the Calendar automatically, with a <b>Join</b> button for Google Meet, Zoom or Teams links. Tap a meeting to open it in Google Calendar.</li>
      <li>They’re included in reminders and in <b>Copy my standup</b>.</li>
      <li>It updates on its own while DayPlanner is open. After an hour away, tap <b>↻ Update from Google</b> (Google asks apps without a server to check in hourly; it’s usually instant).</li>
      <li>It’s <b>read-only</b>: DayPlanner can never change your calendar. Events you add in DayPlanner stay in DayPlanner.</li>
    </ul>
  </section>` : ''}

  <section class="card stack guide">
    <h2>🔒 Private by design</h2>
    <ul class="tips">
      <li>Everything you type is stored <b>only in this browser on this device</b>. There’s no account, no server and no tracking, and the app is technically blocked from sending your data anywhere${GOOGLE.clientId ? " (the only connection it can make is to read your Google Calendar, if you connect it)" : ""}.</li>
      <li><b>Lock it:</b> Settings → Privacy &amp; security → set a passcode. Everything is then encrypted (AES-256), and the planner locks itself after a few idle minutes.</li>
      <li><b>Back it up:</b> clearing your browser data would erase the planner. Settings → Backups saves an encrypted copy you can keep in OneDrive, iCloud or Google Drive, and restore on any device.</li>
      ${work ? '<li><b>On a work computer,</b> your organisation’s IT may manage the device. Follow your company’s policies on what you store, and keep confidential client or company data in approved systems.</li>' : ''}
    </ul>
  </section>

  <section class="card stack guide">
    <h2>🎨 Make it yours</h2>
    <ul class="tips">
      <li><b>Settings → Make it yours:</b> change the daily counter (water, coffee, tea, walks…), choose which pages and Today cards you see, rename things, and edit the checklist.</li>
      <li><b>Look &amp; feel:</b> colour themes, living backgrounds, frosted-glass panels, menu position and fonts.</li>
      <li><b>Reminders:</b> Settings → Reminders gives a gentle ping 10 minutes before timed events while DayPlanner is open (in a tab or as a home-screen app).</li>
    </ul>
  </section>
  <p class="muted small center">DayPlanner is free and open source.</p>`;
};

/* Settings → Make it yours: each person can reshape their own planner. */
function customizeSection() {
  const st = S.settings, tr = st.tracker, ed = EDITIONS[st.edition] || EDITIONS.personal;
  const sw = (on, attrs, label) => `<label class="switch"><input type="checkbox" ${attrs} ${on ? 'checked' : ''}><span class="track"><span class="knob"></span></span>${label}</label>`;
  return `
  <section class="card stack">
    <h2>✨ Make it yours</h2>
    ${Object.keys(EDITIONS).length > 1 ? `<div class="setting-group"><h3>Planner edition</h3>
      <div class="seg" role="group" aria-label="Planner edition">${Object.entries(EDITIONS).map(([k, e]) => `<button class="${st.edition === k ? 'on' : ''}" data-act="edition" data-k="${k}" aria-pressed="${st.edition === k}">${esc(e.label)}</button>`).join('')}</div>
      <p class="muted small">Switches the pages, Today cards, wording and colours to that setup. Your tasks, notes and history stay as they are.</p>
    </div>` : ''}

    <div class="setting-group"><h3>Daily counter</h3>
      <div class="chips">${TRACKER_PRESETS.map((p, i) => `<button class="chip ${p.name === tr.name ? 'on' : ''}" data-act="trackerPreset" data-i="${i}">${p.emoji} ${esc(p.name)}</button>`).join('')}</div>
      <div class="row wrap">
        <label class="field"><span>Name</span><input value="${esc(tr.name)}" maxlength="20" data-change="tracker" data-key="name"></label>
        <label class="field"><span>Emoji</span><input value="${esc(tr.emoji)}" maxlength="8" data-change="tracker" data-key="emoji" style="width:4.5rem"></label>
        <label class="field"><span>Counted in</span><input value="${esc(tr.units)}" maxlength="16" data-change="tracker" data-key="units" style="width:8rem" placeholder="cups"></label>
        <label class="field"><span>Daily number</span><input type="number" min="1" max="30" value="${tr.goal}" data-change="tracker" data-key="goal" style="width:6rem"></label>
        <label class="field"><span>Aim to</span><select data-change="tracker" data-key="kind"><option value="goal" ${tr.kind === 'goal' ? 'selected' : ''}>Reach it</option><option value="limit" ${tr.kind === 'limit' ? 'selected' : ''}>Stay under it</option></select></label>
      </div>
    </div>

    <div class="setting-group"><h3>Pages in the menu</h3>
      <div class="cust-grid">${ALL_PAGES.filter(p => p !== 'today').map(p => `<div class="cust-row">
        ${sw(st.pages.includes(p), `data-change="pageToggle" data-k="${p}" aria-label="Show ${esc(pageName(p))}"`, '')}
        <input value="${esc(pageName(p))}" maxlength="24" data-change="pageName" data-k="${p}" aria-label="Name for the ${esc(PAGE_DEFAULT[p])} page"></div>`).join('')}</div>
      <p class="muted small">Switch pages on or off, and rename them. Guide and Settings are always there.</p>
    </div>

    <div class="setting-group"><h3>Cards on Today</h3>
      <div class="cust-cards">${ALL_CARDS.map(c => sw(st.todayCards.includes(c), `data-change="cardToggle" data-k="${c}"`, esc(c === 'work' ? st.areas.work + ' tasks' : c === 'life' ? `${st.areas.home} & ${st.areas.personal.toLowerCase()} tasks` : c === 'tracker' ? tr.name : c === 'care' ? st.careTitle : CARD_NAMES[c]))).join('')}</div>
    </div>

    <div class="setting-group"><h3>Task areas</h3>
      <div class="row wrap">${['work', 'home', 'personal'].map(k => `<label class="field"><span>${{ work: 'Main', home: 'Second', personal: 'Third' }[k]} area</span><input value="${esc(st.areas[k])}" maxlength="20" data-change="areaName" data-k="${k}"></label>`).join('')}</div>
    </div>

    <div class="setting-group"><h3>Checklist</h3>
      <label class="field"><span>Title</span><input value="${esc(st.careTitle)}" maxlength="40" data-change="careTitle"></label>
      <label class="field"><span>Items, one per line</span><textarea rows="5" data-change="careList">${esc(S.care.map(c => c.text).join('\n'))}</textarea></label>
    </div>

    <div><button class="btn ghost" data-act="resetCustom">Restore the ${esc(ed.label)} defaults</button></div>
  </section>`;
}

VIEWS.settings = () => {
  const st = S.settings;
  const used = new Blob([localStorage.getItem(KEY) || '']).size;
  return `
  <header class="page-head"><h1>Settings</h1></header>
  <section class="card stack">
    <h2>You</h2>
    <label class="field"><span>Your name</span><input value="${esc(st.name)}" data-change="setting" data-key="name"></label>
    ${pageOn('money') ? `<div class="row wrap">
      <label class="field"><span>Monthly budget</span><input type="number" min="0" value="${st.budget}" data-change="setting" data-key="budget"></label>
      <label class="field"><span>Currency symbol</span><input value="${esc(st.currency)}" maxlength="3" data-change="setting" data-key="currency" style="width:5rem"></label>
    </div>` : ''}
    <div class="row wrap">
      <label class="field"><span>Focus minutes</span><input type="number" min="5" max="120" value="${st.focusMin}" data-change="setting" data-key="focusMin"></label>
      <label class="field"><span>Break minutes</span><input type="number" min="1" max="60" value="${st.breakMin}" data-change="setting" data-key="breakMin"></label>
    </div>
  </section>
  ${customizeSection()}
  <section class="card stack look">
    <h2>Look & feel</h2>
    <div class="setting-group"><h3>Colour theme</h3>
      <div class="swatches">${Object.entries(THEMES).map(([k, [n, c]]) => `<button class="swatch ${st.theme === k ? 'on' : ''}" data-act="theme" data-k="${k}" aria-pressed="${st.theme === k}"><span class="sw t-${k}" style="--c:${c}"></span>${n}</button>`).join('')}</div>
      <div class="row wrap">
        <label class="field"><span>Your own accent colour</span><input type="color" value="${st.accent || THEMES[st.theme][1]}" data-change="setting" data-key="accent"></label>
        ${st.accent ? `<button class="btn ghost" data-act="clearAccent">Use theme colour</button>` : ''}
      </div>
    </div>

    <div class="setting-group"><h3>Living background</h3>
      <div class="scene-picks">${Object.entries(SCENES).map(([k, n]) => `<button class="scene-pick ${st.scene === k && !st.bg ? 'on' : ''}" data-act="look" data-k="scene" data-v="${k}" aria-pressed="${st.scene === k && !st.bg}"><span class="mini-scene ms-${k}"></span>${n}</button>`).join('')}
        <label class="scene-pick ${st.bg ? 'on' : ''}"><span class="mini-scene ms-photo" ${st.bg ? `style="background-image:url('${st.bg}')"` : ''}></span>${st.bg ? 'Your photo' : 'Add a photo'}<input type="file" accept="image/*" data-change="bgUpload" hidden></label>
      </div>
      ${st.bg ? `<button class="btn ghost" data-act="removeBg">Remove photo</button>` : ''}
      <p class="muted small">The living sky follows the time of day: sunrise, daylight, sunset and stars.</p>
    </div>

    <div class="setting-group"><h3>Glass</h3>
      <label class="switch"><input type="checkbox" data-change="lookToggle" data-key="glass" ${st.glass ? 'checked' : ''}><span class="track"><span class="knob"></span></span>Frosted glass panels</label>
      <div class="sliders ${st.glass ? '' : 'disabled'}">
        <label class="field"><span>Transparency <output id="o-glassAlpha">${100 - st.glassAlpha}%</output></span><input type="range" min="0" max="85" value="${100 - st.glassAlpha}" data-input="lookRange" data-key="glassAlpha" ${st.glass ? '' : 'disabled'}></label>
        <label class="field"><span>Blur <output id="o-glassBlur">${st.glassBlur}px</output></span><input type="range" min="0" max="40" value="${st.glassBlur}" data-input="lookRange" data-key="glassBlur" ${st.glass ? '' : 'disabled'}></label>
      </div>
    </div>

    <div class="setting-group"><h3>Menu</h3>
      <div class="seg" role="group" aria-label="Menu position">${[['left', 'Left'], ['right', 'Right'], ['top', 'Top'], ['bottom', 'Dock']].map(([k, l]) => `<button class="${st.menu === k ? 'on' : ''}" data-act="look" data-k="menu" data-v="${k}" aria-pressed="${st.menu === k}"><span class="menu-ico mi-${k}"></span>${l}</button>`).join('')}</div>
      <label class="switch"><input type="checkbox" data-change="lookToggle" data-key="menuCompact" ${st.menuCompact ? 'checked' : ''}><span class="track"><span class="knob"></span></span>Icons only</label>
      <p class="muted small">On phones the menu always sits at the bottom, within thumb reach.</p>
    </div>

    <div class="setting-group"><h3>Type & spacing</h3>
      <div class="seg" role="group" aria-label="Font">${[['classic', 'Classic', 'f-classic'], ['modern', 'Modern', 'f-modern'], ['rounded', 'Rounded', 'f-rounded']].map(([k, l, c]) => `<button class="${st.font === k ? 'on' : ''} ${c}" data-act="look" data-k="font" data-v="${k}" aria-pressed="${st.font === k}">${l}</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="Density">${[['cozy', 'Cozy'], ['compact', 'Compact']].map(([k, l]) => `<button class="${st.density === k ? 'on' : ''}" data-act="look" data-k="density" data-v="${k}" aria-pressed="${st.density === k}">${l}</button>`).join('')}</div>
    </div>

    <div class="setting-group"><h3>Motion</h3>
      <div class="seg" role="group" aria-label="Motion">${[['auto', 'Auto'], ['full', 'Full'], ['gentle', 'Gentle'], ['off', 'Still']].map(([k, l]) => `<button class="${st.motion === k ? 'on' : ''}" data-act="look" data-k="motion" data-v="${k}" aria-pressed="${st.motion === k}">${l}</button>`).join('')}</div>
      <p class="muted small">Auto follows the device’s “reduce motion” setting. Gentle keeps soft movement but skips confetti.</p>
    </div>
  </section>
  <section class="card stack">
    <h2>${icon('lock')}Privacy & security</h2>
    ${vault.key ? `
      <p class="sec-on">🔒 <span><b>Locked with your passcode.</b> Everything is encrypted on this device (AES-256). Without the passcode it can’t be read.</span></p>
      <div class="row wrap">
        <label class="field"><span>Lock automatically after</span>
          <select data-change="setting" data-key="autoLock" data-num>${[[1, '1 minute'], [5, '5 minutes'], [10, '10 minutes'], [30, '30 minutes'], [60, '1 hour'], [0, 'Never']].map(([v, l]) => `<option value="${v}" ${st.autoLock === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <button class="btn" data-act="lockNow">${icon('lock')}Lock now</button>
        <button class="btn" data-act="changePass">Change passcode</button>
        <button class="btn ghost" data-act="removePass">Remove passcode</button>
      </div>`
    : `<p class="muted small">Add a passcode to encrypt everything on this device. Anyone who opens this browser, for example on a shared or work laptop, will need it to see anything.</p>
      <div><button class="btn primary" data-act="setPass">${icon('lock')}Set a passcode</button></div>`}
    <ul class="sec-facts">
      <li>No account, no tracking, no ads, no analytics.</li>
      <li>${GOOGLE.clientId ? "Nothing you type is sent anywhere. A strict security policy blocks every connection except Google’s calendar service, which is used only if you connect your calendar, and only to read events." : "Nothing is sent over the internet: a strict security policy blocks the app from contacting any server."}</li>
      <li>Open source: every line can be read and checked.</li>
    </ul>
  </section>
  ${GOOGLE.clientId ? `<section class="card stack">
    <h2>📅 Google Calendar</h2>
    ${S.gcal.connected ? `
      <p class="sec-on">Connected${S.gcal.account ? ` as <b>${esc(S.gcal.account)}</b>` : ''} · updated ${gAgo()} · ${plural(S.gcal.events.filter(e => e.date >= today()).length, 'upcoming event')}</p>
      <p class="muted small">Your meetings appear on Today and in the Calendar, with a <b>Join</b> button for Google Meet, and in reminders and your standup update. It refreshes on its own while DayPlanner is open. After an hour away, Google asks for a quick sign-in: tap <b>Update from Google</b>.</p>
      <div class="row wrap"><button class="btn primary" data-act="gUpdate">↻ Update now</button><button class="btn danger" data-act="gDisconnect">Disconnect</button></div>`
    : `
      <p class="muted small">Bring in your meetings automatically, with one-tap <b>Join</b> buttons for Google Meet.</p>
      <ul class="sec-facts">
        <li><b>Read-only:</b> DayPlanner can see your events but can never change your calendar.</li>
        <li>Events go from Google straight to this device. There is no DayPlanner server in between.</li>
        <li>You sign in on Google’s own page; DayPlanner never sees your password.</li>
        <li>Disconnect any time here, or in your Google Account under Security → Third-party connections.</li>
      </ul>
      <div><button class="btn primary" data-act="gConnect">Connect Google Calendar</button></div>`}
    ${gAuth.error ? `<p class="form-err">${esc(gAuth.error)}</p>` : ''}
  </section>` : ''}
  <section class="card stack">
    <h2>Reminders</h2>
    <p class="muted small">A gentle ping 10 minutes before timed events and when a focus session ends. Works while DayPlanner is open (in a tab or as a home-screen app).</p>
    <label class="switch"><input type="checkbox" data-change="reminders" ${st.reminders ? 'checked' : ''}><span class="track"><span class="knob"></span></span>Remind me about events</label>
    <label class="switch"><input type="checkbox" data-change="lookToggle" data-key="privateNotifs" ${st.privateNotifs ? 'checked' : ''}><span class="track"><span class="knob"></span></span>Private notifications (hide event names on the lock screen)</label>
  </section>
  <section class="card stack">
    <h2>${icon('lock')}Backups</h2>
    <p class="muted small">Your planner lives in this browser (${(used / 1024).toFixed(0)} KB). Clearing browsing data, or losing the device, would erase it, so keep a backup somewhere safe. Backups are always <b>encrypted</b>${vault.key ? ' with your passcode' : ' with a backup password you choose'}, so the file is unreadable to anyone else, even the cloud service that stores it.</p>
    <p class="backup-status ${backupDue() ? 'due' : ''}">${st.lastBackup ? `Last backup: <b>${dueLabel(st.lastBackup)}</b>` : 'No backup yet'}${backupDue() ? ' · time for a fresh one' : ' ✓'}</p>
    <div class="row wrap">
      <button class="btn primary" data-act="exportData">${icon('lock')}Back up now</button>
      <label class="btn file">⬆️ Restore from backup<input type="file" accept="application/json,.json" data-change="importData" hidden></label>
    </div>
    <label class="field"><span>Remind me to back up</span>
      <select data-change="setting" data-key="backupEvery" data-num>${[[3, 'Every 3 days'], [7, 'Every week'], [14, 'Every 2 weeks'], [30, 'Every month'], [0, 'Never']].map(([v, l]) => `<option value="${v}" ${st.backupEvery === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <details class="where"><summary>Where should I keep it?</summary>
      <ul>
        <li><b>iPhone:</b> tap Back up now, then <i>Save to Files</i> → <i>iCloud Drive</i>.</li>
        <li><b>Android:</b> tap Back up now, then choose <i>Drive</i> (Google Drive).</li>
        <li><b>Laptop:</b> save it into your OneDrive, iCloud or Google Drive folder.</li>
        <li>It also works emailed to yourself: the file is encrypted, so it’s safe anywhere.</li>
      </ul>
    </details>
    <div><button class="btn danger" data-act="resetAll">Erase everything on this device</button></div>
  </section>
  <p class="muted small center">DayPlanner is free and open source (MIT). Made with love.</p>`;
};

/* ---------- render ---------- */
function route() { const r = location.hash.replace(/^#\/?/, '') || 'today'; return VIEWS[r] && pageOn(r) ? r : 'today'; }
/* Menu: built once, then only the active item and the sliding highlight move. */
function buildNav() {
  $('#nav').innerHTML = `<a class="brand" href="#/today" aria-label="DayPlanner home"><span class="logo">${logoSvg()}</span><span class="brand-name">DayPlanner</span></a>
  <ul>${navPages().map(k => `<li><a href="#/${k}" data-route="${k}" title="${esc(pageName(k))}">${icon(k, 'ni')}<span class="nl">${esc(pageName(k))}</span></a></li>`).join('')}<span class="nav-pill" aria-hidden="true"></span></ul>
  <a class="nav-timer" href="#/focus" hidden>${icon('focus')}<span data-timer>${mmss(timer.remaining)}</span></a>`;
}
function updateNav(r) {
  const nav = $('#nav');
  $$('a[data-route]', nav).forEach(a => {
    const on = a.dataset.route === r;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const nt = $('.nav-timer', nav); if (nt) nt.hidden = !timer.running;
  movePill();
}
function movePill() {
  const a = $('#nav a.active'), pill = $('#nav .nav-pill');
  if (!a || !pill) return;
  const ul = pill.parentElement;
  pill.style.cssText = `width:${a.offsetWidth}px;height:${a.offsetHeight}px;transform:translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  if (a.scrollIntoView && innerWidth < 760) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: motionLevel() === 'off' ? 'auto' : 'smooth' });
}
addEventListener('resize', () => requestAnimationFrame(movePill));

/* Living backgrounds (all drawn in CSS/SVG, nothing downloaded). */
function skyBand() {
  const h = new Date().getHours();
  return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
}
const rnd = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
const CLOUD = '<svg viewBox="0 0 220 90"><path d="M38 82a28 28 0 0 1 4-55 40 40 0 0 1 74-12 32 32 0 0 1 56 14 25 25 0 0 1 10 53Z"/></svg>';
function sceneHtml(kind, band) {
  if (kind === 'sky') {
    const night = band === 'night';
    return `<div class="sky ${band}">
      ${night
        ? Array.from({ length: 70 }, () => `<i class="sky-star" style="left:${rnd(0, 100)}%;top:${rnd(0, 65)}%;--s:${rnd(1, 2.6)}px;--d:${rnd(2, 6)}s;--delay:-${rnd(0, 6)}s"></i>`).join('') + '<div class="moon"></div><i class="shooting"></i>'
        : `<div class="sun"><span class="rays"></span></div>`}
      ${Array.from({ length: night ? 3 : 6 }, (_, i) => `<div class="cloud" style="top:${rnd(4, 42)}%;--w:${rnd(140, 300)}px;--d:${rnd(110, 220)}s;--delay:-${rnd(0, 220)}s;--o:${night ? rnd(0.08, 0.18) : rnd(0.55, 0.95)}">${CLOUD}</div>`).join('')}
      ${!night ? `<svg class="birds" viewBox="0 0 120 40"><path d="M5 20q7-8 14 0q7-8 14 0"/><path d="M45 12q5-6 10 0q5-6 10 0"/><path d="M80 26q4-5 8 0q4-5 8 0"/></svg>` : ''}
      <svg class="hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path class="h1" d="M0 205C220 140 430 250 720 190S1210 120 1440 196V320H0Z"/>
        <path class="h2" d="M0 250C300 200 540 300 880 244S1270 222 1440 262V320H0Z"/>
      </svg>
    </div>`;
  }
  if (kind === 'aurora') return `<div class="aurora">${[1, 2, 3, 4].map(i => `<span class="blob b${i}"></span>`).join('')}<span class="grain"></span></div>`;
  if (kind === 'petals') return `<div class="petals">${Array.from({ length: 22 }, () => `<i class="petal-fall" style="left:${rnd(-5, 100)}%;--d:${rnd(12, 26)}s;--delay:-${rnd(0, 26)}s;--s:${rnd(10, 20)}px;--x:${rnd(-120, 120)}px"></i>`).join('')}</div>`;
  if (kind === 'rain') return `<div class="rain">${Array.from({ length: 90 }, () => `<i class="drop" style="left:${rnd(0, 100)}%;--d:${rnd(0.7, 1.4)}s;--delay:-${rnd(0, 2)}s;--h:${rnd(40, 90)}px;--o:${rnd(0.15, 0.45)}"></i>`).join('')}<span class="window-glow"></span></div>`;
  return '<div class="plain"></div>';
}
let lastSceneKey = '', lastNavKey = '';
function applyLook() {
  const st = S.settings, root = document.documentElement;
  root.dataset.theme = st.theme;
  if (st.accent) { root.style.setProperty('--accent', st.accent); root.style.setProperty('--accent-soft', st.accent + '26'); }
  else { root.style.removeProperty('--accent'); root.style.removeProperty('--accent-soft'); }
  Object.assign(root.dataset, { glass: st.glass ? 'on' : 'off', menu: st.menu, compact: st.menuCompact ? 'on' : 'off', motion: motionLevel(), font: st.font, density: st.density });
  root.style.setProperty('--card-op', (st.glass ? st.glassAlpha : 100) + '%');
  root.style.setProperty('--blur', (st.glass ? st.glassBlur : 0) + 'px');
  // scene
  const band = skyBand(), kind = st.bg ? 'photo' : st.scene;
  const key = kind + band + (st.bg ? st.bg.length : '') + motionLevel();
  if (key !== lastSceneKey) {
    lastSceneKey = key;
    const sc = $('#scene');
    sc.innerHTML = kind === 'photo' ? `<div class="photo" style="background-image:url('${st.bg}')"></div>` : sceneHtml(kind, band);
  }
  root.dataset.scene = kind;
  root.dataset.onscene = kind === 'photo' ? 'photo' : kind === 'rain' ? 'dark' : kind === 'sky' ? (band === 'night' || band === 'dusk' ? 'dark' : 'light') : 'theme';
  const navKey = st.menu + st.menuCompact + st.pages.join() + JSON.stringify(st.pageNames);
  if (navKey !== lastNavKey || !$('#nav').children.length) { lastNavKey = navKey; buildNav(); }
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = cssVar('--bg') || '#f7efe9';
}
setInterval(() => { if (S.settings.scene === 'sky' && !S.settings.bg) applyLook(); }, 5 * 60000);

function countUp(root) {
  if (motionLevel() === 'off') return;
  $$('[data-count]', root).forEach(el => {
    const end = parseFloat(el.dataset.count), isMoney = el.dataset.fmt === 'money';
    if (!isFinite(end) || end === 0) return;
    const t0 = performance.now(), dur = 900;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = end * e;
      el.textContent = isMoney ? money(v) : Math.round(v);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

let lastRoute = null;
function renderLock() {
  document.body.classList.add('is-locked');
  lastRoute = null;
  $('#view').innerHTML = `
    <section class="lock card" aria-labelledby="lockTitle">
      <div class="lock-flower">${logoSvg()}</div>
      <h1 id="lockTitle">Welcome back</h1>
      <p class="muted">Your planner is locked and encrypted.</p>
      <form data-form="unlock" class="stack" autocomplete="off">
        <input type="password" name="pass" autocomplete="current-password" placeholder="Passcode" aria-label="Passcode" required>
        <button class="btn primary lg">Unlock</button>
        <p class="lock-msg" id="lockMsg" role="alert"></p>
      </form>
      <button class="link" data-act="forgotPass">Forgot your passcode?</button>
    </section>`;
  document.title = 'DayPlanner';
  $('#view input')?.focus();
}
function render() {
  ensureSynced();
  applyLabels();
  applyLook();
  if (vault.locked) return renderLock();
  document.body.classList.remove('is-locked');
  const r = route(), view = $('#view'), entering = r !== lastRoute;
  updateNav(r);
  view.classList.remove('enter');
  view.innerHTML = VIEWS[r]();
  if (entering) {
    lastRoute = r;
    window.scrollTo(0, 0);
    let i = 0;
    $$(':scope > *, :scope > .grid > *', view).forEach(el => { if (!el.classList.contains('grid')) el.style.setProperty('--i', i++); });
    void view.offsetWidth;
    view.classList.add('enter');
    countUp(view);
  }
  if (ui.refocus) { $(ui.refocus)?.focus(); ui.refocus = null; }
  ui.after.splice(0).forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  updateTimerUI();
}
window.addEventListener('hashchange', render);

/* A soft light that follows the pointer across glass panels. */
let shineRaf = 0;
document.addEventListener('pointermove', e => {
  if (shineRaf || motionLevel() === 'off' || !S.settings.glass) return;
  shineRaf = requestAnimationFrame(() => {
    shineRaf = 0;
    const card = e.target.closest?.('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
}, { passive: true });

/* ---------- modal ---------- */
// onSave may be async and may return false to keep the dialog open (e.g. a passcode mismatch).
function openModal(title, body, onSave, saveLabel = 'Save') {
  const dlg = $('#modal'), f = $('#modalForm');
  f.innerHTML = `<h2>${esc(title)}</h2>${body}<p class="form-err" role="alert"></p><div class="row end"><button type="button" class="btn ghost" data-close>Cancel</button><button class="btn primary">${esc(saveLabel)}</button></div>`;
  f.onsubmit = async e => {
    e.preventDefault();
    const btn = f.querySelector('.btn.primary'); btn.disabled = true;
    try {
      const ok = await onSave(Object.fromEntries(new FormData(f)), f);
      if (ok === false) return;
      dlg.close(); commit();
    } finally { btn.disabled = false; }
  };
  f.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.showModal();
  f.querySelector('input,textarea,select')?.focus();
}

/* ---------- actions ---------- */
const findTask = id => S.tasks.find(x => x.id === id);
const ACT = {
  undo() { if (ui.undo) { S = JSON.parse(ui.undo); ui.undo = null; commit(); toast('Undone'); } },
  gConnect() { gSignIn(); },
  gUpdate() { if (gTokenOk()) gSync({ quiet: false }); else gSignIn(); },
  async gDisconnect() {
    if (!confirm('Disconnect Google Calendar? Its events will be removed from DayPlanner on this device. Your Google Calendar itself is not changed.')) return;
    const token = gAuth.token;
    gForget(); sessionStorage.removeItem('dp.g.state');
    S.gcal = { connected: false, account: '', syncedAt: 0, events: [] };
    commit(); toast('Google Calendar disconnected');
    // also tell Google to cancel the access (best effort)
    if (token) { try { await fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token }), credentials: 'omit' }); } catch (e) { /* already expired */ } }
  },
  edition(d) {
    const st = S.settings, ed = EDITIONS[d.k];
    if (!ed || d.k === st.edition) return;
    if (!confirm(`Switch to the ${ed.label} edition?\n\nYour tasks, notes and history stay. The pages, Today cards, counter, wording and colours change to the ${ed.label} setup.`)) return;
    st.edition = d.k; st.cfgSnap = ''; syncConfig(); commit(); toast(`${ed.label} edition ✓`);
  },
  resetCustom() {
    const ed = EDITIONS[S.settings.edition] || EDITIONS.personal;
    if (!confirm(`Restore the ${ed.label} defaults for pages, Today cards, counter, areas and checklist? Your tasks, notes and history stay.`)) return;
    S.settings.cfgSnap = ''; syncConfig(); commit(); toast('Defaults restored');
  },
  trackerPreset(d) { S.settings.tracker = structuredClone(TRACKER_PRESETS[+d.i] || DEFAULT_TRACKER); commit(); toast(`Counting ${S.settings.tracker.name.toLowerCase()} ${S.settings.tracker.emoji}`); },
  // A ready-to-paste update for a standup, Teams or Slack.
  copyStandup() {
    const t = today(), dow = parseYmd(t).getDay(), back = dow === 1 ? 3 : dow === 0 ? 2 : 1, since = addDays(t, -back);
    const isWork = x => x.area === 'work';
    const done = S.tasks.filter(x => isWork(x) && x.done && x.doneAt >= since && x.doneAt <= t);
    const open = S.tasks.filter(x => isWork(x) && !x.done && ((x.due && x.due <= t) || x.star)).sort(taskSort);
    const meets = eventsOn(t).filter(isWork);
    const li = a => (a.length ? a.map(s => '• ' + s).join('\n') : '• (nothing yet)');
    const text = [
      `Update for ${fmtDate(t, { weekday: 'long', month: 'short', day: 'numeric' })}`, '',
      `Done ${back === 1 ? 'since yesterday' : 'since ' + fmtDate(since, { weekday: 'long' })}:`, li(done.map(x => x.title)), '',
      'Today:', li(open.map(x => x.title)), '',
      ...(meets.length ? ['Meetings:', li(meets.map(e => (e.time ? fmtTime(e.time) + ' ' : '') + e.title)), ''] : []),
      'Blockers:', '• None',
    ].join('\n');
    const show = () => openModal('Your update', `<p class="muted small">Copy this into Teams, Slack or email.</p><textarea rows="12" readonly class="standup-text">${esc(text)}</textarea>`, () => {}, 'Done');
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => toast('📋 Update copied. Paste it into Teams, Slack or email.'), show);
    else show();
  },
  hint(d) { const i = $('#capture'); i.value = d.q; i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); },
  toggleTask(d, el) {
    const x = findTask(d.id), at = centerOf(el);
    x.done = !x.done; x.doneAt = x.done ? today() : null;
    if (x.done) popSel(`.check[data-id="${x.id}"]`, 'pop');
    commit();
    if (!x.done) return;
    const t = today(), left = S.tasks.filter(y => !y.done && y.due && y.due <= t).length;
    if (left === 0 && S.tasks.some(y => y.doneAt === t)) { confetti(at, 120); toast('Everything due today is done. Go enjoy your evening 🌙'); }
    else { confetti(at, 24); toast('Done ✓ ' + x.title); }
  },
  starTask(d) { const x = findTask(d.id); x.star = !x.star; commit(); },
  delTask(d) { ui.undo = JSON.stringify(S); S.tasks = S.tasks.filter(x => x.id !== d.id); commit(); toast('Task deleted', true); },
  editTask(d) {
    const x = findTask(d.id);
    openModal('Edit task', `
      <label class="field"><span>Task</span><input name="title" value="${esc(x.title)}" required></label>
      <div class="row wrap"><label class="field"><span>Area</span><select name="area">${areaOptions(x.area)}</select></label>
      <label class="field"><span>Due</span><input type="date" name="due" value="${x.due || ''}"></label></div>
      <label class="field"><span>Notes</span><textarea name="notes" rows="3">${esc(x.notes || '')}</textarea></label>`,
      v => Object.assign(x, { title: v.title.trim() || x.title, area: v.area, due: v.due || null, notes: v.notes }));
  },
  clearDone() { ui.undo = JSON.stringify(S); S.tasks = S.tasks.filter(x => !x.done); commit(); toast('Cleared finished tasks', true); },
  delEvent(d) { ui.undo = JSON.stringify(S); S.events = S.events.filter(e => e.id !== d.id); commit(); toast('Event deleted', true); },
  editEvent(d) {
    const e = S.events.find(x => x.id === d.id);
    openModal('Edit event', `
      <label class="field"><span>Event</span><input name="title" value="${esc(e.title)}" required></label>
      <div class="row wrap"><label class="field"><span>Date</span><input type="date" name="date" value="${e.date}" required></label>
      <label class="field"><span>Time</span><input type="time" name="time" value="${e.time || ''}"></label>
      <label class="field"><span>Area</span><select name="area">${areaOptions(e.area)}</select></label></div>
      <label class="field"><span>Notes</span><textarea name="notes" rows="3">${esc(e.notes || '')}</textarea></label>`,
      v => Object.assign(e, { title: v.title.trim() || e.title, date: v.date, time: v.time || null, area: v.area, notes: v.notes }));
  },
  habitToggle(d, el) {
    const h = S.habits.find(x => x.id === d.id), at = centerOf(el);
    if (h.log[d.date]) { delete h.log[d.date]; commit(); return; }
    h.log[d.date] = true;
    popSel(`[data-act="habitToggle"][data-id="${h.id}"][data-date="${d.date}"]`, 'bloom-pop');
    commit();
    floatUp(at, h.icon);
    const s = habitStats(h);
    if (d.date === today() && s.streak > 0 && s.streak % 7 === 0) { confetti(at, 90); toast(`🔥 ${s.streak}-day streak on ${h.name}! You earned a free day off.`); }
  },
  delHabit(d) { if (!confirm('Delete this habit and its history?')) return; ui.undo = JSON.stringify(S); S.habits = S.habits.filter(h => h.id !== d.id); commit(); toast('Habit deleted', true); },
  water(d, el) {
    const r = dayRec(today()), n = +d.n, before = r.water || 0, at = centerOf(el);
    r.water = r.water === n ? n - 1 : n;
    for (let i = before + 1; i <= r.water; i++) popSel(`.glass[data-n="${i}"]`, 'filling');
    commit();
    const tr = S.settings.tracker;
    if (r.water > before) floatUp(at, tr.emoji);
    if (tr.kind === 'goal' && before < tr.goal && r.water >= tr.goal) { confetti(at, 60); toast(`${tr.name} goal reached ${tr.emoji} Nicely done.`); }
    if (tr.kind === 'limit' && before <= tr.goal && r.water > tr.goal) toast(`That’s past your ${tr.name.toLowerCase()} limit of ${tr.goal}. Maybe some water next?`);
  },
  mood(d) { const r = dayRec(d.date), i = +d.i; r.mood = r.mood === i ? null : i; if (r.mood != null) popSel(`.mood[data-date="${d.date}"][data-i="${i}"]`, 'bounce'); commit(); },
  look(d) {
    const k = d.k, v = d.v;
    S.settings[k] = v;
    if (k === 'scene') S.settings.bg = '';
    commit();
  },
  startFocus() { timerReset('focus'); timerStart(); },
  calMove(d) { const b = parseYmd(ui.calMonth); b.setMonth(b.getMonth() + +d.n); ui.calMonth = ymd(b); render(); },
  calToday() { ui.calMonth = today().slice(0, 8) + '01'; ui.calSel = today(); render(); },
  calSel(d) { ui.calSel = d.date; if (d.date.slice(0, 7) !== ui.calMonth.slice(0, 7)) ui.calMonth = d.date.slice(0, 8) + '01'; render(); },
  taskFilter(d) { ui.taskFilter = d.f; render(); },
  journalMove(d) { const n = addDays(ui.journalDate, +d.n); if (n <= today()) { ui.journalDate = n; render(); } },
  journalGo(d) { ui.journalDate = d.date; render(); },
  moneyMove(d) { const [y, m] = ui.moneyMonth.split('-').map(Number); const n = new Date(y, m - 1 + +d.n, 1); ui.moneyMonth = `${n.getFullYear()}-${pad(n.getMonth() + 1)}`; render(); },
  delExpense(d) { ui.undo = JSON.stringify(S); S.expenses = S.expenses.filter(e => e.id !== d.id); commit(); toast('Removed', true); },
  finishBook(d) { const b = S.books.find(x => x.id === d.id); b.finished = today(); if (b.pages) b.read = b.pages; commit(); confetti(undefined, 140); toast(`🎉 Finished ${b.title}`); },
  delBook(d) { ui.undo = JSON.stringify(S); S.books = S.books.filter(b => b.id !== d.id); commit(); toast('Book removed', true); },
  goalDone(d) { const g = S.goals.find(x => x.id === d.id); g.done = !g.done; commit(); if (g.done) { confetti(undefined, 140); toast('🎉 Look at you!'); } },
  goalTask(d) { const g = S.goals.find(x => x.id === d.id); if (!g.next) return toast('Write a next step first.'); S.tasks.push({ id: uid(), title: g.next, area: 'personal', due: null, star: true, done: false, created: Date.now() }); commit(); toast('Added to To do and starred'); },
  delGoal(d) { ui.undo = JSON.stringify(S); S.goals = S.goals.filter(g => g.id !== d.id); commit(); toast('Removed', true); },
  timerStart, timerPause,
  timerReset() { timerReset(); },
  timerMode(d) { timerReset(d.m); },
  timerPreset(d) { S.settings.focusMin = +d.f; S.settings.breakMin = +d.b; save(); timerReset(timer.mode); },
  theme(d) { S.settings.theme = d.k; S.settings.accent = ''; commit(); },
  clearAccent() { S.settings.accent = ''; commit(); },
  removeBg() { S.settings.bg = ''; commit(); },
  async exportData() {
    S.settings.lastBackup = today(); // recorded inside the backup too
    if (vault.key) { await deliverBackup(await sealData(S, vault.key, vault.salt)); render(); return; }
    openModal('Create a secure backup', `
      <p class="muted small">Choose a password for this backup. It encrypts the file, so it’s safe in iCloud, Google Drive, OneDrive or email. You’ll need it to restore.</p>
      <label class="field"><span>Backup password (at least 6 characters)</span><input type="password" name="p1" autocomplete="new-password" minlength="6" required></label>
      <label class="field"><span>Type it again</span><input type="password" name="p2" autocomplete="new-password" minlength="6" required></label>
      <p class="warn-note">⚠️ Without this password the backup can’t be opened by anyone. Tip: set a passcode in Privacy & security and backups will use it automatically.</p>`,
      async (v, f) => {
        if (v.p1.length < 6) { f.querySelector('.form-err').textContent = 'Please use at least 6 characters.'; return false; }
        if (v.p1 !== v.p2) { f.querySelector('.form-err').textContent = 'Those don’t match.'; return false; }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        await deliverBackup(await sealData(S, await deriveKey(v.p1, salt), salt));
      }, 'Create backup');
  },
  resetAll() {
    if (!confirm('Erase all of your planner data on this device? This can’t be undone. (Download a backup first if you might want it.)')) return;
    localStorage.removeItem(KEY); vault.key = null; vault.salt = null; vault.locked = false;
    S = defaults(); location.hash = '#/today'; render(); toast('Fresh start 🌱');
  },
  lockNow() { lockNow(); },
  setPass() {
    openModal('Set a passcode', `
      <p class="muted small">Your planner will be encrypted on this device. You’ll need the passcode each time it locks.</p>
      <label class="field"><span>New passcode (at least 6 characters)</span><input type="password" name="p1" autocomplete="new-password" minlength="6" required></label>
      <label class="field"><span>Type it again</span><input type="password" name="p2" autocomplete="new-password" minlength="6" required></label>
      <p class="warn-note">⚠️ If the passcode is forgotten, the data can’t be recovered by anyone. Keep it somewhere safe.</p>`,
      async (v, f) => {
        if (v.p1.length < 6) { f.querySelector('.form-err').textContent = 'Please use at least 6 characters.'; return false; }
        if (v.p1 !== v.p2) { f.querySelector('.form-err').textContent = 'Those don’t match.'; return false; }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        vault.key = await deriveKey(v.p1, salt); vault.salt = salt; lastActive = Date.now();
        toast('🔒 Encrypted and locked with your passcode');
      }, 'Encrypt my planner');
  },
  changePass() {
    openModal('Change passcode', `
      <label class="field"><span>Current passcode</span><input type="password" name="cur" autocomplete="current-password" required></label>
      <label class="field"><span>New passcode (at least 6 characters)</span><input type="password" name="p1" autocomplete="new-password" minlength="6" required></label>
      <label class="field"><span>Type it again</span><input type="password" name="p2" autocomplete="new-password" minlength="6" required></label>`,
      async (v, f) => {
        const err = f.querySelector('.form-err');
        try { await openSealed(storedWrapper(), v.cur); } catch (e) { err.textContent = 'The current passcode isn’t right.'; return false; }
        if (v.p1.length < 6) { err.textContent = 'Please use at least 6 characters.'; return false; }
        if (v.p1 !== v.p2) { err.textContent = 'The new passcodes don’t match.'; return false; }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        vault.key = await deriveKey(v.p1, salt); vault.salt = salt;
        toast('Passcode changed');
      }, 'Change');
  },
  removePass() {
    openModal('Remove passcode', `
      <p class="muted small">Your planner will be stored unencrypted on this device again.</p>
      <label class="field"><span>Current passcode</span><input type="password" name="cur" autocomplete="current-password" required></label>`,
      async (v, f) => {
        try { await openSealed(storedWrapper(), v.cur); } catch (e) { f.querySelector('.form-err').textContent = 'That passcode isn’t right.'; return false; }
        vault.key = null; vault.salt = null; vault.seq++;
        toast('Passcode removed');
      }, 'Remove');
  },
  forgotPass() {
    if (!confirm('Without the passcode the encrypted data can’t be opened by anyone.\n\nErase everything on this device and start fresh? (If you have an unencrypted backup, you can restore it afterwards.)')) return;
    localStorage.removeItem(KEY); vault.key = null; vault.salt = null; vault.locked = false; vault.fails = 0;
    S = defaults(); location.hash = '#/today'; render();
  },
};

const FORMS = {
  async unlock(f) {
    const msg = $('#lockMsg'), card = $('.lock');
    if (Date.now() < vault.waitUntil) { msg.textContent = `Too many tries. Please wait ${Math.ceil((vault.waitUntil - Date.now()) / 1000)} seconds.`; return; }
    const w = storedWrapper();
    if (!w) { vault.locked = false; S = load(); render(); return; }
    msg.textContent = 'Unlocking…';
    f.pass.disabled = true;
    try {
      const { data, key, salt } = await openSealed(w, f.pass.value);
      Object.assign(vault, { key, salt, locked: false, fails: 0 });
      S = sanitize(data); lastActive = Date.now();
      timer.total = timer.remaining = timerLen(timer.mode);
      render();
    } catch (e) {
      vault.fails++;
      if (vault.fails >= 5) vault.waitUntil = Date.now() + 30000 * 2 ** Math.min(6, vault.fails - 5); // slows down guessing
      f.pass.disabled = false; f.pass.value = ''; f.pass.focus();
      msg.textContent = vault.fails >= 5 ? 'Too many tries. Please wait a little before trying again.' : 'That’s not it. Try again.';
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    }
  },
  welcome(f) { S.settings.name = plainText(f.name.value.trim(), 60); S.settings.welcomed = true; askPersistentStorage(); commit(); confetti(undefined, 120); },
  capture(f) {
    const p = parseCapture(f.q.value);
    if (!p) return;
    const msg = applyCapture(p);
    ui.refocus = '#capture';
    commit();
    toast(msg, !!ui.undo);
  },
  quickTask(f, form) {
    const title = f.title.value.trim(); if (!title) return;
    const w = extractWhen(title), area = form.dataset.area === 'work' ? 'work' : (guessArea(title) === 'work' ? 'home' : guessArea(title));
    S.tasks.push({ id: uid(), title: w.rest || title, area, due: w.date || today(), star: false, done: false, created: Date.now() });
    ui.refocus = `form[data-area="${form.dataset.area}"] input`; commit();
  },
  addTask(f) {
    S.tasks.push({ id: uid(), title: f.title.value.trim(), area: f.area.value, due: f.due.value || null, star: f.star.checked, done: false, created: Date.now() });
    ui.refocus = 'form[data-form="addTask"] input[name="title"]'; commit();
  },
  addEvent(f) {
    S.events.push({ id: uid(), title: f.title.value.trim(), date: ui.calSel, time: f.time.value || null, area: f.area.value });
    ui.refocus = 'form[data-form="addEvent"] input[name="title"]'; commit();
  },
  addHabit(f) { S.habits.push({ id: uid(), name: f.name.value.trim().slice(0, 80), icon: plainText(f.icon.value.trim(), 8) || '🌸', log: {} }); commit(); },
  addExpense(f) {
    const desc = f.desc.value.trim() || 'Expense';
    S.expenses.push({ id: uid(), amount: +f.amount.value, desc, cat: f.cat.value || guessCat(desc), date: f.date.value || today() });
    ui.refocus = 'form[data-form="addExpense"] input[name="amount"]'; commit();
  },
  budget(f) { S.settings.budget = +f.budget.value || 0; commit(); toast('Budget updated'); },
  addBook(f) { S.books.push({ id: uid(), title: f.title.value.trim(), author: f.author.value.trim(), pages: +f.pages.value || 0, read: 0, log: {}, started: today(), finished: null }); commit(); },
  logPages(f, form) { const n = +f.n.value; if (!n) return; const b = S.books.find(x => x.id === form.dataset.id); const msg = logPages(b, n); commit(); toast(msg); if (b.finished === today()) confetti(undefined, 140); },
  async addGoal(f) {
    let img = '';
    if (f.img.files[0]) { try { img = await readImage(f.img.files[0], 800); } catch (e) { toast('Couldn’t read that photo.'); } }
    S.goals.unshift({ id: uid(), title: f.title.value.trim(), next: f.next.value.trim(), img, done: false, created: today() });
    commit();
  },
  reset(f) {
    const ws = weekStart(today());
    const next = [0, 1, 2].map(i => f['next' + i].value.trim());
    S.resets[ws] = { wins: f.wins.value.trim(), wait: f.wait.value.trim(), next, me: f.me.value.trim(), saved: today() };
    if (f.toTasks.checked) {
      const mon = addDays(ws, 7);
      next.filter(Boolean).forEach(title => S.tasks.push({ id: uid(), title, area: guessArea(title), due: mon, star: true, done: false, created: Date.now() }));
    }
    commit(); confetti(undefined, 100); toast('Week closed. Have a lovely Sunday 🌙');
  },
};

const INPUTS = {
  dayField(el) { const r = dayRec(el.dataset.date); r[el.dataset.field] = el.type === 'number' ? (el.value === '' ? null : +el.value) : el.value; saveSoon(); },
  goalNext(el) { const g = S.goals.find(x => x.id === el.dataset.id); g.next = el.value; saveSoon(); },
  timerTask(el) { timer.task = el.value; },
  lookRange(el) {
    // Live preview while dragging: update CSS variables only, no full redraw.
    const k = el.dataset.key, v = +el.value;
    if (k === 'glassAlpha') { S.settings.glassAlpha = 100 - v; $('#o-glassAlpha').textContent = v + '%'; document.documentElement.style.setProperty('--card-op', (100 - v) + '%'); }
    if (k === 'glassBlur') { S.settings.glassBlur = v; $('#o-glassBlur').textContent = v + 'px'; document.documentElement.style.setProperty('--blur', v + 'px'); }
    saveSoon();
  },
};

const CHANGES = {
  lookToggle(el) { S.settings[el.dataset.key] = el.checked; commit(); },
  care(el) { const r = dayRec(today()); r.care ||= []; r.care = el.checked ? [...new Set([...r.care, el.dataset.id])] : r.care.filter(x => x !== el.dataset.id); if (el.checked) popSel(`input[data-change="care"][data-id="${el.dataset.id}"]`, 'pop'); commit(); },
  journalDate(el) { if (el.value) { ui.journalDate = el.value > today() ? today() : el.value; render(); } },
  setting(el) {
    const k = el.dataset.key;
    S.settings[k] = el.type === 'number' || 'num' in el.dataset ? Math.max(+el.min || 0, +el.value || 0) : el.value.trim();
    if (k === 'name' || k === 'currency') S.settings[k] = plainText(S.settings[k], k === 'name' ? 60 : 3) || (k === 'currency' ? '$' : '');
    if ((k === 'focusMin' || k === 'breakMin') && !timer.running) timer.total = timer.remaining = timerLen(timer.mode);
    commit();
  },
  tracker(el) {
    const st = S.settings, k = el.dataset.key, t = { ...st.tracker };
    if (k === 'units') { t.units = el.value; t.unit = el.value.replace(/(es|s)$/i, '') || el.value; }
    else t[k] = k === 'goal' ? +el.value : el.value;
    st.tracker = FIELD.tracker(t, st.tracker);
    commit();
  },
  pageToggle(el) {
    const st = S.settings, k = el.dataset.k, on = new Set(st.pages);
    el.checked ? on.add(k) : on.delete(k);
    st.pages = [...new Set([...st.pages, ...ALL_PAGES])].filter(p => p === 'today' || on.has(p));
    commit();
  },
  pageName(el) {
    const st = S.settings, k = el.dataset.k, v = safe(el.value, 24);
    st.pageNames = { ...st.pageNames };
    if (!v || v === PAGE_DEFAULT[k]) delete st.pageNames[k]; else st.pageNames[k] = v;
    commit();
  },
  cardToggle(el) {
    const st = S.settings, k = el.dataset.k, on = new Set(st.todayCards);
    el.checked ? on.add(k) : on.delete(k);
    st.todayCards = [...new Set([...st.todayCards, ...ALL_CARDS])].filter(c => on.has(c));
    commit();
  },
  areaName(el) { S.settings.areas = FIELD.areas({ ...S.settings.areas, [el.dataset.k]: el.value }, S.settings.areas); commit(); },
  careTitle(el) { S.settings.careTitle = safe(el.value, 40) || S.settings.careTitle; commit(); },
  careList(el) {
    const old = new Map(S.care.map(c => [c.text, c.id]));
    S.care = el.value.split('\n').map(s => s.trim()).filter(Boolean).map(text => ({ id: old.get(text) || uid(), text }));
    save(); toast('Self-care list saved');
  },
  async reminders(el) {
    if (el.checked && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch (e) { /* ignore */ }
    }
    S.settings.reminders = el.checked; save();
    toast(el.checked ? (('Notification' in window && Notification.permission === 'granted') ? 'Reminders on 🔔' : 'Reminders on (in-page only; browser notifications are blocked)') : 'Reminders off');
  },
  async bgUpload(el) {
    const file = el.files[0]; if (!file) return;
    try { S.settings.bg = await readImage(file, 1600); commit(); } catch (e) { toast('Couldn’t read that photo.'); }
  },
  async importData(el) {
    const file = el.files[0]; if (!file) return;
    try {
      if (file.size > 25e6) throw new Error('too big');
      const text = await file.text(), d = JSON.parse(text);
      if (isSealed(d)) {
        openModal('Restore a backup', `
          <p class="muted small">Enter the password (or passcode) this backup was made with. It will replace everything currently on this device.</p>
          <label class="field"><span>Backup password</span><input type="password" name="pass" autocomplete="current-password" required></label>`,
          async (v, f) => {
            try { const { data } = await openSealed(d, v.pass); S = sanitize(data); }
            catch (e) { f.querySelector('.form-err').textContent = 'That password doesn’t open this backup.'; return false; }
            lastRoute = null; toast('Backup restored 🌸');
          }, 'Restore');
        return;
      }
      if (!d || typeof d !== 'object' || !d.settings) throw new Error('Not a DayPlanner backup');
      if (!confirm('Replace everything on this device with this backup?')) return;
      S = sanitize(d); commit(); toast('Backup restored');
    } catch (e) { toast('That file doesn’t look like a DayPlanner backup.'); }
    finally { el.value = ''; }
  },
};

/* ---------- event wiring ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACT[el.dataset.act]) return;
  e.preventDefault();
  ACT[el.dataset.act](el.dataset, el, e);
});
document.addEventListener('submit', e => {
  const form = e.target, k = form.dataset.form;
  if (!k || !FORMS[k]) return;
  e.preventDefault();
  FORMS[k](form.elements, form);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'capture') { $('#capturePreview').textContent = describeCapture(parseCapture(el.value)); return; }
  if (el.dataset.input && INPUTS[el.dataset.input]) INPUTS[el.dataset.input](el);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.change && CHANGES[el.dataset.change]) CHANGES[el.dataset.change](el);
});
document.addEventListener('keydown', e => {
  // "/" or "n" jumps to quick capture on the Today page
  if ((e.key === '/' || e.key === 'n') && !/input|textarea|select/i.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey) {
    if (route() !== 'today') location.hash = '#/today';
    setTimeout(() => $('#capture')?.focus(), 0);
    e.preventDefault();
  }
});
window.addEventListener('beforeunload', () => { clearTimeout(saveTimer); save(); });
// Re-render at midnight so "today" rolls over
let renderedDay = today();
setInterval(() => { if (today() !== renderedDay) { renderedDay = today(); ui.calSel = today(); ui.journalDate = today(); render(); } }, 60000);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
}


// Refuse to run inside someone else's frame (stops "clickjacking" tricks).
if (window.top !== window.self) {
  document.body.innerHTML = '<p style="padding:2rem;font-family:system-ui">For your privacy, DayPlanner only opens in its own window.</p>';
}

// Opened from a gift link (?edition=work) before the planner was set up: start in that edition.
if (START_EDITION && !vault.locked && !S.settings.welcomed && S.settings.edition !== START_EDITION) { S = defaults(START_EDITION); save(); }
if (location.search) history.replaceState(null, '', location.pathname + location.hash);

if (window.top === window.self) { render(); if (S.settings.welcomed) askPersistentStorage(); }

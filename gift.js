'use strict';
/*
 * DayPlanner gift reveal.
 * The personal note lives only in the link's "#..." part. Browsers never send that part to the
 * web server, and it is never stored in the code or the repository. All text is inserted as plain
 * text (never as HTML), so a link can't inject anything into the page.
 *
 * Two styles: "personal" (a love note) and "work" (for a colleague or a whole team). The style
 * also decides which edition of the planner opens.
 */
const $ = s => document.querySelector(s);
const KINDS = {
  personal: {
    to: 'you', toHint: 'My love', placeholder: 'Write something from the heart…', seal: '✿',
    floaties: ['💗', '✨', '🌸', '💌', '✿'], sign: f => (f ? `With all my love,\n${f}` : 'With all my love 💛'),
    message: 'I made this little planner just for you.\n\nA calm place for your days, your work, and all the small things you carry for everyone else, including you.\n\nIt’s completely private: everything stays on your own phone. I hope it makes your days a little lighter.',
    tagline: 'Your own planner, made just for you.\nFor your days, your work, and you.',
    perks: ['☀️ Plan your day in one calm place', '🌱 Habits that forgive a missed day', '📓 A journal only you can read', '🔒 Private: it all stays on your device'],
    hint: 'They’ll get the Personal edition: days, home, habits, journal and money.',
    open: 'index.html', button: 'Open my planner',
  },
  work: {
    to: 'the team', toHint: 'Priya, or “the team”', placeholder: 'A thank-you, or why you think they’ll like it…', seal: '✦',
    floaties: ['✨', '📅', '☕', '⭐', '✅'], sign: f => (f ? `Best wishes,\n${f}` : 'Best wishes'),
    message: 'A small thank-you for everything you do.\n\nThis is DayPlanner: a calm, private planner for the workday. Priorities, meetings, focus time and a ten-minute weekly review, all in one place.\n\nIt runs entirely on your own device, so nothing you type is sent anywhere. There’s a two-minute guide inside to get you started.',
    tagline: 'A calm, private planner for your workday.\nSet up in seconds. No account needed.',
    perks: ['📅 Your Google Calendar meetings, with one-tap Join', '📋 Priorities and tasks right next to them', '⏱️ Focus timer and a one-tap standup update', '🔒 Private: your notes never leave your device'],
    hint: 'They’ll get the Work edition: tasks, calendar, focus timer, routines, goals and a weekly review, plus a built-in guide.',
    open: 'index.html?edition=work', button: 'Open DayPlanner',
  },
};

/* ---------- link encoding (UTF-8 → base64url) ---------- */
function encodeNote(note) {
  const bytes = new TextEncoder().encode(JSON.stringify(note));
  let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeNote(s) {
  try {
    const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
    const clean = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    const k = d.k === 'work' ? 'work' : 'personal';
    return { k, t: clean(d.t, 40) || KINDS[k].to, f: clean(d.f, 40), m: clean(d.m, 900) || KINDS[k].message };
  } catch (e) { return null; }
}
const defaultNote = k => ({ k, t: KINDS[k].to, f: '', m: KINDS[k].message });

/* ---------- ambience ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
function sky(kind) {
  const stars = $('#stars');
  stars.textContent = '';
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('i');
    s.className = 'star';
    s.style.cssText = `left:${r(0, 100)}%;top:${r(0, 70)}%;--s:${r(1, 2.6)}px;--d:${r(2, 5)}s;--delay:-${r(0, 5)}s`;
    stars.append(s);
  }
  if (reduce) return;
  KINDS[kind].floaties.forEach(e => {
    for (let i = 0; i < 3; i++) {
      const f = document.createElement('span');
      f.className = 'floaty'; f.textContent = e;
      f.style.cssText = `left:${r(2, 95)}%;--s:${r(14, 26)}px;--d:${r(14, 26)}s;--delay:-${r(0, 26)}s`;
      stars.append(f);
    }
  });
}
function confetti(n = 120, x = innerWidth / 2, y = innerHeight / 2) {
  if (reduce) return;
  const fx = $('#fx'), work = document.body.classList.contains('work');
  const colors = work ? ['#7aa2e3', '#f3c98b', '#fff', '#9fd3c7', '#b9c7f0'] : ['#e48aa6', '#f3c98b', '#fff', '#b9a3f0', '#9fd3c7'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 320;
    p.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${(Math.cos(a) * v).toFixed(0)}px;--dy:${(Math.sin(a) * v - 200).toFixed(0)}px;--r:${r(-500, 500)}deg;--d:${r(1.2, 2.2)}s;width:${r(6, 11)}px;height:${r(8, 16)}px;border-radius:${Math.random() < 0.35 ? '50%' : '2px'}`;
    fx.append(p);
  }
  setTimeout(() => { fx.innerHTML = ''; }, 2600);
}
const show = id => { document.querySelectorAll('.stage').forEach(s => { s.hidden = s.id !== id; }); };
const centerOf = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
const setKind = k => { document.body.classList.toggle('work', k === 'work'); sky(k); };

/* ---------- gift maker (gift.html#make) ---------- */
function startMaker() {
  show('maker');
  let link = '';
  const kind = () => (document.querySelector('input[name="mKind"]:checked') || {}).value === 'work' ? 'work' : 'personal';
  const refresh = () => {
    const K = KINDS[kind()];
    setKind(kind());
    $('#mTo').placeholder = K.toHint;
    $('#mMsg').placeholder = K.placeholder;
    $('#mKindHint').textContent = K.hint;
    $('#mOut').hidden = true; $('#mPreview').disabled = true;
  };
  document.querySelectorAll('input[name="mKind"]').forEach(i => i.addEventListener('change', refresh));
  refresh();
  $('#mMake').addEventListener('click', () => {
    const k = kind();
    const note = { k, t: $('#mTo').value.trim() || KINDS[k].to, f: $('#mFrom').value.trim(), m: $('#mMsg').value.trim() || KINDS[k].message };
    link = location.origin + location.pathname + '#' + encodeNote(note);
    $('#mLink').value = link;
    $('#mOut').hidden = false;
    $('#mPreview').disabled = false;
  });
  $('#mCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(link); } catch (e) { $('#mLink').select(); document.execCommand('copy'); }
    $('#mCopy').textContent = 'Copied ✓';
    setTimeout(() => { $('#mCopy').textContent = 'Copy link'; }, 1800);
  });
  $('#mPreview').addEventListener('click', () => { window.open(link, '_blank', 'noopener'); });
}

/* ---------- the reveal ---------- */
function startGift(note) {
  const K = KINDS[note.k];
  setKind(note.k);
  $('#toName').textContent = note.t;
  // "Dear my love," / "Hi Finance team," (a leading "the" reads oddly in a greeting)
  $('.dear').textContent = note.k === 'work' ? `Hi ${note.t.replace(/^the\s+/i, '')},` : `Dear ${note.t},`;
  $('#seal').textContent = K.seal;
  $('#sign').textContent = K.sign(note.f);
  $('#sign').style.whiteSpace = 'pre-line';
  $('#tagline').textContent = K.tagline;
  $('#tagline').style.whiteSpace = 'pre-line';
  $('#perks').replaceChildren(...K.perks.map(p => { const li = document.createElement('li'); li.textContent = p; return li; }));
  $('#openApp').href = K.open;
  $('#openApp').textContent = K.button;
  if (note.k === 'work') document.title = 'A little something for you ✨';
  show('act1');

  const env = $('#envelope');
  env.addEventListener('click', () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    $('.tap').style.visibility = 'hidden';
    confetti(40, ...centerOf(env));
    setTimeout(() => openLetter(note), reduce ? 50 : 1500);
  }, { once: true });
}

function openLetter(note) {
  show('act2');
  const box = $('#msg');
  let delay = 0.25;
  note.m.split(/\n{2,}/).forEach(para => {
    const p = document.createElement('p');
    para.split(/(\s+)/).forEach(w => {
      if (/^\s+$/.test(w)) { p.append(document.createTextNode(w.includes('\n') ? '\n' : ' ')); return; }
      const s = document.createElement('span');
      s.className = 'word'; s.textContent = w;
      s.style.animationDelay = (reduce ? 0 : delay).toFixed(2) + 's';
      delay += 0.07;
      p.append(s);
    });
    p.style.whiteSpace = 'pre-line';
    box.append(p);
    delay += 0.35;
  });
  const done = reduce ? 100 : delay * 1000 + 300;
  setTimeout(() => { $('#sign').classList.add('show'); }, done);
  setTimeout(() => { $('#toGift').hidden = false; }, done + 700);
  $('#toGift').addEventListener('click', openBox, { once: true });
}

function openBox() {
  show('act3');
  const box = $('#box');
  box.addEventListener('click', () => {
    box.classList.add('open');
    $('#boxTap').hidden = true;
    document.body.classList.add('dawn');
    $('.rays').classList.add('on');
    confetti(170, ...centerOf(box));
    setTimeout(() => {
      box.hidden = true;
      $('#reveal').hidden = false;
      confetti(80, innerWidth / 2, innerHeight * 0.3);
      const ua = navigator.userAgent;
      $('#install').textContent = /iPhone|iPad/.test(ua) ? 'Tip: tap Share, then “Add to Home Screen” to keep it like an app.'
        : /Android/.test(ua) ? 'Tip: tap ⋮, then “Install app” to keep it like an app.' : 'Tip: open it on your phone too and add it to your home screen.';
    }, reduce ? 50 : 1100);
  }, { once: true });
}

/* ---------- start ---------- */
if (window.top !== window.self) {
  document.body.textContent = 'Please open this link directly.';
} else if (location.hash === '#make') {
  startMaker();
} else {
  startGift((location.hash.length > 1 && decodeNote(location.hash.slice(1))) || defaultNote('personal'));
}
addEventListener('hashchange', () => location.reload());

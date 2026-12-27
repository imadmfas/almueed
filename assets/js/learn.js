// «المعيد» — رحلة الطالب: الملف الدراسي، ومنهجي، والمقرر، والمفردة، والتقدم، والمراجعة.
// يفصل هذا الملف بين: المفردات الرسمية (data/syllabi)، والشروح المولَّدة (data/courses)، وسجل تعلم الطالب (المتصفح + Supabase).

let X; // سياق من app.js
const app = document.getElementById('app');
let sb, currentUser, forumReady = false;
export function initLearn(ctx) { X = ctx; ({ sb, currentUser, forumReady } = ctx); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').replace(/^(كليه|قسم)\s+/, '').replace(/\s+/g, ' ').trim().toLowerCase();
function bindSay(root = app) {
  root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { try { const u = new SpeechSynthesisUtterance(b.dataset.say); u.lang = 'en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} });
}
const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = iso => Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);

/* ---------------- الحالة ---------------- */
const KEY = 'almueed:learn';
const blank = () => ({ v: 1, profile: null, topics: {}, xp: 0, streak: { d: '', n: 0 }, last: null, exams: [], goal: 5, ach: [], updated: 0 });
let S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch { return blank(); } })();
let syncTimer = null;
function save(sync = true) {
  S.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  if (sync && forumReady) { clearTimeout(syncTimer); syncTimer = setTimeout(pushRemote, 1500); }
}
async function pushRemote() {
  try {
    const u = await currentUser(); if (!u) return;
    const { profile, ...progress } = S;
    await (await sb()).from('learning_state').upsert({ user_id: u.id, profile: profile || {}, progress, updated_at: new Date().toISOString() });
  } catch (e) { console.warn('sync', e); }
}
export async function pullRemote() {
  if (!forumReady) return false;
  // لا نحمّل مكتبة الحسابات للزائر غير المسجّل: نبحث أولًا عن جلسة محفوظة في الجهاز
  try { if (!Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k))) return false; } catch { return false; }
  try {
    const u = await currentUser(); if (!u) return;
    const { data } = await (await sb()).from('learning_state').select('profile, progress').eq('user_id', u.id).maybeSingle();
    if (!data) { if (S.profile) pushRemote(); return; }
    const remote = Object.assign(blank(), data.progress || {}, { profile: Object.keys(data.profile || {}).length ? data.profile : null });
    if ((remote.updated || 0) > (S.updated || 0)) { S = remote; save(false); return true; }
    else if ((S.updated || 0) > (remote.updated || 0)) pushRemote();
  } catch (e) { console.warn('pull', e); }
}
export const getProfile = () => S.profile;
export const St = () => S;
export const myCourseNames = async () => (await myCourses()).map(c => c.name);
export const persist = () => save();
export { quizBox, tagQs, lessonQs, noteAnswer, myCourses, shuffle, anorm };
export const giveXP = n => { award(n); save(); };
export { bindSay, toast };

function touchStreak() {
  const t = today(); if (S.streak.d === t) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = { d: t, n: S.streak.d === y ? S.streak.n + 1 : 1 };
}
function award(n) { S.xp += n; touchStreak(); checkAch(); }
const ACH = [
  ['first', 'الخطوة الأولى', 'درست أول مفردة', () => Object.keys(S.topics).length >= 1],
  ['ten', 'عشر مفردات', 'درست عشر مفردات', () => Object.values(S.topics).filter(t => t.done).length >= 10],
  ['master1', 'أول إتقان', 'أتقنت مفردة بنسبة 80٪ فأكثر', () => Object.values(S.topics).some(t => (t.best || 0) >= 80)],
  ['streak3', 'ثلاثة أيام متتالية', 'تعلمت ثلاثة أيام متتالية', () => S.streak.n >= 3],
  ['streak7', 'أسبوع كامل', 'تعلمت سبعة أيام متتالية', () => S.streak.n >= 7],
  ['xp500', '500 نقطة', 'جمعت 500 نقطة خبرة', () => S.xp >= 500],
  ['exam', 'امتحان تجريبي', 'أكملت امتحانًا تجريبيًّا', () => (S.examsDone || 0) >= 1],
];
function checkAch() { ACH.forEach(([id, , , f]) => { if (!S.ach.includes(id) && f()) { S.ach.push(id); toast(`إنجاز جديد: ${ACH.find(a => a[0] === id)[1]}`); celebrate(); } }); }
function celebrate() { if (!X?.icon || document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const d = document.createElement('div'); d.className = 'achieve'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<span class="ring2"></span><span class="medal">${X.icon('achievements', 'ic ic3')}</span>`; document.body.appendChild(d); setTimeout(() => d.remove(), 1500); }
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'), 20); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2600);
}

/* ---------------- المراجعة المتباعدة وسجل الأخطاء ---------------- */
const STEPS_SR = [1, 3, 7, 16, 35];
const addDays = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
function schedule(t, pct) {
  const i = t.sr?.i || 0;
  const ni = pct == null ? Math.max(i, 1) : pct >= 80 ? (STEPS_SR.find(x => x > i) || i * 2) : pct >= 60 ? Math.max(1, i) : 1;
  t.sr = { i: ni, due: addDays(ni) };
}
const isDue = t => t?.sr && t.sr.due <= today();
const qKey = q => q.__r ? q.__r.join(':') : null;
function tagQs(L, li, qs) { return (qs || []).map((q, qi) => Object.assign({}, q, { __r: [L.id, li, qi] })); }
function lessonQs(L) { return [...tagQs(L, -1, L.quiz), ...L.lectures.flatMap((l, li) => tagQs(L, li, l.questions))]; }
function noteAnswer(q, ok, where) {
  const k = qKey(q); if (!k) return; S.miss ||= {};
  if (ok) { if (S.miss[k] && --S.miss[k].n <= 0) delete S.miss[k]; }
  else S.miss[k] = { n: (S.miss[k]?.n || 0) + 1, d: today(), ...(where || S.miss[k]?.w ? { w: where || S.miss[k].w } : {}) };
}
async function missedQs(limit = 12) {
  const ent = Object.entries(S.miss || {}).sort((a, b) => b[1].n - a[1].n).slice(0, limit);
  const out = [];
  for (const [k] of ent) {
    const [id, li, qi] = k.split(':'); try { const L = await lesson(id); const arr = +li < 0 ? L.quiz : L.lectures[+li]?.questions; if (arr?.[+qi]) out.push(Object.assign({}, arr[+qi], { __r: [id, +li, +qi], __src: +li < 0 ? L.title : L.lectures[+li].title })); } catch {}
  }
  return out;
}

/* ---------------- البيانات ---------------- */
const idx = () => X.load('data/syllabi/index.json');
// معرّفات البرامج والمفردات ثابتة من المجمِّع؛ القديمة محفوظة أسماءً بديلة (alias للبرنامج، x للمفردة) فيُرحَّل التقدم السابق تلقائيًّا.
async function resolveProg(id) { const I = await idx(); if (I.programmes.some(p => p.id === id)) return id; return I.programmes.find(p => (p.alias || []).includes(id))?.id || id; }
function migrateTopics(P) {
  let ch = false;
  for (const c of P.courses) for (const w of c.weeks) if (w.x) {
    if (S.topics[w.x] && !S.topics[w.id]) { S.topics[w.id] = S.topics[w.x]; delete S.topics[w.x]; ch = true; }
    if (S.last?.k === w.x) { S.last.k = w.id; ch = true; }
  }
  if (ch) save();
  return P;
}
const prog = async id => migrateTopics(await X.load(`data/syllabi/${await resolveProg(id)}.json`));
const lesson = id => X.load(`data/courses/${id}.json`);
const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'];
const stageLabel = s => s ? `المرحلة ${ORD[+s - 1] || s}` : 'مرحلة غير محددة في الوثيقة';
function periodLabel(sem, system) {
  if (sem === '' || sem == null) return system === 'annual' ? 'النظام السنوي' : 'السنة كاملة';
  if (/^\d+$/.test(sem)) { const n = +sem; const rel = ((n - 1) % 2) + 1; return n > 2 ? `الفصل ${n} (${rel === 1 ? 'الأول' : 'الثاني'} من المرحلة)` : `الفصل الدراسي ${rel === 1 ? 'الأول' : 'الثاني'}`; }
  return `الفصل ${sem}`;
}
const SYS = { annual: 'سنوي', bologna: 'مسار بولونيا', semester: 'فصلي', credit: 'ساعات معتمدة' };
const TRACK = { theoretical: 'نظري', practical: 'عملي', laboratory_activity: 'عملي', practical_topic: 'عملي', lecture_topic: 'نظري', revision: 'مراجعة', examination: 'امتحان', unit: 'وحدة', teaching_unit: 'وحدة' };
const isExam = w => /exam|امتحان|preparatory|preparation week/i.test(w.t) && w.t.length < 90;

async function myCourses() {
  const p = S.profile; if (!p || !p.prog) return [];
  const rid = await resolveProg(p.prog); if (rid !== p.prog) { if (S.last?.pid === p.prog) S.last.pid = rid; p.prog = rid; save(); }
  const P = await prog(p.prog);
  return P.courses.filter(c => c.stage === p.stage && (p.period === '*' || c.semester === p.period));
}
const wkL = w => w ? `الأسبوع ${esc(w)}` : 'دون رقم أسبوع في الوثيقة';
const topicsOf = c => c.weeks.filter(w => !isExam(w));
function courseProgress(c) {
  const ts = topicsOf(c); const done = ts.filter(w => S.topics[w.id]?.done).length;
  return { done, total: ts.length, pct: ts.length ? Math.round(done * 100 / ts.length) : 0 };
}
const ring = (pct, size = 54) => `<span class="ring" style="--p:${pct};width:${size}px;height:${size}px"><b>${pct}٪</b></span>`;
const bar = pct => `<div class="pbar"><span style="width:${pct}%"></span></div>`;
const labelOfficial = `<span class="src official">رسمي — من وثيقة الجامعة</span>`;
const labelGen = `<span class="src gen">شرح تعليمي من إعداد المعيد — غير رسمي</span>`;

/* ---------------- الإعداد الأول (الملف الدراسي) ---------------- */
const STEPS = ['university', 'college', 'department', 'year', 'stage', 'period'];
const STEP_TITLE = { university: 'اختر جامعتك', college: 'اختر كليتك أو معهدك', department: 'اختر قسمك أو تخصصك', year: 'اختر العام الدراسي للمنهج', stage: 'اختر مرحلتك', period: 'اختر الفصل أو المدة الدراسية' };
let draft = null;

async function options(step) {
  const I = await idx(); const D = await X.load('data/directory.json');
  const progs = I.programmes;
  const d = draft;
  if (step === 'university') {
    const ver = new Set(progs.map(p => norm(p.university)));
    // مؤسسات وثّق المجمِّع مناهجها وغابت عن دليل القبول: تُعرض كي يصل إليها طلبتها
    const inD = new Set(D.universities.map(u => norm(u.name)));
    const extra = [...new Map(progs.filter(p => !inD.has(norm(p.university))).map(p => [norm(p.university), { v: p.university, sub: '', ok: true }])).values()];
    return [...D.universities.map(u => ({ v: u.name, sub: [u.kind, u.gov].filter(Boolean).join(' · '), ok: ver.has(norm(u.name)) })), ...extra]
      .sort((a, b) => (b.ok - a.ok) || a.v.localeCompare(b.v, 'ar'));
  }
  const inUni = progs.filter(p => norm(p.university) === norm(d.university));
  if (step === 'college') {
    const u = D.universities.find(x => x.name === d.university);
    const out = new Map();
    inUni.forEach(p => out.set(norm(p.college), { v: p.college, ok: true }));
    (u?.colleges || []).forEach(c => { if (!out.has(norm(c.name))) out.set(norm(c.name), { v: c.name, ok: false }); });
    return [...out.values()].sort((a, b) => (b.ok - a.ok) || a.v.localeCompare(b.v, 'ar'));
  }
  const inCol = inUni.filter(p => norm(p.college) === norm(d.college));
  if (step === 'department') {
    const u = D.universities.find(x => x.name === d.university);
    const c = u?.colleges.find(x => norm(x.name) === norm(d.college));
    const out = new Map();
    inCol.forEach(p => out.set(norm(p.dir || p.department), { v: p.dir || p.department, val: p.department, sub: p.dir ? `اسمه في وثيقة المنهج: ${p.department}` : '', ok: true }));
    (c?.departments || []).forEach(n => { if (!out.has(norm(n))) out.set(norm(n), { v: n, ok: false }); });
    return [...out.values()].sort((a, b) => (b.ok - a.ok) || a.v.localeCompare(b.v, 'ar'));
  }
  const inDep = inCol.filter(p => norm(p.department) === norm(d.department));
  if (step === 'year') return inDep.map(p => ({ v: p.year, val: p.id, sub: `${p.courses} مقررًا موثقًا`, ok: true })).sort((a, b) => b.v.localeCompare(a.v));
  const P = inDep.find(p => p.id === d.prog);
  if (step === 'stage') {
    if (!P) return [1, 2, 3, 4, 5, 6].map(n => ({ v: stageLabel(String(n)), val: String(n), ok: false }));
    const st = [...new Set(P.periods.map(x => x.stage))];
    return st.map(s => ({ v: stageLabel(s), val: s, sub: `${P.periods.filter(x => x.stage === s).reduce((n, x) => n + x.courses, 0)} مقررًا موثقًا`, ok: true }));
  }
  if (step === 'period') {
    if (!P) return [['1', 'الفصل الدراسي الأول'], ['2', 'الفصل الدراسي الثاني'], ['', 'النظام السنوي']].map(([val, v]) => ({ v, val, ok: false }));
    const ps = P.periods.filter(x => x.stage === d.stage);
    const out = ps.map(x => ({ v: periodLabel(x.semester, P.systems[0]), val: x.semester, sub: `${x.courses} مقررًا موثقًا`, ok: true }));
    if (ps.length > 1) out.push({ v: 'كل مقررات المرحلة', val: '*', sub: 'الفصول جميعًا', ok: true });
    return out;
  }
  return [];
}
const nextStep = step => STEPS[STEPS.indexOf(step) + 1] || null;
async function enterStep(step) {
  if (step === 'year') {
    const ys = await options('year');
    if (ys.length === 1) { draft.prog = ys[0].val; draft.year = ys[0].v; return 'stage'; }
    if (!ys.length) { draft.prog = ''; draft.year = ''; return 'stage'; }
  }
  return step;
}

export async function onboardView(params) {
  if (!draft || params.get('reset') === '1') draft = { step: 'university' };
  let step = draft.step;
  const opts = await options(step);
  const i = STEPS.indexOf(step), total = STEPS.length;
  const verCount = opts.filter(o => o.ok).length;
  X.view(`${X.pagenav(S.profile ? '#/me' : '', S.profile ? 'منهجي' : '')}<section class="onboard">
    <div class="ob-head"><div><h1>${STEP_TITLE[step]}</h1><p class="meta">تخصيص تجربتك الجامعية · الخطوة ${i + 1} من ${total}</p></div>
      ${S.profile ? `<a class="btn ghost small" href="#/me">إلغاء</a>` : ''}</div>
    ${bar(Math.round((i + 1) * 100 / total))}
    ${draftSummary()}
    ${opts.length > 8 ? `<input id="obq" class="obq" type="search" placeholder="ابحث في القائمة…" autocomplete="off">` : ''}
    ${verCount ? `<p class="meta">✓ تعني أن لدينا مفردات رسمية موثقة لهذا الخيار.</p>` : ''}
    <div class="ob-list" id="obl">${opts.map((o, k) => `<button type="button" class="ob-opt${o.ok ? ' ok' : ''}" data-k="${k}"><span>${esc(o.v)}${o.ok ? ' <b class="tick">✓</b>' : ''}</span>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`).join('') || `<div class="empty">لا توجد خيارات مسجلة هنا بعد.</div>`}</div>
    ${['college', 'department'].includes(step) ? `<form class="ob-free" id="obf"><input name="x" placeholder="غير موجود في القائمة؟ اكتب الاسم" required maxlength="150"><button class="btn small">متابعة</button></form>` : ''}
    <div class="ob-nav">${i > 0 ? `<button class="btn ghost" id="obBack" type="button">→ السابق</button>` : '<span></span>'}</div>
  </section>`, 'me', 'ملفي الدراسي');
  const pick = async o => {
    const val = o.val ?? o.v;
    if (step === 'university') Object.assign(draft, { university: o.v, college: '', department: '', prog: '', year: '' });
    if (step === 'college') Object.assign(draft, { college: o.v, department: '', prog: '' });
    if (step === 'department') Object.assign(draft, { department: val, prog: '' });
    if (step === 'year') Object.assign(draft, { prog: val, year: o.v });
    if (step === 'stage') draft.stage = val;
    if (step === 'period') { draft.period = val; return finish(); }
    let n = nextStep(step); n = await enterStep(n);
    draft.hist = [...(draft.hist || []), step]; draft.step = n; onboardView(new URLSearchParams());
  };
  app.querySelectorAll('.ob-opt').forEach(b => b.onclick = () => pick(opts[+b.dataset.k]));
  const q = document.getElementById('obq');
  if (q) q.oninput = () => { const n = norm(q.value); app.querySelectorAll('.ob-opt').forEach(b => b.hidden = n && !norm(b.textContent).includes(n)); };
  const f = document.getElementById('obf'); if (f) f.onsubmit = e => { e.preventDefault(); pick({ v: f.x.value.trim(), ok: false }); };
  const back = document.getElementById('obBack');
  if (back) back.onclick = () => { draft.step = (draft.hist || []).pop() || 'university'; onboardView(new URLSearchParams()); };
}
function draftSummary() {
  const parts = [draft.university, draft.college, draft.department, draft.year, draft.stage && stageLabel(draft.stage)].filter(Boolean);
  return parts.length ? `<div class="crumbs ob-crumbs">${parts.map(esc).join(' › ')}</div>` : '';
}
async function finish() {
  const I = await idx();
  const P = I.programmes.find(p => p.id === draft.prog);
  S.profile = { university: draft.university, college: draft.college, department: draft.department, prog: draft.prog || '', year: draft.year || '', stage: draft.stage, period: draft.period, system: P?.systems?.[0] || '', at: today() };
  if (!S.life) S.life = 'undergrad';
  save(); draft = null;
  location.hash = '#/me';
}

/* ---------------- لوحتي (منهجي) ---------------- */
export async function dashboardView() {
  const p = S.profile;
  if (!p) { location.hash = S.life && !['undergrad', 'final'].includes(S.life) ? '#/hub' : S.life ? '#/start' : '#/life'; return; }
  const cs = await myCourses();
  const I = await idx(); const P = I.programmes.find(x => x.id === p.prog);
  const G0 = cs.map(courseProgress), gd = G0.reduce((n, g) => n + g.done, 0), gt = G0.reduce((n, g) => n + g.total, 0), gp = gt ? Math.round(gd * 100 / gt) : 0, lv = X.level(S.xp);
  const stk = S.streak.d === today() || daysAgo(S.streak.d || '2000-01-01') <= 1 ? S.streak.n : 0;
  const head = `${X.pagenav('', '')}<section class="dash-head">
    <div class="dh-t"><p class="meta">منهجي</p><h1>${esc(p.department)}</h1>
    <p>${esc(p.university)}، ${esc(p.college)}<br>${stageLabel(p.stage)}، ${p.period === '*' ? 'كل فصول المرحلة' : periodLabel(p.period, p.system)}${p.year ? `<br><small>منهج <bdi class="ltr">${esc(p.year)}</bdi>${p.system ? `، ${SYS[p.system] || esc(p.system)}` : ''}</small>` : ''}</p>
    <div class="dh-a"><a class="btn ghost small" href="#/start?reset=1">غيّر القسم أو المرحلة</a></div></div>
    <div class="f-art">${X.malwiya(gt ? gp : null)}${gt ? `<b>${gp}٪</b>` : ''}</div>
    <div class="dash-stats"><div><b>${nf(lv.n)}</b><small>المستوى</small></div><div><b>${nf(S.xp)}</b><small>نقطة خبرة</small></div><div><b>${nf(stk)}</b><small>أيام متتالية</small></div><div><b>${nf(S.ach.length)}</b><small>من ${ACH.length} إنجازات</small></div></div>
  </section>
  <nav class="hscroll" aria-label="روابط منهجي"><a href="#/plan">${X.icon('organizer')}منظِّمي</a><a href="#/progress">${X.icon('progress')}تقدمي</a>${S.life === 'final' ? `<a href="#/project">${X.icon('research')}بحث التخرج</a>` : ''}<a href="#/life">${X.icon('life')}مرحلتي</a>${cs.some(c => c.lessons) && 'serviceWorker' in navigator ? `<button type="button" id="offl">${X.icon('library')}احفظ الشروح للعمل دون اتصال</button>` : ''}</nav>`;

  if (!p.prog || !cs.length) {
    X.view(`${head}${coverageGap(p, P)}`, 'me', 'منهجي');
    bindRequest(); return;
  }
  const last = S.last && cs.find(c => c.oid === S.last.oid);
  const lastW = last && last.weeks.find(w => w.id === S.last.k);
  const plan = cs.map(c => ({ c, w: topicsOf(c).find(w => !S.topics[w.id]?.done) })).filter(x => x.w);
  const weekDone = Object.values(S.topics).filter(t => t.done && daysAgo(t.done) < 7).length;
  const weak = []; const revise = [];
  cs.forEach(c => topicsOf(c).forEach(w => {
    const t = S.topics[w.id]; if (!t) return;
    if (t.att && (t.best || 0) < 60) weak.push({ c, w, t });
    else if (t.done && !t.sr) { schedule(t, t.best ?? null); }
    if (isDue(t)) revise.push({ c, w, t });
  }));
  const exams = (S.exams || []).filter(e => daysAgo(e.date) <= 0).sort((a, b) => a.date.localeCompare(b.date));
  const tHref = (c, w) => `#/my/t/${p.prog}/${c.oid}/${w.id}`;
  const lessonsN = cs.filter(c => c.lessons).length;
  const missN = Object.keys(S.miss || {}).length;
  const todayDone = Object.values(S.topics).filter(t => t.done === today() || t.last === today()).length;
  const nextT = plan[0];

  X.view(`${head}
  ${lastW ? `<a class="continue" href="${tHref(last, lastW)}"><small>أكمل من حيث توقفت</small><b>${esc(lastW.t.slice(0, 90))}</b><span>${esc(last.name)} · ${wkL(lastW.w)}</span></a>` : ''}
  <section class="today"><h2>اليوم</h2>
    <div class="today-grid t3">
      ${nextT ? `<a class="tcard new" href="${tHref(nextT.c, nextT.w)}"><small>المفردة التالية في ${esc(nextT.c.name)}</small><b dir="auto">${esc(nextT.w.t.slice(0, 90))}</b></a>` : ''}
      <a class="tcard num${revise.length ? '' : ' off'}" href="${revise[0] ? tHref(revise[0].c, revise[0].w) : '#/me'}"><b>${nf(revise.length)}</b><small>${revise.length ? 'مراجعات حان وقتها' : 'لا مراجعات مستحقة'}</small></a>
      <a class="tcard num${missN ? '' : ' off'}" href="#/review"><b>${nf(missN)}</b><small>${missN ? 'أسئلة أخطأت فيها' : 'لا أخطاء مسجلة'}</small></a>
    </div>
    ${(() => { const d = new Date().getDay(); const lec = (S.org?.tt || []).filter(x => +x.d === d).sort((a, b) => a.h.localeCompare(b.h)); const tk = (S.org?.tasks || []).filter(t => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).slice(0, 4);
      if (!lec.length && !tk.length) return `<p class="tnote">${S.org?.tt?.length ? 'لا محاضرات ولا مهام اليوم.' : 'أضف جدول محاضراتك وواجباتك من <a href="#/plan">منظِّمي</a>، فتظهر هنا كل يوم.'}</p>`; return `<div class="today-grid two"><div class="panel"><h3>محاضرات اليوم</h3>${lec.length ? `<ul class="mini">${lec.map(x => `<li><b><bdi>${esc(x.h)}</bdi> ${esc(x.c)}</b><small>${esc(x.r || '')}</small></li>`).join('')}</ul>` : `<p class="meta">${S.org?.tt?.length ? 'لا محاضرات اليوم.' : 'أضف جدولك من <a href="#/plan">منظِّمي</a>.'}</p>`}</div>
      <div class="panel"><h3>واجبات ومهام</h3>${tk.length ? `<ul class="mini">${tk.map(t => `<li><b>${esc(t.t)}</b><small>${t.due ? (t.due < today() ? 'متأخرة · ' : '') + esc(t.due) : 'دون موعد'}${t.c ? ' · ' + esc(t.c) : ''}</small></li>`).join('')}</ul>` : '<p class="meta">لا مهام قائمة. <a href="#/plan">أضف مهمة</a>.</p>'}</div></div>`; })()}
  </section>
  <section class="section"><div class="section-head"><h2>مقرراتي</h2><span class="meta">${cs.length} مقررات رسمية، ${lessonsN} منها مشروح</span></div>
  <div class="grid cgrid">${cs.map(c => { const g = courseProgress(c); return `<a class="card ccard" href="#/my/c/${p.prog}/${c.oid}">${ring(g.pct, 58)}<div><h3>${esc(c.name)}</h3><p class="meta">${c.nameEn ? `<bdi class="ltr">${esc(c.nameEn)}</bdi><br>` : ''}${g.done} من ${g.total} مفردة${c.lessons ? '' : ' <span class="pill muted">مفردات بلا شرح</span>'}</p></div></a>`; }).join('')}</div></section>

  <div class="dash-grid">
  <section class="panel"><h2 class="hic" data-hicon="paths">خطتي لهذا الأسبوع</h2>
    <p class="meta">هدفك ${S.goal} مفردات في الأسبوع، أنجزت منها ${weekDone}.</p>${bar(Math.min(100, Math.round(weekDone * 100 / S.goal)))}
    <ol class="plan">${plan.slice(0, 6).map(({ c, w }) => `<li><a href="${tHref(c, w)}"><b>${esc(c.name)}</b><span>${wkL(w.w)}: ${esc(w.t.slice(0, 80))}</span></a></li>`).join('') || '<li>أنهيت كل المفردات المتاحة. أحسنت!</li>'}</ol>
    <label class="goal">هدفي الأسبوعي: <select id="goal">${[3, 5, 7, 10, 15].map(n => `<option ${n === S.goal ? 'selected' : ''}>${n}</option>`).join('')}</select> مفردات</label>
  </section>
  <section class="panel"><h2 class="hic" data-hicon="revision">مفردات تحتاج تقوية</h2>
    ${weak.length ? `<ul class="mini">${weak.slice(0, 6).map(({ c, w, t }) => `<li><a href="${tHref(c, w)}">${esc(w.t.slice(0, 70))}</a><small>${esc(c.name)} · أفضل نتيجة ${t.best}٪</small></li>`).join('')}</ul>` : '<p class="meta">ستظهر هنا المفردات التي تقل نتيجتك فيها عن 60٪.</p>'}
    <h2>المراجعة الذكية (المستحقة اليوم)</h2>
    ${revise.length ? `<ul class="mini">${revise.slice(0, 6).map(({ c, w, t }) => `<li><a href="${tHref(c, w)}">${esc(w.t.slice(0, 70))}</a><small>${esc(c.name)} · ${t.best != null ? `أفضل نتيجة ${t.best}٪` : 'درستها دون اختبار'} · الفاصل ${t.sr.i} يوم</small></li>`).join('')}</ul>` : '<p class="meta">تظهر هنا المفردات التي حان موعد مراجعتها.</p>'}
  </section>
  <section class="panel"><h2 class="hic" data-hicon="exam">امتحاناتي القادمة</h2>
    ${exams.length ? `<ul class="mini">${exams.map((e, k) => `<li><b>${esc(e.course)}</b><small>${esc(e.date)} · بعد ${-daysAgo(e.date)} يومًا</small> <button class="linkbtn" data-delx="${esc(e.date + e.course)}">حذف</button></li>`).join('')}</ul>` : '<p class="meta">أضف مواعيد امتحاناتك لتراها هنا.</p>'}
    <form id="exf" class="exf"><select name="c" aria-label="المقرر">${cs.map(c => `<option>${esc(c.name)}</option>`).join('')}</select><input name="d" type="date" required min="${today()}" aria-label="موعد الامتحان"><button class="btn small">إضافة</button></form>
  </section>
  </div>
  ${P && P.courses > cs.length ? `<p class="meta">لقسمك في قاعدة المناهج ${P.courses} مقررًا موثقًا في مراحل أخرى؛ غيّر المرحلة أو الفصل من «تغيير ملفي الدراسي».</p>` : ''}`, 'me', 'منهجي');

  const ob = document.getElementById('offl');
  if (ob) ob.onclick = async () => { ob.disabled = true; ob.textContent = 'جارٍ الحفظ…'; const ids = [...new Set(cs.flatMap(c => (c.lessons || []).map(l => l.id)))]; let ok = 0; for (const id of ids) { try { await lesson(id); ok++; } catch {} } try { await X.load('data/glossary.json'); } catch {} ob.textContent = `حُفظت ${ok} من ${ids.length} شروح على هذا الجهاز`; };
  document.getElementById('goal').onchange = e => { S.goal = +e.target.value; save(); dashboardView(); };
  document.getElementById('exf').onsubmit = e => { e.preventDefault(); const f = e.target; S.exams.push({ course: f.c.value, date: f.d.value }); save(); dashboardView(); };
  app.querySelectorAll('[data-delx]').forEach(b => b.onclick = () => { S.exams = S.exams.filter(e => e.date + e.course !== b.dataset.delx); save(); dashboardView(); });
}

function coverageGap(p, P) {
  const reason = !p.prog
    ? `لم تصل قاعدة المناهج الوطنية بعد إلى مفردات رسمية موثقة لقسم «${esc(p.department)}» في ${esc(p.university)}.`
    : `في قاعدة المناهج مفردات موثقة لقسمك، لكن ليس فيها بعدُ مقررات لـ${stageLabel(p.stage)} في ${periodLabel(p.period, p.system)}.`;
  const avail = P ? `<p>المتوفر لقسمك الآن: ${P.periods.map(x => `${stageLabel(x.stage)} — ${periodLabel(x.semester, P.systems[0])} (${x.courses})`).join('، ')}.</p>` : '';
  return `<section class="panel gap"><h2 class="hic" data-hicon="quality">تغطية منهجك</h2><p>${reason} لن نعرض لك مفردات غير موثقة على أنها منهجك.</p>${avail}
    <h3>اطلب منهجك</h3><p class="meta">يصل طلبك إلى فريق جمع المناهج. إذا كنت مسجل الدخول نُشعرك عند توفره.</p>
    ${requestForm(p)}</section>
  <section class="section"><h2>ما يمكنك فعله الآن</h2><p class="meta">موارد عامة غير مرتبطة بمنهج قسمك تحديدًا:</p>
  <div class="grid">
    <a class="card" href="#/common"><h3>المواد المشتركة والشروح الهندسية</h3><p>شروح وبنوك أسئلة لمقررات تشترك فيها أقسام كثيرة.</p></a>
    <a class="card" href="#/glossary"><h3>ترجمان المصطلحات</h3><p>المصطلح الأجنبي ونطقه ومعناه.</p></a>
    <a class="card" href="#/national"><h3>الامتحان الوطني للكفاءة</h3><p>الحاسوب والعربية والإنكليزية.</p></a>
    <a class="card" href="#/forum"><h3>المنتدى</h3><p>اسأل زملاءك وأساتذتك.</p></a>
  </div></section>`;
}
function requestForm(p, course = '') {
  return `<form class="reqf" id="reqf"><input type="hidden" name="course" value="${esc(course)}">
    <textarea name="note" maxlength="1000" placeholder="أي معلومة تساعدنا: رابط موقع القسم، أو اسم المقرر، أو أرسل ملف المفردات من صفحة «أرسل مفردات»"></textarea>
    <label class="chk"><input type="checkbox" name="notify" checked> أشعرني عند توفره (يتطلب تسجيل الدخول)</label>
    <button class="btn small">أرسل الطلب</button><span class="meta" id="reqmsg"></span></form>`;
}
function bindRequest() {
  const f = document.getElementById('reqf'); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault(); const m = document.getElementById('reqmsg'); const p = S.profile || {};
    if (!forumReady) { m.textContent = 'الخدمة غير متصلة الآن.'; return; }
    m.textContent = 'جارٍ الإرسال…';
    const u = await currentUser().catch(() => null);
    const row = { university: p.university || '—', college: p.college || null, department: p.department || null, stage: p.stage || null, period: p.period || null, course: f.course.value || null, note: f.note.value.trim() || null, notify: !!(f.notify.checked && u) };
    if (u) row.user_id = u.id;
    const { error } = await (await sb()).from('curriculum_requests').insert(row);
    m.textContent = error ? 'تعذر الإرسال، حاول لاحقًا.' : (f.notify.checked && !u ? 'وصل طلبك. سجّل الدخول من المنتدى إن أردت الإشعار.' : 'وصل طلبك، شكرًا لك.');
    if (!error) f.querySelector('button').disabled = true;
  };
}

/* ---------------- بيئة المقرر ---------------- */
async function findCourse(pid, oid) { const P = await prog(pid); return { P, c: P.courses.find(c => c.oid === oid) }; }
export async function courseEnv(pid, oid, tab = 'topics') {
  const { P, c } = await findCourse(pid, oid); if (!c) return X.notFound();
  const g = courseProgress(c);
  const byWeek = new Map(); c.weeks.forEach(w => { const k = w.w || '—'; if (!byWeek.has(k)) byWeek.set(k, []); byWeek.get(k).push(w); });
  const tabs = [['topics', 'المفردات والتعلم'], ['info', 'عن المقرر'], ['terms', 'مصطلحات المقرر'], ...(c.lessons ? [['exam', 'امتحان تجريبي']] : []), ['forum', 'اسأل عن المقرر']];
  X.view(`${X.pagenav('#/me', 'منهجي')}
  <section class="course-head">${ring(g.pct, 72)}<div><p class="meta">${esc(P.university)} · ${esc(P.department)} · ${stageLabel(c.stage)} · ${periodLabel(c.semester, c.system)}</p>
  <h1>${esc(c.name)}</h1>${c.nameEn ? `<p class="meta"><bdi class="ltr">${esc(c.nameEn)}</bdi>${c.code ? ` · <bdi class="ltr">${esc(c.code)}</bdi>` : ''}</p>` : ''}
  <p>${g.done} من ${g.total} مفردة · ${c.lessons ? 'له شرح من إعداد المعيد' : c.noex ? 'مفردات رسمية فقط، ولا يقدّم المعيد شرحًا لهذا المقرر' : 'مفردات رسمية فقط، والشرح لم يُكتب بعد'}</p><div class="dlbar" id="cdl"></div></div></section>
  <div class="tabs">${tabs.map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div><div id="cb"></div>`, 'me', c.name);
  const body = document.getElementById('cb');
  X.bindDownload(document.getElementById('cdl'), { build: () => X.courseHtml(P, c), name: `${c.name} - ${P.department}`, offline: () => [`data/syllabi/${P.id}.json`, ...(c.lessons || []).map(l => `data/courses/${l.id}.json`), 'data/glossary.json'] });
  const show = async k => {
    app.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    history.replaceState(null, '', `#/my/c/${pid}/${oid}/${k}`);
    if (k === 'topics') {
      body.innerHTML = `${labelOfficial}<div class="weeks2">${[...byWeek.entries()].map(([wk, ws]) => `<div class="wk"><div class="wk-n">الأسبوع<b>${esc(wk)}</b></div><div class="wk-items">${ws.map(w => {
        const t = S.topics[w.id]; const st = isExam(w) ? 'exam' : t?.done ? ((t.best ?? 100) >= 80 ? 'mastered' : 'done') : t ? 'seen' : '';
        return isExam(w) ? `<div class="tp exam"><span class="dot"></span><span>${esc(w.t)}</span></div>`
          : `<a class="tp ${st}" href="#/my/t/${pid}/${oid}/${w.id}"><span class="dot"></span><span dir="auto">${esc(w.t)}</span>${TRACK[w.k] ? `<em>${TRACK[w.k]}</em>` : ''}${w.L ? `<i class="hasx" role="img" aria-label="له شرح" title="له شرح">${X.icon('curriculum', 'ic')}</i>` : ''}</a>`;
      }).join('')}</div></div>`).join('')}</div>
      ${!c.lessons && !c.noex ? `<section class="panel gap"><h3>اطلب شرح هذا المقرر</h3>${requestForm(S.profile, c.name)}</section>` : ''}`;
      bindRequest();
    }
    if (k === 'info') body.innerHTML = `<div class="panel">${labelOfficial}<ul class="facts">
      <li><b>الجامعة:</b> ${esc(P.university)}</li><li><b>الكلية:</b> ${esc(P.college)}</li><li><b>القسم:</b> ${esc(P.department)}</li>
      <li><b>العام الدراسي للوثيقة:</b> <bdi class="ltr">${esc(P.year)}</bdi></li><li><b>المرحلة والفصل:</b> ${stageLabel(c.stage)} — ${periodLabel(c.semester, c.system)}</li>
      ${c.system ? `<li><b>النظام الدراسي:</b> ${SYS[c.system] || esc(c.system)}</li>` : ''}${c.code ? `<li><b>رمز المقرر:</b> <bdi class="ltr">${esc(c.code)}</bdi></li>` : ''}
      <li><b>عدد المفردات الموثقة:</b> ${c.weeks.length}</li>
      ${c.source ? `<li><b>المصدر:</b> <a href="${esc(c.source)}" target="_blank" rel="noopener">الوثيقة الرسمية${c.page ? ` (ص ${esc(c.page)})` : ''}</a></li>` : ''}
      <li><b>المعرف الثابت للمقرر:</b> <bdi class="ltr meta">${esc(c.oid)}</bdi></li></ul>
      ${c.lessons ? `<p>${labelGen} الشروح المرتبطة: ${c.lessons.map(l => `<a href="#/course/${l.id}/lectures">${esc(l.title)}</a>`).join('، ')}</p>` : ''}</div>`;
    if (k === 'terms') {
      const G = await X.load('data/glossary.json'); const txt = c.weeks.map(w => w.t).join(' ').toLowerCase();
      const hits = G.terms.filter(t => { const en = t.en.replace(/\s*\(.*\)/, '').toLowerCase(); return en.length > 2 && txt.includes(en); });
      body.innerHTML = `<input id="tq" class="obq" type="search" placeholder="ابحث في الترجمان عن أي مصطلح…"><div id="tr">${hits.length ? `<p class="meta">مصطلحات وردت في مفردات المقرر:</p><div class="grid">${hits.map(X.termCard).join('')}</div>` : '<p class="meta">لم نجد في الترجمان مصطلحات مطابقة لمفردات هذا المقرر بعد؛ ابحث بالأعلى.</p>'}</div>`;
      const q = document.getElementById('tq');
      q.oninput = () => { const n = q.value.trim().toLowerCase(); if (!n) return; const r = G.terms.filter(t => (t.en + ' ' + t.ar).toLowerCase().includes(n)).slice(0, 24); document.getElementById('tr').innerHTML = `<div class="grid">${r.map(X.termCard).join('') || '<p class="meta">لا نتائج.</p>'}</div>`; bindSay(); };
      bindSay();
    }
    if (k === 'exam') return examView(body, P, c);
    if (k === 'forum') X.renderForum(body, { course: 'general', courseTitle: c.name, embedded: true });
  };
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => show(b.dataset.tab));
  show(tabs.some(t => t[0] === tab) ? tab : 'topics');
}

// تنبيه المحتوى الحساس (الطب والقانون والعلوم الإسلامية) قبل اعتماده من مختص
const SENS = { medicine: 'طبي أو صيدلاني', law: 'قانوني', islamic: 'شرعي' };
export const sensWarn = f => `<div class="sens-warn" role="note"><b>شرح ${SENS[f] || ''} لم يراجعه مختص بعد.</b> كتبه المعيد على المفردات الرسمية للدراسة والمراجعة، ولا يُعتمد عليه في التشخيص أو العلاج أو الفتوى أو الرأي القانوني؛ المرجع أستاذ المقرر والمصادر المقررة.</div>`;

/* ---------------- الاختبار التفاعلي ---------------- */
function quizBox(el, qs, onDone, { title = '', onAnswer = noteAnswer } = {}) {
  let answered = 0, right = 0; const wrong = [];
  const iso = s => esc(s);
  el.innerHTML = `${title ? `<h3>${title}</h3>` : ''}${qs.map((q, i) => `<div class="q" data-i="${i}"><b>${i + 1}. ${iso(q.q)}</b><div class="opts">${q.options.map((o, j) => `<button type="button" class="opt" data-j="${j}"><bdi>${iso(o)}</bdi></button>`).join('')}</div><div class="why" hidden></div></div>`).join('')}<div class="score" hidden></div>`;
  el.querySelectorAll('.q').forEach(box => {
    const q = qs[box.dataset.i];
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (box.dataset.done) return; box.dataset.done = 1; answered++;
      const ok = +b.dataset.j === q.answer; if (ok) right++; else wrong.push(q);
      try { onAnswer && onAnswer(q, ok); save(); } catch {}
      b.classList.add(ok ? 'right' : 'wrong', 'chosen'); box.querySelectorAll('.opt')[q.answer].classList.add('right');
      const w = box.querySelector('.why'); w.hidden = false; w.innerHTML = `<b>${ok ? 'إجابة صحيحة.' : 'لم تُصب هذه المرة.'}</b> ${iso(q.why)}`;
      if (answered === qs.length) {
        const pct = Math.round(right * 100 / qs.length); const s = el.querySelector('.score'); s.hidden = false;
        s.innerHTML = `نتيجتك ${right} من ${qs.length} (${pct}٪). ${pct >= 80 ? 'إتقان ممتاز.' : pct >= 60 ? 'جيد، راجع ما أخطأت فيه.' : 'تحتاج إلى مراجعة الشرح ثم المحاولة مرة أخرى.'}${wrong.length ? ' سجّلنا أسئلتك الخاطئة لتعود إليها في «مراجعة أخطائي».' : ''}`;
        onDone && onDone(pct, right, wrong);
      }
    });
  });
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let examTimer = null;
async function examView(body, P, c) {
  clearInterval(examTimer);
  const Ls = await Promise.all(c.lessons.map(l => lesson(l.id)));
  const pool = Ls.flatMap(lessonQs);
  const studied = new Set(topicsOf(c).filter(w => S.topics[w.id]?.done && w.L).map(w => w.L.join(':')));
  const log = (S.examLog || []).filter(e => e.oid === c.oid).slice(-5);
  body.innerHTML = `<div class="panel">${labelGen}<h2>امتحان تجريبي</h2><p class="meta">أسئلة تدريبية مختارة من بنك أسئلة شروح المعيد لهذا المقرر (${pool.length} سؤالًا). هذا امتحان تدريبي من إعداد المعيد، وليس امتحانًا رسميًّا من الجامعة.</p>
    <form id="exc" class="exc">
      <label>عدد الأسئلة <select name="n">${[10, 15, 25, 40].filter((n, i) => i === 0 || n <= pool.length).map(n => `<option ${n === 15 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>المدة <select name="m"><option value="0">دون توقيت</option><option value="15">15 دقيقة</option><option value="30" selected>30 دقيقة</option><option value="60">60 دقيقة</option></select></label>
      <label>التغطية <select name="cov"><option value="all">كل المقرر</option>${studied.size ? '<option value="studied">ما درسته فقط</option>' : ''}<option value="miss">أخطائي في هذا المقرر</option></select></label>
      <button class="btn small">ابدأ الامتحان</button></form>
    ${log.length ? `<p class="meta">آخر نتائجك: ${log.map(e => `${e.pct}٪ (${e.d})`).join('، ')}</p>` : ''}
    <div id="exbar" class="exbar" hidden></div><div id="ex"></div></div>`;
  document.getElementById('exc').onsubmit = e => {
    e.preventDefault(); const f = e.target; const n = +f.n.value, m = +f.m.value, cov = f.cov.value;
    let src = pool;
    if (cov === 'studied') src = pool.filter(q => q.__r[1] < 0 || studied.has(`${q.__r[0]}:${q.__r[1]}`));
    if (cov === 'miss') src = pool.filter(q => S.miss?.[qKey(q)]);
    if (!src.length) { document.getElementById('ex').innerHTML = '<p class="meta">لا أسئلة في هذه التغطية بعد.</p>'; return; }
    const qs = shuffle(src).slice(0, n); f.hidden = true;
    const ex = document.getElementById('ex'), bar = document.getElementById('exbar');
    let finished = false;
    const done = (pct, right, wrong) => {
      if (finished) return; finished = true; clearInterval(examTimer); bar.hidden = true;
      S.examsDone = (S.examsDone || 0) + 1; award(10 + Math.round(pct / 5)); (S.examLog ||= []).push({ oid: c.oid, pct, d: today(), n: qs.length }); save();
      ex.insertAdjacentHTML('beforeend', `${wrong.length ? `<h3>مراجعة الأسئلة الخاطئة (${wrong.length})</h3><ol class="review">${wrong.map(q => `<li><b>${esc(q.q)}</b><br>الصواب: <bdi>${esc(q.options[q.answer])}</bdi><br><span class="meta">${esc(q.why)}</span></li>`).join('')}</ol>` : ''}<button class="btn small" id="again">امتحان جديد</button>`);
      document.getElementById('again').onclick = () => examView(body, P, c);
    };
    quizBox(ex, qs, done);
    if (m) {
      const end = Date.now() + m * 60000; bar.hidden = false;
      const tick = () => { const left = Math.max(0, end - Date.now()); bar.textContent = `الوقت المتبقي ${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')} · ${qs.length} سؤالًا`;
        if (!left) { clearInterval(examTimer); ex.querySelectorAll('.q:not([data-done])').forEach(b => { b.dataset.done = 1; b.classList.add('unanswered'); });
          const answered = ex.querySelectorAll('.opt.right, .opt.wrong').length; const right = [...ex.querySelectorAll('.q')].filter(b => b.querySelector('.opt.right.chosen')).length;
          const sc = ex.querySelector('.score'); sc.hidden = false; sc.textContent = 'انتهى الوقت. الأسئلة التي لم تُجب عنها تُحسب خاطئة.';
          const wrongQs = qs.filter((q, i) => { const b = ex.querySelectorAll('.q')[i]; return !b.querySelector('.opt.chosen.right'); });
          done(Math.round((qs.length - wrongQs.length) * 100 / qs.length), qs.length - wrongQs.length, wrongQs); } };
      tick(); examTimer = setInterval(tick, 1000);
    }
  };
}

/* ---------------- المفردة ---------------- */
export async function topicView(pid, oid, k) {
  const { P, c } = await findCourse(pid, oid); if (!c) return X.notFound();
  const ts = topicsOf(c); const i = ts.findIndex(w => w.id === k || w.x === k); const w = ts[i]; if (!w) return X.notFound();
  const t = S.topics[w.id] || (S.topics[w.id] = { first: today() });
  if (!t.seen) { t.seen = today(); award(2); }
  t.last = today(); S.last = { pid: await resolveProg(pid), oid, k: w.id }; save();
  let L = null, lec = null;
  if (w.L) { L = await lesson(w.L[0]); lec = L.lectures[w.L[1]]; }
  const prev = ts[i - 1], next = ts[i + 1];
  const tmp = document.createElement('div'); if (lec) tmp.innerHTML = lec.html;
  const eqs = lec ? [...tmp.querySelectorAll('.eq')].map(e => e.outerHTML) : [];
  const exs = lec ? [...tmp.querySelectorAll('.ex')].map(e => e.outerHTML) : [];
  const keyterms = lec ? [...new Set([...tmp.querySelectorAll('.keyterm, b')].map(e => e.textContent.replace(/[:：]$/, '').trim()).filter(s => s.length > 1 && s.length < 40))].slice(0, 12) : [];
  const firstP = lec ? (tmp.querySelector('p')?.outerHTML || '') : '';
  const G = await X.load('data/glossary.json');
  const tl = w.t.toLowerCase();
  const terms = G.terms.filter(g => { const en = g.en.replace(/\s*\(.*\)/, '').toLowerCase(); return en.length > 2 && tl.includes(en); }).slice(0, 6);

  X.view(`${X.pagenav(`#/my/c/${pid}/${oid}`, c.name)}
  <div class="crumbs"><a href="#/me">منهجي</a> / <a href="#/my/c/${pid}/${oid}">${esc(c.name)}</a> / ${wkL(w.w)}</div>
  <section class="panel official-box">${labelOfficial}
    <h1 class="topic-t" dir="auto">${esc(w.t)}</h1>
    <p class="meta">${esc(c.name)} · ${wkL(w.w)}${TRACK[w.k] ? ` · ${TRACK[w.k]}` : ''} · المفردة ${i + 1} من ${ts.length}${c.source ? ` · <a href="${esc(c.source)}" target="_blank" rel="noopener">الوثيقة${c.page ? ` ص ${esc(c.page)}` : ''}</a>` : ''}</p>
    <button type="button" class="btn ghost small" id="bmBtn" aria-pressed="${(S.bm || []).some(b => b.k === w.id)}">${(S.bm || []).some(b => b.k === w.id) ? 'محفوظة ✓' : 'احفظ المفردة'}</button>
    ${lec ? `<button type="button" class="btn ghost small readbtn" id="readOn" aria-pressed="false">وضع القراءة</button><button type="button" class="btn small readexit" id="readOff">إنهاء وضع القراءة</button>` : ''}
  </section>
  ${lec ? `<div class="tutor" id="tutor">
      <button data-m="explain" class="on">الشرح</button><button data-m="simple">بإيجاز</button><button data-m="example">أعطني مثالًا</button><button data-m="summary">لخّص</button>
      <button data-m="listen">استمع</button><button data-m="cards">بطاقات</button><button data-m="terms">المصطلحات</button><button data-m="quiz">اختبرني</button><button data-m="harder">تمرين أصعب</button><button data-m="examprep">جهزني للامتحان</button>
      <button data-m="ask">اسأل عن المفردة</button><button data-m="ai" class="ai">اشرح بالعراقي / حاورني</button></div>
    <section class="panel"><div id="tb"></div></section><div id="tx"></div>`
    : `<section class="panel gap"><h2>الشرح</h2><p>${c.noex ? 'لا يقدّم المعيد شرحًا لهذا المقرر. المفردة أعلاه نص رسمي من الوثيقة، فارجع إلى كتاب المقرر وأستاذه.' : `لم يُكتب بعد شرح لهذه المفردة في المعيد${c.lessons ? '، مع أن للمقرر شرحًا لمفردات أخرى' : ''}. المفردة أعلاه نص رسمي من الوثيقة، ولم نربطها بشرح لا يطابقها.`}</p>
      ${terms.length ? `<h3>مصطلحات واردة في المفردة</h3><div class="grid">${terms.map(X.termCard).join('')}</div>` : ''}
      <button class="btn small" id="markSeen">${t.done ? 'درستها ✓' : 'سجّلها مفردة مدروسة'}</button>
      ${c.noex ? '' : `<h3>اطلب شرحها</h3>${requestForm(S.profile, `${c.name} — ${w.t.slice(0, 120)}`)}`}</section>`}
  <nav class="tnav">${prev ? `<a class="btn ghost small" href="#/my/t/${pid}/${oid}/${prev.id}">→ المفردة السابقة</a>` : '<span></span>'}${next ? `<a class="btn small" href="#/my/t/${pid}/${oid}/${next.id}">المفردة التالية ←</a>` : `<a class="btn small" href="#/my/c/${pid}/${oid}">عودة إلى المقرر</a>`}</nav>`, 'me', w.t.slice(0, 40));

  bindRequest(); bindSay();
  const ms = document.getElementById('markSeen');
  if (ms) ms.onclick = () => { if (!t.done) { t.done = today(); schedule(t, null); award(5); save(); } ms.textContent = 'درستها ✓'; };
  if (!lec) return;
  const tb = document.getElementById('tb');
  X.lessonExtras(document.getElementById('tx'), w.L[0], w.L[1]);
  document.getElementById('tx')?.insertAdjacentHTML('afterend', X.errBtn(w.L[0], w.L[1]));
  // حفظ المفردة للعودة إليها من الرئيسة
  const bmB = document.getElementById('bmBtn');
  if (bmB) bmB.onclick = () => { S.bm = S.bm || []; const on = S.bm.some(b => b.k === w.id);
    S.bm = on ? S.bm.filter(b => b.k !== w.id) : [{ pid: S.last.pid, oid, k: w.id, t: w.t.slice(0, 80), c: c.name }, ...S.bm].slice(0, 30); save();
    bmB.setAttribute('aria-pressed', String(!on)); bmB.textContent = on ? 'احفظ المفردة' : 'محفوظة ✓'; };
  const rOn = document.getElementById('readOn'), rOff = document.getElementById('readOff');
  if (rOn) { const setR = on => { document.body.classList.toggle('reading', on); rOn.setAttribute('aria-pressed', on); if (on) tb?.scrollIntoView({ block: 'start' }); }; rOn.onclick = () => setR(true); rOff.onclick = () => setR(false); }
  const QQ = await X.load('data/quality.json').catch(() => null); const qc = QQ?.courses?.[L.id];
  const nW = qc?.depth?.[w.L[1]];
  const qline = (qc?.sensitive && qc.status !== 'reviewed' ? sensWarn(qc.field) : '') + (qc ? `<p class="meta qstat">حالة الشرح: ${qc.status === 'reviewed' ? 'راجعه مختص' : 'فُحص آليًّا (مفاتيح الإجابات والتكرار)، ولم يُراجَع أكاديميًّا بعد'}${nW ? ` · ${nW < 120 ? 'شرح موجز' : nW < 300 ? 'شرح متوسط' : 'شرح مفصل'} (${nW} كلمة)` : ''} · حدّد أي كلمة لتعرف معناها</p>` : '');
  bindLookup(tb);
  const record = pct => {
    t.att = (t.att || 0) + 1; const firstMaster = (t.best || 0) < 80 && pct >= 80;
    t.best = Math.max(t.best || 0, pct); t.lastScore = pct;
    if (pct >= 60 && !t.done) { t.done = today(); award(5); }
    schedule(t, pct);
    award(Math.round(pct / 10) + (firstMaster ? 20 : 0)); save();
  };
  const modes = {
    explain: () => { tb.innerHTML = `${labelGen}${qline}<h2>${esc(lec.title)}</h2>${lec.html}<p class="meta">هذه المحاضرة من شرح «${esc(L.title)}» في المعيد، وطابقناها بهذه المفردة الرسمية.</p>
      <button class="btn small" id="studied">${t.done ? 'درستها ✓' : 'أنهيت القراءة'}</button> <button class="btn ghost small" data-go="quiz">اختبر فهمك ←</button>`;
      document.getElementById('studied').onclick = e => { if (!t.done) { t.done = today(); if (!t.sr) schedule(t, null); award(5); save(); } e.target.textContent = 'درستها ✓'; }; },
    simple: () => { tb.innerHTML = `${labelGen}<h2>الفكرة باختصار</h2>${firstP}${eqs.slice(0, 2).join('')}<p class="meta">للتفصيل اختر «الشرح».</p>`; },
    example: () => { tb.innerHTML = `${labelGen}<h2>أمثلة</h2>${exs.join('') || '<p class="meta">لا توجد أمثلة محلولة في شرح هذه المفردة؛ جرّب «اختبرني».</p>'}`; },
    summary: () => { tb.innerHTML = `${labelGen}<h2>ملخص للمراجعة</h2>${firstP}${keyterms.length ? `<h3>أهم ما فيها</h3><ul>${keyterms.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}${eqs.length ? `<h3>العلاقات والقوانين</h3>${eqs.join('')}` : ''}`; },
    terms: () => { tb.innerHTML = terms.length ? `<div class="grid">${terms.map(X.termCard).join('')}</div>` : `<p class="meta">لم نجد في الترجمان مصطلحًا مطابقًا لنص المفردة. ${keyterms.length ? 'المفاهيم الأساسية في الشرح: ' + keyterms.map(esc).join('، ') : ''}</p>`; bindSay(tb); },
    quiz: () => { const qs = tagQs(L, w.L[1], lec.questions); if (!qs.length) { tb.innerHTML = '<p class="meta">لا أسئلة لهذه المحاضرة بعد؛ جرّب «تمرين أصعب».</p>'; return; }
      quizBox(tb, qs, pct => record(pct), { title: 'اختبر فهمك للمفردة' }); tb.insertAdjacentHTML('afterbegin', labelGen); },
    harder: () => { const pool = lessonQs(L).filter(q => q.__r[1] !== w.L[1]); const qs = shuffle(pool).slice(0, 4);
      quizBox(tb, qs, pct => { award(Math.round(pct / 10)); save(); }, { title: 'تمارين من بنك المقرر' }); tb.insertAdjacentHTML('afterbegin', labelGen); },
    listen: () => {
      const text = [lec.title, ...[...tmp.querySelectorAll('p, li, h4')].map(e => e.textContent)].join('. ').replace(/\s+/g, ' ');
      const ok = 'speechSynthesis' in window;
      const voices = ok ? speechSynthesis.getVoices().filter(v => /^ar/i.test(v.lang)) : [];
      tb.innerHTML = `${labelGen}<h2>استمع إلى الشرح</h2>${ok ? `<p class="meta">يقرأ متصفحك الشرح بصوته العربي المثبت على جهازك، دون أي خدمة خارجية.${voices.length ? '' : ' لم نجد صوتًا عربيًّا مثبتًا في جهازك؛ قد تُقرأ النصوص بصوت آخر، ويمكنك تثبيت الصوت العربي من إعدادات النظام.'}</p>
        <div class="row-links"><button class="btn small" id="sp">▶ تشغيل</button><button class="btn ghost small" id="pa">⏸ إيقاف مؤقت</button><button class="btn ghost small" id="st">■ إيقاف</button>
        <label class="meta">السرعة <select id="rt"><option>0.8</option><option selected>1</option><option>1.2</option></select></label></div>` : '<p>متصفحك لا يدعم القراءة الصوتية.</p>'}`;
      if (!ok) return;
      document.getElementById('sp').onclick = () => {
        if (speechSynthesis.paused) return speechSynthesis.resume();
        speechSynthesis.cancel();
        text.match(/[^.؟!]{1,220}[.؟!]?/g).forEach(ch => { const u = new SpeechSynthesisUtterance(ch); u.lang = 'ar-SA'; if (voices[0]) u.voice = voices[0]; u.rate = +document.getElementById('rt').value; speechSynthesis.speak(u); });
        if (!t.listened) { t.listened = today(); award(3); save(); }
      };
      document.getElementById('pa').onclick = () => speechSynthesis.pause();
      document.getElementById('st').onclick = () => speechSynthesis.cancel();
    },
    cards: () => {
      const qs = (lec.questions || []).concat(shuffle(L.quiz).slice(0, 3));
      if (!qs.length) { tb.innerHTML = '<p class="meta">لا بطاقات لهذه المفردة بعد.</p>'; return; }
      let k = 0, knew = 0;
      const draw = () => {
        if (k >= qs.length) { tb.innerHTML = `${labelGen}<h2>انتهت البطاقات</h2><p>عرفت ${knew} من ${qs.length}.</p><button class="btn small" id="again">أعد البطاقات</button>`; t.cards = { knew, of: qs.length, d: today() }; award(knew); save(); document.getElementById('again').onclick = () => modes.cards(); return; }
        const q = qs[k];
        tb.innerHTML = `${labelGen}<h2>بطاقات المراجعة <small class="meta">${k + 1} من ${qs.length}</small></h2>
          <div class="flash" id="fl" tabindex="0" role="button" aria-label="اقلب البطاقة"><div class="front">${esc(q.q)}<small>انقر لترى الإجابة</small></div><div class="back"><b><bdi>${esc(q.options[q.answer])}</bdi></b><p>${esc(q.why)}</p></div></div>
          <div class="row-links"><button class="btn small" id="y" disabled>عرفتها</button><button class="btn ghost small" id="n" disabled>لم أعرفها</button></div>`;
        const fl = document.getElementById('fl'); const flip = () => { fl.classList.add('flipped'); document.getElementById('y').disabled = document.getElementById('n').disabled = false; };
        fl.onclick = flip; fl.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };
        document.getElementById('y').onclick = () => { knew++; k++; draw(); };
        document.getElementById('n').onclick = () => { qs.push(q); k++; if (qs.length > 30) qs.length = 30; draw(); };
      };
      draw();
    },
    examprep: () => { location.hash = `#/my/c/${pid}/${oid}/exam`; },
    ask: () => { tb.innerHTML = askBox(); bindAsk(tb, { only: c.lessons.map(l => l.id), hint: w.t }); },
    ai: () => { tb.innerHTML = `<h2>المعيد الذكي (المحاورة الحرة)</h2><p>الشرح باللهجة العراقية، والمحاورة الحرة، وتصحيح إجاباتك المكتوبة، تحتاج نموذج ذكاء اصطناعي. هذه الخدمة لم تُفعَّل بعد لأن المنصة لا تشغّل خدمة مدفوعة دون موافقة صاحبها.</p>
      <p>إلى حين تفعيلها: استعمل الأدوات أعلاه، أو اطرح سؤالك على الزملاء والأساتذة في المنتدى.</p><a class="btn small" href="#/forum">اسأل في المنتدى</a>`; },
  };
  const tutor = document.getElementById('tutor');
  const go = m => { if (m !== 'listen' && 'speechSynthesis' in window) speechSynthesis.cancel(); tutor.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); modes[m](); tb.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); };
  tutor.querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.m));
  go('explain');
}

/* ---------------- الترجمان داخل الدرس: حدّد كلمة لتعرف معناها ---------------- */
let lookBtn = null;
function bindLookup(root) {
  if (!lookBtn) { lookBtn = document.createElement('button'); lookBtn.type = 'button'; lookBtn.className = 'lookbtn'; lookBtn.innerHTML = `${X.icon('translator')} ما معناها؟`; lookBtn.hidden = true; document.body.appendChild(lookBtn); }
  const show = () => setTimeout(() => {
    const sel = getSelection(); const t = sel && String(sel).trim();
    if (!t || t.length < 2 || t.length > 50 || !root.contains(sel.anchorNode)) { lookBtn.hidden = true; return; }
    const r = sel.getRangeAt(0).getBoundingClientRect();
    lookBtn.style.top = `${scrollY + r.bottom + 6}px`; lookBtn.style.left = `${Math.max(8, Math.min(innerWidth - 150, r.left))}px`; lookBtn.hidden = false;
    lookBtn.onclick = () => { lookBtn.hidden = true; lookup(t); };
  }, 10);
  root.addEventListener('mouseup', show); root.addEventListener('touchend', show);
  document.addEventListener('scroll', () => { if (lookBtn) lookBtn.hidden = true; }, { passive: true });
}
async function lookup(t) {
  const G = await X.load('data/glossary.json'); const n = anorm(t), l = t.toLowerCase();
  const hits = G.terms.filter(g => g.en.toLowerCase().includes(l) || l.includes(g.en.replace(/\s*\(.*\)/, '').toLowerCase()) || anorm(g.ar).includes(n) || (n.length > 3 && n.includes(anorm(g.ar)))).slice(0, 4);
  const d = document.createElement('dialog'); d.className = 'lookdlg';
  d.innerHTML = `<h3>«${esc(t)}»</h3>${hits.length ? `<div class="grid">${hits.map(X.termCard).join('')}</div>` : '<p class="meta">ليست في الترجمان بعد.</p>'}
    <div class="row-links"><a class="btn ghost small" href="#/ask?q=${encodeURIComponent(t)}">ابحث عنها في الشروح</a><a class="btn ghost small" href="#/glossary?q=${encodeURIComponent(t)}">افتح الترجمان</a><button class="btn small" type="button">إغلاق</button></div>`;
  document.body.appendChild(d); d.querySelector('button.btn.small').onclick = () => d.close(); d.onclose = () => d.remove();
  d.querySelectorAll('a').forEach(a => a.onclick = () => d.close()); bindSay(d); d.showModal();
  S.looks = (S.looks || 0) + 1; save();
}

/* ---------------- تقدمي ---------------- */
export async function progressView() {
  const cs = await myCourses(); const p = S.profile;
  const all = Object.values(S.topics);
  const done = all.filter(t => t.done).length, mastered = all.filter(t => (t.best || 0) >= 80).length, attempted = all.filter(t => t.att).length;
  const avg = attempted ? Math.round(all.filter(t => t.att).reduce((n, t) => n + t.best, 0) / attempted) : null;
  const days = new Set(all.flatMap(t => [t.seen, t.done].filter(Boolean)));
  X.view(`${X.pagenav('#/me', 'منهجي')}<h1>تقدمي</h1>
  <section class="lvl"><div class="lv-n"><small>المستوى</small><b>${nf(X.level(S.xp).n)}</b></div><div class="lv-b"><p>الخبرة: <b>${nf(S.xp)}</b></p><div class="cbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${X.level(S.xp).pct}" aria-label="التقدم إلى المستوى التالي"><u style="width:${X.level(S.xp).pct}%"></u></div><small>بقي ${nf(X.level(S.xp).need - X.level(S.xp).have)} نقطة إلى المستوى ${nf(X.level(S.xp).n + 1)}</small></div></section>
  <div class="stats4"><div class="n3"><b>${nf(done)}</b><small>مفردة مدروسة</small></div><div class="n4"><b>${nf(mastered)}</b><small>مفردة متقنة</small></div><div class="n1"><b>${nf(S.streak.n)}</b><small>أيام متتالية</small></div><div class="n2"><b>${nf(days.size)}</b><small>يوم تعلّم</small></div></div>
  <div class="row-links"><a class="btn small" href="#/review">مراجعة أخطائي (${nf(Object.keys(S.miss || {}).length)})</a><a class="btn ghost small" href="#/exams">اختبر نفسك</a></div>
  ${avg != null ? `<p class="meta">متوسط أفضل نتائجك في ${attempted} مفردة مختبرة: ${avg}٪. هذه المؤشرات تقيس ما أنجزته في المعيد فقط.</p>` : ''}
  ${p && cs.length ? `<section class="section"><h2 class="hic" data-hicon="curriculum">مقرراتي</h2>${cs.map(c => { const g = courseProgress(c); const ms = topicsOf(c).filter(w => (S.topics[w.id]?.best || 0) >= 80).length; return `<a class="prow" href="#/my/c/${p.prog}/${c.oid}"><span>${esc(c.name)}</span>${bar(g.pct)}<small>${g.done}/${g.total} مدروسة · ${ms} متقنة</small></a>`; }).join('')}</section>` : ''}
  <section class="section"><div class="section-head"><h2>إنجازاتي</h2><span class="meta">${nf(S.ach.length)} من ${nf(ACH.length)}</span></div><div class="achs">${ACH.map(([id, n, d]) => { const g = S.ach.includes(id); return `<div class="ach ${g ? 'got' : ''}"><span class="ach-m">${X.icon(g ? 'achievements' : 'shield')}</span><b>${n}</b><small>${d}</small>${g ? '' : '<em>لم يتحقق بعد</em>'}</div>`; }).join('')}</div></section>
  <p class="meta">${forumReady ? 'تقدمك محفوظ في هذا المتصفح، ويُزامَن مع حسابك إذا سجلت الدخول من المنتدى فتجده على أي جهاز.' : 'تقدمك محفوظ في هذا المتصفح.'}</p>
  <section class="panel"><h2 class="hic" data-hicon="profile">بياناتي</h2><p class="meta">سجل تعلمك ملكك: صدّره ملفًّا، أو استورده على جهاز آخر، أو امسحه.</p>
  <div class="row-links"><button class="btn ghost small" id="exp">تصدير سجلي (JSON)</button><label class="btn ghost small">استيراد سجل<input type="file" id="imp" accept="application/json" hidden></label>
  <button class="btn ghost small" id="resetAll">مسح سجل تعلمي من هذا الجهاز</button>${forumReady ? '<button class="btn ghost small" id="delRemote">حذف نسختي المحفوظة في حسابي</button>' : ''}</div><p class="meta" id="dmsg"></p></section>`, 'progress', 'تقدمي');
  const msg = t => document.getElementById('dmsg').textContent = t;
  document.getElementById('exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `almueed-${today()}.json`; a.click(); };
  document.getElementById('imp').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (typeof d !== 'object' || !d || typeof d.topics !== 'object') throw 0; S = Object.assign(blank(), d); save(); progressView(); } catch { msg('الملف غير صالح.'); } };
  const dr = document.getElementById('delRemote');
  if (dr) dr.onclick = async () => { const u = await currentUser().catch(() => null); if (!u) return msg('لم تسجل الدخول، فلا نسخة محفوظة في حساب.'); if (!confirm('ستُحذف نسخة سجلك من حسابك نهائيًّا، ويبقى ما في هذا الجهاز. متابعة؟')) return; const { error } = await (await sb()).from('learning_state').delete().eq('user_id', u.id); msg(error ? 'تعذر الحذف.' : 'حُذفت نسختك من حسابك.'); };
  document.getElementById('resetAll').onclick = () => { if (confirm('سيُمسح سجل تعلمك من هذا الجهاز. هل أنت متأكد؟')) { const pr = S.profile; S = blank(); S.profile = pr; save(); progressView(); } };
}

/* ---------------- اسأل المعيد (بحث استرجاعي مجاني في الشروح) ---------------- */
const STOP = new Set('في من على الى عن ما ماذا هل كيف لماذا متى اين هو هي هذا هذه ذلك تلك التي الذي الذين ان او ثم مع كل بين عند قد لا لم لن كان كانت يكون اي ايش شنو شلون ليش اشرح وضح عرف معنى ما هو ما هي the of and to in is are a an what how why'.split(' '));
const anorm = s => String(s || '').toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const stem = w => { w = w.replace(/^(وال|بال|فال|كال|لل|ال)/, ''); if (w.length > 4) w = w.replace(/^[وفبل](?=..)/, ''); if (w.length > 4) w = w.replace(/(ات|ون|ين|ها|هم|ية|يه)$/, ''); return w; };
const toks = s => anorm(s).split(/[^a-z0-9ء-ي]+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(w => w.length > 1);
// المحرك في assets/js/retrieval.js (يُمرَّر من app.js ويُختبر بـ tools/ask_bench.mjs على tests/ask_benchmark.json)
let PX = null;
async function passages() {
  if (PX) return PX;
  const [D, G] = await Promise.all([X.load('data/passages.json'), X.load('data/glossary.json').catch(() => ({ terms: [] }))]);
  return PX = X.ret.buildIndex(D, G);
}
async function retrieve(q, only, n = 5) {
  const I = await passages(); const r = X.ret.search(I, q, { only, n });
  return { D: I.D, hits: r.hits, qt: r.qt, level: r.level };
}
function hl(text, qt) {
  let h = esc(text);
  const words = h.split(/(\s+)/);
  return words.map(w => { const k = X.ret.stem(X.ret.anorm(w.replace(/[^\p{L}\p{N}]/gu, ''))); return k.length > 1 && qt.some(q => k === q || (q.length >= 4 && k.startsWith(q))) ? `<mark>${w}</mark>` : w; }).join('');
}
function askBox(ph = 'اكتب سؤالك: ما الفرق بين…؟ عرّف…؟ اشرح…') {
  return `<form class="askf" id="askf"><input name="q" type="search" required maxlength="300" placeholder="${esc(ph)}" autocomplete="off"><button class="btn">اسأل</button></form>
  <p class="meta askn">يعرض فقرات من الشروح المكتوبة كما هي، ومعها مصدرها. لا يولّد نصًّا جديدًا.</p><div id="askr" aria-live="polite"></div>`;
}
function bindAsk(root, { only = null, hint = '', links = null } = {}) {
  const f = root.querySelector('#askf'), out = root.querySelector('#askr'); const bub = q => `<p class="bub" dir="auto">${esc(q)}</p>`;
  if (hint) f.q.value = '';
  f.onsubmit = async e => {
    e.preventDefault(); const q = f.q.value.trim(); if (!q) return;
    // مقرر جرائم نظام البعث لا يُشرح ولا يُربط بأي شرح
    if (/(نظام|حزب|جرائم)\s*(ال)?بعث|\bba'?a?th\b/i.test(q)) { out.innerHTML = `<div class="chat">${bub(q)}<div class="ans">${X.mueed('idle')}<div><p>لا يقدّم المعيد شرحًا لهذا المقرر. ارجع إلى كتاب المقرر وأستاذه.</p></div></div></div>`; return; }
    out.innerHTML = `<div class="chat">${bub(q)}<div class="ans">${X.mueed('think')}<div aria-busy="true"><p class="meta">أبحث في الشروح…</p><div class="skel sk-h"></div><div class="skel sk-h"></div></div></div></div>`;
    const sv = root.querySelector('#askScope')?.value;
    const scope = only || (sv === 'all' ? null : sv?.startsWith('c:') ? sv.slice(2).split(',').filter(Boolean) : root.querySelector('#askScope')?.dataset.mine?.split(',').filter(Boolean)) || null;
    S.askHist = [q, ...(S.askHist || []).filter(x => x !== q)].slice(0, 8);
    let { D, hits, qt, level } = await retrieve(q, scope && scope.length ? scope : null); let widened = false;
    if (!hits.length && scope && scope.length) { ({ D, hits, qt, level } = await retrieve(q, null)); widened = hits.length > 0; }
    const G = await X.load('data/glossary.json'); const nq = anorm(q);
    const terms = G.terms.filter(t => { const en = t.en.replace(/\s*\(.*\)/, '').toLowerCase(); return (en.length > 2 && nq.includes(en)) || (anorm(t.ar).length > 2 && nq.includes(anorm(t.ar))); }).slice(0, 3);
    S.asks = (S.asks || 0) + 1; save();
    out.innerHTML = `<div class="chat">${bub(q)}<div class="ans">${X.mueed(hits.length ? 'happy' : 'rest')}<div>`
      + (hits.length ? `<p class="ans-h"><b>${hits.length === 1 ? 'وجدت فقرة واحدة قريبة' : hits.length === 2 ? 'وجدت فقرتين قريبتين' : `وجدت ${hits.length} فقرات قريبة`} من سؤالك.</b> <span class="conf conf-${level}">تطابق الكلمات: ${{ high: 'عالٍ', mid: 'متوسط', low: 'منخفض، فتحقق من المحاضرة كاملة' }[level] || ''}</span></p>${widened ? '<p class="meta">لم أجد جوابًا في شروح مقرراتك، فبحثت في كل شروح المعيد.</p>' : ''}${hits.map((h, i) => `<article class="hit${i ? '' : ' top'}"><p>${hl(h.d.t, qt)}</p><footer><a href="#/course/${h.d.c}/lectures?l=${h.d.l}"><b>${esc(D.lectures[h.d.c][h.d.l])}</b><small>${esc(D.courses[h.d.c])}</small></a><button type="button" class="ibtn" data-cp="${i}" aria-label="انسخ الفقرة مع مصدرها" title="انسخ">${X.icon('copy')}</button></footer></article>`).join('')}
        <p class="meta">شرح من إعداد المعيد، غير رسمي. افتح المحاضرة لتفهم السياق كاملًا.</p>`
        : `<p><b>لم أجد في الشروح${scope ? ' المختارة' : ''} فقرة تجيب عن سؤالك.</b></p><ul class="tips"><li>اكتب السؤال بمصطلح المقرر، مثل «مجزئ الجهد».</li>${scope && !only ? '<li>وسّع نطاق البحث إلى كل الشروح.</li>' : ''}<li>اسأل زملاءك وأساتذتك في المنتدى.</li></ul><div class="row-links">${scope && !only ? '<button type="button" class="btn small" data-all>ابحث في كل الشروح</button>' : ''}<a class="btn ghost small" href="#/forum">اسأل في المنتدى</a></div>`)
      + (terms.length ? `<h3>في الترجمان</h3><div class="grid">${terms.map(X.termCard).join('')}</div>` : '') + '</div></div></div>';
    out.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { const h = hits[+b.dataset.cp]; try { await navigator.clipboard.writeText(`${h.d.t}\n\nالمصدر: ${D.courses[h.d.c]}، ${D.lectures[h.d.c][h.d.l]} — المعيد`); toast('نُسخت الفقرة مع مصدرها'); } catch { toast('تعذر النسخ من هذا المتصفح'); } });
    out.querySelector('[data-all]')?.addEventListener('click', () => { const sc = root.querySelector('#askScope'); if (sc) sc.value = 'all'; f.requestSubmit(); });
    if (links && hits.length) { const seen = new Set(); const fl = hits.map(h => links[`${h.d.c}:${h.d.l}`]).filter(x => x && !seen.has(x.href) && seen.add(x.href)).slice(0, 3);
      if (fl.length) out.insertAdjacentHTML('beforeend', `<section class="followup"><h3>تابع من هنا</h3><p class="meta">المفردة في منهجك فيها الشرح كاملًا، والملخص، والأمثلة، وأسئلة التدريب.</p><ul class="uplist">${fl.map(x => `<li><a href="${x.href}">${X.icon('curriculum')}<span><b dir="auto">${esc(x.t)}</b><small>افتح المفردة وتدرّب عليها</small></span></a></li>`).join('')}</ul></section>`); }
    bindSay(out);
  };
  if (hint && f.q.value) f.requestSubmit();
}
export async function askView(params = new URLSearchParams()) {
  const cs = await myCourses(); const p = S.profile;
  const mine = [...new Set(cs.flatMap(c => (c.lessons || []).map(l => l.id)))];
  const withL = cs.filter(c => (c.lessons || []).length);
  // أسئلة مقترحة من المفردات التالية في مقررات الطالب التي لها شرح
  const sugg = p ? withL.map(c => topicsOf(c).find(w => w.L && !S.topics[w.id]?.done) || topicsOf(c).find(w => w.L)).filter(Boolean).slice(0, 4).map(w => ({ q: w.t.slice(0, 90), t: `اشرح لي: ${w.t.slice(0, 42)}${w.t.length > 42 ? '…' : ''}` })) : [];
  // روابط المتابعة: من فقرة الشرح إلى المفردة نفسها في منهج الطالب (الملخص والأمثلة وأسئلة التدريب)
  const links = {}; if (p) cs.forEach(c => topicsOf(c).forEach(w => { if (w.L) links[w.L.join(':')] = { href: `#/my/t/${p.prog}/${c.oid}/${w.id}`, t: w.t.slice(0, 60) }; }));
  X.view(`${X.pagenav('#/me', 'منهجي')}<div class="askhead">${X.mueed('idle')}<div><h1>اسأل المعيد</h1><p>يبحث في الشروح ويذكر لك المصدر</p></div></div>
  <section class="askp">${askBox()}</section>
  <label class="scope"><span>ابحث في</span><select id="askScope" data-mine="${mine.join(',')}">${mine.length ? '<option value="mine">شروح مقرراتي</option>' : ''}${withL.map(c => `<option value="c:${esc((c.lessons || []).map(l => l.id).join(','))}">${esc(c.name)}</option>`).join('')}<option value="all">كل شروح المعيد</option></select></label>
  <section class="asks"><h2>${sugg.length ? 'من مقرراتك' : 'جرّب أن تسأل'}</h2><div class="chips" aria-label="أسئلة مقترحة">${(sugg.length ? sugg : ['ما الفرق بين التيار المتناوب والمستمر؟', 'عرّف الترخيم', 'ما قانون أوم؟', 'ما عمود الشعر عند المرزوقي؟'].map(q => ({ q, t: q }))).map(x => `<button type="button" data-q="${esc(x.q)}">${esc(x.t)}</button>`).join('')}</div></section>
  ${(S.askHist || []).length ? `<section class="asks"><div class="section-head"><h2>أسئلتك السابقة</h2><button type="button" class="linkb" id="askClr">امسح السجل</button></div><div class="chips">${S.askHist.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></section>` : ''}
  ${p ? '' : `<p><a class="btn" href="#/start">أنشئ ملفك الدراسي ليبحث المعيد في مقرراتك أولًا</a></p>`}
  <details class="panel limits"><summary>حدود هذه الخدمة</summary><p>هذا بحث في شروح مكتوبة، ولا يستعمل نموذج ذكاء اصطناعي للرد. يعرض الفقرات كما هي مع مصدرها، ولا يرسل سؤالك إلى أي خدمة خارجية.</p></details>`, 'ask', 'اسأل المعيد');
  app.querySelector('#askr').before(app.querySelector('.scope')); bindAsk(app, { links });
  document.getElementById('askClr')?.addEventListener('click', () => { S.askHist = []; save(); askView(); });
  app.querySelectorAll('.chips [data-q]').forEach(b => b.onclick = () => { const f = app.querySelector('#askf'); f.q.value = b.dataset.q; f.requestSubmit(); f.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  const q0 = params.get('q'); if (q0) { app.querySelector('#askf').q.value = q0; app.querySelector('#askf').requestSubmit(); }
}

/* ---------------- مراجعة أخطائي ---------------- */
export async function reviewView() {
  const qs = await missedQs(12);
  X.view(`${X.pagenav('#/me', 'منهجي')}<h1>مراجعة أخطائي</h1>
  <p class="meta">أسئلة أخطأت فيها سابقًا، مرتبة بعدد مرات الخطأ. كل إجابة صحيحة تُنقص عدّاد السؤال، ويخرج من القائمة عند وصوله إلى الصفر.</p>
  <div id="rv" class="panel"></div>`, 'progress', 'مراجعة أخطائي');
  const el = document.getElementById('rv');
  if (!qs.length) { el.className = 'empty'; el.innerHTML = `${X.mueed('happy')}<h2>لا أخطاء تنتظرك</h2><p>حين تخطئ في اختبار يظهر السؤال هنا لتعود إليه.</p><a class="btn" href="#/exams">اختبر نفسك</a>`; return; }
  quizBox(el, qs, pct => { award(Math.round(pct / 10)); save(); el.insertAdjacentHTML('beforeend', '<button class="btn small" id="rvAgain">جولة أخرى</button>'); document.getElementById('rvAgain').onclick = reviewView; }, { title: `${qs.length === 1 ? 'سؤال واحد' : qs.length === 2 ? 'سؤالان' : qs.length <= 10 ? `${qs.length} أسئلة` : `${qs.length} سؤالًا`} للمراجعة` });
  el.querySelectorAll('.q').forEach((b, i) => b.querySelector('b').insertAdjacentHTML('afterend', `<small class="meta"> — ${esc(qs[i].__src)} · عدد مرات الخطأ: ${S.miss[qKey(qs[i])]?.n || 1}</small>`));
  el.insertAdjacentHTML('afterbegin', labelGen);
}

/* ---------------- الخدمات المساندة ---------------- */
export function servicesView() {
  // الخدمات الرئيسة تأخذ بطاقات أكبر، والأدلة والأدوات بطاقات مدمجة تحتها
  const major = [['#/common', 'library', 'الكتب التفاعلية', 'شروح المقررات بأسئلة وملاحظات وعلامات'], ['#/exams', 'exam', 'مركز الاختبارات', 'امتحانات بتوقيت ومسائل وتحديات'], ['#/lab', 'flask', 'مختبر الإنبيق', 'تجارب تفاعلية تستنتج فيها قيمة مجهولة'], ['#/project', 'research', 'مساحة البحث', 'بحث التخرج والرسالة والمصادر وتوثيقها'], ['#/national', 'national', 'الامتحان الوطني للكفاءة', 'الحاسوب والعربية والإنكليزية'], ['#/plan', 'organizer', 'منظِّمي الأكاديمي', 'جدول المحاضرات والواجبات والأهداف']];
  const minor = [['#/glossary', 'translator', 'الترجمان', 'المصطلحات ونطقها ومعانيها'], ['#/postgrad', 'postgrad', 'الدراسات العليا', 'خطة الاستعداد والتعليمات'], ['#/career', 'career', 'المسار المهني', 'الملف والسيرة والمقابلة'], ['#/universities', 'directory', 'دليل الجامعات', 'الجامعات والكليات والأقسام'], ['#/map', 'network', 'خريطة المعرفة', 'المؤسسات وتغطية مناهجها'], ['#/specialties', 'specialties', 'التخصصات', 'وأماكن تدريسها'], ['#/guides', 'guides', 'التعليمات الجامعية', 'المعدل والغياب والدور الثاني'], ['#/tools', 'calculator', 'الحاسبات', 'المعدل الموزون ونسبة الغياب'], ['#/forum', 'community', 'المنتدى', 'اسأل الزملاء والأساتذة'], ['#/review', 'revision', 'مراجعة أخطائي', 'الأسئلة التي أخطأت فيها'], ['#/progress', 'progress', 'تقدمي', 'النقاط والإنجازات وبياناتي'], ['#/explore', 'explore', 'استكشف اهتماماتك', 'للمقبلين على الجامعة'], ['#/learn-paths', 'paths', 'التعلم المستمر', 'مسارات من مقررات المعيد'], ['#/upload', 'upload', 'أرسل وثيقة', 'مفردات قسمك أو ملزمة'], ['#/life', 'life', 'مرحلتي', 'غيّر مرحلتك الأكاديمية أو المهنية'], ['#/quality', 'quality', 'الجودة والمزامنة', 'التغطية الحقيقية وسجل المزامنة'], ['#/settings', 'theme', 'الإعدادات', 'المظهر والحركة والملف الدراسي'], ['#/about', 'shield', 'عن المنصة', 'والخصوصية وشروط الاستخدام']];
  const by = Object.fromEntries([...major, ...minor].map(x => [x[0], x])); const G = [['الدراسة', 'study', ['#/common', '#/glossary', '#/learn-paths', '#/progress', '#/plan']], ['الاختبار', 'test', ['#/exams', '#/national', '#/review', '#/tools']], ['البحث والتجربة', 'lab', ['#/lab', '#/project', '#/postgrad', '#/career']], ['الدليل والتواصل', 'guide', ['#/universities', '#/specialties', '#/map', '#/guides', '#/forum', '#/explore', '#/upload']]];
  const lead = ([h, i, t, d]) => `<a class="tile lead" href="${h}"><span class="t-ic">${X.icon(i)}</span><b>${t}</b><small>${d}</small></a>`, row = ([h, i, t, d]) => `<a class="srow" href="${h}">${X.icon(i)}<span><b>${t}</b><small>${d}</small></span></a>`;
  X.view(`${X.pagenav('', '')}<header class="pg"><h1>الخدمات</h1></header>
  <a class="tile ask" href="#/ask">${X.mueed('happy')}<span class="w-t"><b>اسأل المعيد</b><small>يبحث في الشروح ويذكر لك المصدر</small></span></a>
  <div class="svcs">${G.map(([t, k, hs]) => `<section class="svcg k-${k}"><h2>${t}</h2>${lead(by[hs[0]])}<div class="srows">${hs.slice(1).map(h => row(by[h])).join('')}</div></section>`).join('')}</div>
  <nav class="hscroll" aria-label="المنصة">${['#/life', '#/settings', '#/quality', '#/about'].map(h => `<a href="${h}">${X.icon(by[h][1])}${by[h][2]}</a>`).join('')}</nav>`, 'services', 'الخدمات');
}

/* ---------------- الرئيسة ---------------- */
// بطاقة التركيز: خطوة واحدة واضحة بحسب حالة الطالب، والملوية ترتفع بقدر نسبة إنجازه الفعلية
function focusCard({ k, t, d, h, b, h2, b2, pct, note }) {
  return `<section class="focus b-hero" aria-labelledby="fT"><div class="f-x"><p class="f-k">${esc(k)}</p><h2 id="fT" dir="auto">${esc(t)}</h2><p class="f-d">${esc(d)}</p>${note ? `<p class="f-n">${esc(note)}</p>` : ''}
    <div class="f-cta"><a class="btn" href="${h}">${esc(b)}</a>${h2 ? `<a class="btn ghost" href="${h2}">${esc(b2)}</a>` : ''}</div></div>
    <div class="f-art"${pct != null ? ` role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="نسبة إنجازك"` : ' aria-hidden="true"'}>${X.malwiya(pct)}${pct != null ? `<b>${pct}٪</b>` : ''}</div></section>`;
}
// خدمات الرئيسة: بطاقة طويلة للأهم، وعريضة للكتب بأغلفة حقيقية، وست بطاقات قصيرة. الترتيب بحسب مرحلة المستخدم.
function homeTiles(life, p, cs, C) {
  const w = S.work || {}; const lab = Object.keys(S.labs || {}).length; const bk = Object.values(S.book || {}).filter(b => b.p > 1).length;
  const tk = (X.pendingTasks ? X.pendingTasks() : []).length; const ms = w.project?.ms || []; const sc = (S.examLog || []).slice(-1)[0];
  const T = {
    cur: ['#/me', 'curriculum', 'study', 'منهجي', cs.length ? `${nf(cs.length)} مقررات في فصلك` : 'المفردات الرسمية لقسمك'], uni: ['#/universities', 'directory', 'guide', 'الجامعات', 'الكليات والأقسام'],
    nat: ['#/national', 'national', 'test', 'الكفاءة الوطنية', 'الحاسوب واللغتان'], res: ['#/project', 'research', 'lab', 'مساحة البحث', ms.length ? `${nf(ms.filter(m => m.done).length)} من ${nf(ms.length)} مراحل` : 'الخطة والمصادر'],
    plan: ['#/plan', 'organizer', 'guide', 'منظِّمي', tk ? `${nf(tk)} مهام قائمة` : 'الجدول والواجبات'], book: ['#/common', 'library', 'study', 'الكتب التفاعلية', bk ? `تقرأ ${nf(bk)} منها` : 'شرح وأسئلة وملاحظات'],
    exam: ['#/exams', 'exam', 'test', 'الاختبارات', sc ? `آخر نتيجة ${nf(sc.pct)}٪` : 'امتحانات ومسائل'], lab: ['#/lab', 'flask', 'lab', 'المختبر', lab ? `أنجزت ${nf(lab)} تجارب` : 'تجارب بقيم مجهولة'],
    glo: ['#/glossary', 'translator', 'guide', 'الترجمان', 'المصطلح ونطقه ومعناه'], pg: ['#/postgrad', 'postgrad', 'guide', 'الدراسات العليا', 'الخطة والتعليمات'], cv: ['#/career', 'cv', 'guide', 'السيرة الأكاديمية', 'ملف قابل للتصدير'],
    car: ['#/career', 'career', 'guide', 'المسار المهني', 'ملفك وأهدافك'], intv: ['#/career/interview', 'interview', 'test', 'المقابلة', 'أسئلة بمؤقت'], pth: ['#/learn-paths', 'paths', 'lab', 'التعلم المستمر', 'مسارات من الشروح'],
    exp: ['#/explore', 'explore', 'guide', 'اكتشف ميولك', 'والتخصصات القريبة منها'], spc: ['#/specialties', 'specialties', 'guide', 'التخصصات', 'وأماكن تدريسها'], gui: ['#/guides', 'guides', 'test', 'التعليمات', 'المعدل والغياب'], frm: ['#/forum', 'community', 'lab', 'المنتدى', 'اسأل الزملاء والأساتذة'] };
  // الأول هو البطاقة الطويلة
  const set = !life || ['undergrad', 'final'].includes(life) ? ['cur', 'exam', 'lab', 'plan', 'nat', 'glo', 'res'] : ['graduate', 'professional'].includes(life) ? ['car', 'intv', 'pth', 'plan', 'pg', 'nat', 'glo'] : life === 'prospective' ? ['exp', 'uni', 'spc', 'gui', 'lab', 'glo', 'frm'] : ['res', 'pg', 'nat', 'plan', 'cv', 'glo', 'exam'];
  const s = k => { const [h, i, c, t, d] = T[k]; return `<a class="tile k-${c}" href="${h}"><span class="t-ic">${X.icon(i)}</span><b>${t}</b><small>${esc(d)}</small></a>`; };
  const tall = (() => { const k = set[0], [h, i, c, t, d] = T[k];
    const rows = k === 'cur' && cs.length ? cs.slice(0, 3).map(x => { const g = courseProgress(x); return `<li><i style="--p:${g.pct}"></i>${esc(x.name)}</li>`; }) : k === 'res' && ms.length ? ms.slice(0, 3).map(m => `<li class="${m.done ? 'ok' : ''}"><i style="--p:${m.done ? 100 : 0}"></i>${esc(m.t)}</li>`)
      : { cur: ['اختر جامعتك وقسمك', 'تظهر مفردات كل أسبوع', 'ولكل مفردة شرحها إن وُجد'], res: ['عنوان ومراحل ومواعيد', 'مصادر بتوثيقها', 'لقاءات المشرف'], exp: ['أسئلة قصيرة عن ميولك', 'تخصصات قريبة منها', 'الجامعات التي تدرّسها'], car: ['ملفك وسيرتك', 'أهدافك ومواعيدها', 'التدرب على المقابلة'] }[k].map(x => `<li><i></i>${x}</li>`);
    return `<a class="tile tall k-${c}" href="${h}"><span class="t-ic">${X.icon(i)}</span><b>${t}</b><small>${esc(d)}</small><ul>${rows.join('')}</ul></a>`; })();
  // أغلفة حقيقية: كتب مقررات الطالب، وإلا كتب من المواد المشتركة والهندسة
  const ids = [...new Set(cs.flatMap(c => (c.lessons || []).map(l => l.id)))]; const bs = (ids.length ? ids : ['python-programming', 'arabic', 'elec-fund-dc', 'human-rights']).map(i => C?.courses.find(c => c.id === i)).filter(Boolean).slice(0, 4);
  const wide = `<a class="tile wide k-study" href="#/common"><span class="covers" aria-hidden="true">${bs.map(c => `<i class="cv cv${X.coverNo(c.id)} g-${c.g}">${X.icon(X.iconName(c.i))}</i>`).join('')}</span><span class="w-t"><b>الكتب التفاعلية</b><small>${bk ? `تقرأ ${nf(bk)} منها` : C ? `${nf(C.courses.length)} كتابًا بالشرح والأسئلة` : 'شرح وأسئلة وملاحظات'}</small></span></a>`;
  const ask = `<a class="tile ask" href="#/ask">${X.mueed('happy')}<span class="w-t"><b>اسأل المعيد</b><small>يبحث في الشروح ويذكر لك المصدر</small></span></a>`;
  return `${ask}${tall}${set.slice(1, 3).map(s).join('')}${wide}${set.slice(3).map(s).join('')}`;
}
export async function homeView() {
  const p = S.profile; const life = S.life || (p ? 'undergrad' : ''); const acad = !life || ['undergrad', 'final'].includes(life);
  const cs = p ? await myCourses() : []; const [ST, C] = await Promise.all([X.load('data/syllabi/stats.json').catch(() => null), X.catalog().catch(() => null)]);
  const parts = p && acad ? returningHtml(p, cs) : PG_LIFE.includes(life) ? pgHtml(life) : focusCard(
    ['graduate', 'professional'].includes(life) ? { k: 'مسارك المهني', t: 'ملفك وسيرتك وأهدافك', d: 'والتعلم المستمر من شروح المعيد', h: '#/hub', b: 'ادخل إلى لوحتي', h2: '#/life', b2: 'غيّر مرحلتي' }
    : life === 'prospective' ? { k: 'قبل الجامعة', t: 'اعرف التخصص الذي يشبهك', d: 'ثم انظر أين يُدرَّس', h: '#/explore', b: 'اكتشف ميولك', h2: '#/life', b2: 'غيّر مرحلتي' }
    : { k: 'مساحتك الدراسية', t: 'ابدأ رحلتك الجامعية', d: 'اختر قسمك، فتظهر مقرراتك ومفرداتها الرسمية', h: '#/start', b: 'اختر قسمك', h2: '#/life', b2: 'لست طالبًا' }) + '<!--BENTO-->';
  const [focus, more = ''] = parts.split('<!--BENTO-->');
  const missN = Object.keys(S.miss || {}).length;
  const chips = [['#/review', 'revision', missN ? `مراجعة أخطائي (${nf(missN)})` : 'مراجعة أخطائي'], ...(life === 'prospective' ? [] : [['#/universities', 'directory', 'الجامعات']]), ...(life === 'prospective' ? [] : [['#/forum', 'community', 'المنتدى']]), ['#/tools', 'calculator', 'الحاسبات'], ...(life === 'prospective' ? [] : [['#/guides', 'guides', 'التعليمات']]), ...(acad ? [['#/postgrad', 'postgrad', 'الدراسات العليا'], ['#/career', 'career', 'المسار المهني']] : []), ['#/services', 'list', 'كل الخدمات']];
  const cov = ST?.teaching_rows ? Math.round(ST.rows_with_explanations * 100 / ST.teaching_rows) : null;
  const map = ST ? `<a class="mapc" href="#/map"><div class="mc-h"><h2>خريطة المعرفة الوطنية</h2><span class="mc-d">آخر تحديث ${fdate(ST.collector_generated_at)}</span></div>
    <div class="mc-n"><div class="n1"><b data-count="${ST.course_identities}">${nf(ST.course_identities)}</b><small>مقررًا دراسيًّا موثقًا</small></div><div class="n2"><b data-count="${ST.institutions}">${nf(ST.institutions)}</b><small>مؤسسة لها منهج موثق</small></div><div class="n3"><b data-count="${ST.explanation_files}">${nf(ST.explanation_files)}</b><small>كتاب شرح</small></div><div class="n4"><b data-count="${ST.questions}">${nf(ST.questions)}</b><small>سؤالًا معللًا</small></div></div>
    ${cov != null ? `<div class="mc-c"><span>المفردات التي لها شرح</span><i><u style="width:${cov}%"></u></i><b>${cov}٪</b></div>` : ''}<p>التغطية جزئية، وتتسع كلما وُثّق منهج جديد.</p></a>`
    : `<section class="mapc"><h2>خريطة المعرفة الوطنية</h2><p>تعذّر تحميل أرقام قاعدة المناهج الآن.</p><button type="button" class="btn small ghost" data-retry>أعد المحاولة</button></section>`;
  const rest = `<div class="homew"><div class="bento">${focus}<section class="dayq b-day" id="dayq" aria-label="تحدي اليوم"><div class="dq-sk"><i></i><i></i><i></i></div></section>${homeTiles(life, p, cs, C)}</div>
  <nav class="hscroll" aria-label="خدمات أخرى">${chips.map(([h, i, t]) => `<a href="${h}">${X.icon(i)}${t}</a>`).join('')}</nav>
  ${more.trim() ? `<div class="home-more">${more}</div>` : ''}${map}</div>`;
  if (!X.viewHome(rest)) return;
  X.counters(app);
  app.querySelector('[data-retry]')?.addEventListener('click', () => location.reload());
  app.querySelectorAll('[data-unbm]').forEach(b => b.onclick = () => { S.bm = (S.bm || []).filter(x => x.k !== b.dataset.unbm); save(); homeView(); });
  X.dayQ(document.getElementById('dayq'));
}
function returningHtml(p, cs) {
  const prog = cs.map(courseProgress); const done = prog.reduce((a, g) => a + g.done, 0), total = prog.reduce((a, g) => a + g.total, 0);
  const pct = total ? Math.round(done * 100 / total) : 0;
  const lastC = S.last && S.last.pid === p.prog && cs.find(c => c.oid === S.last.oid);
  const lastW = lastC && lastC.weeks.find(w => w.id === S.last.k);
  const cont = lastW ? `#/my/t/${p.prog}/${lastC.oid}/${lastW.id}` : '#/me';
  const recent = cs.flatMap(c => topicsOf(c).filter(w => S.topics[w.id]?.last).map(w => ({ c, w, t: S.topics[w.id] })))
    .sort((a, b) => String(b.t.last).localeCompare(String(a.t.last)) || (b.w.id === S.last?.k) - (a.w.id === S.last?.k)).slice(0, 3);
  let dueN = 0; cs.forEach(c => topicsOf(c).forEach(w => { const t = S.topics[w.id]; if (t && isDue(t)) dueN++; }));
  const exams = (S.exams || []).filter(e => daysAgo(e.date) <= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2);
  const tasks = (X.pendingTasks ? X.pendingTasks() : []).slice(0, 3);
  const weekDone = Object.values(S.topics).filter(t => t.done && daysAgo(t.done) < 7).length;
  const weekSeen = Object.values(S.topics).filter(t => t.last && daysAgo(t.last) < 7).length;
  const todayDone = Object.values(S.topics).filter(t => t.done === today()).length;
  const streak = S.streak?.n || 0;
  const inDays = d => { const n = -daysAgo(d); return n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : `بعد ${nf(n)} أيام`; };
  const up = [
    ...(dueN ? [`<li><a href="#/me">${X.icon('revision')}<span>${nf(dueN)} مفردة مستحقة للمراجعة الذكية اليوم</span></a></li>`] : []),
    ...exams.map(e => `<li><a href="#/me">${X.icon('exam')}<span>امتحان ${esc(e.course)} · ${inDays(e.date)}</span></a></li>`),
    ...tasks.map(t => `<li><a href="#/plan">${X.icon('organizer')}<span>${esc(t.t)}${t.due ? ` · ${inDays(t.due)}` : ''}</span></a></li>`)];
  const bm = (S.bm || []).filter(b => b.pid === p.prog).slice(0, 4);
  const goal = S.goal || 5;
  return `${focusCard({ k: 'مساحتك الدراسية', t: lastW ? lastW.t.slice(0, 84) : p.department, d: lastW ? `${lastC.name}${lastW.w ? ` · ${wkL(lastW.w)}` : ''}` : `${p.university} · ${stageLabel(p.stage)}`, h: cont, b: lastW ? 'واصل من حيث توقفت' : 'انتقل إلى منهجي', h2: lastW ? '#/me' : '#/start?reset=1', b2: lastW ? 'منهجي' : 'غيّر القسم', pct: total ? pct : null, note: total ? `${done ? `أنجزت ${nf(done)} من ${nf(total)} مفردة` : `أمامك ${nf(total)} مفردة في فصلك`} · ${weekDone ? `هذا الأسبوع ${nf(weekDone)} من هدفك ${nf(goal)}` : `هدف الأسبوع ${nf(goal)} مفردات`}${streak ? ` · ${streakTxt(streak)}` : ''}` : 'لم يُوثَّق منهج قسمك بعد، ويمكنك طلبه من صفحة منهجي.' })}
  <!--BENTO-->
  ${up.length ? `<section class="panel upnext"><h2 class="hic" data-hicon="organizer">ما ينتظرك</h2><ul class="uplist">${up.join('')}</ul></section>` : ''}
  ${recent.length ? `<section class="panel"><h2 class="hic" data-hicon="curriculum">آخر ما فتحته</h2><ul class="uplist">${recent.map(({ c, w }) => `<li><a href="#/my/t/${p.prog}/${c.oid}/${w.id}">${X.icon('curriculum')}<span><b dir="auto">${esc(w.t.slice(0, 80))}</b><small>${esc(c.name)}</small></span></a></li>`).join('')}</ul></section>` : ''}
  ${bm.length ? `<section class="panel"><h2 class="hic" data-hicon="library">محفوظاتي</h2><ul class="uplist">${bm.map(b => `<li class="bmrow"><a href="#/my/t/${b.pid}/${b.oid}/${b.k}">${X.icon('library')}<span><b dir="auto">${esc(b.t)}</b><small>${esc(b.c)}</small></span></a><button type="button" class="btn ghost small" data-unbm="${esc(b.k)}" aria-label="إزالة من المحفوظات">إزالة</button></li>`).join('')}</ul></section>` : ''}
  <section class="weekly" aria-label="خلاصة أسبوعك"><b>هذا الأسبوع</b>${weekSeen || weekDone ? `<span>فتحت ${nf(weekSeen)} مفردة</span><span>أنجزت ${nf(weekDone)}</span><span>${nf(S.xp)} نقطة إجمالًا</span>` : '<span>ابدأ أول مفردة من منهجك، فتظهر خلاصة أسبوعك هنا.</span>'}</section>`;
}
const streakTxt = n => n === 1 ? 'بدأت سلسلتك اليوم' : n === 2 ? 'يومان متتاليان' : n <= 10 ? `${nf(n)} أيام متتالية` : `${nf(n)} يومًا متتاليًا`;
const nf = n => Number(n || 0).toLocaleString('en');
const fdate = iso => { try { return new Date(iso).toLocaleDateString('ar-IQ-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return iso; } };
function coverageHtml(ST, I) {
  if (!ST) return '';
  const pct = ST.teaching_rows ? Math.round(ST.rows_with_explanations * 100 / ST.teaching_rows) : 0;
  return `<section class="panel coverage"><h2>قاعدة المناهج الوطنية</h2>
  <p class="meta">آخر تحديث لبيانات المناهج: ${fdate(ST.collector_generated_at)}. توقف الجمع الآلي بعد هذا التاريخ، وتُضاف المناهج الجديدة يدويًّا</p>
  <div class="covgrid">
    <div><h3>المناهج الرسمية المتاحة</h3><ul class="mini">
      <li><b>${nf(ST.institutions)} مؤسسة</b><small>${nf(ST.colleges)} كلية · ${nf(ST.departments)} قسمًا · ${nf(ST.programmes)} برنامجًا وعامًا دراسيًّا</small></li>
      <li><b>${nf(ST.course_identities)} مقررًا مميزًا</b><small>في ${nf(ST.offerings)} طرحًا مؤسسيًّا</small></li>
      <li><b>${nf(ST.teaching_rows)} سجل محتوى تعليمي</b><small>في ${nf(ST.teaching_weeks)} أسبوعًا تدريسيًّا (دون أسابيع الامتحانات والمراجعة)</small></li>
      <li><b>الأعوام الدراسية</b><small>${Object.entries(ST.years).map(([y, v]) => `${y}: ${nf(v.offerings)} مقررًا`).join(' · ')}</small></li></ul></div>
    <div><h3>جاهزية الشرح</h3><ul class="mini">
      <li><b>${nf(ST.offerings_with_explanations)} طرحًا له شرح</b><small>${nf(ST.rows_with_explanations)} سجلًّا مربوطًا بمحاضرة مشروحة (${pct}٪)</small></li>
      <li><b>${nf(ST.explanation_files)} ملف شرح</b><small>${nf(ST.questions)} سؤالًا · فُحصت آليًّا · ${nf(ST.reviewed_explanations)} منها راجعه مختص</small></li></ul></div>
  </div>
  <p class="meta">${esc(ST.coverage_note)}${ST.missing?.known_programmes_without_complete_curriculum != null ? ` ولدى المجمِّع ${nf(ST.missing.institutions_without_curriculum_evidence)} مؤسسة لم يعثر لها على وثيقة منهج بعد، ${ST.missing.fully_verified_curricula === 0 ? ' ولا يوجد حتى الآن منهج برنامج موثق بالكامل لدى المجمِّع.' : ''}` : ''} إذا لم يكن قسمك فيها بعدُ فاطلبه من «منهجي».</p></section>`;
}

/* ---------------- مركز الجودة والمزامنة (أرقام حقيقية من الملفات المزامَنة) ---------------- */
export async function qualityView() {
  const [ST, Q, H, QU] = await Promise.all(['data/syllabi/stats.json', 'data/quality.json', 'sync/history.json', 'data/syllabi/queue.json'].map(f => X.load(f).catch(() => null)));
  const DN = { medical: 'الطب والصحة', law: 'القانون', islamic: 'العلوم الإسلامية', computing: 'الحاسوب', engineering: 'الهندسة', business: 'الإدارة والاقتصاد', agriculture: 'الزراعة والبيئة', languages: 'اللغات', other: 'أخرى' };
  const byD = {}; (QU?.items || []).forEach(x => { const d = byD[x.discipline] ||= { c: 0, t: 0 }; d.c++; d.t += x.topics; });
  const qt = Q?.totals || {};
  X.view(`${X.pagenav('#/services', 'الخدمات')}<h1>مركز الجودة والمزامنة</h1>
  <p class="meta">كل رقم هنا محسوب من الملفات التي يقرؤها الموقع فعلًا، ويُعاد حسابه مع كل تحديث.</p>
  ${ST ? coverageHtml(ST) : '<p>لم تُجرَ مزامنة بعد.</p>'}
  <section class="panel"><h2>سجل المزامنة</h2>${H?.imports?.length ? `<ol class="mini">${H.imports.slice().reverse().slice(0, 15).map(i => `<li><b>${{ rollback: 'تراجع إلى', rebuild: 'إعادة بناء' }[i.kind] || 'استيراد'} ${esc(i.snapshot_id)}</b><small>${fdate(i.at)} · ${nf(i.rows)} صفًّا · جديد ${nf(i.rows_added)} · معدَّل ${nf(i.rows_changed)} · مسحوب ${nf(i.rows_withdrawn)} · روابط الشروح ${nf(i.links_after)}</small></li>`).join('')}</ol>` : '<p class="meta">لا سجل بعد.</p>'}</section>
  <section class="panel"><h2>جودة الشروح</h2><ul class="mini">
    <li><b>${nf(qt.courses)} ملف شرح، ${nf(qt.lectures)} محاضرة، ${nf(qt.questions)} سؤالًا</b><small>مفاتيح الإجابات كلها صالحة الترقيم</small></li>
    <li><b>${nf(qt.brief_lectures)} محاضرة موجزة (أقل من 120 كلمة)</b><small>و${nf(qt.detailed_lectures)} مفصلة (300 كلمة فأكثر)</small></li>
    <li><b>الحالة</b><small>${Object.entries(Q?.status || {}).map(([k, v]) => `${{ auto: 'فُحص آليًّا', reviewed: 'راجعه مختص', withdrawn: 'مسحوب لخلل' }[k] || k}: ${nf(v)}`).join(' · ')}</small></li></ul></section>
  <section class="panel"><h2>طابور إعداد المحتوى</h2><p>${nf(QU?.totals?.topics)} مفردة رسمية في ${nf(QU?.totals?.courses)} مقررًا تنتظر شرحًا، منها ${nf(QU?.totals?.sensitive_courses)} مقررًا في الطب والقانون والعلوم الإسلامية، ويظهر على شروحها تنبيه مشدد حتى يراجعها مختص.</p>
    <ul class="mini">${Object.entries(byD).sort((a, b) => b[1].t - a[1].t).map(([d, v]) => `<li><b>${DN[d] || d}</b><small>${nf(v.c)} مقررًا · ${nf(v.t)} مفردة</small></li>`).join('')}</ul>
    <p class="meta">${esc(QU?.rule || '')}</p>
    <details><summary>أكبر 20 مقررًا في الطابور</summary><ol class="mini">${(QU?.items || []).slice(0, 20).map(x => `<li><a href="#/my/c/${x.prog}/${x.oid}">${esc(x.course)}</a><small>${esc(x.university)} · ${esc(x.department)} · ${esc(x.year)} · ${nf(x.topics)} مفردة · ${x.lang === 'ar' ? 'عربي' : 'إنكليزي'}</small></li>`).join('')}</ol></details></section>`, 'services', 'الجودة والمزامنة');
}

/* ---------------- طلبات المناهج (للمشرف) ---------------- */
export async function renderRequestsAdmin(el) {
  const { data, error } = await (await sb()).from('curriculum_requests').select('*').or('period.is.null,period.neq.content-report').order('created_at', { ascending: false }).limit(500);
  if (error || !data) { el.innerHTML = `<p class="meta">تعذر تحميل طلبات المناهج.</p>`; return; }
  const cols = ['id', 'created_at', 'university', 'college', 'department', 'stage', 'period', 'course', 'note', 'notify', 'status'];
  el.innerHTML = `<h2>طلبات المناهج (${data.length})</h2><p class="meta">صدّرها لنظام جمع المناهج الوطني بصيغة CSV.</p>
    <button class="btn small" id="csv">تصدير CSV</button>
    <ul class="mini">${data.slice(0, 50).map(r => `<li><b>${esc(r.university)} — ${esc(r.department || r.college || '')}</b><small>${esc(r.stage || '')} ${esc(r.period || '')} ${esc(r.course || '')} · ${esc(r.status)} · ${esc(r.created_at.slice(0, 10))}</small>${r.note ? `<div>${esc(r.note)}</div>` : ''}</li>`).join('')}</ul>`;
  document.getElementById('csv').onclick = () => {
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '﻿' + [cols.join(','), ...data.map(r => cols.map(c => q(r[c])).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `curriculum_requests_${today()}.csv`; a.click();
  };
}

// لوحة طالب الدراسات العليا والباحث: كل ما فيها من مساحة البحث ومركز الدراسات العليا والمنظِّم الذي يكتبه بنفسه
export const PG_LIFE = ['pg_applicant', 'masters', 'phd', 'researcher'];
function pgHtml(life) {
  const w = S.work || {}; const P = w.project; const pg = w.pg || {};
  const LBL = { pg_applicant: 'متقدم إلى الدراسات العليا', masters: 'طالب ماجستير', phd: 'طالب دكتوراه', researcher: 'باحث' };
  const KIND = { final: 'بحث تخرج', masters: 'رسالة ماجستير', phd: 'أطروحة دكتوراه' };
  const ms = P?.ms || []; const mDone = ms.filter(m => m.done).length; const pct = ms.length ? Math.round(mDone * 100 / ms.length) : 0;
  const next = ms.find(m => !m.done);
  const days = pg.date ? Math.ceil((new Date(pg.date) - new Date(today())) / 864e5) : null;
  const inDays = d => { const n = -daysAgo(d); return n < 0 ? `متأخرة ${nf(-n)} يومًا` : n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : `بعد ${nf(n)} أيام`; };
  const tasks = (X.pendingTasks ? X.pendingTasks() : []).slice(0, 3);
  const app = life === 'pg_applicant';
  const cta = app ? ['#/postgrad', 'مركز الدراسات العليا'] : P ? ['#/project', life === 'masters' ? 'واصل رسالتك' : life === 'phd' ? 'واصل أطروحتك' : 'واصل بحثك'] : ['#/project', 'أنشئ مساحة بحثك'];
  const up = [
    ...(next ? [`<li><a href="#/project?t=ms">${X.icon('research')}<span><b>المرحلة التالية: ${esc(next.t)}</b><small>${next.due ? inDays(next.due) : 'دون موعد بعد'}</small></span></a></li>`] : []),
    ...(days != null && days >= 0 ? [`<li><a href="#/postgrad">${X.icon('postgrad')}<span><b>${esc(pg.goal ? `امتحان ${pg.goal}` : 'موعد التقديم أو الامتحان')}</b><small>${days === 0 ? 'اليوم' : `بقي ${nf(days)} يومًا`}</small></span></a></li>`] : []),
    ...tasks.map(t => `<li><a href="#/plan">${X.icon('organizer')}<span><b>${esc(t.t)}</b><small>${t.due ? inDays(t.due) : 'دون موعد'}</small></span></a></li>`)];
  const src = (w.sources || []).length, meet = (w.meetings || []).length;
  return `${focusCard({ k: `مساحتك البحثية · ${LBL[life]}`, t: P?.title ? P.title : app ? 'طريقك إلى الدراسات العليا' : 'خطة بحثك ومصادرك ولقاءاتك', d: P ? `${KIND[P.k] || 'مشروع بحثي'}${src ? ` · ${nf(src)} مصدرًا` : ''}${meet ? ` · ${nf(meet)} لقاءً مع المشرف` : ''}` : app ? (pg.goal || days != null ? [pg.goal ? `هدفك: ${pg.goal}` : '', days != null && days >= 0 ? (days ? `بقي ${nf(days)} يومًا على موعدك` : 'موعدك اليوم') : ''].filter(Boolean).join(' · ') : 'حدّد هدفك وموعدك لتظهر لك خطة أسبوعية') : 'العنوان والمراحل والمصادر في مكان واحد', h: cta[0], b: cta[1], h2: app ? '#/national' : '#/plan', b2: app ? 'تدرّب على الكفاءة' : 'منظِّمي', pct: ms.length ? pct : null, note: ms.length ? (mDone ? `أنجزت ${nf(mDone)} من ${nf(ms.length)} مراحل` : `المرحلة الأولى: ${ms[0].t}`) : '' })}
  <!--BENTO-->
  ${up.length ? `<section class="panel upnext"><h2 class="hic" data-hicon="organizer">ما ينتظرك</h2><ul class="uplist">${up.join('')}</ul></section>` : ''}
  <section class="weekly" aria-label="خلاصتك"><b>خلاصتك</b>${src || meet ? `${src ? `<span>${nf(src)} مصدرًا موثقًا</span>` : ''}${meet ? `<span>${nf(meet)} لقاءً مع المشرف</span>` : ''}<span>${nf(S.xp)} نقطة</span>` : '<span>أضف أول مصدر أو لقاء مع المشرف في مساحة البحث، فتظهر خلاصتك هنا.</span>'}</section>`;
}

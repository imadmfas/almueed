// «المعيد» — الاختبارات الوطنية للكفاءة: بنك الأسئلة، والتدريب بالتفسير، والاختبار التجريبي المؤقت، وسجل الأخطاء، وتحليل المستوى
// البيانات: data/national/index.json وbank-<المادة>.json (يبنيها tools/national/build_bank.py). تقدم الطالب في متصفحه فقط.
let X;
export function initNational(ctx) { X = ctx; }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IDX = () => X.load('data/national/index.json');
const BANK = s => X.load(`data/national/bank-${s}.json`);
const ICON = { computer: '💻', arabic: '📖', english: '🔤' };
const ORG = { ministry: ['وزاري موثق', 'o-min', 'سؤال من امتحان وزاري سابق موثق بمصدره الرسمي.'], published: ['عينة منشورة', 'o-pub', 'عينة نُشرت في قناة عامة غير رسمية، وقد تكون خياراتها معدلة. ليست سؤالًا وزاريًّا موثقًا.'], authored: ['تدريبي مؤلَّف', 'o-auth', 'سؤال تدريبي كُتب على محاور الامتحان الرسمية، وليس منقولًا من امتحان سابق.'] };
const REV = { approved: 'معتمد من مراجع أكاديمي', checked: 'راجعه المعيد علميًّا، بانتظار اعتماد مراجع مختص' };
const LET = { ar: ['أ', 'ب', 'ج', 'د', 'هـ'], en: ['A', 'B', 'C', 'D', 'E'] };
const K = 'nat:v1';
const TOP = { 'Grammar': 'القواعد والتراكيب', 'Language functions and dialogue': 'وظائف اللغة والمحادثة', 'Reading comprehension': 'فهم المقروء', 'Computer fundamentals and Windows': 'أساسيات الحاسوب وWindows', 'Internet email security and AI': 'الإنترنت والبريد والأمان والذكاء الاصطناعي' };
const tl = q => esc(q.st || TOP[q.t] || q.t);
// النص العربي الذي يقتبس جملة إنكليزية يُعزل اتجاهها حتى لا تنقلب علامات الاقتباس
const why = t => esc(t).replace(/«([^»]*[A-Za-z][^»]*)»/g, '«<bdi dir="ltr">$1</bdi>»');
const st = () => { const s = X.store.get(K, null) || {}; s.att ||= {}; s.mist ||= {}; s.exams ||= []; return s; };
const save = s => X.store.set(K, s);
const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
const num = n => String(n);
// العدد والمعدود: 1 و2 بلفظ المفرد والمثنى، و3–10 بالجمع، و11 فما فوق بالمفرد المنصوب
const cw = (n, [one, two, few, many]) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const qn = n => cw(n, ['سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا']);
const en = n => cw(n, ['اختبار واحد', 'اختباران', 'اختبارات', 'اختبارًا']);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = sec => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
const day = ts => new Date(ts).toLocaleDateString('ar-IQ-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
let timer = null, keyHandler = null;
const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } keyHandler = null; };
document.addEventListener('keydown', ev => keyHandler && keyHandler(ev));
const focusMode = on => document.body.classList.toggle('nat-focus', !!on);
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/national')) { stopTimer(); focusMode(false); } });

// تسجيل محاولة: يُحدَّث سجل المحاولات، ويدخل الخطأ سجل الأخطاء، ويخرج منه حين يجيب الطالب عنه صوابًا
function record(S, id, ok) {
  const a = S.att[id] || [0, 0, 0, 0]; a[0]++; if (ok) a[1]++; a[2] = ok ? 1 : 0; a[3] = Date.now(); S.att[id] = a;
  const m = S.mist[id];
  if (!ok) S.mist[id] = { n: (m?.n || 0) + 1, ts: Date.now(), ok: 0 };
  else if (m && !m.ok) m.ok = Date.now();
}
// السؤال المتروك في الاختبار يدخل سجل الأخطاء دون أن يُحسب محاولة في الدقة والتغطية
function skip(S, id) { const m = S.mist[id]; S.mist[id] = { n: (m && !m.ok ? m.n : 0) + 1, ts: Date.now(), ok: 0 }; }
const axisOf = (I, s, topic) => I.subjects[s].axes.findIndex(a => a.topics.includes(topic));
function levels(I, s, B, S) {
  const ax = I.subjects[s].axes.map(a => ({ name: a.name, total: a.count, seen: 0, n: 0, c: 0 }));
  for (const q of B.questions) { const a = S.att[q.id]; if (!a) continue; const x = ax[axisOf(I, s, q.t)]; x.seen++; x.n += a[0]; x.c += a[1]; }
  return ax;
}
const bar = (v, cls = '') => `<span class="nx-bar ${cls}" role="img" aria-label="${v}٪"><i style="width:${v}%"></i></span>`;
const badge = q => `<span class="nx-org ${ORG[q.org][1]}" title="${esc(ORG[q.org][2])}">${ORG[q.org][0]}</span>`;

/* ---------- الموجّه ---------- */
export async function nationalRoute(p, params) {
  stopTimer(); focusMode(false);
  const I = await IDX();
  const [a, b] = p;
  if (!a) return hub(I);
  if (a === 'mistakes') return mistakes(I);
  if (a === 'stats') return stats(I);
  if (a === 'sources') return sourcesView(I);
  if (a === 'review') return reviewTool(I, params);
  if (!I.subjects[a]) return X.notFound();
  if (!b) return subject(I, a);
  if (b === 'practice') return practice(I, a, params);
  if (b === 'exam') return params.get('go') ? examRun(I, a) : examSetup(I, a);
  if (b === 'result') return result(I, a, +params.get('id'));
  return X.notFound();
}

/* ---------- الصفحة الرئيسة للقسم ---------- */
async function hub(I) {
  const N = await X.load('data/national.json'); const S = st();
  const run = X.store.get('nat:run', null);
  const open = Object.values(S.mist).filter(m => !m.ok).length;
  const cards = await Promise.all(Object.entries(I.subjects).map(async ([s, v]) => {
    const B = await BANK(s); const L = levels(I, s, B, S);
    const seen = L.reduce((x, y) => x + y.seen, 0), c = L.reduce((x, y) => x + y.c, 0), n = L.reduce((x, y) => x + y.n, 0);
    return `<a class="card nx-subj" href="#/national/${s}"><div class="tile-icon">${ICON[s]}</div><h3>${esc(N.tracks.find(t => t.id === s)?.title || v.title)}</h3>
      <p>${qn(v.total)} في ${num(v.axes.length)} محاور · الامتحان ${v.questions.map(num).join(' أو ')} سؤالًا في ${num(v.minutes)} دقيقة</p>
      ${seen ? `<p class="meta">أجبت عن ${qn(seen)} · دقتك ${pct(c, n)}٪</p>${bar(pct(seen, v.total))}` : '<p class="meta">لم تبدأ بعد</p>'}</a>`;
  }));
  const tot = Object.values(I.subjects).reduce((x, v) => x + v.total, 0);
  const org = k => Object.values(I.subjects).reduce((x, v) => x + (v.origins[k] || 0), 0);
  X.view(`${X.pagenav('', '')}<h1>الامتحان الوطني للكفاءة</h1><p>${esc(N.intro)}</p>
  ${run ? `<div class="card nx-resume"><b>لديك اختبار تجريبي لم يكتمل في ${esc(I.subjects[run.s].title)}</b><p class="meta">الوقت المتبقي ${fmt(run.dur - (Date.now() - run.start) / 1000)}. الوقت يجري كما في الامتحان الحقيقي.</p><a class="btn" href="#/national/${run.s}/exam?go=1">أكمل الاختبار</a></div>` : ''}
  <div class="grid">${cards.join('')}</div>
  <section class="section"><h2>أدواتي</h2><div class="grid">
    <a class="card" href="#/national/mistakes"><div class="tile-icon">🧭</div><h3>سجل أخطائي</h3><p>${open ? `${qn(open)} تنتظر إعادة المحاولة` : 'لا أخطاء مسجلة الآن'}</p></a>
    <a class="card" href="#/national/stats"><div class="tile-icon">📊</div><h3>مستواي في كل محور</h3><p>${S.exams.length ? `${en(S.exams.length)} تجريبية مسجلة` : 'دقتك وتغطيتك لكل محور ونتائج اختباراتك'}</p></a>
    <a class="card" href="#/national/sources"><div class="tile-icon">📜</div><h3>التعليمات والمصادر</h3><p>عدد الأسئلة والمدة ودرجات النجاح من الصفحات الرسمية، وحالة إذن كل مصدر</p></a>
  </div></section>
  <section class="section"><h2>عن بنك الأسئلة</h2>
    <p>${qn(tot)}، ولكل سؤال علامة تبين أصله:</p>
    <ul class="nx-legend">
      <li>${badge({ org: 'ministry' })} ${num(org('ministry'))} — ${ORG.ministry[2]} لا يضم البنك حتى الآن أي سؤال وزاري موثق.</li>
      <li>${badge({ org: 'published' })} ${num(org('published'))} — ${ORG.published[2]}</li>
      <li>${badge({ org: 'authored' })} ${num(org('authored'))} — ${ORG.authored[2]}</li>
    </ul>
    <p class="meta">حالة المراجعة: ${qn(I.review.checked)} ${REV.checked}، و${num(I.review.approved)} ${REV.approved}. استُبعد ${qn(I.review.excluded)} مكررًا، وتُحقق آليًّا من مفاتيح ${qn(I.review.auto_verified)} محسوبًا (دوال Excel وتصاريف الأفعال والمشتقات). آخر مراجعة للتعليمات الرسمية: ${esc(I.checked)}.</p>
    <p class="meta"><a href="#/national/review">أداة المراجعة الأكاديمية للمختصين</a></p>
  </section>`, 'national', 'الامتحان الوطني للكفاءة');
}

/* ---------- صفحة المادة ---------- */
async function subject(I, s) {
  const N = await X.load('data/national.json'); const t = N.tracks.find(x => x.id === s) || {};
  const v = I.subjects[s], B = await BANK(s), S = st(), L = levels(I, s, B, S);
  const myMist = B.questions.filter(q => S.mist[q.id] && !S.mist[q.id].ok).length;
  const mine = S.exams.filter(e => e.s === s);
  X.view(`${X.pagenav('#/national', 'الامتحان الوطني')}<div class="crumbs"><a href="#/national">الامتحان الوطني للكفاءة</a> / ${esc(v.title)}</div>
  <h1>${ICON[s]} ${esc(t.title || v.title)}</h1>
  <div class="nx-actions"><a class="btn" href="#/national/${s}/practice">تدريب سريع بالتفسير</a><a class="btn ghost" href="#/national/${s}/exam">اختبار تجريبي مؤقت</a>${myMist ? `<a class="btn ghost" href="#/national/${s}/practice?mode=mistakes">أخطائي (${num(myMist)})</a>` : ''}</div>
  <section class="section"><h2>المحاور ومستواك فيها</h2><div class="nx-axes">${L.map((a, i) => `<div class="card nx-axis"><div class="nx-axis-h"><h3>${esc(a.name)}</h3><span class="meta">${qn(a.total)}</span></div>
    ${a.n ? `<p class="meta">دقتك ${pct(a.c, a.n)}٪ · غطّيت ${pct(a.seen, a.total)}٪ من أسئلة المحور</p>${bar(pct(a.c, a.n), pct(a.c, a.n) < 50 ? 'low' : '')}` : '<p class="meta">لم تتدرب على هذا المحور بعد</p>'}
    <a class="btn small" href="#/national/${s}/practice?ax=${i}">تدرّب على هذا المحور</a></div>`).join('')}</div></section>
  <section class="section card"><h2 style="margin-top:0">الامتحان كما تصفه التعليمات المنشورة</h2>
    <p>عدد الأسئلة ${v.questions.map(num).join(' أو ')} سؤالًا، والمدة ${num(v.minutes)} دقيقة، والاختبار إلكتروني بأسئلة اختيار من متعدد.${v.questions_note ? ` ${esc(v.questions_note)}` : ''}</p>
    <h3>درجة النجاح المطلوبة (من 100)</h3><ul>${v.pass.map(p => `<li>${esc(p.label)}: <b>${num(p.mark)}</b></li>`).join('')}</ul>
    <p class="meta">المصادر: ${v.sources.map(k => `<a href="${esc(I.pages[k].url)}" target="_blank" rel="noopener">${esc(I.pages[k].title)}</a>`).join('، ')}. روجعت في ${esc(I.checked)}، وقد تتغير التعليمات، فتحقق من مركز الامتحان قبل الحجز.</p></section>
  ${mine.length ? `<section class="section"><h2>آخر اختباراتك</h2><ul class="nx-hist">${mine.slice(0, 5).map(histItem).join('')}</ul></section>` : ''}
  ${t.about ? `<section class="section card"><h2 style="margin-top:0">خطة المراجعة</h2>${t.about}</section>` : ''}`, 'national', v.title);
}
const histItem = e => `<li><a href="#/national/${e.s}/result?id=${e.id}"><b>${num(e.score)} من 100</b> · ${num(e.c)} صحيحة من ${num(e.n)}${e.target ? ` · ${e.score >= e.target ? 'ناجح' : 'دون'} درجة ${num(e.target)}` : ''}</a><span class="meta"> ${day(e.id)}</span></li>`;

/* ---------- بناء مجموعة أسئلة ---------- */
// الأسئلة المرتبطة بقطعة واحدة تبقى معًا، ولا يُختار من عائلة القالب الواحد أكثر من الحد
function pick(pool, n, famCap, prefer = () => 0) {
  const groups = new Map();
  for (const q of pool) { const k = q.p || q.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
  const list = shuffle([...groups.values()]).sort((a, b) => prefer(b) - prefer(a));
  const out = [], fam = {};
  for (const g of list) {
    if (out.length >= n) break;
    if (out.length + g.length > n) continue;
    const f = g[0].fam; if (f && (fam[f] || 0) >= famCap) continue;
    if (f) fam[f] = (fam[f] || 0) + 1;
    out.push(...g);
  }
  return out;
}

/* ---------- التدريب بالتفسير ---------- */
async function practice(I, s, params) {
  const v = I.subjects[s], B = await BANK(s), S = st();
  const ax = params.get('ax'), mode = params.get('mode') || '', org = params.get('org') || '';
  const n = Math.min(50, +(params.get('n') || 10));
  let pool = B.questions;
  if (ax !== null && v.axes[+ax]) pool = pool.filter(q => v.axes[+ax].topics.includes(q.t));
  if (org) pool = pool.filter(q => q.org === org);
  if (mode === 'mistakes') pool = pool.filter(q => S.mist[q.id] && !S.mist[q.id].ok);
  const title = mode === 'mistakes' ? 'إعادة الاختبار في أخطائي' : ax !== null && v.axes[+ax] ? `تدريب: ${v.axes[+ax].name}` : 'تدريب سريع بالتفسير';
  if (!pool.length) {
    X.view(`${X.pagenav(`#/national/${s}`, v.title)}<h1>${esc(title)}</h1><div class="empty">${mode === 'mistakes' ? 'لا أخطاء تنتظرك في هذه المادة. أحسنت.' : 'لا أسئلة بهذا الاختيار.'} <a href="#/national/${s}">عُد إلى المادة</a></div>`, 'national', title);
    return;
  }
  // الأولوية: ما لم يُجب عنه، ثم ما أخطأ فيه آخر مرة
  const prefer = g => { const a = S.att[g[0].id]; return !a ? 2 : a[2] === 0 ? 1 : 0; };
  const qs = mode === 'mistakes' ? pool.slice(0, n) : pick(pool, n, 3, prefer);
  const sizes = [10, 20, 30];
  X.view(`${X.pagenav(`#/national/${s}`, v.title)}<div class="crumbs"><a href="#/national">الامتحان الوطني</a> / <a href="#/national/${s}">${esc(v.title)}</a></div>
  <h1>${esc(title)}</h1>
  <div class="nx-opts"><span class="meta">عدد الأسئلة:</span>${sizes.map(k => `<a class="nx-chip${k === n ? ' on' : ''}" href="${link(s, { ax, mode, org, n: k })}">${num(k)}</a>`).join('')}
  <span class="meta">الأصل:</span>${[['', 'الكل'], ['published', 'المنشورة'], ['authored', 'المؤلفة']].map(([k, l]) => `<a class="nx-chip${k === org ? ' on' : ''}" href="${link(s, { ax, mode, org: k, n })}">${l}</a>`).join('')}</div>
  <div id="nxrun"></div>`, 'national', title);
  runPractice(document.getElementById('nxrun'), I, s, B, qs, () => practice(I, s, params));
}
const link = (s, o) => `#/national/${s}/practice?` + Object.entries(o).filter(([, v]) => v !== null && v !== '' && v !== undefined).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

function qHtml(B, q, i, total, chosen, extra = '') {
  const L = LET[q.lang === 'en' ? 'en' : 'ar'], dir = q.lang === 'en' ? 'ltr' : 'rtl';
  return `<article class="nx-q" dir="${dir}">
    <div class="nx-q-h" dir="rtl"><span class="nx-n">${num(i + 1)} / ${num(total)}</span><span class="pill">${tl(q)}</span>${badge(q)}${extra}</div>
    ${q.p ? `<details class="nx-passage" open><summary dir="rtl">القطعة</summary><p>${esc(B.passages[q.p])}</p></details>` : ''}
    <h2 class="nx-stem">${esc(q.q)}</h2>
    <div class="nx-opts-list" role="radiogroup">${q.o.map(([id, t], j) => `<button type="button" class="nx-opt${chosen === id ? ' sel' : ''}" data-id="${id}" role="radio" aria-checked="${chosen === id}"><span class="nx-let">${L[j]}</span><bdi>${esc(t)}</bdi></button>`).join('')}</div>
  </article>`;
}
function explain(I, q, ok) {
  const src = q.org === 'published' ? q.src.map(k => I.sources.find(x => x.id === k)).filter(Boolean) : [];
  return `<div class="nx-why ${ok ? 'ok' : 'bad'}" role="status"><b>${ok ? '✔ إجابة صحيحة' : '✘ إجابة غير صحيحة'}</b><p>${why(q.why)}</p>
    <p class="meta">${badge(q)} ${REV[q.rev] || ''}${src.length ? ` · المصدر: ${src.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join('، ')}` : ''}</p></div>`;
}

function runPractice(el, I, s, B, qs, again) {
  let i = 0; const res = [];
  const draw = () => {
    const q = qs[i];
    el.innerHTML = qHtml(B, q, i, qs.length, null) + `<div id="nxw"></div><div class="nx-nav"><button class="btn" id="nxnext" hidden>${i + 1 < qs.length ? 'السؤال التالي' : 'أنهِ وأرني النتيجة'}</button></div>`;
    el.querySelectorAll('.nx-opt').forEach(b => b.onclick = () => answer(b.dataset.id));
    document.getElementById('nxnext').onclick = () => { i++; i < qs.length ? draw() : summary(); };
    if (i) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const answer = id => {
    const q = qs[i]; if (res[i]) return;
    const ok = id === q.a; res[i] = { id: q.id, ok, t: q.t };
    const S = st(); record(S, q.id, ok); save(S);
    el.querySelectorAll('.nx-opt').forEach(b => { b.disabled = true; if (b.dataset.id === q.a) b.classList.add('right'); else if (b.dataset.id === id) b.classList.add('wrong'); });
    document.getElementById('nxw').innerHTML = explain(I, q, ok);
    const nx = document.getElementById('nxnext'); nx.hidden = false; nx.focus({ preventScroll: true });
    document.getElementById('nxw').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const summary = () => {
    const c = res.filter(r => r.ok).length, wrong = res.filter(r => !r.ok);
    const by = {}; res.forEach(r => { const k = I.subjects[s].axes[axisOf(I, s, r.t)].name; by[k] ||= [0, 0]; by[k][1]++; if (r.ok) by[k][0]++; });
    el.innerHTML = `<div class="card nx-sum"><h2 style="margin-top:0">أجبت صوابًا عن ${num(c)} من ${num(res.length)} (${pct(c, res.length)}٪)</h2>
      <ul class="nx-axlist">${Object.entries(by).map(([k, [a, b]]) => `<li><span>${esc(k)}</span><span>${num(a)} / ${num(b)}</span>${bar(pct(a, b), pct(a, b) < 50 ? 'low' : '')}</li>`).join('')}</ul>
      <p class="meta">${wrong.length ? `دخلت الأسئلة التي أخطأت فيها سجل أخطائك، وتخرج منه حين تجيب عنها صوابًا.` : 'لم تخطئ في أي سؤال.'}</p>
      <div class="nx-actions"><button class="btn" id="nxagain">جلسة جديدة</button>${wrong.length ? `<a class="btn ghost" href="#/national/${s}/practice?mode=mistakes">أعد اختباري في أخطائي</a>` : ''}<a class="btn ghost" href="#/national/${s}">صفحة المادة</a></div></div>`;
    document.getElementById('nxagain').onclick = again;
  };
  draw();
}

/* ---------- الاختبار التجريبي ---------- */
async function examSetup(I, s) {
  const v = I.subjects[s], run = X.store.get('nat:run', null);
  const lastT = X.store.get('nat:target:' + s, '');
  X.view(`${X.pagenav(`#/national/${s}`, v.title)}<div class="crumbs"><a href="#/national">الامتحان الوطني</a> / <a href="#/national/${s}">${esc(v.title)}</a></div>
  <h1>اختبار تجريبي: ${esc(v.title)}</h1>
  <p>أسئلة عشوائية من البنك موزعة على محاور الامتحان الرسمية، بعداد تنازلي ${num(v.minutes)} دقيقة، ودون إظهار الإجابات حتى التسليم. بعد التسليم يُصحح الاختبار إلكترونيًّا وتظهر النتيجة من 100 مع تحليل كل محور.</p>
  ${run ? `<div class="card nx-resume"><b>لديك اختبار لم يكتمل في ${esc(I.subjects[run.s].title)}.</b> <a class="btn small" href="#/national/${run.s}/exam?go=1">أكمله</a> <button class="btn small ghost" id="nxdrop">ألغه</button></div>` : ''}
  <form id="nxset" class="card nx-setup">
    <fieldset><legend>عدد الأسئلة</legend>${v.questions.map((k, i) => `<label class="nx-radio"><input type="radio" name="n" value="${k}" ${i ? '' : 'checked'}> ${qn(k)}</label>`).join('')}${v.questions_note ? `<p class="meta">${esc(v.questions_note)}</p>` : ''}</fieldset>
    <fieldset><legend>درجتك المستهدفة (لمقارنة نتيجتك)</legend><select name="target" aria-label="درجتك المستهدفة"><option value="">بلا درجة مستهدفة</option>${v.pass.map(p => `<option value="${p.mark}" ${String(p.mark) + '|' + p.label === lastT ? 'selected' : ''} data-l="${esc(p.label)}">${esc(p.label)} — ${num(p.mark)}</option>`).join('')}</select></fieldset>
    <p class="meta">${esc(I.weights_note)}</p>
    <button class="btn" type="submit">ابدأ الاختبار</button>
  </form>`, 'national', 'اختبار تجريبي');
  const drop = document.getElementById('nxdrop'); if (drop) drop.onclick = () => { X.store.set('nat:run', null); examSetup(I, s); };
  document.getElementById('nxset').onsubmit = async e => {
    e.preventDefault();
    if (run && !confirmInline(e.target, 'سيُلغى الاختبار غير المكتمل. اضغط «ابدأ الاختبار» مرة أخرى للتأكيد.')) return;
    const f = new FormData(e.target), n = +f.get('n'), opt = e.target.target.selectedOptions[0];
    X.store.set('nat:target:' + s, opt.value ? opt.value + '|' + opt.dataset.l : '');
    const B = await BANK(s), ids = build(I, s, B, n);
    X.store.set('nat:run', { s, ids, ans: {}, flag: {}, i: 0, start: Date.now(), dur: v.minutes * 60, target: +opt.value || 0, tlabel: opt.dataset.l || '' });
    location.hash = `#/national/${s}/exam?go=1`;
  };
}
function confirmInline(form, msg) {
  if (form.dataset.sure) return true;
  form.dataset.sure = 1; form.insertAdjacentHTML('beforeend', `<p class="nx-warn">${esc(msg)}</p>`); return false;
}
// توزيع متساوٍ تقريبًا على المحاور الرسمية، مع تعويض نقص أي محور من بقية المحاور
function build(I, s, B, n) {
  const axes = I.subjects[s].axes, share = axes.map((_, i) => Math.floor(n / axes.length) + (i < n % axes.length ? 1 : 0));
  const used = new Set(), out = [];
  axes.forEach((a, i) => { const got = pick(B.questions.filter(q => a.topics.includes(q.t)), share[i], 2); got.forEach(q => used.add(q.id)); out.push(got); });
  let flat = out.flat();
  if (flat.length < n) flat = flat.concat(pick(B.questions.filter(q => !used.has(q.id)), n - flat.length, 3));
  return flat.slice(0, n).map(q => q.id);
}

async function examRun(I, s) {
  const run = X.store.get('nat:run', null);
  if (!run || run.s !== s) { location.hash = `#/national/${s}/exam`; return; }
  const v = I.subjects[s], B = await BANK(s), byId = new Map(B.questions.map(q => [q.id, q]));
  const qs = run.ids.map(id => byId.get(id)).filter(Boolean);
  const put = () => X.store.set('nat:run', run);
  const left = () => run.dur - (Date.now() - run.start) / 1000;
  focusMode(true);
  X.view(`${X.pagenav(`#/national/${s}`, v.title)}<div class="nx-exam">
    <div class="nx-top" role="toolbar" aria-label="شريط الاختبار">
      <span class="nx-timer" id="nxt" aria-live="off" title="الوقت المتبقي">${fmt(left())}</span>
      <span class="nx-count" id="nxc"></span>
      <button type="button" class="btn small ghost" id="nxpal" aria-expanded="false">الأسئلة</button>
      <button type="button" class="btn small" id="nxsub">تسليم</button>
    </div>
    <div class="nx-palette" id="nxp" hidden></div>
    <div id="nxq"></div>
    <div class="nx-confirm" id="nxconf" hidden></div>
    <div class="nx-bottom"><button type="button" class="btn ghost" id="nxprev">→ السابق</button><button type="button" class="btn ghost nx-flag" id="nxflag" aria-pressed="false">⚑ علّم للمراجعة</button><button type="button" class="btn" id="nxnxt">التالي ←</button></div>
  </div>`, 'national', `اختبار ${v.title}`);
  const $ = id => document.getElementById(id);
  const answered = () => Object.keys(run.ans).length;
  const draw = () => {
    const q = qs[run.i];
    $('nxq').innerHTML = qHtml(B, q, run.i, qs.length, run.ans[q.id]);
    $('nxq').querySelectorAll('.nx-opt').forEach(b => b.onclick = () => { run.ans[q.id] = b.dataset.id; put(); $('nxq').querySelectorAll('.nx-opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', x === b); }); meta(); });
    $('nxprev').disabled = run.i === 0;
    $('nxnxt').textContent = run.i + 1 < qs.length ? 'التالي ←' : 'المراجعة والتسليم';
    $('nxflag').setAttribute('aria-pressed', !!run.flag[q.id]); $('nxflag').classList.toggle('on', !!run.flag[q.id]);
    meta(); window.scrollTo(0, 0);
  };
  const meta = () => {
    $('nxc').textContent = `${num(run.i + 1)} / ${num(qs.length)} · أجبت ${num(answered())}`;
    $('nxp').innerHTML = `<p class="meta">اضغط رقمًا للانتقال إليه. المظلل مُجاب، والمعلَّم بعلامة ⚑ تريد مراجعته.</p><div class="nx-grid">${qs.map((q, k) => `<button type="button" class="${run.ans[q.id] ? 'done' : ''}${run.flag[q.id] ? ' flag' : ''}${k === run.i ? ' cur' : ''}" data-k="${k}" aria-label="السؤال ${k + 1}${run.ans[q.id] ? '، مُجاب' : ''}${run.flag[q.id] ? '، معلَّم' : ''}">${num(k + 1)}</button>`).join('')}</div>`;
    $('nxp').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { run.i = +b.dataset.k; put(); togglePal(false); draw(); });
  };
  const togglePal = on => { $('nxp').hidden = !on; $('nxpal').setAttribute('aria-expanded', on); };
  $('nxpal').onclick = () => togglePal($('nxp').hidden);
  $('nxprev').onclick = () => { if (run.i > 0) { run.i--; put(); draw(); } };
  $('nxnxt').onclick = () => { if (run.i + 1 < qs.length) { run.i++; put(); draw(); } else ask(); };
  $('nxflag').onclick = () => { const id = qs[run.i].id; run.flag[id] = !run.flag[id]; put(); draw(); };
  const ask = () => {
    const blank = qs.length - answered(), fl = Object.values(run.flag).filter(Boolean).length;
    $('nxconf').hidden = false;
    $('nxconf').innerHTML = `<p><b>${blank ? `بقي ${qn(blank)} بلا إجابة` : 'أجبت عن كل الأسئلة'}</b>${fl ? ` · ${num(fl)} معلَّمة للمراجعة` : ''}. بعد التسليم لا يمكن تعديل الإجابات.</p><div class="nx-actions"><button class="btn" id="nxyes">سلّم الآن</button><button class="btn ghost" id="nxno">متابعة الاختبار</button></div>`;
    $('nxyes').onclick = () => finish(false); $('nxno').onclick = () => { $('nxconf').hidden = true; };
    $('nxconf').scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  $('nxsub').onclick = ask;
  const finish = auto => {
    stopTimer(); focusMode(false);
    const S = st(); let c = 0; const by = {};
    qs.forEach(q => { const ok = run.ans[q.id] === q.a; if (ok) c++; if (run.ans[q.id]) record(S, q.id, ok); else skip(S, q.id); const k = axisOf(I, s, q.t); by[k] ||= [0, 0]; by[k][1]++; if (ok) by[k][0]++; });
    const used = Math.min(run.dur, Math.round((Date.now() - run.start) / 1000));
    const e = { id: Date.now(), s, n: qs.length, c, score: pct(c, qs.length), target: run.target, tlabel: run.tlabel, used, auto, by, ids: run.ids, ans: run.ans };
    S.exams.unshift(e); S.exams = S.exams.slice(0, 40); save(S);
    X.store.set('nat:run', null);
    location.hash = `#/national/${s}/result?id=${e.id}`;
  };
  keyHandler = ev => {
    if (!document.querySelector('.nx-exam') || ev.target.closest('input,select,textarea')) return;
    const k = '1234'.indexOf(ev.key) >= 0 ? '1234'.indexOf(ev.key) : 'أبجد'.indexOf(ev.key);
    if (k >= 0) { const b = document.querySelectorAll('.nx-opt')[k]; if (b) b.click(); }
    if (ev.key === 'ArrowLeft') $('nxnxt').click(); if (ev.key === 'ArrowRight') $('nxprev').click();
  };
  const tick = () => {
    const l = left(); const t = $('nxt'); if (!t) return stopTimer();
    t.textContent = fmt(l); t.classList.toggle('warn', l <= 300); t.classList.toggle('crit', l <= 60);
    if (l <= 300 && !run.warned) { run.warned = 1; put(); t.setAttribute('aria-live', 'assertive'); t.title = 'بقيت خمس دقائق'; }
    if (l <= 0) finish(true);
  };
  if (left() <= 0) return finish(true);
  draw(); timer = setInterval(tick, 1000);
}

async function result(I, s, id) {
  const S = st(), e = S.exams.find(x => x.id === id); const v = I.subjects[s];
  if (!e) return X.notFound();
  const B = await BANK(s), byId = new Map(B.questions.map(q => [q.id, q]));
  const qs = e.ids.map(i => byId.get(i)).filter(Boolean);
  const blank = qs.filter(q => !e.ans[q.id]).length, wrong = qs.length - e.c - blank;
  const ax = v.axes.map((a, i) => ({ name: a.name, c: e.by[i]?.[0] || 0, n: e.by[i]?.[1] || 0 })).filter(a => a.n);
  const weak = [...ax].sort((a, b) => a.c / a.n - b.c / b.n)[0];
  const pass = e.target ? e.score >= e.target : null;
  X.view(`${X.pagenav(`#/national/${s}`, v.title)}<div class="crumbs"><a href="#/national">الامتحان الوطني</a> / <a href="#/national/${s}">${esc(v.title)}</a></div>
  <h1>نتيجة الاختبار التجريبي</h1>
  <div class="card nx-score ${pass === null ? '' : pass ? 'pass' : 'fail'}">
    <div class="nx-big"><b>${num(e.score)}</b><span>من 100</span></div>
    <div><p><b>${pass === null ? 'لم تحدد درجة مستهدفة' : pass ? `ناجح وفق درجة ${num(e.target)}` : `دون درجة ${num(e.target)} المطلوبة بفارق ${num(e.target - e.score)}`}</b>${e.tlabel ? `<br><span class="meta">${esc(e.tlabel)}</span>` : ''}</p>
    <p class="meta">${num(e.c)} صحيحة · ${num(wrong)} خاطئة · ${num(blank)} بلا إجابة · الوقت المستعمل ${fmt(e.used)} من ${fmt(v.minutes * 60)}${e.auto ? ' · سُلّم تلقائيًّا عند انتهاء الوقت' : ''} · ${day(e.id)}</p></div>
  </div>
  <section class="section"><h2>تحليل المحاور</h2><ul class="nx-axlist">${ax.map(a => `<li><span>${esc(a.name)}</span><span>${num(a.c)} / ${num(a.n)}</span>${bar(pct(a.c, a.n), pct(a.c, a.n) < 50 ? 'low' : '')}</li>`).join('')}</ul>
  ${weak && weak.c < weak.n ? `<p>أضعف محاورك في هذا الاختبار: <b>${esc(weak.name)}</b> (${pct(weak.c, weak.n)}٪). <a href="#/national/${s}/practice?ax=${v.axes.findIndex(a => a.name === weak.name)}">تدرّب عليه الآن</a>.</p>` : ''}</section>
  <div class="nx-actions"><a class="btn" href="#/national/${s}/exam">اختبار تجريبي جديد</a>${wrong + blank ? `<a class="btn ghost" href="#/national/${s}/practice?mode=mistakes">أعد اختباري في أخطائي</a>` : ''}<a class="btn ghost" href="#/national/stats">مستواي</a></div>
  <section class="section"><h2>مراجعة الإجابات</h2>
  <div class="nx-opts"><button class="nx-chip on" data-f="bad">الخاطئة وغير المجاب عنها</button><button class="nx-chip" data-f="all">كل الأسئلة</button></div>
  <div id="nxrev"></div></section>`, 'national', 'نتيجة الاختبار');
  const drawRev = f => {
    document.getElementById('nxrev').innerHTML = qs.map((q, i) => ({ q, i })).filter(({ q }) => f === 'all' || e.ans[q.id] !== q.a).map(({ q, i }) => {
      const mine = e.ans[q.id], L = LET[q.lang === 'en' ? 'en' : 'ar'];
      return `<div class="nx-rev" dir="${q.lang === 'en' ? 'ltr' : 'rtl'}"><div class="nx-q-h" dir="rtl"><span class="nx-n">${num(i + 1)}</span><span class="pill">${tl(q)}</span>${badge(q)}</div>
        ${q.p ? `<details class="nx-passage"><summary dir="rtl">القطعة</summary><p>${esc(B.passages[q.p])}</p></details>` : ''}<p class="nx-stem">${esc(q.q)}</p>
        <ul class="nx-ans">${q.o.map(([oid, t], j) => `<li class="${oid === q.a ? 'right' : oid === mine ? 'wrong' : ''}"><span class="nx-let">${L[j]}</span><bdi>${esc(t)}</bdi>${oid === q.a ? ' <span class="nx-tag">الإجابة الصحيحة</span>' : oid === mine ? ' <span class="nx-tag">إجابتك</span>' : ''}</li>`).join('')}</ul>
        ${mine ? '' : '<p class="meta" dir="rtl">لم تُجب عن هذا السؤال.</p>'}<div class="nx-why ${mine === q.a ? 'ok' : 'bad'}" dir="rtl"><p>${why(q.why)}</p></div></div>`;
    }).join('') || '<div class="empty">لا أخطاء في هذا الاختبار.</div>';
  };
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); drawRev(b.dataset.f); });
  drawRev('bad');
}

/* ---------- سجل الأخطاء ---------- */
async function mistakes(I) {
  const S = st();
  const parts = await Promise.all(Object.keys(I.subjects).map(async s => {
    const B = await BANK(s), list = B.questions.filter(q => S.mist[q.id] && !S.mist[q.id].ok).sort((a, b) => S.mist[b.id].ts - S.mist[a.id].ts);
    const fixed = B.questions.filter(q => S.mist[q.id]?.ok).length;
    return { s, list, fixed };
  }));
  const any = parts.some(p => p.list.length || p.fixed);
  X.view(`${X.pagenav('#/national', 'الامتحان الوطني')}<h1>سجل أخطائي</h1>
  <p>يدخل السجلَّ كل سؤال أخطأت فيه أو تركته في التدريب أو الاختبار التجريبي، ويخرج منه حين تجيب عنه صوابًا في إعادة الاختبار.</p>
  ${any ? parts.map(({ s, list, fixed }) => `<section class="section"><h2>${ICON[s]} ${esc(I.subjects[s].title)}</h2>
    <p class="meta">${qn(list.length)} تنتظر إعادة المحاولة${fixed ? ` · صححت ${qn(fixed)} من قبل` : ''}</p>
    ${list.length ? `<a class="btn small" href="#/national/${s}/practice?mode=mistakes&n=${Math.min(50, list.length)}">أعد اختباري فيها</a>
    <ul class="nx-mlist">${list.slice(0, 30).map(q => `<li dir="auto"><bdi>${esc(q.q.length > 110 ? q.q.slice(0, 110) + '…' : q.q)}</bdi> <span class="meta">· ${tl(q)} · أخطأت ${cw(S.mist[q.id].n, ['مرة واحدة', 'مرتين', 'مرات', 'مرة'])}</span></li>`).join('')}</ul>${list.length > 30 ? `<p class="meta">وغيرها ${qn(list.length - 30)}.</p>` : ''}` : ''}</section>`).join('')
    : '<div class="empty">لا أخطاء مسجلة بعد. ابدأ <a href="#/national">تدريبًا أو اختبارًا تجريبيًّا</a>.</div>'}`, 'national', 'سجل أخطائي');
}

/* ---------- المستوى في كل محور ---------- */
async function stats(I) {
  const S = st();
  const parts = await Promise.all(Object.keys(I.subjects).map(async s => {
    const B = await BANK(s), L = levels(I, s, B, S), ex = S.exams.filter(e => e.s === s);
    // المحاور الفرعية الأضعف (حيث أُجيب عن 3 أسئلة فأكثر)
    const sub = {}; B.questions.forEach(q => { const a = S.att[q.id]; if (!a || !q.st) return; sub[q.st] ||= [0, 0]; sub[q.st][0] += a[1]; sub[q.st][1] += a[0]; });
    const weakSub = Object.entries(sub).filter(([, [, n]]) => n >= 3).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 3);
    return { s, L, ex, weakSub };
  }));
  X.view(`${X.pagenav('#/national', 'الامتحان الوطني')}<h1>مستواي في كل محور</h1>
  <p class="meta">الدقة نسبة إجاباتك الصحيحة في كل محاولاتك، والتغطية نسبة أسئلة المحور التي أجبت عنها مرة على الأقل. تُحفظ البيانات في متصفحك على هذا الجهاز.</p>
  ${parts.map(({ s, L, ex, weakSub }) => {
    const n = L.reduce((x, a) => x + a.n, 0), c = L.reduce((x, a) => x + a.c, 0);
    const sc = ex.map(e => e.score), best = sc.length ? Math.max(...sc) : null, avg = sc.length ? Math.round(sc.reduce((x, y) => x + y, 0) / sc.length) : null;
    return `<section class="section card"><h2 style="margin-top:0">${ICON[s]} ${esc(I.subjects[s].title)}</h2>
    ${n ? `<p>الدقة العامة <b>${pct(c, n)}٪</b> في ${num(n)} محاولة.</p>` : '<p class="meta">لا محاولات بعد.</p>'}
    <ul class="nx-axlist">${L.map((a, i) => `<li><span><a href="#/national/${s}/practice?ax=${i}">${esc(a.name)}</a></span><span>${a.n ? `${pct(a.c, a.n)}٪ دقة · ${pct(a.seen, a.total)}٪ تغطية` : 'لم تبدأ'}</span>${bar(a.n ? pct(a.c, a.n) : 0, a.n && pct(a.c, a.n) < 50 ? 'low' : '')}</li>`).join('')}</ul>
    ${weakSub.length ? `<p>موضوعات تحتاج إلى عناية: ${weakSub.map(([k, [a, b]]) => `<b>${esc(k)}</b> (${pct(a, b)}٪)`).join('، ')}.</p>` : ''}
    ${ex.length ? `<h3>الاختبارات التجريبية</h3><p>${en(ex.length)} · أفضل نتيجة ${num(best)} · المعدل ${num(avg)}${ex.length > 1 ? ` · آخر نتيجة ${num(ex[0].score)} ${ex[0].score > ex[1].score ? '(تحسن)' : ex[0].score < ex[1].score ? '(تراجع)' : '(ثبات)'}` : ''}</p>
      <div class="nx-spark" aria-label="نتائج الاختبارات من الأقدم إلى الأحدث">${[...ex].reverse().slice(-12).map(e => `<span style="height:${Math.max(6, e.score)}%" title="${e.score}"></span>`).join('')}</div>
      <ul class="nx-hist">${ex.slice(0, 5).map(histItem).join('')}</ul>` : `<p><a href="#/national/${s}/exam">ابدأ أول اختبار تجريبي</a></p>`}</section>`;
  }).join('')}`, 'national', 'مستواي');
}

/* ---------- التعليمات والمصادر ---------- */
function sourcesView(I) {
  const P = { scope_only: 'مصدر رسمي لنطاق الامتحان وتعليماته', not_granted: 'لا إذن بإعادة النشر: رابط للاستزادة فقط', granted: 'مصرح بإعادة النشر', unknown: 'لم يُتحقق' };
  const groups = [['official_scope', 'الصفحات الرسمية للمراكز والجامعات'], ['unofficial_public_examples', 'قنوات عامة غير رسمية فيها عينات'], ['unofficial_resource_index', 'فهارس ومنصات وملفات غير رسمية']];
  X.view(`${X.pagenav('#/national', 'الامتحان الوطني')}<h1>التعليمات والمصادر</h1>
  <section class="card"><h2 style="margin-top:0">ما أكدته الصفحات الرسمية</h2>
  <ul>${Object.entries(I.subjects).map(([, v]) => `<li><b>${esc(v.title)} (${esc(v.code)})</b>: ${v.questions.map(num).join(' أو ')} سؤالًا في ${num(v.minutes)} دقيقة. المحاور: ${v.axes.map(a => esc(a.name)).join('، ')}.</li>`).join('')}</ul>
  <p>${esc(I.fees_note)}</p><p class="meta">روجعت الصفحات في ${esc(I.checked)}: ${Object.values(I.pages).map(p => `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a> (${esc(p.seen)})`).join('، ')}.</p></section>
  <section class="section"><h2>مصادر جمع الأسئلة وحالة إذن النشر</h2><p>${esc(I.permission_note)}</p>
  ${groups.map(([k, t]) => { const L = I.sources.filter(x => x.type === k); return L.length ? `<h3>${t} (${num(L.length)})</h3><ul class="nx-src">${L.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener nofollow">${esc(x.title)}</a> <span class="nx-perm ${x.permission}">${P[x.permission] || P.unknown}</span>${x.note ? `<div class="meta">${esc(x.note)}</div>` : ''}</li>`).join('')}</ul>` : ''; }).join('')}</section>`, 'national', 'التعليمات والمصادر');
}

/* ---------- أداة المراجعة الأكاديمية ---------- */
// المراجع يعتمد السؤال أو يرفضه، ثم يصدّر قراراته ملفًّا يوضع في data/source/national/approvals.json ويعاد البناء
async function reviewTool(I, params) {
  const s = params.get('s') || 'arabic', B = await BANK(s), D = X.store.get('nat:review', { by: '', ok: {}, no: {} });
  const flt = params.get('f') || 'todo';
  const list = B.questions.filter(q => flt === 'all' || (flt === 'todo' ? q.rev !== 'approved' && !D.ok[q.id] && !D.no[q.id] : flt === 'mine' ? D.ok[q.id] || D.no[q.id] : q.org === flt));
  const done = Object.keys(D.ok).length + Object.keys(D.no).length;
  X.view(`${X.pagenav('#/national', 'الامتحان الوطني')}<h1>أداة المراجعة الأكاديمية</h1>
  <p>للمختص الذي يعتمد أسئلة البنك قبل وصفها بـ«معتمد». تُحفظ قراراتك في متصفحك، ثم صدّرها ملفًّا يُضاف إلى المستودع.</p>
  <div class="card nx-setup"><label>اسم المراجع وصفته <input id="rvby" value="${esc(D.by)}" placeholder="مثال: أ.د. فلان، تدريسي اللغة العربية"></label>
  <p class="meta" id="rvcount">قراراتك حتى الآن: ${num(Object.keys(D.ok).length)} اعتماد، ${num(Object.keys(D.no).length)} رفض.</p><button class="btn small" id="rvexp" ${done ? '' : 'disabled'}>صدّر القرارات</button></div>
  <div class="nx-opts">${Object.keys(I.subjects).map(k => `<a class="nx-chip${k === s ? ' on' : ''}" href="#/national/review?s=${k}&f=${flt}">${esc(I.subjects[k].title)}</a>`).join('')}</div>
  <div class="nx-opts">${[['todo', 'بانتظار المراجعة'], ['mine', 'ما راجعته'], ['published', 'المنشورة'], ['all', 'الكل']].map(([k, l]) => `<a class="nx-chip${k === flt ? ' on' : ''}" href="#/national/review?s=${s}&f=${k}">${l}</a>`).join('')}</div>
  <p class="meta">${qn(list.length)}</p>
  <div id="rvl">${list.slice(0, 60).map(q => `<div class="nx-rev" data-id="${q.id}" dir="${q.lang === 'en' ? 'ltr' : 'rtl'}"><div class="nx-q-h" dir="rtl"><span class="pill ltr">${q.id}</span><span class="pill">${tl(q)}</span>${badge(q)}${D.ok[q.id] ? '<span class="nx-tag">اعتمدته</span>' : D.no[q.id] ? '<span class="nx-tag">رفضته</span>' : ''}</div>
    ${q.p ? `<details class="nx-passage"><summary dir="rtl">القطعة</summary><p>${esc(B.passages[q.p])}</p></details>` : ''}<p class="nx-stem">${esc(q.q)}</p>
    <ul class="nx-ans">${q.o.map(([oid, t]) => `<li class="${oid === q.a ? 'right' : ''}"><bdi>${esc(t)}</bdi></li>`).join('')}</ul><p dir="rtl" class="meta">${why(q.why)}</p>
    <div class="nx-actions" dir="rtl"><button class="btn small" data-ok>اعتماد</button><input class="nx-reason" placeholder="سبب الرفض أو التصحيح المقترح"><button class="btn small ghost" data-no>رفض</button></div></div>`).join('')}</div>
  ${list.length > 60 ? `<p class="meta">تظهر أول 60 سؤالًا؛ اعتمدها لتظهر التالية.</p>` : ''}`, 'national', 'المراجعة الأكاديمية');
  const keep = () => { D.by = document.getElementById('rvby').value.trim(); X.store.set('nat:review', D); };
  document.getElementById('rvby').onchange = keep;
  document.querySelectorAll('#rvl .nx-rev').forEach(box => {
    const id = box.dataset.id;
    const done = () => { keep(); box.remove(); document.getElementById('rvexp').disabled = false; document.getElementById('rvcount').textContent = `قراراتك حتى الآن: ${Object.keys(D.ok).length} اعتماد، ${Object.keys(D.no).length} رفض.`; };
    box.querySelector('[data-ok]').onclick = () => { delete D.no[id]; D.ok[id] = { date: new Date().toISOString().slice(0, 10) }; done(); };
    box.querySelector('[data-no]').onclick = () => { const r = box.querySelector('.nx-reason').value.trim(); if (!r) { box.querySelector('.nx-reason').focus(); return; } delete D.ok[id]; D.no[id] = { reason: r, date: new Date().toISOString().slice(0, 10) }; done(); };
  });
  document.getElementById('rvexp').onclick = () => {
    keep(); if (!D.by) { document.getElementById('rvby').focus(); return; }
    const out = { approved: Object.fromEntries(Object.entries(D.ok).map(([k, v]) => [k, { ...v, by: D.by }])), rejected: Object.fromEntries(Object.entries(D.no).map(([k, v]) => [k, { ...v, by: D.by }])) };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
    a.download = `almueed-national-review-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
}

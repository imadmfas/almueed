// «المعيد» — الواجهة الرئيسة: موجّه الصفحات والعروض
import { renderForum, renderQuestion, finishLogin, renderAdmin, renderUpload, sb, currentUser, forumReady } from './forum.js?v=1798143039';
import { initShell, settingsView } from './shell.js?v=1798143039';
import { upgradeIcons, icon, art } from './icons.js?v=1798143039';
import { cardLight, knowledgeField, counters, knowledgeMap, heroArt } from './visual.js?v=1798143039';
import { initLife, lifeView, hubView, planView, projectView, careerView, postgradView, exploreView, pathsView, pendingTasks } from './life.js?v=1798143039';
import * as ret from './retrieval.js?v=1798143039';
import { initExport, bindDownload, courseHtml, programmeHtml } from './export.js?v=1798143039';
import { initNational, nationalRoute } from './national.js?v=1798143039';
import { sensWarn, initLearn, onboardView, dashboardView, courseEnv, topicView, progressView, askView, reviewView, qualityView, servicesView, homeView, renderRequestsAdmin, pullRemote, St, persist, giveXP, toast, myCourseNames } from './learn.js?v=1798143039';

const app = document.getElementById('app');
const VER = new URL(import.meta.url).searchParams.get('v') || '';
const cache = {};

/* ---------- أدوات عامة ---------- */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
}
const strip = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const store = {
  get(k, d) { try { const v = localStorage.getItem('almueed:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('almueed:' + k, JSON.stringify(v)); } catch {} }
};
// خلط الخيارات بترتيب ثابت لكل سؤال: كثير من البنوك وُضع فيها الجواب في الموضع نفسه، فكان التخمين ينجح.
// الترتيب مشتق من نص السؤال، فلا يتغير بين جلسة وأخرى، والخيارات التي تشير إلى غيرها تبقى في الآخر.
const LASTOPT = /(ما سبق|مما ذكر|ما ذكر|كلاهما|كليهما|كلتاهما|الاثنان|الاثنين|لا أحد|لا شيء مما|جميعها|جميع ما|كلها|both|all of|none of)/i;
function mixQ(q) {
  if (!Array.isArray(q.options) || q.options.length < 3 || q.mixed) return q;
  let h = 2166136261; for (const ch of q.q + q.options.join('|')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const ix = q.options.map((o, i) => i); const free = ix.filter(i => !LASTOPT.test(q.options[i])), last = ix.filter(i => LASTOPT.test(q.options[i]));
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
  const ord = [...free, ...last];
  return { ...q, options: ord.map(i => q.options[i]), answer: ord.indexOf(q.answer), mixed: 1 };
}
const mixOptions = c => { if (c.quiz) c.quiz = c.quiz.map(mixQ); (c.lectures || []).forEach(l => { if (l.questions) l.questions = l.questions.map(mixQ); }); return c; };
async function load(path) {
  // ALMUEED_ROOT تضبطه نسخة المعاينة فقط (rc/) لتقرأ البيانات من مجلد الإنتاج نفسه
  if (!cache[path]) cache[path] = fetch((window.ALMUEED_ROOT || '') + path + (VER ? '?v=' + VER : '')).then(r => { if (!r.ok) throw new Error(path); return r.json(); }).then(d => path.startsWith('data/courses/') ? mixOptions(d) : d).catch(e => { delete cache[path]; throw e; });
  return cache[path];
}
const structure = () => load('data/structure.json');
const course = id => load(`data/courses/${id}.json`);
const glossary = () => load('data/glossary.json');
const guides = () => load('data/guides.json');
const directory = () => load('data/directory.json');
const syllabi = () => load('data/syllabi/index.json');
const syllabus = async id => { const I = await syllabi(); const r = I.programmes.some(p => p.id === id) ? id : (I.programmes.find(p => (p.alias || []).includes(id))?.id || id); return load(`data/syllabi/${r}.json`); };
const TRACK = { theoretical: 'نظري', practical: 'عملي', mixed: 'نظري وعملي', weekly: '', unit: 'وحدة', lecture_topic: 'نظري', laboratory_activity: 'عملي', practical_topic: 'عملي', teaching_week: '', teaching_unit: 'وحدة', revision: 'مراجعة', examination: 'امتحان' };
const sylCard = p => `<a class="card" href="#/syl/${p.id}"><span class="pill">مفردات موثقة · <bdi class="ltr">${esc(p.year)}</bdi></span><h3>${esc(p.department)}</h3><p>${esc(p.university)} — ${esc(p.college)}<br>${cnt(p.courses, ['مقرر واحد', 'مقرران', 'مقررات', 'مقررًا'])} · ${cnt(p.weeks, ['سجل محتوى واحد', 'سجلا محتوى', 'سجلات محتوى', 'سجلًّا للمحتوى'])}${p.explained ? ` (${Math.round(p.explained * 100 / p.weeks)}٪ مشروح)` : ''}${p.lessons ? `<br><b>${cnt(p.lessons, ['مقرر مشروح', 'مقرران مشروحان', 'مقررات مشروحة', 'مقررًا مشروحًا'])}</b>` : ''}</p></a>`;
async function sylSection(filter, title = 'المفردات الأسبوعية الموثقة') {
  let idx; try { idx = await syllabi(); } catch { return ''; }
  const list = idx.programmes.filter(filter);
  return list.length ? `<section class="section"><h2>${title}</h2><p class="meta">من وثائق رسمية منشورة على مواقع الجامعات، مع رابط كل وثيقة.</p><div class="grid">${list.map(sylCard).join('')}</div></section>` : '';
}
async function sylView(id) {
  let p; try { p = await syllabus(id); } catch { return notFound(); }
  const X = await dirIdx();
  const u = X.D.universities.find(x => norm(x.name) === norm(p.university));
  const key = spKey(p.department);
  const groups = new Map();
  p.courses.forEach((c, i) => { const g = `${c.stage || '—'}|${c.semester || '—'}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push([c, i]); });
  const gTitle = g => { const [st, se] = g.split('|'); return `${st !== '—' ? 'المرحلة ' + (ORD[+st - 1] || st) : 'مرحلة غير محددة'}${se !== '—' ? ' · الفصل الدراسي ' + se : ''}`; };
  view(`${pagenav(spHref(key), p.department)}<div class="crumbs"><a href="#/universities">الجامعات</a> / ${u ? `<a href="#/u/${u.id}">${esc(p.university)}</a>` : esc(p.university)} / <a href="${spHref(key)}">${esc(p.department)}</a></div>
  <h1>${esc(p.department)}</h1>
  <p>${esc(p.university)} — ${esc(p.college)} · العام الدراسي <bdi class="ltr">${esc(p.year)}</bdi> · ${cnt(p.courses.length, ['مقرر واحد', 'مقرران', 'مقررات', 'مقررًا'])}</p>
  <section class="panel dl-prog"><h2 style="margin-top:0">منهج القسم كاملًا</h2><p class="meta">ملف واحد يضم مفردات كل المقررات الرسمية، وشروح المعيد المرتبطة بها، وبنك الأسئلة مع مفتاح الإجابات. يُفتح دون اتصال ويُطبع أو يُحفظ PDF.</p><div class="dlbar" id="pdl"></div></section>
  <input type="text" id="cfil" placeholder="ابحث عن مقرر أو موضوع…">
  <div id="clist">${[...groups.entries()].map(([g, cs]) => `<section class="section" data-g><h2>${gTitle(g)}</h2>${cs.map(([c, i]) => `<details class="lecture" data-c="${esc(norm(c.name + ' ' + c.nameEn + ' ' + c.weeks.map(w => w.t).join(' ')))}"><summary><span class="num">${c.weeks.length}</span><bdi>${esc(c.name)}</bdi>${c.lessons ? ' <span class="pill">مشروح</span>' : ''}${c.code ? ` <span class="pill ltr">${esc(c.code)}</span>` : ''}</summary><div class="body">
    ${c.nameEn ? `<p class="meta ltr">${esc(c.nameEn)}</p>` : ''}
    <ol class="weeks">${c.weeks.map(w => `<li><b>الأسبوع ${esc(w.w)}</b>${TRACK[w.k] ? ` <span class="pill">${TRACK[w.k]}</span>` : ''}<div dir="auto">${esc(w.t)}</div></li>`).join('')}</ol>
    ${c.source ? `<p class="meta"><a href="${esc(c.source)}" target="_blank" rel="noopener">الوثيقة الرسمية${c.page ? ` (ص ${esc(c.page)})` : ''}</a></p>` : ''}
    <p class="nx-actions"><a class="btn small" href="#/my/c/${p.id}/${c.oid}">${c.lessons ? 'ادرس المقرر وامتحن نفسك' : 'افتح المقرر'} ←</a>${c.lessons ? c.lessons.map(l => `<a class="btn small ghost" href="#/course/${l.id}/lectures">${c.lessons.length > 1 ? 'شرح: ' + esc(l.title) : 'الشرح كاملًا'}</a>`).join('') : ''}</p>
    <div class="dlbar" data-ci="${i}"></div>
    <p><a href="#/forum">اسأل عن هذا المقرر في المنتدى ←</a></p></div></details>`).join('')}</section>`).join('')}</div>`, 'universities', p.department);
  store.set('lastSyl', { id: p.id, name: `${p.department} — ${p.university}` });
  // تحميل كل مقرر، وتحميل منهج القسم كاملًا بشروحه وأسئلته
  document.querySelectorAll('.dlbar[data-ci]').forEach(el => { const c = p.courses[+el.dataset.ci]; bindDownload(el, { build: () => courseHtml(p, c), name: `${c.name} - ${p.department}`, offline: () => [`data/syllabi/${p.id}.json`, ...(c.lessons || []).map(l => `data/courses/${l.id}.json`)] }); });
  const pdl = document.getElementById('pdl'); if (pdl) bindDownload(pdl, { build: step => programmeHtml(p, (k, n) => step(`${k} من ${n}`)), name: `${p.department} - ${p.university}`, offline: () => [`data/syllabi/${p.id}.json`, ...new Set(p.courses.flatMap(c => (c.lessons || []).map(l => `data/courses/${l.id}.json`)))] });
  const f = document.getElementById('cfil');
  f.oninput = () => { const n = norm(f.value.trim()); document.querySelectorAll('[data-c]').forEach(d => { d.hidden = n && !d.dataset.c.includes(n); if (n && !d.hidden) d.open = true; }); };
}

/* ---------- دليل الجامعات والتخصصات ---------- */
const ALIAS = { 'علوم الحاسبات': 'علوم الحاسوب', 'إدارة عامة': 'الإدارة العامة', 'علوم تربوية ونفسية': 'العلوم التربوية والنفسية', 'التقانة الاحيائية': 'التقنيات الاحيائية', 'طب الكندي': 'الطب', 'الهندسة الكيميائية': 'الهندسة الكيمياوية' };
const progName = (college, dept) => dept || college.replace(/^كلية\s+/, '').replace(/\s*\/.*$/, '').replace(/\s+للبنات$/, '').trim();
const spKey = name => norm(ALIAS[name] || name).replace(/^قسم\s+/, '').replace(/\s+/g, ' ').trim();
// العدد مع المعدود: [مفرد، مثنى، جمع (3-10)، تمييز (11 فما فوق)]
const cnt = (n, [one, two, few, many]) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const W_PLACE = ['جهة واحدة', 'جهتان', 'جهات', 'جهة'], W_DEPT = ['قسم واحد', 'قسمان', 'أقسام', 'قسمًا'], W_COL = ['كلية واحدة', 'كليتان', 'كليات', 'كلية'];
const spHref = key => '#/sp/' + encodeURIComponent(key);
let dirCache = null;
async function dirIdx() {
  if (dirCache) return dirCache;
  const D = await directory();
  const sp = new Map(), rows = [];
  D.universities.forEach(u => u.colleges.forEach(c => (c.departments.length ? c.departments : [null]).forEach(dn => {
    const name = ALIAS[progName(c.name, dn)] || progName(c.name, dn), key = spKey(name);
    if (!sp.has(key)) sp.set(key, { key, name, places: [] });
    sp.get(key).places.push({ u, college: c.name, dept: dn });
    rows.push({ u, college: c.name, dept: dn, key, name });
  })));
  const S = await structure();
  S.colleges.forEach(c => c.departments.filter(d => d.aliases).forEach(d => {
    const key = spKey(d.name);
    if (!sp.has(key)) sp.set(key, { key, name: d.name, places: [], dept: d.id });
  }));
  return (dirCache = { D, sp, rows });
}
function linkedDept(s, key) {
  for (const c of s.colleges) for (const d of c.departments) if ([d.name, ...(d.aliases || [])].some(a => spKey(a) === key)) return { c, d };
  return null;
}
const STOP = new Set(['هندسه', 'علوم', 'اللغه', 'العلوم', 'الهندسه', 'كليه', 'قسم', 'التربيه', 'الاداره', 'تقنيات', 'والتقنيات']);
function relatedSp(sp, key, limit = 8) {
  const words = key.split(' ').filter(w => w.length > 3 && !STOP.has(w));
  if (!words.length) return [];
  return [...sp.values()].filter(x => x.key !== key && words.some(w => x.key.split(' ').includes(w))).slice(0, limit);
}
const placesHtml = places => {
  const byU = new Map(); places.forEach(p => { if (!byU.has(p.u.id)) byU.set(p.u.id, { u: p.u, cols: new Set() }); byU.get(p.u.id).cols.add(p.college); });
  return `<div class="grid">${[...byU.values()].map(x => `<a class="card" href="#/u/${x.u.id}"><h3>${esc(x.u.name)}</h3><p>${[...x.cols].map(esc).join('، ')}</p></a>`).join('')}</div>`;
};
const competitive = id => load(`data/competitive/${id}.json`);
const ORD = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'];
function findDept(s, id) { for (const c of s.colleges) { const d = c.departments.find(x => x.id === id); if (d) return { c, d }; } return null; }

export function pagenav(sectionHref, sectionLabel) {
  const sec = sectionHref ? `<a href="${sectionHref}">↩ ${esc(sectionLabel)}</a>` : '';
  return `<div class="pagenav"><button type="button" onclick="history.length>1?history.back():location.hash='#/'">→ رجوع</button>${sec}<a href="#/">⌂ الرئيسة</a></div>`;
}
function setActive(key) {
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
}
function view(html, navKey, title) {
  document.body.classList.remove('reading');
  app.innerHTML = html;
  // حركة دخول قصيرة عند الانتقال بين الأقسام فقط؛ التنقل داخل القسم نفسه (مفردة إلى مفردة) فوري
  const sec = (location.hash.split('/')[1] || '').split('?')[0];
  if (sec !== view.sec) { app.classList.remove('pin'); void app.offsetWidth; app.classList.add('pin'); view.sec = sec; }
  upgradeIcons(app); cardLight(app);
  setActive(navKey);
  document.title = title ? `${title} — المعيد` : 'المعيد — رفيق الطالب الجامعي';
  window.scrollTo(0, 0);
}

// الواجهة الأولى: البطل مرسوم مسبقًا في index.html؛ نُبقيه ونحدّث أجزاءه فقط حتى لا يُعاد رسم أكبر عنصر في الصفحة
function viewKeepHero(heroHtml, restHtml, navKey) {
  const h0 = document.getElementById('hero0');
  if (!h0 || h0.parentNode !== app) return false;
  const tmp = document.createElement('div'); tmp.innerHTML = heroHtml; const h1 = tmp.firstElementChild;
  ['.cta', '.hstats', '.sync-note'].forEach(sel => { const a = h0.querySelector(sel), b = h1.querySelector(sel); if (a && b) a.replaceWith(b); });
  const who = h1.querySelector('.who'); if (who) h0.querySelector('.cta').after(who);
  h0.removeAttribute('id');
  [...app.children].forEach(n => { if (n !== h0) n.remove(); });
  h0.insertAdjacentHTML('afterend', restHtml);
  setActive(navKey); document.title = 'المعيد — رفيق الطالب الجامعي';
  upgradeIcons(app); cardLight(app);
  return true;
}

/* ---------- الصفحات ---------- */
async function home() {
  const s = await structure();
  const courses = await Promise.all(s.common.map(course));
  const featured = (s.featured || []).map(id => findDept(s, id)).filter(Boolean);
  const X = await dirIdx();
  view(`
  <section class="hero">
    <h1>المُعِيد</h1>
    <p>رفيقك في الجامعة، أيًّا كان اختصاصك: شروح المواد، وبنك أسئلة، وترجمان للمصطلحات الأجنبية، وخلاصة التعليمات الجامعية، ومنتدى تسأل فيه زملاءك وأساتذتك.</p>
    <form class="searchbox" onsubmit="event.preventDefault();location.hash='#/search?q='+encodeURIComponent(this.q.value)">
      <input name="q" type="text" placeholder="ابحث عن جامعتك أو كليتك أو قسمك أو مادة أو مصطلح…" aria-label="بحث">
      <button class="btn">بحث</button>
    </form>
  </section>

  <section class="section">
    <div class="grid">
      <a class="card" href="#/common"><div class="tile-icon">📘</div><h3>المواد المشتركة</h3><p>حقوق الإنسان والديمقراطية، والحاسوب، والعربية، والإنكليزية: محاضرات وأسئلة.</p></a>
      <a class="card" href="#/glossary"><div class="tile-icon">🔤</div><h3>ترجمان المصطلحات</h3><p>المصطلح الأجنبي ونطقه ومقابله العربي ومعناه، مع محلل يشرح لك فقرة إنكليزية كاملة.</p></a>
      <a class="card" href="#/guides"><div class="tile-icon">📜</div><h3>التعليمات الجامعية</h3><p>المعدل، والغياب، والدور الثاني، والتحميل، والدراسات العليا، وبحث التخرج.</p></a>
      <a class="card" href="#/forum"><div class="tile-icon">💬</div><h3>المنتدى</h3><p>اطرح سؤالك في مادتك، وصوّت لأفضل إجابة، وتعرّف إجابات الأساتذة الموثّقين.</p></a>
      <a class="card" href="#/tools"><div class="tile-icon">🧮</div><h3>الحاسبات</h3><p>احسب معدلك الموزون ونسبة غيابك في كل مادة.</p></a>
      <a class="card" href="#/universities"><div class="tile-icon">🏛️</div><h3>الجامعات والكليات والأقسام</h3><p>${cnt(X.D.universities.length, W_PLACE)} و${cnt(X.rows.length, W_DEPT)} من دليل القبول المركزي، مع البحث باسم الجامعة أو الكلية أو القسم.</p></a>
      <a class="card" href="#/national"><div class="tile-icon">🎯</div><h3>الامتحان الوطني للكفاءة</h3><p>تدريب على اختبارات الحاسوب والعربية والإنكليزية للتقديم إلى الدراسات العليا.</p></a>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>أقسامنا الأولى</h2><a href="#/universities">كل الجامعات ←</a></div>
    <div class="grid">${featured.map(({ c, d }) => `<a class="card" href="#/dept/${d.id}"><div class="tile-icon">${d.id === 'eng-ai' ? '🤖' : '🛡️'}</div><h3>${esc(d.name)}</h3><p>مفردات جامعات بغداد</p></a>`).join('')}</div>
  </section>

  <section class="section">
    <div class="section-head"><h2>ابدأ بمادة مشتركة</h2><a href="#/common">كل المواد ←</a></div>
    <div class="grid">${courses.map(courseCard).join('')}</div>
  </section>`, 'home');
}

const courseCard = c => `<a class="card" href="#/course/${c.id}"><div class="tile-icon">${c.icon}</div><h3>${esc(c.title)}</h3><p>${cnt(c.lectures.length, ['محاضرة واحدة', 'محاضرتان', 'محاضرات', 'محاضرة'])} · ${cnt(c.quiz.length + c.lectures.reduce((n, l) => n + (l.questions ? l.questions.length : 0), 0), ['سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا'])}</p></a>`;

async function common() {
  const s = await structure();
  const cs = await Promise.all(s.common.map(course));
  view(`${pagenav('', '')}<h1>المواد المشتركة</h1>
  <p>مواد يدرسها طلبة المرحلة الأولى في أغلب الكليات، مهما كان اختصاصهم.</p>
  <div class="grid">${cs.map(courseCard).join('')}</div>
  ${s.explained ? `<section class="section"><h2>مقررات هندسية مشروحة</h2><p class="meta">مقررات أساسية تشترك فيها أقسام هندسية كثيرة، مكتوبة على مفردات رسمية موثقة، ولكل محاضرة أسئلتها، ولكل مقرر بنك أسئلة.</p><div class="grid">${(await Promise.all(s.explained.map(course))).map(courseCard).join('')}</div></section>` : ''}
  ${s.explainedMedical ? `<section class="section"><h2>مقررات الهندسة الطبية والأجهزة الطبية</h2><div class="grid">${(await Promise.all(s.explainedMedical.map(course))).map(courseCard).join('')}</div></section>` : ''}
  ${s.explainedEnv ? `<section class="section"><h2>مقررات الهندسة البيئية والمدنية</h2><div class="grid">${(await Promise.all(s.explainedEnv.map(course))).map(courseCard).join('')}</div></section>` : ''}
  ${s.explainedMedLab ? `<section class="section"><h2>مقررات التقنيات الطبية والصحية</h2><div class="grid">${(await Promise.all(s.explainedMedLab.map(course))).map(courseCard).join('')}</div></section>` : ''}
  ${s.explainedAgri ? `<section class="section"><h2>مقررات العلوم الزراعية</h2><div class="grid">${(await Promise.all(s.explainedAgri.map(course))).map(courseCard).join('')}</div></section>` : ''}
  ${s.explainedOther ? `<section class="section"><h2>مقررات مشروحة في تخصصات أخرى</h2><div class="grid">${(await Promise.all(s.explainedOther.map(course))).map(courseCard).join('')}</div></section>` : ''}`, 'common', 'المواد المشتركة');
}

async function courseView(id, tab = 'lectures', openL = 0) {
  let c;
  try { c = await course(id); } catch { return notFound(); }
  const g = await glossary();
  const terms = c.terms.map(t => g.terms.find(x => x.id === t)).filter(Boolean);
  const tabs = [...(c.syllabus ? [['syllabus', 'المفردات']] : []), ['lectures', 'المحاضرات'], ['quiz', c.syllabus ? 'الاختبارات' : 'بنك الأسئلة'], ...(terms.length ? [['terms', 'المصطلحات']] : []), ['forum', 'اسأل عن المادة']];
  const s = await structure();
  const home = c.dept ? findDept(s, c.dept) : null;
  const ls = c.kind === 'syllabus' ? store.get('lastSyl', null) : null;
  const backHref = home ? `#/dept/${home.d.id}` : ls ? `#/syl/${ls.id}` : '#/common', backLabel = home ? home.d.name : ls ? ls.name : 'المواد المشتركة';
  view(`${pagenav(backHref, backLabel)}
  <div class="crumbs"><a href="${backHref}">${esc(backLabel)}</a> / ${esc(c.title)}</div>
  ${c.meta ? `<p class="meta">${esc(c.meta)}</p>` : ''}
  <h1>${c.icon} ${esc(c.title)}</h1><p>${esc(c.summary)}</p>
  ${await (async () => { const Q = await load('data/quality.json').catch(() => null); const qc = Q?.courses?.[id]; return qc?.sensitive && qc.status !== 'reviewed' ? sensWarn(qc.field) : ''; })()}
  <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" class="${k === tab ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
  <div id="tabBody"></div>`, home ? 'colleges' : 'common', c.title);

  const body = document.getElementById('tabBody');
  const show = k => {
    app.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    history.replaceState(null, '', `#/course/${id}/${k}`);
    if (k === 'syllabus') body.innerHTML = `<div class="card"><ol>${c.syllabus.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${c.syllabusSource ? `<p class="meta">المصدر: ${esc(c.syllabusSource)}</p>` : ''}</div>`;
    if (k === 'lectures') {
      body.innerHTML = c.lectures.map((l, i) => `<details class="lecture" id="lec${i}" ${i === openL ? 'open' : ''}><summary><span class="num">${i + 1}</span>${esc(l.title)}</summary><div class="body">${l.html}${l.questions ? `<h4>أسئلة المحاضرة</h4><div data-lq="${i}"></div>` : ''}</div></details>`).join('');
      body.querySelectorAll('[data-lq]').forEach(d => quiz(d, { id: `${c.id}-l${d.dataset.lq}`, quiz: c.lectures[+d.dataset.lq].questions }));
      if (openL) setTimeout(() => document.getElementById('lec' + openL)?.scrollIntoView({ block: 'start' }), 50);
    }
    if (k === 'quiz') quiz(body, c);
    if (k === 'terms') body.innerHTML = `<div class="grid">${terms.map(termCard).join('')}</div>`;
    if (k === 'forum') renderForum(body, { course: id, courseTitle: c.title, embedded: true });
  };
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => show(b.dataset.tab));
  show(tabs.some(t => t[0] === tab) ? tab : (c.syllabus ? 'syllabus' : 'lectures'));
}

function quiz(el, c) {
  let answered = 0, right = 0;
  const best = store.get('best:' + c.id, null);
  el.innerHTML = c.quiz.map((q, i) => `${q.passage ? `<div class="card ltr" style="margin-bottom:10px">${esc(q.passage)}</div>` : ''}<div class="q" data-i="${i}"><b>${i + 1}. ${esc(q.q)}</b><div class="opts">${q.options.map((o, j) => `<button type="button" class="opt" data-j="${j}"><bdi>${esc(o)}</bdi></button>`).join('')}</div><div class="why" hidden></div></div>`).join('')
    + `<div class="score"><span id="scoreTxt">أجب عن الأسئلة لترى نتيجتك${best != null ? ` · أفضل نتيجة سابقة: ${best}٪` : ''}</span><button class="btn small" id="again">أعد الاختبار</button></div>`;
  el.querySelectorAll('.q').forEach(box => {
    const q = c.quiz[box.dataset.i];
    if (/^[A-Za-z]/.test(q.q)) box.classList.add('ltr');
    box.querySelectorAll('.opt').forEach(btn => btn.onclick = () => {
      if (box.dataset.done) return;
      box.dataset.done = 1; answered++;
      const j = +btn.dataset.j;
      box.querySelectorAll('.opt')[q.answer].classList.add('right');
      if (j === q.answer) right++; else btn.classList.add('wrong');
      const why = box.querySelector('.why'); why.hidden = false; why.textContent = (j === q.answer ? '✔ صحيح. ' : '✘ خطأ. ') + q.why;
      const pct = Math.round(right / c.quiz.length * 100);
      document.getElementById('scoreTxt').textContent = `أجبت ${answered} من ${c.quiz.length} · الصحيح ${right}` + (answered === c.quiz.length ? ` · نتيجتك ${pct}٪` : '');
      if (answered === c.quiz.length && (best == null || pct > best)) store.set('best:' + c.id, pct);
    });
  });
  el.querySelector('#again').onclick = () => quiz(el, c);
}

const termCard = t => `<div class="term"><div class="en"><button class="speak" type="button" data-say="${esc(t.en.replace(/\s*\(.*\)/, ''))}" aria-label="استمع إلى النطق">${icon('speak', 'ic')}</button>${esc(t.en)}</div><div class="ar">${esc(t.ar)}</div><div class="pr">يُنطق: ${esc(t.pron)}</div><div>${esc(t.def)}</div><div class="ex">${esc(t.example)}</div></div>`;

document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (!b || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(b.dataset.say); u.lang = 'en-US'; u.rate = .9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
});

async function glossaryView(params) {
  const g = await glossary();
  let field = params.get('f') || 'all', q = params.get('q') || '';
  view(`${pagenav('', '')}<h1>ترجمان المصطلحات</h1>
  <p>${g.terms.length} مصطلحًا في ${Object.keys(g.fields).length} حقول، ويزداد العدد تباعًا. اضغط زر النطق لتسمع المصطلح.</p>
  <input type="text" id="gq" placeholder="ابحث بالعربية أو الإنكليزية…" value="${esc(q)}">
  <div class="filters" id="gf"><button data-f="all">الكل</button>${Object.entries(g.fields).map(([k, v]) => `<button data-f="${k}">${v}</button>`).join('')}</div>
  <div class="grid" id="glist"></div>
  <section class="section"><h2>محلل الفقرات الإنكليزية</h2>
  <p>الصق فقرة من كتابك أو محاضرتك، وسيُبرز المحلل المصطلحات المعروفة فيها ويعرض معناها بالعربية.</p>
  <textarea id="para" rows="5" class="ltr" placeholder="Paste an English paragraph here..."></textarea>
  <div style="margin-top:8px"><button class="btn" id="analyze">حلّل الفقرة</button></div>
  <div id="analysis"></div></section>`, 'glossary', 'ترجمان المصطلحات');

  const list = document.getElementById('glist');
  const draw = () => {
    const nq = norm(q.trim());
    const rows = g.terms.filter(t => (field === 'all' || t.field === field) && (!nq || norm(t.en + ' ' + t.ar + ' ' + t.def).includes(nq)));
    list.innerHTML = rows.length ? rows.map(termCard).join('') : `<div class="empty">لا نتائج. جرّب كلمة أخرى، أو اطلب المصطلح في <a href="#/forum">المنتدى</a>.</div>`;
    document.querySelectorAll('#gf button').forEach(b => b.classList.toggle('on', b.dataset.f === field));
  };
  document.getElementById('gq').oninput = e => { q = e.target.value; draw(); };
  document.querySelectorAll('#gf button').forEach(b => b.onclick = () => { field = b.dataset.f; draw(); });
  draw();

  document.getElementById('analyze').onclick = () => {
    const text = document.getElementById('para').value;
    const out = document.getElementById('analysis');
    if (!text.trim()) { out.innerHTML = ''; return; }
    const keys = g.terms.flatMap(t => {
      const base = t.en.replace(/\s*\(.*\)/, '').trim();
      const inner = (t.en.match(/\(([^)]+)\)/) || [])[1];
      const forms = [base]; if (inner && /^[A-Za-z ]+$/.test(inner) && inner.split(' ').length > 1) forms.push(inner);
      return forms.map(f => ({ f, t }));
    }).sort((a, b) => b.f.length - a.f.length);
    const found = new Map();
    let html = esc(text);
    const marks = [];
    keys.forEach(({ f, t }) => {
      const re = new RegExp(`\\b${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es)?\\b`, 'gi');
      html = html.replace(re, m => { found.set(t.id, t); marks.push(`<mark title="${esc(t.ar)}">${m}</mark>`); return `\u0000${marks.length - 1}\u0000`; });
    });
    html = html.replace(/\u0000(\d+)\u0000/g, (_, i) => marks[i]);
    out.innerHTML = `<div class="analyzed">${html.replace(/\n/g, '<br>')}</div>` +
      (found.size ? `<h3 style="margin-top:16px">المصطلحات الواردة (${found.size})</h3><div class="grid">${[...found.values()].map(termCard).join('')}</div>`
        : `<div class="empty" style="margin-top:12px">لم يجد المحلل مصطلحات من المعجم في هذه الفقرة.</div>`);
  };
}

async function guidesView() {
  const g = await guides();
  view(`${pagenav('', '')}<h1>التعليمات الجامعية</h1><p>${esc(g.intro)}</p>
  <div class="grid">${g.guides.map(x => `<a class="card" href="#/guide/${x.id}"><div class="tile-icon">${x.icon}</div><h3>${esc(x.title)}</h3></a>`).join('')}</div>`, 'guides', 'التعليمات الجامعية');
}
async function guideView(id) {
  const g = await guides();
  const x = g.guides.find(y => y.id === id);
  if (!x) return notFound();
  view(`${pagenav('#/guides', 'التعليمات الجامعية')}<div class="crumbs"><a href="#/guides">التعليمات الجامعية</a> / ${esc(x.title)}</div>
  <h1>${x.icon} ${esc(x.title)}</h1><div class="card">${x.html}</div>
  ${x.tool ? `<p style="margin-top:16px"><a class="btn" href="#/tools?t=${x.tool}">افتح الحاسبة</a></p>` : ''}
  <p style="margin-top:16px"><a href="#/forum">عندك سؤال عن هذه التعليمات؟ اطرحه في المنتدى ←</a></p>`, 'guides', x.title);
}

function toolsView(params) {
  const t = params.get('t');
  view(`${pagenav('', '')}<h1>الحاسبات</h1>
  <section class="card" id="gpa"><h2 class="hic" data-hicon="calculator">حاسبة المعدل الموزون</h2>
  <p>أدخل كل مادة بوحداتها ودرجتها.</p>
  <div id="rows"></div>
  <button class="btn ghost small" id="addRow" type="button">+ مادة</button>
  <div class="result" id="gpaOut"></div></section>
  <section class="card section" id="absence"><h2 class="hic" data-hicon="organizer">حاسبة نسبة الغياب</h2>
  <div class="calc-row three">
    <label>مجموع ساعات المادة في الفصل<input type="number" id="hTotal" min="1" value="45"></label>
    <label>ساعات غيابك<input type="number" id="hAbs" min="0" value="0"></label>
    <label>النسبة القصوى في تعليمات كليتك ٪<input type="number" id="hLim" min="1" max="100" value="10"></label>
  </div>
  <div class="result" id="absOut"></div></section>`, 'tools', 'الحاسبات');

  const rows = document.getElementById('rows');
  const saved = store.get('gpa', [{ n: '', u: 3, g: '' }, { n: '', u: 2, g: '' }]);
  const band = m => m >= 90 ? 'امتياز' : m >= 80 ? 'جيد جدًا' : m >= 70 ? 'جيد' : m >= 60 ? 'متوسط' : m >= 50 ? 'مقبول' : 'راسب';
  const calc = () => {
    const data = [...rows.children].map(r => ({ n: r.querySelector('.n').value, u: +r.querySelector('.u').value, g: r.querySelector('.g').value }));
    store.set('gpa', data);
    const valid = data.filter(d => d.u > 0 && d.g !== '' && !isNaN(+d.g));
    const units = valid.reduce((s, d) => s + d.u, 0);
    const out = document.getElementById('gpaOut');
    if (!units) { out.textContent = ''; return; }
    const avg = valid.reduce((s, d) => s + d.u * +d.g, 0) / units;
    out.innerHTML = `معدلك: ${avg.toFixed(2)} <span class="grade">(${band(avg)})</span> · مجموع الوحدات ${units}`;
  };
  const addRow = (d = { n: '', u: 3, g: '' }) => {
    const r = document.createElement('div'); r.className = 'calc-row';
    r.innerHTML = `<input class="n" type="text" placeholder="اسم المادة" value="${esc(d.n)}"><input class="u" type="number" min="0" placeholder="الوحدات" value="${esc(d.u)}"><input class="g" type="number" min="0" max="100" placeholder="الدرجة" value="${esc(d.g)}"><button type="button" class="btn ghost small" aria-label="حذف">✕</button>`;
    r.querySelector('button').onclick = () => { r.remove(); calc(); };
    r.oninput = calc; rows.appendChild(r);
  };
  saved.forEach(addRow);
  document.getElementById('addRow').onclick = () => { addRow(); calc(); };
  calc();

  const abs = () => {
    const T = +hTotal.value, A = +hAbs.value, L = +hLim.value;
    const out = document.getElementById('absOut');
    if (!(T > 0)) { out.textContent = ''; return; }
    const hrs = n => n === 1 ? 'ساعة واحدة' : n === 2 ? 'ساعتان' : n >= 3 && n <= 10 ? `${n} ساعات` : `${n} ساعة`;
    const pct = A / T * 100, left = Math.floor(T * L / 100) - A;
    out.innerHTML = `نسبة غيابك: ${pct.toFixed(1)}٪ — ` + (left >= 0 ? `<span style="color:var(--ok)">يبقى لك ${hrs(left)} قبل بلوغ ${L}٪</span>` : `<span style="color:var(--bad)">تجاوزت الحد بـ ${hrs(-left)}</span>`);
  };
  const hTotal = document.getElementById('hTotal'), hAbs = document.getElementById('hAbs'), hLim = document.getElementById('hLim');
  [hTotal, hAbs, hLim].forEach(i => i.oninput = abs); abs();
  if (t) document.getElementById(t)?.scrollIntoView({ behavior: 'smooth' });
}

async function collegesView() {
  const s = await structure();
  view(`${pagenav('', '')}<h1>الكليات والأقسام</h1><p>اختر كليتك ثم قسمك. نضيف مواد الأقسام تباعًا، والمواد المشتركة متاحة لكل الأقسام الآن.</p>
  <div class="grid">${s.colleges.map(c => `<a class="card" href="#/college/${c.id}"><div class="tile-icon">${c.icon}</div><h3>${esc(c.name)}</h3><p>${c.departments.length} ${c.departments.length > 2 ? 'أقسام' : c.departments.length === 2 ? 'قسمان' : 'قسم'} · ${esc(c.field)}</p></a>`).join('')}</div>`, 'colleges', 'الكليات');
}
async function collegeView(id) {
  const s = await structure();
  const c = s.colleges.find(x => x.id === id); if (!c) return notFound();
  view(`${pagenav('#/colleges', 'الكليات')}<div class="crumbs"><a href="#/colleges">الكليات</a> / ${esc(c.name)}</div><h1>${c.icon} ${esc(c.name)}</h1>
  <div class="grid">${c.departments.map(d => `<a class="card" href="#/dept/${d.id}"><h3>${esc(d.name)}</h3><p>${d.stages} مراحل دراسية</p></a>`).join('')}</div>`, 'colleges', c.name);
}
async function deptView(id) {
  const s = await structure();
  const f = findDept(s, id); if (!f) return notFound();
  const { c, d } = f;
  const cs = await Promise.all(s.common.map(course));
  const own = await Promise.all((d.courses || []).map(x => course(x.id).then(cc => ({ ...x, c: cc })).catch(() => null)));
  const unis = (d.universities || []).map(u => (s.universities || []).find(x => x.id === u)?.name).filter(Boolean);
  let comp = null; if (d.competitive) try { comp = await competitive(id); } catch {}
  const { sp } = await dirIdx();
  const places = [d.name, ...(d.aliases || [])].map(spKey).filter((k, i, a) => a.indexOf(k) === i).flatMap(k => sp.get(k)?.places || []);
  view(`${pagenav('#/universities', 'الجامعات')}<div class="crumbs"><a href="#/universities">الجامعات</a> / <a href="#/specialties">التخصصات</a> / ${esc(d.name)}</div>
  <h1>${esc(d.name)}</h1>
  ${unis.length ? `<p>المفردات المعتمدة: ${unis.map(u => `<span class="pill">${esc(u)}</span>`).join(' ')}</p>` : ''}
  <div class="grid">
    <a class="card" href="#/competitive/${d.id}"><div class="tile-icon">🎓</div><h3>الامتحان التنافسي للدراسات العليا</h3><p>${comp ? `${comp.items.length} إعلان رسمي بمواده ومصادره` : 'مواد الامتحان ومصادره عند صدور إعلان القسم'}</p></a>
    <a class="card" href="#/national"><div class="tile-icon">🎯</div><h3>الامتحان الوطني للكفاءة</h3><p>الحاسوب والعربية والإنكليزية.</p></a>
    <a class="card" href="#/upload?d=${d.id}"><div class="tile-icon">📤</div><h3>أرسل مفردات أو ملزمة</h3><p>للأساتذة والطلبة: ارفع الملفات المجانية لمواد القسم.</p></a>
  </div>
  ${places.length ? `<section class="section"><h2>أين يُدرَّس هذا التخصص</h2>${placesHtml(places)}</section>` : ''}
  ${await sylSection(p => [d.name, ...(d.aliases || [])].map(spKey).some(k => k === spKey(p.department) || (p.dir && k === spKey(p.dir))))}
  ${Array.from({ length: d.stages }, (_, i) => {
    const mine = own.filter(x => x && x.stage === i + 1);
    return `<section class="section"><h2>المرحلة ${ORD[i]}</h2>
    ${mine.length ? `<div class="grid">${mine.map(x => `<a class="card" href="#/course/${x.c.id}"><div class="tile-icon">${x.c.icon || '📘'}</div><h3>${esc(x.c.title)}</h3><p>${x.semester ? `الفصل ${x.semester === 1 ? 'الأول' : 'الثاني'} · ` : ''}${x.c.lectures.length} محاضرة</p></a>`).join('')}</div>` : ''}
    ${i === 0 ? `<h3 class="section">المواد المشتركة</h3><div class="grid">${cs.map(courseCard).join('')}</div>` : ''}
    ${!mine.length ? `<div class="empty" style="margin-top:12px">مواد التخصص لهذه المرحلة تُضاف تباعًا. <a href="#/upload?d=${d.id}">أرسل مفردات أو ملزمة</a>.</div>` : ''}</section>`;
  }).join('')}`, 'universities', d.name);
}

async function competitiveView(id) {
  const s = await structure();
  const f = findDept(s, id); if (!f) return notFound();
  let comp = null; if (f.d.competitive) try { comp = await competitive(id); } catch {}
  view(`${pagenav(`#/dept/${id}`, f.d.name)}<div class="crumbs"><a href="#/dept/${id}">${esc(f.d.name)}</a> / الامتحان التنافسي</div>
  <h1>الامتحان التنافسي — ${esc(f.d.name)}</h1>
  <p>تعلن كل كلية مواد امتحانها التنافسي ومصادره قبل موعد التقديم إلى الدراسات العليا. هنا الإعلانات الرسمية التي جمعناها، مع رابط كل إعلان.</p>
  ${comp ? comp.items.map(it => `<section class="card section"><h2 style="margin-top:0">${esc(it.university)} — ${esc(it.college)}</h2>
    <p><b>${esc(it.program)}</b> · العام الدراسي ${esc(it.year)}</p>
    <ol>${it.subjects.map(x => `<li><b class="ltr" style="display:inline-block">${esc(x.name)}</b> — ${esc(x.ar)}${x.marks ? ` (${x.marks} درجة)` : ''}${x.source ? `<div class="meta ltr">${esc(x.source)}</div>` : ''}</li>`).join('')}</ol>
    ${it.url ? `<p class="meta"><a href="${esc(it.url)}" target="_blank" rel="noopener">نص الإعلان الرسمي</a></p>` : ''}</section>`).join('')
    : `<div class="empty">لم يُضف إعلان لهذا القسم بعد. إن وصلك إعلان رسمي فأرسله من <a href="#/upload?d=${id}">صفحة الرفع</a>.</div>`}`, 'colleges', 'الامتحان التنافسي');
}

function dirSearch(X, q) {
  const nq = norm(q.trim()); if (!nq) return null;
  const unis = X.D.universities.filter(u => norm(u.name).includes(nq));
  const cols = []; const seen = new Set();
  X.D.universities.forEach(u => u.colleges.forEach(c => { if (norm(c.name).includes(nq) && !seen.has(u.id + c.name)) { seen.add(u.id + c.name); cols.push({ u, c }); } }));
  const sps = [...X.sp.values()].filter(x => x.key.includes(nq) || norm(x.name).includes(nq));
  return { unis, cols, sps };
}
const spCard = x => `<a class="card" href="${spHref(x.key)}"><h3>${esc(x.name)}</h3><p>${x.places.length ? cnt(x.places.length, W_PLACE) + ' تدرّسه' : 'مفردات جامعات بغداد'}</p></a>`;
function dirResultsHtml(r) {
  if (!r) return '';
  const total = r.unis.length + r.cols.length + r.sps.length;
  if (!total) return `<div class="empty">لا نتائج. جرّب جزءًا من الاسم، مثل «الهندسة» أو «بغداد».</div>`;
  return (r.sps.length ? `<h3 class="section">التخصصات والأقسام (${r.sps.length})</h3><div class="grid">${r.sps.slice(0, 60).map(spCard).join('')}</div>` : '')
    + (r.unis.length ? `<h3 class="section">الجامعات (${r.unis.length})</h3><div class="grid">${r.unis.map(uniCard).join('')}</div>` : '')
    + (r.cols.length ? `<h3 class="section">الكليات (${r.cols.length})</h3><div class="grid">${r.cols.slice(0, 60).map(({ u, c }) => `<a class="card" href="#/u/${u.id}"><h3>${esc(c.name)}</h3><p>${esc(u.name)} · ${c.departments.length ? cnt(c.departments.length, W_DEPT) : 'دراسة موحدة'}</p></a>`).join('')}</div>` : '');
}
const uniCard = u => {
  if (u.kind === 'أهلية' && !u.colleges.length) return `<a class="card" href="#/u/${u.id}"><h3>${esc(u.name)}</h3><p>${u.gov ? esc(u.gov) + ' · ' : ''}أهلية</p></a>`;
  const nd = u.colleges.reduce((n, c) => n + Math.max(1, c.departments.length), 0);
  return `<a class="card" href="#/u/${u.id}"><h3>${esc(u.name)}</h3><p>${u.colleges.length ? `${cnt(u.colleges.length, W_COL)} · ${cnt(nd, W_DEPT)}` : 'تُضاف كلياتها وأقسامها تباعًا'}</p></a>`;
};

async function universitiesView(params) {
  const X = await dirIdx();
  const q = params.get('q') || '';
  const gov = X.D.universities.filter(u => u.kind === 'حكومية'), waqf = X.D.universities.filter(u => u.kind === 'وقف'), krd = X.D.universities.filter(u => u.kind === 'إقليم كردستان'), priv = X.D.universities.filter(u => u.kind === 'أهلية');
  const nd = X.rows.length;
  view(`${pagenav('', '')}<h1>الجامعات والكليات والأقسام</h1>
  <p>${cnt(X.D.universities.length, W_PLACE)}، و${cnt(X.D.universities.reduce((n, u) => n + u.colleges.length, 0), W_COL)}، و${cnt(nd, W_DEPT)}، من ${esc(X.D.source)}.</p>
  <input type="text" id="dq" value="${esc(q)}" placeholder="ابحث باسم الجامعة أو الكلية أو القسم أو التخصص…">
  <div id="dres"></div>
  <div id="dall"><section class="section"><h2>الجامعات الحكومية (${gov.length})</h2><div class="grid">${gov.map(uniCard).join('')}</div></section>
  ${waqf.length ? `<section class="section"><h2>الكليات المرتبطة بديواني الوقف</h2><div class="grid">${waqf.map(uniCard).join('')}</div></section>` : ''}
  ${krd.length ? `<section class="section"><h2>جامعات إقليم كردستان العراق (${krd.length})</h2><div class="grid">${krd.map(uniCard).join('')}</div></section>` : ''}
  ${priv.length ? `<section class="section"><h2>الجامعات والكليات الأهلية (${priv.length})</h2><div class="grid">${priv.map(uniCard).join('')}</div></section>` : ''}
  ${await sylSection(() => true, 'أحدث المفردات الأسبوعية الموثقة')}
  <p class="section"><a class="btn ghost" href="#/specialties">فهرس كل التخصصات ←</a></p></div>`, 'universities', 'الجامعات');
  const inp = document.getElementById('dq');
  const draw = () => { const r = dirSearch(X, inp.value); document.getElementById('dres').innerHTML = dirResultsHtml(r); document.getElementById('dall').hidden = !!r; history.replaceState(null, '', '#/universities' + (inp.value.trim() ? '?q=' + encodeURIComponent(inp.value.trim()) : '')); };
  inp.oninput = draw; if (q) draw();
}

// مؤشرات التغطية الستة لكل مؤسسة: لا تُوصف أي مؤسسة بالاكتمال إلا بعد التحقق من كل مراحلها ومقرراتها ومراجعتها
async function coverageHtml(u) {
  let idx; try { idx = await syllabi(); } catch { idx = { programmes: [] }; }
  const ps = idx.programmes.filter(p => norm(p.university) === norm(u.name));
  const depts = u.colleges.reduce((n, c) => n + Math.max(1, c.departments.length), 0);
  const courses = ps.reduce((n, p) => n + p.courses, 0), weeks = ps.reduce((n, p) => n + p.weeks, 0), expl = ps.reduce((n, p) => n + (p.explained || 0), 0);
  const row = (ok, label, detail) => `<li class="cov ${ok === true ? 'ok' : ok === 'part' ? 'part' : 'no'}"><b>${label}</b><span>${detail}</span></li>`;
  return `<section class="panel covp"><h2 style="margin-top:0">حالة بيانات المؤسسة في المعيد</h2><ul class="covl">
    ${row(true, 'مدرجة في الدليل الوزاري', 'دليل الطالب للقبول المركزي 2026–2027')}
    ${row(u.colleges.length ? true : ps.length ? 'part' : false, 'الكليات والأقسام', u.colleges.length ? `${u.colleges.length} كلية أو معهد و${depts} قسمًا من الدليل` : ps.length ? 'لا يفصّلها الدليل؛ المعروض أدناه من وثائق المفردات الرسمية فقط' : 'لا يفصّلها الدليل الوزاري، ولم تصل وثيقة رسمية بها')}
    ${row(ps.length ? 'part' : false, 'المقررات الرسمية', ps.length ? `${courses} مقررًا موثقًا في ${ps.length} ${ps.length > 2 ? 'برامج' : 'برنامج'}${u.colleges.length ? ` من أصل ${depts} قسمًا` : ''}` : 'لم يعثر المجمِّع على وثيقة مقررات رسمية بعد')}
    ${row(weeks ? 'part' : false, 'المفردات الأسبوعية', weeks ? `${weeks} سجلًّا موثقًا بمصدره` : 'غير متاحة')}
    ${row(expl ? 'part' : false, 'الشروح التعليمية', weeks ? `${Math.round(expl * 100 / weeks)}٪ من المفردات الموثقة لها شرح` : 'لا شروح لعدم توافر المفردات')}
    ${row(false, 'المراجعة الأكاديمية', 'لم يراجع مختص شروح هذه المؤسسة بعد')}
  </ul><p class="meta">التغطية جزئية ما لم تُوثق كل مراحل الأقسام ومقرراتها وتُراجع. إن كانت لديك وثيقة منهج رسمية لقسمك فأرسلها من <a href="#/upload">صفحة الرفع</a>.</p></section>`;
}
// كليات المؤسسة وأقسامها كما وردت في وثائق المفردات الرسمية، حين لا يفصّلها الدليل الوزاري
async function sylColleges(u) {
  let idx; try { idx = await syllabi(); } catch { return `<div class="empty">تُضاف كليات هذه الجامعة وأقسامها تباعًا.</div>`; }
  const ps = idx.programmes.filter(p => norm(p.university) === norm(u.name));
  if (!ps.length) return `<div class="empty">لا يفصّل الدليل الوزاري كليات هذه المؤسسة وأقسامها، ولم تصل إلى المعيد وثيقة منهج رسمية لها بعد. <a href="#/upload">أرسل وثيقة قسمك</a>.</div>`;
  const byC = new Map(); ps.forEach(p => { if (!byC.has(p.college)) byC.set(p.college, []); byC.get(p.college).push(p); });
  return `<p class="meta">مأخوذة من وثائق المفردات الرسمية التي وثقها المجمِّع، وقد لا تشمل كل كليات المؤسسة.</p>` + [...byC.entries()].map(([c, list]) => `<section class="card section"><h2 style="margin-top:0">${esc(c)}</h2><div class="filters">${list.map(p => `<a class="btn small ghost" href="#/syl/${p.id}">${esc(p.department)} <span class="meta">(${p.courses} مقررًا)</span></a>`).join('')}</div></section>`).join('');
}

async function uniView(id) {
  const X = await dirIdx();
  const u = X.D.universities.find(x => x.id === id); if (!u) return notFound();
  view(`${pagenav('#/universities', 'الجامعات')}<div class="crumbs"><a href="#/universities">الجامعات</a> / ${esc(u.name)}</div>
  <h1>${esc(u.name)}</h1>
  <p>${u.colleges.length ? `${cnt(u.colleges.length, ['كلية أو معهد واحد', 'كليتان', 'كليات ومعاهد', 'كلية ومعهدًا'])}، و${cnt(u.colleges.reduce((n, c) => n + Math.max(1, c.departments.length), 0), W_DEPT)}` : `${esc(u.kind)}${u.gov ? ' · ' + esc(u.gov) : ''}`}${u.site ? ` · <a href="https://${esc(u.site.replace(/^https?:\/\//, ''))}" target="_blank" rel="noopener" class="ltr">${esc(u.site)}</a>` : ''}</p>
  ${await coverageHtml(u)}
  ${u.colleges.length ? `<input type="text" id="cq" placeholder="ابحث عن كلية أو قسم في ${esc(u.name)}…">` : ''}
  <div id="cols">${u.colleges.length ? u.colleges.map(c => `<section class="card section" data-c="${esc(norm(c.name + ' ' + c.departments.join(' ')))}"><h2 style="margin-top:0">${esc(c.name)}</h2>${c.branches && c.branches.length ? `<p class="meta">يقبل خريجي الفرع: ${c.branches.map(esc).join('، ')}</p>` : ''}
    <div class="filters">${(c.departments.length ? c.departments : [null]).map(dn => { const name = ALIAS[progName(c.name, dn)] || progName(c.name, dn); return `<a class="btn small ghost" href="${spHref(spKey(name))}">${esc(dn || name)}</a>`; }).join('')}</div></section>`).join('')
    : await sylColleges(u)}</div>
  ${await sylSection(p => norm(p.university) === norm(u.name))}`, 'universities', u.name);
  const cq = document.getElementById('cq');
  if (cq) cq.oninput = () => { const n = norm(cq.value.trim()); document.querySelectorAll('[data-c]').forEach(el => el.hidden = n && !el.dataset.c.includes(n)); };
}

async function spView(key) {
  const X = await dirIdx(), s = await structure();
  const linked = linkedDept(s, key);
  if (linked) { history.replaceState(null, '', '#/dept/' + linked.d.id); return deptView(linked.d.id); }
  let x = X.sp.get(key);
  if (!x) { const idx = await syllabi().catch(() => null); const pr = idx && idx.programmes.find(p => spKey(p.department) === key); if (!pr) return notFound(); x = { key, name: pr.department, places: [] }; }
  const cs = await Promise.all(s.common.map(course));
  const rel = relatedSp(X.sp, key);
  view(`${pagenav('#/specialties', 'التخصصات')}<div class="crumbs"><a href="#/specialties">التخصصات</a> / ${esc(x.name)}</div>
  <h1>${esc(x.name)}</h1>
  <div class="grid">
    <a class="card" href="#/upload"><div class="tile-icon">📤</div><h3>أرسل مفردات أو ملزمة</h3><p>ابدأ بمفردات المرحلة الأولى لهذا التخصص، ونبني منها المواد وشروحها وأسئلتها.</p></a>
    <a class="card" href="#/national"><div class="tile-icon">🎯</div><h3>الامتحان الوطني للكفاءة</h3><p>الحاسوب والعربية والإنكليزية.</p></a>
    <a class="card" href="#/forum"><div class="tile-icon">💬</div><h3>اسأل في المنتدى</h3><p>اطرح سؤالك عن مواد هذا التخصص.</p></a>
  </div>
  ${x.places.length ? `<section class="section"><h2>أين يُدرَّس</h2>${placesHtml(x.places)}</section>` : ''}
  ${await sylSection(p => spKey(p.department) === key || (p.dir && spKey(p.dir) === key))}
  <section class="section"><h2>المرحلة الأولى: المواد المشتركة</h2><div class="grid">${cs.map(courseCard).join('')}</div>
  <div class="empty" style="margin-top:12px">مواد التخصص تُضاف تباعًا، وكذلك مواد الامتحان التنافسي للدراسات العليا.</div></section>
  ${rel.length ? `<section class="section"><h2>تخصصات قريبة</h2><div class="grid">${rel.map(spCard).join('')}</div></section>` : ''}`, 'universities', x.name);
}

async function specialtiesView() {
  const X = await dirIdx();
  const all = [...X.sp.values()].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  view(`${pagenav('#/universities', 'الجامعات')}<h1>فهرس التخصصات</h1><p>${cnt(all.length, ['تخصص واحد', 'تخصصان', 'تخصصات', 'تخصصًا'])}، مرتبة هجائيًّا، ولكل منها الجامعات التي تدرّسه.</p>
  <input type="text" id="sq" placeholder="ابحث عن تخصص…"><div class="grid section" id="slist">${all.map(spCard).join('')}</div>`, 'specialties', 'التخصصات');
  const sq = document.getElementById('sq');
  sq.oninput = () => { const n = norm(sq.value.trim()); document.getElementById('slist').innerHTML = all.filter(x => !n || x.key.includes(n)).map(spCard).join('') || `<div class="empty">لا نتائج.</div>`; };
}

async function searchView(params) {
  const q = params.get('q') || ''; const nq = norm(q.trim());
  const s = await structure();
  const [cs, g, gd] = await Promise.all([Promise.all(s.common.map(course)), glossary(), guides()]);
  const res = [];
  const X = await dirIdx();
  const dres = dirSearch(X, q);
  if (nq) {
    cs.forEach(c => {
      if (norm(c.title + ' ' + c.summary).includes(nq)) res.push(`<a class="card" href="#/course/${c.id}"><span class="pill">مادة</span><h3>${esc(c.title)}</h3></a>`);
      c.lectures.forEach(l => { if (norm(l.title + ' ' + strip(l.html)).includes(nq)) res.push(`<a class="card" href="#/course/${c.id}"><span class="pill">محاضرة · ${esc(c.title)}</span><h3>${esc(l.title)}</h3></a>`); });
    });
    g.terms.forEach(t => { if (norm(t.en + ' ' + t.ar).includes(nq)) res.push(`<a class="card" href="#/glossary?q=${encodeURIComponent(q)}"><span class="pill">مصطلح</span><h3>${esc(t.ar)} — <span class="ltr">${esc(t.en)}</span></h3><p>${esc(t.def)}</p></a>`); });
    gd.guides.forEach(x => { if (norm(x.title + ' ' + strip(x.html)).includes(nq)) res.push(`<a class="card" href="#/guide/${x.id}"><span class="pill">تعليمات</span><h3>${esc(x.title)}</h3></a>`); });

  }
  view(`${pagenav('', '')}<h1>البحث</h1>
  <form class="searchbox" style="max-width:none" onsubmit="event.preventDefault();location.hash='#/search?q='+encodeURIComponent(this.q.value)"><input name="q" type="search" aria-label="ابحث في المعيد" value="${esc(q)}" style="border:1px solid var(--line)"><button class="btn">بحث</button></form>
  <div class="search-results section">${nq ? ((res.length || (dres && dres.unis.length + dres.cols.length + dres.sps.length)) ? (dres && (dres.unis.length + dres.cols.length + dres.sps.length) ? dirResultsHtml(dres) : '') + (res.length ? `<h3 class="section">في المحتوى (${res.length})</h3>` + res.join('') : '') : `<div class="empty">لا نتائج لـ «${esc(q)}». اطرح سؤالك في <a href="#/forum">المنتدى</a>.</div>`) : ''}</div>`, '', 'البحث');
}

function about() {
  view(`${pagenav('', '')}<h1>عن «المعيد»</h1><div class="card">
  <p>في الجامعات العربية يرافق المعيدُ الطالبَ في القاعات والمختبرات، فيعيد شرح المحاضرة ويجيب عن أسئلته. وعلى هذا المعنى بُنيت المنصة: رفيق للطالب الجامعي العراقي في كل الاختصاصات العلمية والإنسانية.</p>
  <p>تبدأ المنصة بالمواد المشتركة وترجمان المصطلحات والتعليمات الجامعية والمنتدى، ثم تتسع إلى مواد كل قسم بالتعاون مع الأساتذة.</p>
  <p>فكرة المنصة وإدارتها: الأستاذ الدكتور عماد محمد فرحان.</p></div>`, '', 'عن المنصة');
}
function privacyView() {
  view(`${pagenav('#/about', 'عن المنصة')}<h1>الخصوصية وشروط الاستخدام</h1>
  <section class="card"><h2 style="margin-top:0">ما الذي يُحفظ وأين</h2><ul>
    <li><b>في متصفحك فقط</b> (دون حساب): ملفك الدراسي، وتقدمك في المفردات والاختبارات، وسجل أخطائك، ونتائج الاختبارات الوطنية التجريبية، وتفضيلات العرض. لا تغادر جهازك، وتستطيع تصديرها أو مسحها من صفحة <a href="#/progress">تقدمي</a>.</li>
    <li><b>في حسابك</b> إن سجلت الدخول من المنتدى: الاسم والبريد الإلكتروني، ونسخة من سجل تعلمك للمزامنة بين أجهزتك، وما تنشره في المنتدى، وما ترسله من وثائق أو طلبات إضافة قسمك. تُحفظ في قاعدة بيانات Supabase بصلاحيات تمنع غيرك من قراءة سجل تعلمك.</li>
    <li>لا تستعمل المنصة إعلانات ولا أدوات تتبع أو تحليل لسلوك المستخدمين.</li>
    <li>«اسأل المعيد» يبحث داخل الشروح في متصفحك، ولا يرسل سؤالك إلى أي خدمة خارجية.</li></ul></section>
  <section class="card section"><h2 style="margin-top:0">حقوقك</h2><ul>
    <li>تصدير سجلك ملفًّا، ومسحه من الجهاز، وحذف نسختك المحفوظة في الحساب، من صفحة <a href="#/progress">تقدمي</a>.</li>
    <li>للإبلاغ عن مشاركة مسيئة أو خاطئة في المنتدى اضغط «إبلاغ» تحتها، فيصل البلاغ إلى المشرف وحده ولا يظهر اسمك لصاحب المشاركة.</li>
    <li>طلب حذف حسابك أو ما نشرته في المنتدى بمراسلة إدارة المنصة عبر <a href="#/forum">المنتدى</a>.</li></ul></section>
  <section class="card section"><h2 style="margin-top:0">طبيعة المحتوى</h2><ul>
    <li>المفردات الأسبوعية منقولة بنصها من وثائق الجامعات المنشورة، مع رابط كل وثيقة، والمرجع النهائي هو الجامعة وأستاذ المقرر.</li>
    <li>الشروح والأسئلة من إعداد المعيد للتعلم والتدريب، وتظهر عليها حالة مراجعتها. والشروح الطبية والقانونية والشرعية غير المراجعة يُنبَّه عليها صراحة، ولا تُعتمد في تشخيص أو علاج أو فتوى أو رأي قانوني.</li>
    <li>أسئلة الاختبارات الوطنية التجريبية تحمل علامة أصلها، ولا يوصف سؤال بأنه وزاري إلا بمصدر رسمي.</li></ul></section>
  <section class="card section"><h2 style="margin-top:0">شروط الاستخدام</h2><ul>
    <li>المنصة مجانية للتعلم الشخصي. يُسمح بتنزيل المقررات وطباعتها للدراسة، مع ذكر المصدر عند المشاركة.</li>
    <li>يلتزم المستخدم في المنتدى بالأدب العلمي، ولا ينشر بيانات شخصية لغيره ولا محتوى مسيئًا أو مخالفًا لحقوق النشر، ويحق للإدارة حذف ما يخالف ذلك.</li>
    <li>الوثائق المرفوعة تُراجع قبل نشرها، ولا يُنشر منها إلا ما ثبت أنه رسمي ومسموح بنشره.</li></ul></section>`, '', 'الخصوصية وشروط الاستخدام');
}
function notFound() {
  view(`${pagenav('', '')}<div class="empty"><h2>الصفحة غير موجودة</h2><p>ربما تغير الرابط. ارجع إلى <a href="#/">الرئيسة</a>.</p></div>`, '', 'غير موجودة');
}

/* ---------- الموجّه ---------- */
async function route() {
  const raw = location.hash.slice(1) || '/';
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  const p = path.split('/').filter(Boolean);
  document.getElementById('mainnav').classList.remove('open');
  try {
    if (!p.length) return await homeView();
    switch (p[0]) {
      case 'start': return await onboardView(params);
      case 'me': return await dashboardView();
      case 'my': return p[1] === 'c' ? await courseEnv(p[2], p[3], p[4]) : await topicView(p[2], p[3], p[4]);
      case 'progress': return await progressView();
      case 'ask': return await askView(params);
      case 'review': return await reviewView();
      case 'quality': return await qualityView();
      case 'life': return lifeView();
      case 'hub': return hubView();
      case 'plan': return planView();
      case 'project': return projectView(params);
      case 'career': return careerView(p[1]);
      case 'postgrad': return await postgradView();
      case 'explore': return await exploreView();
      case 'learn-paths': return await pathsView();
      case 'services': return servicesView();
      case 'common': return await common();
      case 'course': return await courseView(p[1], p[2], +(params.get('l') || 0));
      case 'glossary': return await glossaryView(params);
      case 'guides': return await guidesView();
      case 'guide': return await guideView(p[1]);
      case 'tools': return toolsView(params);
      case 'colleges': history.replaceState(null, '', '#/universities'); return await universitiesView(params);
      case 'universities': return await universitiesView(params);
      case 'u': return await uniView(p[1]);
      case 'sp': return await spView(decodeURIComponent(p[1] || ''));
      case 'specialties': return await specialtiesView();
      case 'syl': return await sylView(p[1]);
      case 'college': return await collegeView(p[1]);
      case 'dept': return await deptView(p[1]);
      case 'search': return await searchView(params);
      case 'competitive': return await competitiveView(p[1]);
      case 'national': return await nationalRoute(p.slice(1), params);
      case 'upload': view(`${pagenav(params.get('d') ? `#/dept/${params.get('d')}` : '', 'القسم')}<h1>أرسل مفردات أو ملزمة</h1><div id="up"></div>`, 'colleges', 'رفع المحتوى'); return renderUpload(document.getElementById('up'), params.get('d') || '', await structure());
      case 'about': return about();
      case 'privacy': return privacyView();
      case 'settings': return settingsView();
      case 'admin': view(`${pagenav('#/forum', 'المنتدى')}<h1>لوحة المشرف</h1><div id="adm"></div><div id="reqadm" class="section"></div>`, 'forum', 'لوحة المشرف'); renderRequestsAdmin(document.getElementById('reqadm')); return renderAdmin(document.getElementById('adm'));
      case 'forum':
        if (p[1] === 'q') { view(`${pagenav('#/forum', 'المنتدى')}<div id="fq"></div>`, 'forum', 'سؤال'); return renderQuestion(document.getElementById('fq'), +p[2]); }
        view(`${pagenav('', '')}<h1>المنتدى</h1><div id="fb"></div>`, 'forum', 'المنتدى');
        return renderForum(document.getElementById('fb'), { course: params.get('c') || '' });
      default: return notFound();
    }
  } catch (e) { console.error(e); notFound(); }
}
window.addEventListener('hashchange', route);

document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const calmBtn = document.getElementById('calmBtn');
const syncCalm = () => { const on = document.documentElement.classList.contains('calm'); calmBtn.setAttribute('aria-pressed', on); calmBtn.textContent = on ? 'تشغيل الحركة الزخرفية' : 'إيقاف الحركة الزخرفية'; };
calmBtn.onclick = () => { const on = document.documentElement.classList.toggle('calm'); try { localStorage.setItem('almueed:calm', on ? '1' : '0'); } catch {} syncCalm(); document.dispatchEvent(new Event('almueed:calm')); };
syncCalm();
// تبديل الوضع بانتقال لوني ناعم (عبر View Transitions حيث يدعمها المتصفح)، دون أي إزاحة في التخطيط
function applyTheme(t, animate = true) {
  const r = document.documentElement; if (r.dataset.theme === t) return;
  const set = () => { r.dataset.theme = t; syncThemeBtn(); document.dispatchEvent(new Event('almueed:theme')); };
  const still = r.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animate || still) return set();
  if (document.startViewTransition) return document.startViewTransition(set);
  r.classList.add('theme-anim'); set(); setTimeout(() => r.classList.remove('theme-anim'), 360);
}
function syncThemeBtn() { const b = document.getElementById('themeBtn'); if (!b) return; const d = document.documentElement.dataset.theme === 'dark'; b.setAttribute('aria-pressed', String(d)); b.setAttribute('aria-label', d ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'); }
document.getElementById('themeBtn').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', t); applyTheme(t); };
// ما دام الطالب لم يختر وضعًا بنفسه، يتبع المعيد إعداد جهازه حتى لو تغيّر أثناء التصفح
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => { if (store.get('theme', null) == null) applyTheme(e.matches ? 'dark' : 'light'); });
syncThemeBtn();
initShell({ icon, art, store, applyTheme, view, pagenav });
initLearn({ ret, bindDownload, courseHtml, view, load, pagenav, notFound, termCard, renderForum, sb, currentUser, forumReady, icon, art, pendingTasks, upgrade: upgradeIcons, field: knowledgeField, counters, kmap: knowledgeMap, heroArt, viewKeepHero });
initLife({ view, load, pagenav, notFound, dirIdx, St, persist, giveXP, toast, myCourseNames });
initNational({ view, load, pagenav, notFound, store });
initExport({ load });
// نرسم الصفحة فورًا، ثم نزامن الحساب في الخلفية ونعيد الرسم إن وصل سجل أحدث
finishLogin().finally(() => { route(); pullRemote().then(changed => { if (changed) route(); }).catch(() => {}); });

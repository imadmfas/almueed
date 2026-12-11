// «المعيد» — الواجهة الرئيسة: موجّه الصفحات والعروض
import { renderForum, renderQuestion, finishLogin, renderAdmin } from './forum.js?v=1797011359';

const app = document.getElementById('app');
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
async function load(path) {
  if (!cache[path]) cache[path] = fetch(path).then(r => { if (!r.ok) throw new Error(path); return r.json(); });
  return cache[path];
}
const structure = () => load('data/structure.json');
const course = id => load(`data/courses/${id}.json`);
const glossary = () => load('data/glossary.json');
const guides = () => load('data/guides.json');

export function pagenav(sectionHref, sectionLabel) {
  const sec = sectionHref ? `<a href="${sectionHref}">↩ ${esc(sectionLabel)}</a>` : '';
  return `<div class="pagenav"><button type="button" onclick="history.length>1?history.back():location.hash='#/'">→ رجوع</button>${sec}<a href="#/">⌂ الرئيسة</a></div>`;
}
function setActive(key) {
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
}
function view(html, navKey, title) {
  app.innerHTML = html;
  setActive(navKey);
  document.title = title ? `${title} — المعيد` : 'المعيد — رفيق الطالب الجامعي';
  window.scrollTo(0, 0);
}

/* ---------- الصفحات ---------- */
async function home() {
  const s = await structure();
  const courses = await Promise.all(s.common.map(course));
  view(`
  <section class="hero">
    <h1>المُعِيد</h1>
    <p>رفيقك في الجامعة، أيًّا كان اختصاصك: شروح المواد، وبنك أسئلة، وترجمان للمصطلحات الأجنبية، وخلاصة التعليمات الجامعية، ومنتدى تسأل فيه زملاءك وأساتذتك.</p>
    <form class="searchbox" onsubmit="event.preventDefault();location.hash='#/search?q='+encodeURIComponent(this.q.value)">
      <input name="q" type="text" placeholder="ابحث عن مادة أو مصطلح أو تعليمات… مثال: الديمقراطية، algorithm، الغياب" aria-label="بحث">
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
      <a class="card" href="#/colleges"><div class="tile-icon">🏛️</div><h3>الكليات والأقسام</h3><p>تصفح كليتك وقسمك ومرحلتك، واطلب مواد قسمك.</p></a>
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>ابدأ بمادة مشتركة</h2><a href="#/common">كل المواد ←</a></div>
    <div class="grid">${courses.map(courseCard).join('')}</div>
  </section>`, 'home');
}

const courseCard = c => `<a class="card" href="#/course/${c.id}"><div class="tile-icon">${c.icon}</div><h3>${esc(c.title)}</h3><p>${c.lectures.length} محاضرات · ${c.quiz.length} سؤالًا</p></a>`;

async function common() {
  const s = await structure();
  const cs = await Promise.all(s.common.map(course));
  view(`${pagenav('', '')}<h1>المواد المشتركة</h1>
  <p>مواد يدرسها طلبة المرحلة الأولى في أغلب الكليات، مهما كان اختصاصهم.</p>
  <div class="grid">${cs.map(courseCard).join('')}</div>`, 'common', 'المواد المشتركة');
}

async function courseView(id, tab = 'lectures') {
  let c;
  try { c = await course(id); } catch { return notFound(); }
  const g = await glossary();
  const terms = c.terms.map(t => g.terms.find(x => x.id === t)).filter(Boolean);
  const tabs = [['lectures', 'المحاضرات'], ['quiz', 'بنك الأسئلة'], ...(terms.length ? [['terms', 'المصطلحات']] : []), ['forum', 'اسأل عن المادة']];
  view(`${pagenav('#/common', 'المواد المشتركة')}
  <div class="crumbs"><a href="#/common">المواد المشتركة</a> / ${esc(c.title)}</div>
  <h1>${c.icon} ${esc(c.title)}</h1><p>${esc(c.summary)}</p>
  <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" class="${k === tab ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
  <div id="tabBody"></div>`, 'common', c.title);

  const body = document.getElementById('tabBody');
  const show = k => {
    app.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    history.replaceState(null, '', `#/course/${id}/${k}`);
    if (k === 'lectures') body.innerHTML = c.lectures.map((l, i) => `<details class="lecture" ${i === 0 ? 'open' : ''}><summary><span class="num">${i + 1}</span>${esc(l.title)}</summary><div class="body">${l.html}</div></details>`).join('');
    if (k === 'quiz') quiz(body, c);
    if (k === 'terms') body.innerHTML = `<div class="grid">${terms.map(termCard).join('')}</div>`;
    if (k === 'forum') renderForum(body, { course: id, courseTitle: c.title, embedded: true });
  };
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => show(b.dataset.tab));
  show(tabs.some(t => t[0] === tab) ? tab : 'lectures');
}

function quiz(el, c) {
  let answered = 0, right = 0;
  const best = store.get('best:' + c.id, null);
  el.innerHTML = c.quiz.map((q, i) => `<div class="q" data-i="${i}"><b>${i + 1}. ${esc(q.q)}</b><div class="opts">${q.options.map((o, j) => `<button type="button" class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div class="why" hidden></div></div>`).join('')
    + `<div class="score"><span id="scoreTxt">أجب عن الأسئلة لترى نتيجتك${best != null ? ` · أفضل نتيجة سابقة: ${best}٪` : ''}</span><button class="btn small" id="again">أعد الاختبار</button></div>`;
  el.querySelectorAll('.q').forEach(box => {
    const q = c.quiz[box.dataset.i];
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

const termCard = t => `<div class="term"><div class="en"><button class="speak" type="button" data-say="${esc(t.en.replace(/\s*\(.*\)/, ''))}" aria-label="استمع">🔊</button>${esc(t.en)}</div><div class="ar">${esc(t.ar)}</div><div class="pr">يُنطق: ${esc(t.pron)}</div><div>${esc(t.def)}</div><div class="ex">${esc(t.example)}</div></div>`;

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
  <p>${g.terms.length} مصطلحًا في ${Object.keys(g.fields).length} حقول، ويزداد العدد تباعًا. اضغط 🔊 لتسمع النطق.</p>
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
  <section class="card" id="gpa"><h2>🧮 حاسبة المعدل الموزون</h2>
  <p>أدخل كل مادة بوحداتها ودرجتها.</p>
  <div id="rows"></div>
  <button class="btn ghost small" id="addRow" type="button">+ مادة</button>
  <div class="result" id="gpaOut"></div></section>
  <section class="card section" id="absence"><h2>📅 حاسبة نسبة الغياب</h2>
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
  const c = s.colleges.find(x => x.departments.some(d => d.id === id)); if (!c) return notFound();
  const d = c.departments.find(x => x.id === id);
  const cs = await Promise.all(s.common.map(course));
  const ord = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'];
  view(`${pagenav(`#/college/${c.id}`, c.name)}<div class="crumbs"><a href="#/colleges">الكليات</a> / <a href="#/college/${c.id}">${esc(c.name)}</a> / ${esc(d.name)}</div>
  <h1>قسم ${esc(d.name)}</h1>
  ${Array.from({ length: d.stages }, (_, i) => `<section class="section"><h2>المرحلة ${ord[i]}</h2>
    ${i === 0 ? `<div class="grid">${cs.map(courseCard).join('')}</div>` : ''}
    <div class="empty" style="margin-top:12px">مواد التخصص لهذه المرحلة تُضاف تباعًا. أستاذ المادة أو الطالب يستطيع إرسال المفردات والملازم عبر <a href="#/forum?c=request">المنتدى</a>.</div></section>`).join('')}`, 'colleges', d.name);
}

async function searchView(params) {
  const q = params.get('q') || ''; const nq = norm(q.trim());
  const s = await structure();
  const [cs, g, gd] = await Promise.all([Promise.all(s.common.map(course)), glossary(), guides()]);
  const res = [];
  if (nq) {
    cs.forEach(c => {
      if (norm(c.title + ' ' + c.summary).includes(nq)) res.push(`<a class="card" href="#/course/${c.id}"><span class="pill">مادة</span><h3>${esc(c.title)}</h3></a>`);
      c.lectures.forEach(l => { if (norm(l.title + ' ' + strip(l.html)).includes(nq)) res.push(`<a class="card" href="#/course/${c.id}"><span class="pill">محاضرة · ${esc(c.title)}</span><h3>${esc(l.title)}</h3></a>`); });
    });
    g.terms.forEach(t => { if (norm(t.en + ' ' + t.ar).includes(nq)) res.push(`<a class="card" href="#/glossary?q=${encodeURIComponent(q)}"><span class="pill">مصطلح</span><h3>${esc(t.ar)} — <span class="ltr">${esc(t.en)}</span></h3><p>${esc(t.def)}</p></a>`); });
    gd.guides.forEach(x => { if (norm(x.title + ' ' + strip(x.html)).includes(nq)) res.push(`<a class="card" href="#/guide/${x.id}"><span class="pill">تعليمات</span><h3>${esc(x.title)}</h3></a>`); });
    s.colleges.forEach(c => c.departments.forEach(d => { if (norm(c.name + ' ' + d.name).includes(nq)) res.push(`<a class="card" href="#/dept/${d.id}"><span class="pill">قسم</span><h3>${esc(d.name)} — ${esc(c.name)}</h3></a>`); }));
  }
  view(`${pagenav('', '')}<h1>البحث</h1>
  <form class="searchbox" style="max-width:none" onsubmit="event.preventDefault();location.hash='#/search?q='+encodeURIComponent(this.q.value)"><input name="q" type="text" value="${esc(q)}" style="border:1px solid var(--line)"><button class="btn">بحث</button></form>
  <div class="search-results section">${nq ? (res.length ? `<p>${res.length} نتيجة</p>` + res.join('') : `<div class="empty">لا نتائج لـ «${esc(q)}». اطرح سؤالك في <a href="#/forum">المنتدى</a>.</div>`) : ''}</div>`, '', 'البحث');
}

function about() {
  view(`${pagenav('', '')}<h1>عن «المعيد»</h1><div class="card">
  <p>في الجامعات العربية يرافق المعيدُ الطالبَ في القاعات والمختبرات، فيعيد شرح المحاضرة ويجيب عن أسئلته. وعلى هذا المعنى بُنيت المنصة: رفيق للطالب الجامعي العراقي في كل الاختصاصات العلمية والإنسانية.</p>
  <p>تبدأ المنصة بالمواد المشتركة وترجمان المصطلحات والتعليمات الجامعية والمنتدى، ثم تتسع إلى مواد كل قسم بالتعاون مع الأساتذة.</p>
  <p>فكرة المنصة وإدارتها: الأستاذ الدكتور عماد محمد فرحان.</p></div>`, '', 'عن المنصة');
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
    if (!p.length) return await home();
    switch (p[0]) {
      case 'common': return await common();
      case 'course': return await courseView(p[1], p[2]);
      case 'glossary': return await glossaryView(params);
      case 'guides': return await guidesView();
      case 'guide': return await guideView(p[1]);
      case 'tools': return toolsView(params);
      case 'colleges': return await collegesView();
      case 'college': return await collegeView(p[1]);
      case 'dept': return await deptView(p[1]);
      case 'search': return await searchView(params);
      case 'about': return about();
      case 'admin': view(`${pagenav('#/forum', 'المنتدى')}<h1>لوحة المشرف</h1><div id="adm"></div>`, 'forum', 'لوحة المشرف'); return renderAdmin(document.getElementById('adm'));
      case 'forum':
        if (p[1] === 'q') { view(`${pagenav('#/forum', 'المنتدى')}<div id="fq"></div>`, 'forum', 'سؤال'); return renderQuestion(document.getElementById('fq'), +p[2]); }
        view(`${pagenav('', '')}<h1>المنتدى</h1><div id="fb"></div>`, 'forum', 'المنتدى');
        return renderForum(document.getElementById('fb'), { course: params.get('c') || '' });
      default: return notFound();
    }
  } catch (e) { console.error(e); notFound(); }
}
window.addEventListener('hashchange', route);
document.getElementById('menuBtn').onclick = e => {
  const n = document.getElementById('mainnav'); n.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', n.classList.contains('open'));
};
finishLogin().finally(route);

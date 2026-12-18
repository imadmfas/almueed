// «المعيد» — مراحل الحياة الأكاديمية: الحالة، والمنظِّم، ومشروع التخرج والبحث، والدراسات العليا، والمسار المهني.
// كل ما هنا يكتبه المستخدم بنفسه ويُحفظ في سجله (المتصفح + حسابه إن سجّل الدخول). لا شيء مولَّد ولا مصدر مُختلَق.
let X, St, persist, giveXP, toast; const app = document.getElementById('app');
export function initLife(ctx) { X = ctx; ({ St, persist, giveXP, toast } = ctx); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 9);
const O = () => (St().org ||= { tt: [], tasks: [], goals: [] });
const W = () => (St().work ||= { project: null, sources: [], meetings: [], career: null, pg: null });

/* ---------- الحالة (مرحلة الحياة) ---------- */
export const LIFE = [
  ['prospective', '🧭', 'مقبل على الجامعة', 'أبحث عن تخصص وجامعة'],
  ['undergrad', '📚', 'طالب جامعي', 'أدرس في مرحلة من مراحل البكالوريوس أو الدبلوم'],
  ['final', '🎓', 'طالب في المرحلة الأخيرة', 'أدرس وأعدّ بحث التخرج'],
  ['graduate', '💼', 'خريج', 'أبحث عن عمل أو أطوّر مهاراتي'],
  ['pg_applicant', '📝', 'متقدم إلى الدراسات العليا', 'أستعد للكفاءة والامتحان التنافسي'],
  ['masters', '📖', 'طالب ماجستير', 'مقررات ورسالة'],
  ['phd', '🔬', 'طالب دكتوراه', 'أطروحة وبحث'],
  ['researcher', '🧪', 'باحث', 'أبحاث ونشر'],
  ['professional', '🏢', 'موظف أو مهني', 'تعلم مستمر وتطوير مهني'],
];
const lifeOf = id => LIFE.find(x => x[0] === id);
export const lifeNeedsAcademic = id => ['undergrad', 'final'].includes(id);

export function lifeView() {
  const S = St();
  X.view(`${X.pagenav('', '')}<section class="onboard"><div class="ob-head"><div><h1>ما وضعك الآن؟</h1><p class="meta">نخصص لك «المعيد» بحسب مرحلتك. تستطيع تغييرها في أي وقت.</p></div></div>
    <div class="life-grid">${LIFE.map(([id, ic, t, d]) => `<button type="button" class="life-opt${S.life === id ? ' on' : ''}" data-l="${id}"><span class="li-ic">${ic}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></section>`, 'me', 'مرحلتي');
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
    S.life = b.dataset.l; persist();
    location.hash = lifeNeedsAcademic(S.life) ? (S.profile ? '#/me' : '#/start?reset=1') : '#/hub';
  });
}

/* ---------- لوحة المراحل غير الجامعية ---------- */
export function hubView() {
  const S = St(); const L = lifeOf(S.life);
  if (!L) { location.hash = '#/life'; return; }
  if (lifeNeedsAcademic(S.life)) { location.hash = '#/me'; return; }
  const w = W(), o = O();
  const tiles = {
    prospective: [['#/universities', '🏛️', 'دليل الجامعات والكليات والأقسام', 'من دليل القبول المركزي'], ['#/specialties', '🧭', 'فهرس التخصصات', 'كل تخصص والجامعات التي تدرّسه'], ['#/explore', '🔎', 'استكشف اهتماماتك', 'أسئلة تأمل تساعدك على ترتيب أفكارك'], ['#/guides', '📜', 'التعليمات الجامعية', 'المعدل والغياب والدور الثاني']],
    graduate: [['#/career', '💼', 'مركز المسار المهني', 'ملفك المهني وسيرتك الذاتية وأهدافك'], ['#/career/interview', '🎤', 'التدريب على المقابلة', 'أسئلة شائعة مع مؤقت وقائمة تقييم ذاتي'], ['#/postgrad', '📝', 'الدراسات العليا', 'الكفاءة والامتحان التنافسي'], ['#/glossary', '🔤', 'الترجمان', 'المصطلحات المهنية والعلمية']],
    pg_applicant: [['#/postgrad', '📝', 'مركز الدراسات العليا', 'خطة استعدادك وموادها الرسمية'], ['#/national', '🎯', 'الامتحان الوطني للكفاءة', 'حاسوب وعربية وإنكليزية'], ['#/project', '🔬', 'مقترح البحث', 'العنوان والمشكلة والمصادر'], ['#/guides', '📜', 'تعليمات الدراسات العليا', 'من التعليمات الجامعية']],
    masters: [['#/project', '🔬', 'مساحة الرسالة', 'المراحل والمصادر ولقاءات المشرف'], ['#/postgrad', '📝', 'مركز الدراسات العليا', 'الكفاءة والتنافسي'], ['#/plan', '🗓️', 'منظِّمي', 'المحاضرات والمهام والأهداف'], ['#/glossary', '🔤', 'الترجمان', 'المصطلحات']],
    phd: [['#/project', '🔬', 'مساحة الأطروحة', 'المراحل والمصادر ولقاءات المشرف'], ['#/plan', '🗓️', 'منظِّمي', 'المهام والأهداف'], ['#/postgrad', '📝', 'مركز الدراسات العليا', 'الكفاءة والتنافسي'], ['#/career', '💼', 'الملف المهني', 'السيرة الأكاديمية']],
    researcher: [['#/project', '🔬', 'مساحة البحث', 'المصادر وتنسيق التوثيق والمراحل'], ['#/career', '💼', 'السيرة الأكاديمية', 'ملف مهني قابل للتصدير'], ['#/plan', '🗓️', 'منظِّمي', 'المهام والأهداف'], ['#/glossary', '🔤', 'الترجمان', 'المصطلحات']],
    professional: [['#/career', '💼', 'الملف المهني', 'المهارات والأهداف والسيرة'], ['#/learn-paths', '🧩', 'مسارات التعلم المستمر', 'من مقررات المعيد المتاحة'], ['#/plan', '🗓️', 'منظِّمي', 'الأهداف والمهام'], ['#/national', '🎯', 'الكفاءة', 'الحاسوب والعربية والإنكليزية']],
  }[S.life] || [];
  const mDone = w.project ? w.project.ms.filter(m => m.done).length : 0;
  const pending = o.tasks.filter(t => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const cv = w.career ? cvScore(w.career) : 0;
  X.view(`${X.pagenav('', '')}<section class="dash-head"><div><p class="meta">مرحلتك</p><h1 class="hic" data-hicon="${({ prospective: 'explore', undergrad: 'curriculum', final: 'project', graduate: 'career', pg_applicant: 'postgrad', masters: 'library', phd: 'research', researcher: 'flask', professional: 'jobs' })[L[0]] || 'life'}">${L[2]}</h1><p>${L[3]}</p></div>
    <div class="dash-stats"><div><b>${St().xp}</b><small>نقطة خبرة</small></div><div><b>${pending.length}</b><small>مهمة قائمة</small></div><div><b>${w.project ? `${mDone}/${w.project.ms.length}` : '—'}</b><small>مراحل البحث</small></div></div></section>
  <div class="row-links"><a class="btn ghost small" href="#/life">تغيير مرحلتي</a><a class="btn ghost small" href="#/services">كل الخدمات</a></div>
  <div class="bento">${tiles.map(([h, i, t, d], k) => `<a class="card bento-${k}" href="${h}"><div class="tile-icon">${i}</div><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
  <div class="dash-grid">
    ${['graduate', 'professional', 'researcher', 'phd'].includes(S.life) ? `<section class="panel"><h2>جاهزية سيرتك الذاتية</h2>${meter(cv)}<p class="meta">${cv < 100 ? 'أكمل الأقسام الناقصة من «الملف المهني».' : 'سيرتك مكتملة الأقسام، صدّرها من الملف المهني.'}</p><a class="btn small" href="#/career">الملف المهني</a></section>` : ''}
    ${w.project ? `<section class="panel"><h2>${esc(w.project.title || 'مشروعي البحثي')}</h2>${meter(Math.round(mDone * 100 / w.project.ms.length))}<p class="meta">المرحلة التالية: ${esc(w.project.ms.find(m => !m.done)?.t || 'أنجزت كل المراحل')}</p><a class="btn small" href="#/project">افتح المساحة</a></section>` : ''}
    <section class="panel"><h2>مهامي القادمة</h2>${pending.length ? `<ul class="mini">${pending.slice(0, 5).map(t => `<li><b>${esc(t.t)}</b><small>${t.due ? esc(t.due) : 'دون موعد'}${t.c ? ' · ' + esc(t.c) : ''}</small></li>`).join('')}</ul>` : '<p class="meta">لا مهام. أضفها من «منظِّمي».</p>'}<a class="btn ghost small" href="#/plan">منظِّمي</a></section>
  </div>`, 'me', 'لوحتي');
}
const meter = p => `<div class="meter"><span style="width:${p}%"></span><b>${p}٪</b></div>`;

/* ---------- المنظِّم الأكاديمي ---------- */
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export function todayLectures() { const d = new Date().getDay(); return (O().tt || []).filter(x => +x.d === d).sort((a, b) => a.h.localeCompare(b.h)); }
export function pendingTasks() { return (O().tasks || []).filter(t => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); }
export function planView() {
  const o = O();
  const draw = () => {
    X.view(`${X.pagenav(St().life && !lifeNeedsAcademic(St().life) ? '#/hub' : '#/me', 'لوحتي')}<h1>منظِّمي الأكاديمي</h1>
    <p class="meta">جدول محاضراتك ومهامك وأهدافك، محفوظة في سجلك وتظهر في لوحتك.</p>
    <section class="panel"><h2>جدول المحاضرات الأسبوعي</h2>
      ${DAYS.map((dn, d) => { const xs = o.tt.filter(x => +x.d === d).sort((a, b) => a.h.localeCompare(b.h)); return xs.length ? `<div class="ttday"><b>${dn}</b>${xs.map(x => `<span class="ttitem"><bdi>${esc(x.h)}</bdi> ${esc(x.c)}${x.r ? ' · ' + esc(x.r) : ''} <button class="linkbtn" data-dtt="${x.id}" aria-label="حذف">✕</button></span>`).join('')}</div>` : ''; }).join('') || '<p class="meta">لم تضف محاضرات بعد.</p>'}
      <form id="ttf" class="exc"><label>اليوم<select name="d">${DAYS.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select></label><label>الوقت<input name="h" type="time" required></label><label>المقرر<input name="c" required maxlength="80" list="mycs"></label><label>القاعة<input name="r" maxlength="40"></label><button class="btn small">إضافة</button></form>
      <datalist id="mycs"></datalist></section>
    <section class="panel"><h2>الواجبات والمهام</h2>
      <ul class="tasks">${o.tasks.sort((a, b) => (a.done - b.done) || (a.due || '9').localeCompare(b.due || '9')).map(t => `<li class="${t.done ? 'done' : ''}${!t.done && t.due && t.due < today() ? ' late' : ''}"><label><input type="checkbox" data-tk="${t.id}" ${t.done ? 'checked' : ''}> <b>${esc(t.t)}</b></label><small>${t.k ? esc(t.k) + ' · ' : ''}${t.c ? esc(t.c) + ' · ' : ''}${t.due ? (t.due < today() && !t.done ? 'متأخرة · ' : '') + esc(t.due) : 'دون موعد'}</small><button class="linkbtn" data-dtk="${t.id}">حذف</button></li>`).join('') || '<li class="meta">لا مهام بعد.</li>'}</ul>
      <form id="tkf" class="exc"><label>المهمة<input name="t" required maxlength="120"></label><label>النوع<select name="k"><option>واجب</option><option>تقرير</option><option>امتحان</option><option>قراءة</option><option>بحث</option><option>أخرى</option></select></label><label>المقرر<input name="c" maxlength="80" list="mycs"></label><label>الموعد<input name="due" type="date"></label><button class="btn small">إضافة</button></form></section>
    <section class="panel"><h2>أهدافي</h2>
      <ul class="tasks">${o.goals.map(g => `<li class="${g.done ? 'done' : ''}"><label><input type="checkbox" data-gl="${g.id}" ${g.done ? 'checked' : ''}> <b>${esc(g.t)}</b></label><small>${g.by ? 'قبل ' + esc(g.by) : ''}</small><button class="linkbtn" data-dgl="${g.id}">حذف</button></li>`).join('') || '<li class="meta">حدد هدفًا قابلًا للقياس، مثل: إنهاء مفردات مقرر قبل موعد الامتحان.</li>'}</ul>
      <form id="glf" class="exc"><label>الهدف<input name="t" required maxlength="140"></label><label>قبل<input name="by" type="date"></label><button class="btn small">إضافة</button></form></section>`, 'me', 'منظِّمي');
    X.myCourseNames().then(ns => { document.getElementById('mycs').innerHTML = ns.map(n => `<option value="${esc(n)}">`).join(''); }).catch(() => {});
    const add = (fid, fn) => document.getElementById(fid).onsubmit = e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target))); persist(); draw(); };
    add('ttf', f => o.tt.push({ id: uid(), d: +f.d, h: f.h, c: f.c.trim(), r: f.r.trim() }));
    add('tkf', f => o.tasks.push({ id: uid(), t: f.t.trim(), k: f.k, c: f.c.trim(), due: f.due }));
    add('glf', f => o.goals.push({ id: uid(), t: f.t.trim(), by: f.by }));
    const on = (sel, fn) => app.querySelectorAll(sel).forEach(b => b.onclick = () => { fn(b); persist(); draw(); });
    on('[data-dtt]', b => o.tt = o.tt.filter(x => x.id !== b.dataset.dtt));
    on('[data-dtk]', b => o.tasks = o.tasks.filter(x => x.id !== b.dataset.dtk));
    on('[data-dgl]', b => o.goals = o.goals.filter(x => x.id !== b.dataset.dgl));
    on('[data-tk]', b => { const t = o.tasks.find(x => x.id === b.dataset.tk); t.done = t.done ? '' : today(); if (t.done) giveXP(3); });
    on('[data-gl]', b => { const g = o.goals.find(x => x.id === b.dataset.gl); g.done = g.done ? '' : today(); if (g.done) { giveXP(15); toast('أحسنت، أنجزت هدفًا'); } });
  };
  draw();
}

/* ---------- التوثيق: APA 7 وشيكاغو (مؤلف-تاريخ) من بيانات يدخلها المستخدم ---------- */
const authorsOf = s => String(s || '').split(/\s*[;؛]\s*/).map(a => a.trim()).filter(Boolean);
function apaName(a) { const [last, first] = a.split(/\s*[,،]\s*/); if (!first) return last; return `${last}, ${first.split(/\s+/).map(x => x[0] + '.').join(' ')}`; }
function chiName(a, i) { const [last, first] = a.split(/\s*[,،]\s*/); return !first ? last : i === 0 ? `${last}, ${first}` : `${first} ${last}`; }
const join = (xs, amp) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (xs.length > 2 ? ',' : '') + ` ${amp} ` + xs[xs.length - 1];
export function cite(s, style) {
  const A = authorsOf(s.a);
  const loc = s.type === 'article' ? `${s.j || ''}${s.v ? `, ${s.v}` : ''}${s.i ? `(${s.i})` : ''}${s.p ? `, ${s.p}` : ''}` : s.pub || '';
  const link = s.doi ? (/^10\./.test(s.doi) ? `https://doi.org/${s.doi}` : s.doi) : s.url || '';
  if (style === 'apa') return `${join(A.map(apaName), '&')} (${s.y || 'د.ت'}). ${s.t}${s.type === 'book' ? '' : ''}. ${loc}${loc ? '.' : ''}${link ? ' ' + link : ''}`.replace(/\.\./g, '.').trim();
  return `${join(A.map(chiName), 'and')}. ${s.y || 'n.d.'}. ${s.type === 'article' ? `"${s.t}." ${s.j || ''}${s.v ? ' ' + s.v : ''}${s.i ? ` (${s.i})` : ''}${s.p ? ': ' + s.p : ''}` : `${s.t}. ${s.pub || ''}`}.${link ? ' ' + link + '.' : ''}`.replace(/\.\./g, '.').trim();
}

/* ---------- مساحة مشروع التخرج / الرسالة / البحث ---------- */
const MS = { final: ['اختيار الموضوع والموافقة عليه', 'صياغة المشكلة والأسئلة والأهداف', 'مراجعة الدراسات السابقة', 'تحديد المنهجية والأدوات', 'جمع البيانات أو تنفيذ العمل', 'التحليل والنتائج', 'كتابة الفصول', 'المراجعة مع المشرف', 'إعداد العرض التقديمي', 'المناقشة'],
  masters: ['خطة البحث (السمنار)', 'إقرار الخطة', 'الإطار النظري', 'الدراسات السابقة', 'المنهجية والأدوات', 'جمع البيانات', 'التحليل', 'كتابة الفصول', 'التدقيق اللغوي والاستلال', 'تسليم الرسالة', 'المناقشة'],
  phd: ['خطة البحث (السمنار)', 'إقرار الخطة', 'الإطار النظري', 'الدراسات السابقة', 'المنهجية والأدوات', 'جمع البيانات', 'التحليل', 'كتابة الفصول', 'نشر البحث المستل', 'التدقيق اللغوي والاستلال', 'تسليم الأطروحة', 'المناقشة'] };
export function projectView(params) {
  const S = St(), w = W(); const tab = params?.get('t') || 'plan';
  if (!w.project) {
    X.view(`${X.pagenav(S.life && !lifeNeedsAcademic(S.life) ? '#/hub' : '#/me', 'لوحتي')}<h1>مساحة البحث</h1>
    <p>مساحة واحدة لبحث تخرجك أو رسالتك أو أطروحتك: العنوان والمشكلة والأهداف، ومراحل العمل بمواعيدها، ومصادرك موثقة بأسلوبَي APA وشيكاغو، ولقاءات المشرف، ومخطط العرض.</p>
    <p class="meta">كل ما هنا تكتبه أنت. لا يولّد المعيد مراجع ولا بيانات ولا نتائج. واقرأ أولًا دليل <a href="#/guide/graduation-project">بحث التخرج خطوة بخطوة</a>.</p>
    <form id="npf" class="panel exc"><label>نوع العمل<select name="k"><option value="final">بحث تخرج</option><option value="masters">رسالة ماجستير</option><option value="phd">أطروحة دكتوراه</option></select></label><label style="flex:1">العنوان المبدئي<input name="title" maxlength="200" placeholder="يمكنك تعديله لاحقًا"></label><button class="btn small">أنشئ المساحة</button></form>`, 'me', 'مساحة البحث');
    document.getElementById('npf').onsubmit = e => { e.preventDefault(); const f = e.target; w.project = { k: f.k.value, title: f.title.value.trim(), problem: '', qs: '', obj: '', method: '', ms: MS[f.k.value].map(t => ({ id: uid(), t, due: '', done: '' })), created: today() }; giveXP(10); persist(); projectView(); };
    if (['masters', 'phd'].includes(S.life)) document.querySelector('#npf [name=k]').value = S.life;
    return;
  }
  const P = w.project;
  const tabs = [['plan', 'الفكرة والخطة'], ['ms', 'المراحل'], ['src', `المصادر (${w.sources.length})`], ['meet', 'لقاءات المشرف'], ['pres', 'مخطط العرض']];
  X.view(`${X.pagenav(S.life && !lifeNeedsAcademic(S.life) ? '#/hub' : '#/me', 'لوحتي')}<h1>${esc(P.title || 'مساحة البحث')}</h1>
  <p class="meta">${{ final: 'بحث تخرج', masters: 'رسالة ماجستير', phd: 'أطروحة دكتوراه' }[P.k]} · أُنشئت ${esc(P.created)} · ${P.ms.filter(m => m.done).length} من ${P.ms.length} مراحل منجزة</p>${meter(Math.round(P.ms.filter(m => m.done).length * 100 / P.ms.length))}
  <div class="tabs">${tabs.map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div><div id="pb" class="panel"></div>`, 'me', 'مساحة البحث');
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { history.replaceState(null, '', '#/project?t=' + b.dataset.tab); projectView(new URLSearchParams('t=' + b.dataset.tab)); });
  const pb = document.getElementById('pb');
  if (tab === 'plan') {
    const F = [['title', 'العنوان', 'محدد وقابل للقياس، يذكر المتغيرات أو الظاهرة والمجتمع والمكان'], ['problem', 'مشكلة البحث', 'ما الفجوة أو الإشكال؟ ولماذا يستحق الدراسة؟'], ['qs', 'أسئلة البحث أو فرضياته', 'سؤال رئيس وأسئلة فرعية تُجاب بالبيانات'], ['obj', 'الأهداف', 'هدف لكل سؤال، بفعل قابل للقياس: يحدد، يقارن، يقيس…'], ['method', 'المنهجية والأدوات', 'نوع المنهج، والعينة، وأدوات جمع البيانات، وطريقة التحليل']];
    pb.innerHTML = `<form id="plf">${F.map(([k, l, h]) => `<label class="fld"><b>${l}</b><small class="meta">${h}</small>${k === 'title' ? `<input name="${k}" value="${esc(P[k])}" maxlength="200">` : `<textarea name="${k}" rows="3" maxlength="3000">${esc(P[k])}</textarea>`}</label>`).join('')}
      <button class="btn small">احفظ</button> <span class="meta" id="plm"></span></form>
      <div class="hint"><h3>فحص ذاتي لاتساق الخطة</h3><ul id="chk"></ul></div>`;
    const check = () => { const f = document.getElementById('plf'); const v = k => f[k].value.trim(); const qn = v('qs').split(/\n|؟|\?/).filter(x => x.trim().length > 5).length, on = v('obj').split(/\n|[.،]/).filter(x => x.trim().length > 5).length;
      document.getElementById('chk').innerHTML = [[v('title').split(/\s+/).length >= 5 && v('title').split(/\s+/).length <= 25, 'العنوان بين 5 و25 كلمة'], [v('problem').length >= 80, 'المشكلة مشروحة في فقرة كافية'], [qn >= 1, `أسئلة البحث مكتوبة (${qn})`], [on >= qn && on > 0, 'عدد الأهداف يغطي عدد الأسئلة'], [v('method').length >= 40, 'المنهجية والأدوات محددة']].map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${t}</li>`).join('') + '<li class="meta">هذا فحص شكلي لاكتمال العناصر، والحكم العلمي للمشرف.</li>'; };
    check(); document.getElementById('plf').oninput = check;
    document.getElementById('plf').onsubmit = e => { e.preventDefault(); const f = e.target; ['title', 'problem', 'qs', 'obj', 'method'].forEach(k => P[k] = f[k].value.trim()); persist(); document.getElementById('plm').textContent = 'حُفظ.'; };
  }
  if (tab === 'ms') {
    pb.innerHTML = `<ol class="tasks ms">${P.ms.map(m => `<li class="${m.done ? 'done' : ''}${!m.done && m.due && m.due < today() ? ' late' : ''}"><label><input type="checkbox" data-m="${m.id}" ${m.done ? 'checked' : ''}> <b>${esc(m.t)}</b></label><input type="date" data-md="${m.id}" value="${esc(m.due)}" aria-label="الموعد"><button class="linkbtn" data-mx="${m.id}">حذف</button></li>`).join('')}</ol>
      <form id="msf" class="exc"><label style="flex:1">مرحلة جديدة<input name="t" required maxlength="120"></label><button class="btn small">إضافة</button></form>`;
    pb.querySelectorAll('[data-m]').forEach(b => b.onchange = () => { const m = P.ms.find(x => x.id === b.dataset.m); m.done = b.checked ? today() : ''; if (m.done) { giveXP(20); toast('مرحلة منجزة: ' + m.t); } persist(); projectView(new URLSearchParams('t=ms')); });
    pb.querySelectorAll('[data-md]').forEach(b => b.onchange = () => { P.ms.find(x => x.id === b.dataset.md).due = b.value; persist(); });
    pb.querySelectorAll('[data-mx]').forEach(b => b.onclick = () => { P.ms = P.ms.filter(x => x.id !== b.dataset.mx); persist(); projectView(new URLSearchParams('t=ms')); });
    document.getElementById('msf').onsubmit = e => { e.preventDefault(); P.ms.push({ id: uid(), t: e.target.t.value.trim(), due: '', done: '' }); persist(); projectView(new URLSearchParams('t=ms')); };
  }
  if (tab === 'src') {
    const style = localStorage.getItem('almueed:cite') || 'apa';
    pb.innerHTML = `<p class="meta">أدخل بيانات المصدر كما في المصدر نفسه. المعيد ينسّقها فقط، ولا يكمل بيانات ناقصة ولا يقترح مراجع.</p>
      <form id="srf" class="srcf">
        <label>النوع<select name="type"><option value="article">مقالة في مجلة</option><option value="book">كتاب</option><option value="web">صفحة ويب</option><option value="thesis">رسالة أو أطروحة</option></select></label>
        <label class="wide">المؤلفون<input name="a" required maxlength="300" placeholder="الاسم الأخير، الاسم الأول ؛ الاسم الأخير، الاسم الأول"></label>
        <label>السنة<input name="y" maxlength="10"></label><label class="wide">العنوان<input name="t" required maxlength="300"></label>
        <label>المجلة<input name="j" maxlength="200"></label><label>المجلد<input name="v" maxlength="10"></label><label>العدد<input name="i" maxlength="10"></label><label>الصفحات<input name="p" maxlength="20"></label>
        <label>الناشر أو الجامعة<input name="pub" maxlength="200"></label><label>DOI<input name="doi" maxlength="200"></label><label class="wide">الرابط<input name="url" type="url" maxlength="500"></label>
        <label class="wide">ملاحظاتي على المصدر<textarea name="note" rows="2" maxlength="1500"></textarea></label>
        <button class="btn small">أضف المصدر</button></form>
      <div class="row-links"><label class="meta">الأسلوب <select id="cst"><option value="apa">APA 7</option><option value="chicago">شيكاغو (مؤلف-تاريخ)</option></select></label><button class="btn ghost small" id="cpy">انسخ القائمة</button><button class="btn ghost small" id="dlr">نزّلها ملفًّا نصيًّا</button></div>
      <ol class="refs-list" dir="auto">${w.sources.slice().sort((a, b) => a.a.localeCompare(b.a)).map(s => `<li><span dir="ltr">${esc(cite(s, style))}</span>${s.note ? `<small class="meta">${esc(s.note)}</small>` : ''} <button class="linkbtn" data-sx="${s.id}">حذف</button></li>`).join('') || '<li class="meta">لا مصادر بعد.</li>'}</ol>
      <p class="meta">التنسيق آلي لعناصر المرجع الأساسية؛ راجع دليل الأسلوب المعتمد في جامعتك قبل التسليم.</p>`;
    document.getElementById('cst').value = style;
    document.getElementById('cst').onchange = e => { localStorage.setItem('almueed:cite', e.target.value); projectView(new URLSearchParams('t=src')); };
    const list = () => w.sources.slice().sort((a, b) => a.a.localeCompare(b.a)).map(s => cite(s, style)).join('\n');
    document.getElementById('cpy').onclick = async e => { try { await navigator.clipboard.writeText(list()); e.target.textContent = 'نُسخت'; } catch { e.target.textContent = 'تعذر النسخ'; } };
    document.getElementById('dlr').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + list()], { type: 'text/plain' })); a.download = 'references.txt'; a.click(); };
    document.getElementById('srf').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); Object.keys(f).forEach(k => f[k] = String(f[k]).trim()); w.sources.push({ id: uid(), ...f }); giveXP(2); persist(); projectView(new URLSearchParams('t=src')); };
    pb.querySelectorAll('[data-sx]').forEach(b => b.onclick = () => { w.sources = w.sources.filter(x => x.id !== b.dataset.sx); persist(); projectView(new URLSearchParams('t=src')); });
  }
  if (tab === 'meet') {
    pb.innerHTML = `<form id="mtf"><label class="fld"><b>تاريخ اللقاء</b><input name="d" type="date" value="${today()}" required></label>
      <label class="fld"><b>ما أنجزته منذ اللقاء السابق</b><textarea name="done" rows="2" maxlength="1500">${esc(P.ms.filter(m => m.done).slice(-3).map(m => '- ' + m.t).join('\n'))}</textarea></label>
      <label class="fld"><b>أسئلتي للمشرف</b><textarea name="q" rows="2" maxlength="1500"></textarea></label>
      <label class="fld"><b>توجيهات المشرف</b><textarea name="notes" rows="2" maxlength="2000"></textarea></label>
      <label class="fld"><b>الخطوات التالية</b><textarea name="next" rows="2" maxlength="1500"></textarea></label><button class="btn small">احفظ اللقاء</button></form>
      <div class="section">${w.meetings.slice().reverse().map(m => `<details class="lecture"><summary>${esc(m.d)}</summary><div class="body">${[['ما أُنجز', m.done], ['الأسئلة', m.q], ['التوجيهات', m.notes], ['الخطوات التالية', m.next]].filter(x => x[1]).map(([l, v]) => `<p><b>${l}:</b><br>${esc(v).replace(/\n/g, '<br>')}</p>`).join('')}</div></details>`).join('')}</div>`;
    document.getElementById('mtf').onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); w.meetings.push({ id: uid(), ...f }); giveXP(5); persist(); projectView(new URLSearchParams('t=meet')); };
  }
  if (tab === 'pres') {
    const sl = [['العنوان', `${P.title || '—'}\nاسم الطالب، المشرف، القسم، الجامعة، السنة`], ['المشكلة', P.problem], ['الأسئلة والأهداف', [P.qs, P.obj].filter(Boolean).join('\n')], ['المنهجية', P.method], ['الدراسات السابقة', w.sources.length ? `${w.sources.length} مصدرًا موثقًا في المساحة` : ''], ['النتائج', 'تُكتب من نتائج عملك الفعلية'], ['الخلاصة والتوصيات', 'تُكتب بعد التحليل'], ['المصادر', w.sources.slice(0, 5).map(s => cite(s, 'apa')).join('\n')]];
    pb.innerHTML = `<p class="meta">مخطط شرائح مبني مما كتبته في المساحة. الشرائح الفارغة تحتاج إلى محتواك.</p><ol class="slides">${sl.map(([t, b]) => `<li class="${b ? '' : 'empty-s'}"><b>${t}</b><p>${b ? esc(b).replace(/\n/g, '<br>') : '<span class="meta">لم يُكتب بعد</span>'}</p></li>`).join('')}</ol>
      <h3>تدريب على المناقشة</h3><p class="meta">أسئلة يكثر طرحها في المناقشات العلمية، أجب عنها بصوت مسموع خلال دقيقتين لكل سؤال.</p>
      <ul class="mini">${['لماذا اخترت هذا الموضوع، وما جديده؟', 'ما حدود بحثك الزمانية والمكانية والموضوعية؟', 'لماذا اخترت هذا المنهج وهذه الأداة دون غيرهما؟', 'كيف تحققت من صدق الأداة وثباتها أو من صحة مصادرك؟', 'ما أهم نتيجة، وكيف تجيب عن سؤال البحث؟', 'ما الصعوبات التي واجهتك، وكيف عالجتها؟', 'لو أعدت البحث، ماذا تغيّر؟'].map(q => `<li>${q}</li>`).join('')}</ul>`;
  }
}

/* ---------- المسار المهني ---------- */
const CVK = [['name', 'الاسم الكامل'], ['headline', 'المسمى المهني'], ['summary', 'نبذة مهنية'], ['edu', 'التعليم'], ['exp', 'الخبرات'], ['skills', 'المهارات'], ['langs', 'اللغات'], ['certs', 'الشهادات والدورات'], ['contact', 'التواصل']];
function cvScore(c) { return Math.round(CVK.filter(([k]) => (c[k] || '').trim().length > 2).length * 100 / CVK.length); }
const IQ = ['حدثني عن نفسك.', 'لماذا تريد العمل في هذه المؤسسة؟', 'ما أبرز نقاط قوتك؟ أعطِ مثالًا عمليًّا.', 'ما نقطة تعمل على تطويرها في نفسك، وكيف؟', 'صف موقفًا واجهت فيه مشكلة في العمل أو الدراسة وكيف حللتها.', 'صف موقفًا عملت فيه ضمن فريق واختلفت مع أحد أعضائه.', 'كيف ترتب أولوياتك حين تتزاحم المهام؟', 'أين ترى نفسك بعد خمس سنوات؟', 'ما الذي يميزك عن غيرك من المتقدمين؟', 'هل لديك أسئلة لنا؟'];
export function careerView(sub) {
  const S = St(), w = W(); const c = (w.career ||= { lang: 'ar', goals: [] });
  const back = S.life && !lifeNeedsAcademic(S.life) ? '#/hub' : '#/me';
  if (sub === 'interview') {
    let i = 0, timer = null;
    const draw = () => {
      X.view(`${X.pagenav('#/career', 'المسار المهني')}<h1>التدريب على المقابلة</h1>
      <p class="meta">أسئلة عامة شائعة في مقابلات العمل. أجب بصوت مسموع أو اكتب إجابتك، ثم قيّم نفسك بقائمة الطريقة النجمية: الموقف، والمهمة، والإجراء، والنتيجة.</p>
      <section class="panel"><p class="meta">السؤال ${i + 1} من ${IQ.length}</p><h2>${IQ[i]}</h2>
      <div class="exbar" id="tm">02:00</div>
      <textarea id="ans" rows="5" class="wfull" maxlength="3000" placeholder="اكتب نقاط إجابتك هنا…">${esc(c.iv?.[i] || '')}</textarea>
      <div class="hint"><b>قيّم إجابتك:</b>${['ذكرتُ موقفًا محددًا', 'وضّحت دوري ومهمتي', 'شرحت ما فعلته بالتفصيل', 'ذكرت نتيجة ملموسة أو رقمًا', 'التزمت دقيقتين تقريبًا'].map((t, k) => `<label class="chk"><input type="checkbox" class="sc"> ${t}</label>`).join('')}</div>
      <div class="row-links"><button class="btn small" id="go">ابدأ المؤقت</button><button class="btn ghost small" id="nx">السؤال التالي ←</button></div><p class="meta" id="res"></p></section>`, 'me', 'التدريب على المقابلة');
      document.getElementById('go').onclick = () => { clearInterval(timer); let t = 120; timer = setInterval(() => { t--; document.getElementById('tm').textContent = `0${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; if (t <= 0) clearInterval(timer); }, 1000); };
      document.getElementById('nx').onclick = () => { clearInterval(timer); (c.iv ||= [])[i] = document.getElementById('ans').value; const sc = [...app.querySelectorAll('.sc')].filter(x => x.checked).length; (c.ivs ||= []).push({ d: today(), q: i, sc }); if (sc >= 4) giveXP(5); persist(); i = (i + 1) % IQ.length; draw(); };
    };
    return draw();
  }
  const sc = cvScore(c);
  X.view(`${X.pagenav(back, 'لوحتي')}<h1>المسار المهني</h1>
  <div class="tabs"><button class="on">الملف المهني والسيرة</button><a class="btn ghost small" href="#/career/interview">التدريب على المقابلة</a></div>
  <section class="panel"><h2>جاهزية السيرة</h2>${meter(sc)}
  <form id="cvf">${CVK.map(([k, l]) => `<label class="fld"><b>${l}</b>${['name', 'headline', 'contact'].includes(k) ? `<input name="${k}" value="${esc(c[k] || '')}" maxlength="200">` : `<textarea name="${k}" rows="${k === 'summary' ? 3 : 4}" maxlength="3000" placeholder="${k === 'exp' || k === 'edu' ? 'سطر لكل عنصر: السنوات — الجهة — الدور أو الشهادة' : k === 'skills' ? 'افصل بينها بفاصلة' : ''}">${esc(c[k] || '')}</textarea>`}</label>`).join('')}
  <label class="fld"><b>لغة السيرة</b><select name="lang"><option value="ar">العربية</option><option value="en">English</option></select></label>
  <button class="btn small">احفظ</button> <button type="button" class="btn ghost small" id="prv">معاينة وطباعة / حفظ PDF</button> <button type="button" class="btn ghost small" id="dlh">تنزيل ملف HTML</button></form>
  <p class="meta">العناوين وحدها تتغير بحسب اللغة؛ النص يبقى كما كتبته، فاكتبه باللغة التي تختارها.</p></section>
  <section class="panel"><h2>أهدافي المهنية</h2><ul class="tasks">${c.goals.map(g => `<li class="${g.done ? 'done' : ''}"><label><input type="checkbox" data-cg="${g.id}" ${g.done ? 'checked' : ''}> <b>${esc(g.t)}</b></label><small>${esc(g.step || '')}</small></li>`).join('') || '<li class="meta">مثل: الحصول على وظيفة مبرمج مبتدئ خلال ستة أشهر.</li>'}</ul>
  <form id="cgf" class="exc"><label style="flex:1">الهدف<input name="t" required maxlength="150"></label><label style="flex:1">الخطوة التالية<input name="step" maxlength="150"></label><button class="btn small">إضافة</button></form>
  <h3>من «المعيد» لمهاراتك</h3><div class="grid">${recs(c).map(([h, t, d]) => `<a class="card" href="${h}"><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
  <p class="meta">إنجازاتك في المعيد مؤشرات تعلم داخلية، وليست شهادات معتمدة. ولا يعرض المعيد وظائف شاغرة إلا من مصدر موثوق حالي.</p></section>`, 'me', 'المسار المهني');
  const f = document.getElementById('cvf'); f.lang.value = c.lang || 'ar';
  const grab = () => { CVK.forEach(([k]) => c[k] = f[k].value.trim()); c.lang = f.lang.value; };
  f.onsubmit = e => { e.preventDefault(); const before = cvScore(c); grab(); if (cvScore(c) === 100 && before < 100) { giveXP(30); toast('سيرتك مكتملة الأقسام'); } persist(); careerView(); };
  const html = () => { grab(); persist(); const en = c.lang === 'en'; const H = en ? { summary: 'Profile', edu: 'Education', exp: 'Experience', skills: 'Skills', langs: 'Languages', certs: 'Certifications', contact: 'Contact' } : Object.fromEntries(CVK);
    return `<!doctype html><html lang="${en ? 'en' : 'ar'}" dir="${en ? 'ltr' : 'rtl'}"><meta charset="utf-8"><title>${esc(c.name || 'CV')}</title><style>body{font-family:${en ? 'Georgia,serif' : 'Amiri,"Noto Naskh Arabic",serif'};max-width:760px;margin:30px auto;padding:0 24px;color:#111;line-height:1.7}h1{margin:0;font-size:28px}h2{font-size:16px;border-bottom:2px solid #14233c;padding-bottom:3px;margin-top:22px;color:#14233c}.hd{color:#555}ul{margin:4px 0;padding-inline-start:18px}@media print{body{margin:0}}</style>
      <h1>${esc(c.name)}</h1><div class="hd">${esc(c.headline)}</div><div class="hd">${esc(c.contact)}</div>
      ${['summary', 'exp', 'edu', 'skills', 'langs', 'certs'].filter(k => c[k]).map(k => `<h2>${H[k]}</h2>${k === 'summary' ? `<p>${esc(c[k])}</p>` : k === 'skills' ? `<p>${esc(c[k])}</p>` : `<ul>${c[k].split('\n').filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`}`).join('')}</html>`; };
  document.getElementById('prv').onclick = () => { const wn = window.open('', '_blank'); if (!wn) return; wn.document.write(html()); wn.document.close(); setTimeout(() => wn.print(), 300); };
  document.getElementById('dlh').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html()], { type: 'text/html' })); a.download = 'cv.html'; a.click(); };
  document.getElementById('cgf').onsubmit = e => { e.preventDefault(); c.goals.push({ id: uid(), t: e.target.t.value.trim(), step: e.target.step.value.trim() }); persist(); careerView(); };
  app.querySelectorAll('[data-cg]').forEach(b => b.onchange = () => { const g = c.goals.find(x => x.id === b.dataset.cg); g.done = b.checked ? today() : ''; if (g.done) giveXP(20); persist(); careerView(); });
}
function recs(c) {
  const t = ((c.skills || '') + ' ' + (c.headline || '') + ' ' + c.goals.map(g => g.t).join(' ')).toLowerCase();
  const out = [['#/national/english', 'الإنكليزية', 'تدريب اختبار الكفاءة في الإنكليزية'], ['#/national/computer', 'الحاسوب', 'تدريب اختبار الكفاءة في الحاسوب']];
  if (/برمج|program|code|حاسوب|شبك|network|بيانات|data/.test(t)) out.unshift(['#/common', 'شروح الحاسوب والشبكات', 'مقررات مشروحة في الشبكات والبرمجة']);
  if (/محاسب|account|مال|financ|اقتصاد|إدار|manage/.test(t)) out.unshift(['#/course/principles-management', 'مبادئ الإدارة', 'مقرر مشروح مع بنك أسئلة']);
  out.push(['#/glossary', 'الترجمان', 'مصطلحات تخصصك ونطقها']);
  return out.slice(0, 4);
}

/* ---------- الدراسات العليا ---------- */
export async function postgradView() {
  const S = St(), w = W(); const pg = (w.pg ||= { goal: '', date: '', tracks: { computer: 0, arabic: 0, english: 0 } });
  const G = await X.load('data/guides.json').catch(() => ({ guides: [] }));
  const pgGuides = G.guides.filter(g => /عليا|ماجستير|دكتوراه|الكفاءة|التنافسي/.test(g.title));
  const N = await X.load('data/national.json').catch(() => ({ tracks: [] }));
  const days = pg.date ? Math.ceil((new Date(pg.date) - new Date(today())) / 864e5) : null;
  X.view(`${X.pagenav(S.life && !lifeNeedsAcademic(S.life) ? '#/hub' : '#/me', 'لوحتي')}<h1>مركز الدراسات العليا</h1>
  <section class="panel"><h2>هدفي</h2><form id="pgf" class="exc"><label>الدرجة<select name="goal"><option value="">اختر</option><option>ماجستير</option><option>دكتوراه</option><option>دبلوم عالٍ</option></select></label><label>موعد الامتحان أو التقديم<input name="date" type="date" value="${esc(pg.date)}"></label><button class="btn small">احفظ</button></form>
  ${days != null ? `<p><b>${days > 0 ? `بقي ${days} يومًا` : 'حلّ الموعد'}</b>${days > 0 ? ` · خطة مقترحة: ${Math.max(1, Math.ceil(days / 7))} أسبوعًا، تتناوب فيها مسارات الكفاءة الثلاثة مع مراجعة مواد التخصص.` : ''}</p>` : '<p class="meta">حدد موعدك لتظهر لك خطة أسبوعية.</p>'}</section>
  ${days > 0 ? `<section class="panel"><h2>خطتي الأسبوعية</h2><ol class="plan">${Array.from({ length: Math.min(12, Math.ceil(days / 7)) }, (_, k) => { const tr = N.tracks[k % (N.tracks.length || 1)]; return `<li><b>الأسبوع ${k + 1}</b><span>${tr ? `تدريب ${esc(tr.title)} (${tr.count || tr.quiz.length} سؤالًا)` : ''} · مراجعة مفردات التخصص في إعلان القسم</span></li>`; }).join('')}</ol></section>` : ''}
  <section class="panel"><h2>التدريب والاختبارات التجريبية</h2><p class="meta">أسئلة تدريبية مؤلفة وعينات منشورة، ولكل سؤال علامة تبين أصله وحالة مراجعته.</p><div class="grid">${N.tracks.map(t => `<a class="card" href="#/national/${t.id}"><div class="tile-icon">${t.icon}</div><h3>${esc(t.title)}</h3><p>${t.count || t.quiz.length} سؤالًا</p></a>`).join('')}</div></section>
  <section class="panel"><h2>التعليمات والمصادر الرسمية</h2>${pgGuides.length ? `<ul class="mini">${pgGuides.map(g => `<li><a href="#/guide/${g.id}">${esc(g.title)}</a></li>`).join('')}</ul>` : ''}
  <p>مواد الامتحان التنافسي تختلف بين الأقسام والجامعات، فنعرضها فقط من إعلان رسمي في صفحة كل قسم. افتح قسمك من <a href="#/universities">دليل الجامعات</a>.</p></section>
  <section class="panel"><h2>مقترح البحث ومصادره</h2><p>اكتب مقترحك ونظّم مصادرك بأسلوب APA أو شيكاغو في مساحة البحث.</p><a class="btn small" href="#/project">مساحة البحث</a></section>`, 'me', 'الدراسات العليا');
  const f = document.getElementById('pgf'); f.goal.value = pg.goal;
  f.onsubmit = e => { e.preventDefault(); pg.goal = f.goal.value; pg.date = f.date.value; persist(); postgradView(); };
}

/* ---------- استكشاف الاهتمامات (المقبلون على الجامعة) ---------- */
const AREAS = [['الطب والعلوم الصحية', 'تحب علم الأحياء ومساعدة الناس، وتصبر على الدراسة الطويلة', 'طب|صيدل|تمريض|مختبر|صحي|أسنان'], ['الهندسة والتقنيات', 'تحب الرياضيات والفيزياء وبناء الأشياء وحل المشكلات العملية', 'هندس|تقني'], ['الحاسوب والذكاء الاصطناعي', 'تحب المنطق والبرمجة والتعامل مع البيانات', 'حاسوب|حاسبات|برمج|ذكاء|معلومات|سيبران'], ['العلوم الأساسية', 'تحب الفهم العميق للظواهر والتجارب', 'فيزياء|كيمياء|أحياء|رياضيات|جيولوج'], ['الإدارة والاقتصاد', 'تحب الأرقام والتنظيم والأعمال', 'إدار|اقتصاد|محاسب|مال|مصرف|تسويق'], ['القانون والعلوم السياسية', 'تحب النقاش والحجة وقراءة النصوص', 'قانون|سياس'], ['اللغات والآداب', 'تحب القراءة والكتابة واللغات', 'عربي|إنكليز|لغة|آداب|ترجم|إعلام'], ['العلوم الإسلامية', 'تحب علوم القرآن والحديث والفقه والعقيدة', 'إسلام|شريعة|فقه|أصول الدين|قرآن'], ['التربية والعلوم الإنسانية', 'تحب التعليم وفهم الإنسان والمجتمع', 'تربية|نفس|اجتماع|تاريخ|جغرافي'], ['الزراعة والبيئة', 'تحب الطبيعة والإنتاج الزراعي والبيئة', 'زراع|بيئ|بيطر|غابات']];
export async function exploreView() {
  const s = St(); const sel = new Set(s.explore || []);
  const draw = async () => {
    const X2 = await X.dirIdx();
    const picked = AREAS.filter((a, i) => sel.has(i));
    const sps = picked.length ? [...X2.sp.values()].filter(x => picked.some(a => new RegExp(a[2]).test(x.name))).sort((a, b) => b.places.length - a.places.length).slice(0, 40) : [];
    X.view(`${X.pagenav('#/hub', 'لوحتي')}<h1>استكشف اهتماماتك</h1>
    <p class="meta">اختر المجالات التي تشبهك. هذه أداة لترتيب أفكارك وعرض التخصصات المرتبطة، وليست اختبارًا نفسيًّا ولا توصية ملزمة. القرار يحتاج أيضًا إلى معدلك وشروط القبول الرسمية لعامك.</p>
    <div class="life-grid">${AREAS.map(([t, d], i) => `<button type="button" class="life-opt${sel.has(i) ? ' on' : ''}" data-a="${i}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    ${sps.length ? `<h2 class="section">تخصصات مرتبطة بما اخترت (${sps.length})</h2><div class="grid">${sps.map(r => `<a class="card" href="#/sp/${encodeURIComponent(r.key)}"><h3>${esc(r.name)}</h3><p class="meta">يُدرَّس في ${r.places.length} ${r.places.length > 10 ? 'موضعًا' : r.places.length > 2 ? 'مواضع' : 'موضع'}</p></a>`).join('')}</div>` : ''}`, 'me', 'استكشف اهتماماتك');
    app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const i = +b.dataset.a; sel.has(i) ? sel.delete(i) : sel.add(i); s.explore = [...sel]; persist(); draw(); });
  };
  draw();
}

/* ---------- مسارات التعلم المستمر ---------- */
export async function pathsView() {
  const st = await X.load('data/structure.json');
  const P = [['الحاسوب والمهارات الرقمية', ['computer', 'computer-networks'], 'computer'], ['الإنكليزية الأكاديمية والمهنية', ['english'], 'english'], ['العربية والكتابة', ['arabic', 'nahw-taysir'], 'arabic'], ['الإدارة والأعمال', ['principles-management', 'economics-public-finance', 'auditing'], null], ['حقوق الإنسان والمواطنة', ['human-rights'], null]];
  const have = new Set([...(st.common || []), ...(st.explained || []), ...(st.explainedOther || [])]);
  X.view(`${X.pagenav('#/hub', 'لوحتي')}<h1>مسارات التعلم المستمر</h1>
  <p class="meta">مسارات مبنية مما في المعيد فعلًا من شروح وتدريبات. إنجازها مؤشر تعلم داخلي، وليس شهادة معتمدة.</p>
  ${P.map(([t, cs, nat]) => { const ok = cs.filter(c => have.has(c)); return ok.length || nat ? `<section class="panel"><h2>${t}</h2><div class="row-links">${ok.map(c => `<a class="btn ghost small" href="#/course/${c}">${esc(c)}</a>`).join('')}${nat ? `<a class="btn small" href="#/national/${nat}">تدريب الكفاءة</a>` : ''}</div></section>` : ''; }).join('')}
  <p class="meta">مسارات الذكاء الاصطناعي، والأمن السيبراني، والقيادة، وريادة الأعمال، لم تُكتب شروحها بعد.</p>`, 'me', 'التعلم المستمر');
  const names = await Promise.all([...app.querySelectorAll('.row-links a.ghost')].map(a => X.load(`data/courses/${a.textContent}.json`).then(c => [a, c.title]).catch(() => [a, null])));
  names.forEach(([a, t]) => t ? a.textContent = t : a.remove());
}

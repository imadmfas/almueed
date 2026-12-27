// «المعيد» — مركز الاختبارات: تحدي اليوم، والاختبار السريع، والامتحان المحاكي، والمسائل العددية، ووصل المصطلحات، وتحدي زميل برابط.
let X; export function initExams(ctx) { X = ctx; }
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const seeded = s => { let h = 1779033703; for (const c of String(s)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const CAT = () => X.load('data/catalog.json'); const course = id => X.load(`data/courses/${id}.json`);
const sup = s => s.replace(/\^\(?([−-]?\d+)\)?/g, '<sup>$1</sup>');
const qn = n => n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : n <= 10 ? `${n} أسئلة` : `${n} سؤالًا`;
const cname = (C, id) => C.courses.find(c => c.id === id)?.t || id;
let timer = 0; addEventListener('hashchange', () => clearInterval(timer));

async function myIds() { const cs = await X.myCourses(); return [...new Set(cs.flatMap(c => (c.lessons || []).map(l => l.id)))]; }
async function pool(ids, l) { const Cs = await Promise.all(ids.map(course)); return Cs.flatMap(C => l != null && l !== '' ? X.tagQs(C, +l, C.lectures[+l]?.questions).concat(X.tagQs(C, -1, C.quiz)) : X.lessonQs(C)); }

export async function examsRoute(p, params) {
  clearInterval(timer); const [a] = p;
  if (!a) return hub(); if (a === 'setup') return setup(params); if (a === 'run') return run(params); if (a === 'problems') return problems(params); if (a === 'match') return match(params); if (a === 'daily') return daily(); if (a === 'duel') return duel(params);
  return X.notFound();
}

// ثلاثة أسئلة في اليوم من مقررات الطالب، أو من المواد المشتركة إن لم يحدد قسمه؛ متفق عليها طوال اليوم
export async function dailyQs() { let ids = await myIds(); if (!ids.length) { ids = ['computer', 'human-rights', 'arabic', 'english']; } const r = seeded(today() + ids.join()); const pick = mix(ids, r).slice(0, 3); const qs = []; for (const id of pick) { const C = await course(id); const all = X.lessonQs(C).map(q => ({ ...q, __c: C.title })); qs.push(...mix(all, r).slice(0, Math.ceil(3 / pick.length))); } return qs.slice(0, 3); }
// بطاقة تحدي اليوم: سؤال بعد سؤال، والتعليل بعد كل إجابة؛ تُستعمل في الرئيسة وفي صفحة التحدي
export async function dailyCard(el) {
  const S = X.St(); const done = () => { const of = S.daily.of || 3, all = S.daily.r === of; el.innerHTML = `<div class="dq-h"><b>تحدي اليوم</b><span>${S.daily.n > 1 ? `أنجزته ${S.daily.n} مرات` : ''}</span></div><div class="dq-end">${X.mueed(all ? 'happy' : 'idle')}<div><p class="dq-r">${S.daily.r} من ${of}</p><p class="meta">كسبت ${10 + S.daily.r * 2} نقطة خبرة</p></div></div><p>${all ? 'إجابات كاملة.' : 'سُجّل ما أخطأت فيه في مراجعة أخطائي.'} يعود التحدي غدًا بأسئلة أخرى.</p><a class="btn ghost" href="#/exams">اختبار آخر</a>`; };
  if (S.daily?.d === today()) return done();
  const qs = await dailyQs(); if (!el.isConnected || !qs.length) return; let i = 0, r = 0;
  const draw = () => { const q = qs[i]; const en = /^[A-Za-z]/.test(q.q); el.innerHTML = `<div class="dq-h"><b>تحدي اليوم</b><span role="img" aria-label="السؤال ${i + 1} من ${qs.length}">${qs.map((_, j) => `<i class="${j < i ? 'd' : j === i ? 'c' : ''}"></i>`).join('')}</span></div><small class="meta">${esc(q.__c)}</small><h2 dir="${en ? 'ltr' : 'rtl'}">${esc(q.q)}</h2><div class="opts" dir="${en ? 'ltr' : 'rtl'}">${q.options.map((o, j) => `<button type="button" class="opt" data-j="${j}"><bdi>${esc(o)}</bdi></button>`).join('')}</div><div class="dq-w" role="status"></div>`;
    el.querySelectorAll('.opt').forEach(b => b.onclick = () => { const ok = +b.dataset.j === q.answer; if (ok) r++; X.noteAnswer(q, ok); el.querySelectorAll('.opt').forEach((o, j) => { o.disabled = true; if (j === q.answer) o.classList.add('right'); }); if (!ok) b.classList.add('wrong'); const last = i === qs.length - 1; el.querySelector('.dq-w').innerHTML = `<p><b>${ok ? 'صحيح.' : 'لم تُصب.'}</b> ${esc(q.why)}</p><button class="btn small">${last ? 'أنهِ التحدي' : 'السؤال التالي'}</button>`; if (last) { S.daily = { d: today(), n: (S.daily?.n || 0) + 1, r, of: qs.length }; X.giveXP(10 + r * 2); } else X.persist(); el.querySelector('.dq-w button').onclick = () => { if (last) return done(); i++; draw(); }; }); };
  draw();
}
async function daily() {
  X.view(`${X.pagenav('#/exams', 'الاختبارات')}<header class="pg"><h1>تحدي اليوم</h1><p>ثلاثة أسئلة جديدة كل يوم من مقرراتك.</p></header><section class="dayq solo" id="dq"></section>`, 'exams', 'تحدي اليوم'); await dailyCard(document.getElementById('dq'));
}

async function hub() {
  const S = X.St(), C = await CAT(), mine = await myIds(); const miss = Object.keys(S.miss || {}).length; const log = (S.examLog || []).slice(-6).reverse(); const tot = C.courses.reduce((n, c) => n + c.n, 0);
  const T = (h, i, t, d, c = '') => `<a class="card xt ${c}" href="${h}"><span class="x-ic">${X.art(X.iconArt(i))}</span><h3>${t}</h3><p>${d}</p></a>`;
  X.view(`${X.pagenav('', '')}<header class="pg"><h1>مركز الاختبارات</h1><p>${tot.toLocaleString('en')} سؤال في ${C.courses.length} مقررًا، ومسائل عددية تتجدد أرقامها.</p></header>
  <div class="grid xgrid">${T('#/exams/daily', 'spark', 'تحدي اليوم', S.daily?.d === today() ? `أنجزته: ${S.daily.r} من 3` : 'ثلاثة أسئلة، أقل من دقيقتين', 'x-hot')}
  ${T(`#/exams/setup${mine.length ? `?c=${mine[0]}` : ''}`, 'exam', 'امتحان محاكٍ', 'بتوقيت، ولا تظهر الإجابة حتى التسليم')}
  ${T('#/exams/problems', 'calculator', 'مسائل عددية', 'اكتب الناتج، ثم شاهد الحل خطوة خطوة')}
  ${T('#/exams/match', 'translator', 'وصل المصطلحات', 'المصطلح الإنكليزي ومقابله العربي')}
  ${T('#/exams/duel', 'community', 'تحدَّ زميلًا', 'رابط واحد بالأسئلة نفسها')}
  ${T('#/review', 'revision', 'مراجعة أخطائي', miss ? `${qn(miss)} بانتظارك` : 'لا أخطاء مسجلة')}
  ${T('#/national', 'national', 'اختبار الكفاءة الوطني', 'الحاسوب والعربية والإنكليزية')}
  ${T('#/lab', 'flask', 'مختبر الإنبيق', 'تجارب بقيم مجهولة تستنتجها')}</div>
  ${log.length ? `<section class="panel"><h2>آخر نتائجك</h2><ul class="mini">${log.map(e => `<li><b>${e.pct}٪</b> ${esc(e.t || 'امتحان مقرر')}<small>${esc(e.d)} · ${qn(e.n)}</small></li>`).join('')}</ul></section>` : ''}
  <section class="section"><h2>اختبر نفسك في مقرر</h2>${picker(C, mine)}</section>`, 'exams', 'الاختبارات');
  bindPicker(id => { location.hash = '#/exams/setup?c=' + id; });
}
function picker(C, mine) { const o = c => `<button type="button" class="pk" data-id="${c.id}" data-s="${esc(X.anorm(c.t + ' ' + c.L.join(' ')))}"><b>${esc(c.t)}</b><small>${qn(c.n)}</small></button>`; const m = C.courses.filter(c => mine.includes(c.id)); return `<input type="search" id="pkq" placeholder="ابحث باسم المقرر أو موضوع فيه…" aria-label="ابحث عن مقرر">${m.length ? `<h3>مقرراتي</h3><div class="pks">${m.map(o).join('')}</div>` : ''}${C.groups.map(([g, t]) => `<details class="pkg" ${g === 'common' && !m.length ? 'open' : ''}><summary>${t} <small>${C.courses.filter(c => c.g === g).length}</small></summary><div class="pks">${C.courses.filter(c => c.g === g).map(o).join('')}</div></details>`).join('')}`; }
function bindPicker(fn) { const q = document.getElementById('pkq'); q.oninput = () => { const n = X.anorm(q.value.trim()); app.querySelectorAll('.pk').forEach(b => { b.hidden = !!n && !b.dataset.s.includes(n); }); app.querySelectorAll('.pkg').forEach(d => { const any = [...d.querySelectorAll('.pk')].some(b => !b.hidden); d.hidden = !any; if (n) d.open = any; }); }; app.querySelectorAll('.pk').forEach(b => b.onclick = () => fn(b.dataset.id)); }

async function setup(params) {
  const C = await CAT(), mine = await myIds(), id = params.get('c'); const saved = X.store.get('exam:run', null);
  if (!id) { X.view(`${X.pagenav('#/exams', 'الاختبارات')}<header class="pg"><h1>اختر المقرر</h1></header>${picker(C, mine)}`, 'exams', 'امتحان'); return bindPicker(i => { location.hash = '#/exams/setup?c=' + i; }); }
  const c = C.courses.find(x => x.id === id); if (!c) return X.notFound();
  X.view(`${X.pagenav('#/exams', 'الاختبارات')}<header class="pg"><h1>امتحان: ${esc(c.t)}</h1><p>أسئلة تدريبية من إعداد المعيد، وليست امتحانًا رسميًّا من الجامعة.</p></header>
  ${saved ? `<section class="panel"><h2>لديك امتحان لم تسلّمه</h2><p>${esc(saved.t)}، أجبت ${Object.keys(saved.ans).length} من ${saved.k.length}.</p><a class="btn small" href="#/exams/run">أكمله</a></section>` : ''}
  <form class="panel xset" id="xs"><fieldset class="optf"><legend>عدد الأسئلة</legend>${[10, 20, 30, 50].filter((n, i) => !i || n <= c.n).map((n, i) => `<label><input type="radio" name="n" value="${n}" ${i === 1 || (i === 0 && c.n < 20) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
  <fieldset class="optf"><legend>الوقت لكل سؤال</legend>${[[0, 'دون توقيت'], [45, '45 ثانية'], [60, 'دقيقة'], [90, 'دقيقة ونصف']].map(([v, t]) => `<label><input type="radio" name="s" value="${v}" ${v === 60 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
  <fieldset class="lecs"><legend>الفصول</legend>${c.L.map((l, i) => `<label><input type="checkbox" name="l" value="${i}" checked> ${esc(l)}</label>`).join('')}<label><input type="checkbox" name="l" value="-1" checked> الأسئلة الشاملة</label></fieldset>
  <button class="btn big">ابدأ الامتحان</button><p class="meta" id="xm"></p></form>`, 'exams', 'امتحان');
  document.getElementById('xs').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target), ls = f.getAll('l').map(Number); const qs = (await pool([id])).filter(q => ls.includes(q.__r[1])); if (!qs.length) { document.getElementById('xm').textContent = 'اختر فصلًا واحدًا على الأقل.'; return; } const pick = mix(qs, Math.random).slice(0, +f.get('n')); start({ t: c.t, c: id, k: pick.map(q => q.__r.join(':')), sec: +f.get('s') * pick.length }); };
}
function start(o) { X.store.set('exam:run', { ans: {}, flag: {}, i: 0, at: Date.now(), ...o }); location.hash = '#/exams/run' + '?r=' + Date.now().toString(36); }
async function resolve(keys) { const out = []; for (const k of keys) { const [id, li, qi] = k.split(':'); const C = await course(id); const q = (+li < 0 ? C.quiz : C.lectures[+li].questions)?.[+qi]; if (q) out.push({ ...q, __r: [id, +li, +qi], __l: +li < 0 ? 'الأسئلة الشاملة' : C.lectures[+li].title }); } return out; }

async function run() {
  const R = X.store.get('exam:run', null); if (!R) { location.hash = '#/exams'; return; }
  const qs = await resolve(R.k); const put = () => X.store.set('exam:run', R);
  X.view(`<section class="xrun"><header class="xr-h"><b>${esc(R.t)}</b><span id="xt" class="ltr" role="timer"></span><button class="btn small" id="xsub">سلّم</button></header><div class="bk-track"><i id="xp"></i></div><div id="xq"></div>
  <nav class="bk-nav"><button class="btn ghost" id="xpv">→ السابق</button><button class="btn ghost" id="xfl">علّمه للمراجعة</button><button class="btn" id="xnx">التالي ←</button></nav><details class="xmap"><summary>خريطة الأسئلة</summary><div id="xmp"></div></details></section>`, 'exams', 'الامتحان');
  const draw = () => { const q = qs[R.i]; const en = /^[A-Za-z]/.test(q.q); document.getElementById('xq').innerHTML = `<article class="q one"><small class="meta">السؤال ${R.i + 1} من ${qs.length}</small><h2 dir="${en ? 'ltr' : 'rtl'}">${esc(q.q)}</h2><div class="opts" role="radiogroup" dir="${en ? 'ltr' : 'rtl'}">${q.options.map((o, j) => `<button type="button" class="opt${R.ans[R.i] === j ? ' sel' : ''}" role="radio" aria-checked="${R.ans[R.i] === j}" data-j="${j}"><bdi>${esc(o)}</bdi></button>`).join('')}</div></article>`;
    document.querySelectorAll('#xq .opt').forEach(b => b.onclick = () => { R.ans[R.i] = +b.dataset.j; put(); draw(); }); document.getElementById('xp').style.width = Object.keys(R.ans).length * 100 / qs.length + '%'; document.getElementById('xpv').disabled = !R.i; document.getElementById('xnx').disabled = R.i === qs.length - 1; document.getElementById('xfl').setAttribute('aria-pressed', !!R.flag[R.i]);
    document.getElementById('xmp').innerHTML = qs.map((_, i) => `<button type="button" class="${R.ans[i] != null ? 'a' : ''}${R.flag[i] ? ' f' : ''}${i === R.i ? ' c' : ''}" data-i="${i}" aria-label="السؤال ${i + 1}${R.ans[i] != null ? '، أُجيب' : ''}${R.flag[i] ? '، معلَّم' : ''}">${i + 1}</button>`).join(''); document.querySelectorAll('#xmp button').forEach(b => b.onclick = () => { R.i = +b.dataset.i; put(); draw(); }); };
  const mv = d => { R.i = Math.max(0, Math.min(qs.length - 1, R.i + d)); put(); draw(); };
  document.getElementById('xpv').onclick = () => mv(-1); document.getElementById('xnx').onclick = () => mv(1); document.getElementById('xfl').onclick = () => { R.flag[R.i] = !R.flag[R.i]; put(); draw(); };
  const finish = () => { clearInterval(timer); X.store.set('exam:run', null); result(R, qs); };
  document.getElementById('xsub').onclick = () => { const left = qs.length - Object.keys(R.ans).length; if (!left || confirm(`بقي ${qn(left)} دون إجابة. هل تسلّم الآن؟`)) finish(); };
  if (R.sec) { const end = R.at + R.sec * 1000; const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); const el = document.getElementById('xt'); if (!el) return clearInterval(timer); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.classList.toggle('low', s < 60); if (!s) finish(); }; tick(); timer = setInterval(tick, 1000); }
  draw();
}
function result(R, qs) {
  const S = X.St(); let c = 0; const by = {}; qs.forEach((q, i) => { const ok = R.ans[i] === q.answer; if (ok) c++; const b = by[q.__l] ||= [0, 0]; b[1]++; if (ok) b[0]++; X.noteAnswer(q, ok); }); const p = Math.round(c * 100 / qs.length);
  S.examsDone = (S.examsDone || 0) + 1; (S.examLog ||= []).push({ oid: '', t: R.t, pct: p, d: today(), n: qs.length }); if (S.examLog.length > 60) S.examLog = S.examLog.slice(-60); X.giveXP(10 + Math.round(p / 5));
  const vs = R.vs ? `<p class="vs"><b>${esc(R.vs.by || 'زميلك')}: ${R.vs.r}٪</b> · <b>أنت: ${p}٪</b> · ${p > R.vs.r ? 'فزت بالتحدي.' : p === R.vs.r ? 'تعادلتما.' : 'تقدّم عليك هذه المرة.'}</p>` : '';
  X.view(`${X.pagenav('#/exams', 'الاختبارات')}<section class="xres"><div class="xres-n" style="--p:${p}"><b>${p}٪</b></div><div><h1>${c} من ${qs.length}</h1><p>${esc(R.t)} · ${p >= 85 ? 'مستوى متقن.' : p >= 60 ? 'جيد، وفي الأسفل ما يحتاج مراجعة.' : 'راجع الفصول الأضعف ثم أعد الامتحان.'}</p>${vs}</div></section>
  <section class="panel"><h2>مستواك في كل فصل</h2><div class="hbars">${Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [a, b]]) => `<div><span>${esc(t)}</span><i><u style="width:${a * 100 / b}%"></u></i><b>${a}/${b}</b></div>`).join('')}</div>
  <div class="row-links"><a class="btn small" href="#/exams/setup?c=${R.c}">امتحان جديد</a><a class="btn ghost small" href="#/book/${R.c}">افتح الكتاب</a><button class="btn ghost small" id="shr">تحدَّ زميلًا بهذه الأسئلة</button></div><p id="shm" class="meta" role="status"></p></section>
  <section class="panel"><h2>مراجعة الإجابات</h2><ol class="review">${qs.map((q, i) => { const ok = R.ans[i] === q.answer; return `<li class="${ok ? 'ok' : 'no'}"><b dir="auto">${esc(q.q)}</b>${ok ? '' : `<span>إجابتك: <bdi>${R.ans[i] != null ? esc(q.options[R.ans[i]]) : 'متروك'}</bdi></span>`}<span>الصواب: <bdi>${esc(q.options[q.answer])}</bdi></span><small>${esc(q.why)}</small></li>`; }).join('')}</ol></section>`, 'exams', 'النتيجة');
  document.getElementById('shr').onclick = () => share(R, p);
}
/* ---------- تحدي زميل: الأسئلة والنتيجة داخل الرابط نفسه، بلا خادم ---------- */
const enc = k => { const ids = [...new Set(k.map(x => x.split(':')[0]))]; return ids.map(i => i + '~' + k.filter(x => x.startsWith(i + ':')).map(x => x.split(':').slice(1).join('.')).join('_')).join('!'); };
const dec = s => s.split('!').flatMap(g => { const [i, r] = g.split('~'); return (r || '').split('_').filter(x => /^-?\d+\.\d+$/.test(x)).map(x => `${i}:${x.replace('.', ':')}`); });
async function share(R, p) { const by = (prompt('اسمك كما يظهر لزميلك (اختياري):', '') || '').slice(0, 24); const url = `${location.origin}${location.pathname}#/exams/duel?k=${encodeURIComponent(enc(R.k))}&r=${p}&by=${encodeURIComponent(by)}`; const m = document.getElementById('shm'); try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: 'تحدٍّ في المعيد', text: `أجبت ${p}٪ في «${R.t}». هل تتفوق عليّ؟`, url }); m.textContent = 'أُرسل التحدي.'; } else { await navigator.clipboard.writeText(url); m.textContent = 'نُسخ رابط التحدي، أرسله إلى زميلك.'; } } catch { m.innerHTML = `انسخ الرابط: <bdi class="ltr" style="word-break:break-all">${esc(url)}</bdi>`; } }
async function duel(params) {
  const C = await CAT(); const k = params.get('k');
  if (k) { const keys = dec(k).slice(0, 50); let qs = []; try { qs = await resolve(keys); } catch { } if (!qs.length) return X.notFound(); const r = Math.max(0, Math.min(100, +params.get('r') || 0)), by = (params.get('by') || '').slice(0, 24); const c = keys[0].split(':')[0]; const t = cname(C, c);
    X.view(`${X.pagenav('#/exams', 'الاختبارات')}<section class="duel"><span class="op-n">تحدٍّ</span><h1>${esc(by || 'زميلك')} يتحداك</h1><p>${qn(qs.length)} في «${esc(t)}». نتيجته ${r}٪.</p><button class="btn big" id="acc">اقبل التحدي</button><p class="meta">الأسئلة نفسها بالترتيب نفسه، دقيقة لكل سؤال.</p></section>`, 'exams', 'تحدٍّ'); document.getElementById('acc').onclick = () => start({ t, c, k: keys, sec: 60 * qs.length, vs: { by, r } }); return; }
  const go = async (id, l) => { const qs = mix(await pool([id], l), Math.random).slice(0, 10); start({ t: cname(C, id), c: id, k: qs.map(q => q.__r.join(':')), sec: 600 }); };
  if (params.get('c')) return go(params.get('c'), params.get('l'));
  X.view(`${X.pagenav('#/exams', 'الاختبارات')}<header class="pg"><h1>تحدَّ زميلًا</h1><p>اختر مقررًا وأجب عن عشرة أسئلة، ثم أرسل الرابط ليجيب زميلك عن الأسئلة نفسها ويرى نتيجتك.</p></header>${picker(C, await myIds())}`, 'exams', 'تحدَّ زميلًا'); bindPicker(id => go(id));
}

/* ---------- المسائل العددية ---------- */
async function problems(params) {
  const P = await import('./problems.js?v=' + X.VER), C = await CAT(); const c = params.get('c'), l = params.get('l'); const list = c ? (l != null ? P.forLecture(c, +l) : P.forCourse(c)) : P.PROBLEMS; if (!list.length) return X.notFound();
  const S = X.St(); S.prob ||= { n: 0, ok: 0 }; let cur = null, sel = params.get('p') || '', streak = 0, tries = 0;
  X.view(`${X.pagenav('#/exams', 'الاختبارات')}<header class="pg"><h1>مسائل عددية${c ? `: ${esc(cname(C, c))}` : ''}</h1><p>كل مسألة بأرقام جديدة، وحلها محسوب من قانونها. اكتب ثلاثة أرقام معنوية تكفي.</p></header>
  <label class="psel">الموضوع <select id="ps"><option value="">منوع</option>${list.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.t)}</option>`).join('')}</select></label><section class="panel prob" id="pb"></section><p class="meta" id="pst"></p>`, 'exams', 'مسائل عددية');
  const stat = () => { document.getElementById('pst').textContent = `حللت ${S.prob.ok} من ${S.prob.n} مسألة${streak > 1 ? ` · ${streak} صحيحة متتالية` : ''}`; };
  const next = () => { const L = sel ? list.filter(p => p.id === sel) : list; let p; do p = L[Math.floor(Math.random() * L.length)]; while (L.length > 1 && p.id === cur?.id); cur = P.make(p); tries = 0; document.getElementById('pb').innerHTML = `<small class="meta">${esc(cur.t)}</small><h2>${sup(cur.q)}</h2><form id="pf"><input name="v" inputmode="decimal" autocomplete="off" class="ltr" aria-label="الجواب" placeholder="الجواب"><bdi class="ltr punit">${esc(cur.u)}</bdi><button class="btn">تحقق</button></form><div id="po" role="status"></div><div class="row-links"><button class="btn ghost small" id="sol">أرني الحل</button><button class="btn ghost small" id="nx">مسألة أخرى</button></div>`;
    const done = (ok, shown) => { S.prob.n++; if (ok) { S.prob.ok++; streak++; X.giveXP(3); } else streak = 0; X.persist(); stat(); document.getElementById('po').innerHTML = `<div class="nx-why ${ok ? 'ok' : 'bad'}"><b>${ok ? 'صحيح.' : shown ? 'الحل:' : ''}</b><div class="eq">${sup(esc(cur.s))}</div></div>`; document.getElementById('sol').hidden = true; document.querySelector('#pf .btn').disabled = true; const n = document.getElementById('nx'); n.className = 'btn small'; n.focus({ preventScroll: true }); };
    document.getElementById('pf').onsubmit = e => { e.preventDefault(); const r = P.check(cur, e.target.v.value); const o = document.getElementById('po'); if (r == null) { o.textContent = 'اكتب رقمًا.'; return; } if (r) return done(true); tries++; o.innerHTML = tries > 1 ? '<p class="bad">ليست هي. راجع القانون والوحدات، أو اطلب الحل.</p>' : '<p class="bad">ليست هي، حاول مرة أخرى.</p>'; };
    document.getElementById('sol').onclick = () => done(false, true); document.getElementById('nx').onclick = next; };
  document.getElementById('ps').onchange = e => { sel = e.target.value; next(); }; next(); stat();
}

/* ---------- وصل المصطلحات ---------- */
async function match(params) {
  const G = await X.load('data/glossary.json'); let f = params.get('f') || 'all';
  X.view(`${X.pagenav('#/exams', 'الاختبارات')}<header class="pg"><h1>وصل المصطلحات</h1><p>اضغط المصطلح الإنكليزي ثم مقابله العربي.</p></header><div class="segbar" id="mf"><button data-f="all">الكل</button>${Object.entries(G.fields).map(([k, v]) => `<button data-f="${k}">${esc(v)}</button>`).join('')}</div><section id="mt" class="mt"></section><p id="mr" class="meta" role="status"></p>`, 'exams', 'وصل المصطلحات');
  const deal = () => { const T = mix(G.terms.filter(t => f === 'all' || t.field === f), Math.random).slice(0, 6); let a = null, ok = 0, bad = 0; const t0 = Date.now(); const el = document.getElementById('mt'); el.innerHTML = `<div class="ltr">${mix(T, Math.random).map(t => `<button data-e="${t.id}">${esc(t.en)}</button>`).join('')}</div><div>${mix(T, Math.random).map(t => `<button data-a="${t.id}">${esc(t.ar)}</button>`).join('')}</div>`; document.getElementById('mr').textContent = '';
    el.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.disabled) return; const side = b.dataset.e ? 'e' : 'a'; if (!a || a.side === side) { el.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); a = { side, b, id: b.dataset.e || b.dataset.a }; return; } const id = b.dataset.e || b.dataset.a; if (id === a.id) { [b, a.b].forEach(x => { x.classList.remove('on'); x.classList.add('done'); x.disabled = true; }); if (++ok === T.length) { X.giveXP(6); document.getElementById('mr').innerHTML = `أنهيتها في ${Math.round((Date.now() - t0) / 1000)} ثانية بـ ${bad} أخطاء. <button class="btn small" id="mg">جولة أخرى</button>`; document.getElementById('mg').onclick = deal; } } else { bad++; [b, a.b].forEach(x => { x.classList.remove('on'); x.classList.add('miss'); setTimeout(() => x.classList.remove('miss'), 420); }); } a = null; }); };
  const seg = () => app.querySelectorAll('#mf button').forEach(b => { b.classList.toggle('on', b.dataset.f === f); }); app.querySelectorAll('#mf button').forEach(b => b.onclick = () => { f = b.dataset.f; seg(); deal(); }); seg(); deal();
}

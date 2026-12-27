// «المعيد» — الكتاب التفاعلي: يحوّل كل شرح إلى كتاب بصفحات وأسئلة داخل النص ومصطلحات تُلمس وتمييز وملاحظات ومختبر ومسائل.
// المحتوى نفسه من data/courses؛ لا يُنشأ هنا أي نص علمي جديد. حالة القارئ في سجل تعلمه (S.book).
let X; export function initBook(ctx) { X = ctx; }
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const words = el => (el.textContent.match(/\S+/g) || []).length;
const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAXW = 105;
const st = id => { const S = X.St(); const b = (S.book ||= {}); return (b[id] ||= { p: 0, read: {}, bm: [], hl: {}, ch: {} }); };

// تقسيم المحاضرة إلى صفحات عند العناوين الفرعية، مع رقم ثابت لكل فقرة لحفظ التمييز والملاحظات
function paginate(C, labs, probs) {
  const pages = [{ k: 'cover' }, { k: 'toc' }];
  C.lectures.forEach((lec, li) => {
    pages.push({ k: 'open', li });
    const t = document.createElement('div'); t.innerHTML = lec.html; let n = 0, cur = [], w = 0; const body = [];
    const flush = () => { if (cur.length) body.push({ k: 'text', li, html: cur.join('') }); cur = []; w = 0; };
    [...t.children].forEach((el, i, all) => {
      el.dataset.b = `${li}.${n++}`; const ww = words(el), isH = /^H[2-5]$/.test(el.tagName);
      if (w && (w + ww > MAXW || (isH && w > MAXW * .55))) flush();
      cur.push(el.outerHTML); w += ww; if (isH) w += Math.min(20, all[i + 1] ? 8 : 0);
    });
    // عنوان فرعي في آخر الصفحة ينتقل مع فقرته
    flush(); for (let i = 0; i < body.length - 1; i++) { const m = body[i].html.match(/(<h[2-5][^>]*>[^<]*(?:<[^h/][^>]*>[^<]*<\/[^h][^>]*>)*[^<]*<\/h[2-5]>)$/); if (m) { body[i].html = body[i].html.slice(0, -m[1].length); body[i + 1].html = m[1] + body[i + 1].html; } }
    const pg = body.filter(b => b.html.trim()); const qs = (lec.questions || []).map((q, qi) => qi);
    const mid = Math.max(1, Math.ceil(pg.length / 2)); const first = qs.slice(0, 1), rest = qs.slice(1);
    pg.forEach((b, i) => { pages.push(b); if (i + 1 === mid && first.length && pg.length > 1) pages.push({ k: 'check', li, qs: first }); });
    const left = pg.length > 1 ? rest : qs; for (let i = 0; i < left.length; i += 2) pages.push({ k: 'check', li, qs: left.slice(i, i + 2) });
    pages.push({ k: 'end', li, labs: labs.filter(l => l.c.some(c => c === `${C.id}:${li}`)), probs: probs.forLecture(C.id, li).filter(p => p.c.includes(`${C.id}:${li}`)) });
  });
  pages.push({ k: 'final' }); return pages;
}

export async function bookView(id, params) {
  let C; try { C = await X.load(`data/courses/${id}.json`); } catch { return X.notFound(); }
  const [LB, P, G, Q] = await Promise.all([X.load('data/labs.json'), import('./problems.js?v=' + X.VER), X.load('data/glossary.json'), X.load('data/quality.json').catch(() => null)]);
  const pages = paginate(C, LB.labs, P); const B = st(id); const qc = Q?.courses?.[id];
  const startOf = li => pages.findIndex(p => p.k === 'open' && p.li === li);
  const wantL = params.get('l'); let at = wantL != null && startOf(+wantL) >= 0 ? startOf(+wantL) : Math.min(B.p || 0, pages.length - 1);
  const wide = () => innerWidth >= 1080; const norm = i => wide() ? i - (i % 2) : i; at = norm(at);
  const readN = () => Object.keys(B.read).length; const pct = () => Math.min(100, Math.round(readN() * 100 / pages.length));
  const S = X.St(); const fs = S.bookFs || 1;
  X.view(`<div class="book" style="--bfs:${fs}">
    <header class="bk-bar"><a class="ibtn" href="#/common" aria-label="المكتبة">${X.icon('library')}</a><div class="bk-t"><b>${esc(C.title)}</b><small id="bkp"></small></div>
      <button class="ibtn" id="bkM" aria-label="العلامات والملاحظات">${X.icon('pen')}</button><button class="ibtn" id="bkA" aria-label="أ+ حجم الخط">أ+</button><button class="ibtn" id="bkS" aria-pressed="false" aria-label="ضع علامة على هذه الصفحة">${X.icon('bookmark')}</button></header>
    <div class="bk-track" aria-hidden="true"><i id="bkI"></i></div>
    <div class="bk-stage" id="bks" tabindex="-1" aria-live="polite"></div>
    <nav class="bk-nav"><button class="btn ghost" id="bkP">→ السابقة</button><button class="btn ghost bk-help" id="bkH">لم أفهم</button><button class="btn" id="bkN">التالية ←</button></nav></div>`, 'common', C.title);
  document.body.classList.add('book-on');
  const stage = document.getElementById('bks'); const $ = i => document.getElementById(i);

  const lecDone = li => B.ch[li]?.best >= 60;
  const html = (p, i) => {
    if (!p) return '<article class="pgx blank" aria-hidden="true"></article>';
    const no = `<footer class="pg-no">${i > 1 ? `${p.li != null ? esc(C.lectures[p.li].title) : ''}<b>${i + 1}</b>` : ''}</footer>`;
    if (p.k === 'cover') return `<article class="pgx cover"><span class="cv-tag">كتاب تفاعلي</span><span class="cv-ic">${X.art(X.nameArt(C.title), '', { lazy: false })}</span><h1>${esc(C.title)}</h1><p>${esc(C.summary)}</p><ul class="cv-f"><li><b>${C.lectures.length}</b> فصول</li><li><b>${C.quiz.length + C.lectures.reduce((n, l) => n + (l.questions || []).length, 0)}</b> سؤالًا</li><li><b>${pages.length}</b> صفحة</li></ul>${B.p > 1 ? `<button class="btn" data-go="${B.p}">تابع من الصفحة ${B.p + 1}</button>` : '<button class="btn" data-go="1">افتح الكتاب</button>'}${qc?.sensitive && qc.status !== 'reviewed' ? X.sensWarn(qc.field) : ''}<p class="meta">شرح من إعداد المعيد، غير رسمي${qc?.status === 'reviewed' ? '، راجعه مختص' : '، ولم يراجعه مختص بعد'}.</p></article>`;
    if (p.k === 'toc') return `<article class="pgx toc"><h2>المحتويات</h2><ol>${C.lectures.map((l, li) => `<li><button data-go="${startOf(li)}"><span class="tc-n${lecDone(li) ? ' ok' : ''}">${lecDone(li) ? '✓' : li + 1}</span><span>${esc(l.title)}</span>${LB.labs.some(b => b.c.includes(`${id}:${li}`)) ? '<em>مختبر</em>' : ''}</button></li>`).join('')}</ol>${no}</article>`;
    if (p.k === 'open') { const L = C.lectures[p.li]; const t = document.createElement('div'); t.innerHTML = L.html; const hs = [...t.querySelectorAll('h3,h4')].map(h => h.textContent.trim()).slice(0, 7); return `<article class="pgx opener"><span class="op-n">الفصل ${p.li + 1}</span><h2>${esc(L.title)}</h2>${hs.length ? `<p class="meta">في هذا الفصل</p><ul>${hs.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}<button class="btn ghost small" data-say-lec="${p.li}">استمع إلى الفصل</button>${no}</article>`; }
    if (p.k === 'text') return `<article class="pgx text" dir="rtl">${p.html}${no}</article>`;
    if (p.k === 'check') return `<article class="pgx check"><span class="op-n">محطة تحقق</span><div data-chk="${p.li}:${p.qs.join(',')}"></div>${no}</article>`;
    if (p.k === 'end') return `<article class="pgx endc"><span class="op-n">نهاية الفصل ${p.li + 1}</span><h2>ثبّت ما تعلمته</h2><div class="end-a">
      <button class="act" data-test="${p.li}">${X.icon('exam')}<span><b>اختبار الفصل</b><small>${B.ch[p.li] ? `أفضل نتيجة ${B.ch[p.li].best}٪` : 'أسئلة الفصل مع أسئلة من بنك المقرر'}</small></span></button>
      ${p.probs.length ? `<a class="act" href="#/exams/problems?c=${id}&l=${p.li}">${X.icon('calculator')}<span><b>مسائل بأرقام جديدة</b><small>${p.probs.map(x => x.t).join('، ')}</small></span></a>` : ''}
      ${p.labs.map(l => `<a class="act" href="#/lab/${l.id}">${X.icon('flask')}<span><b>${esc(l.t)}</b><small>تجربة في مختبر الإنبيق</small></span></a>`).join('')}
      <a class="act" href="#/exams/duel?c=${id}&l=${p.li}">${X.icon('community')}<span><b>تحدَّ زميلًا</b><small>رابط بالأسئلة نفسها لكما</small></span></a></div><div data-testbox></div>${no}${X.errBtn(id, p.li)}</article>`;
    return `<article class="pgx endc"><span class="op-n">أنهيت الكتاب</span><h2>${esc(C.title)}</h2><p>${C.lectures.filter((_, i) => lecDone(i)).length} من ${C.lectures.length} فصول اجتزت اختبارها.</p><div class="end-a"><a class="act" href="#/exams/setup?c=${id}">${X.icon('exam')}<span><b>امتحان المقرر الكامل</b><small>بتوقيت ودون كشف الإجابة حتى التسليم</small></span></a><a class="act" href="#/course/${id}/lectures">${X.icon('curriculum')}<span><b>عرض الشرح متصلًا</b><small>كل الفصول في صفحة واحدة</small></span></a><a class="act" href="#/course/${id}/forum">${X.icon('community')}<span><b>ناقش المقرر</b><small>أسئلة الطلبة وإجابات الأساتذة</small></span></a></div></article>`;
  };
  const shown = () => wide() ? [at, at + 1] : [at];
  function draw(dir = 0) {
    stage.classList.toggle('spread', wide());
    stage.innerHTML = shown().map(i => html(pages[i], i)).join('');
    if (dir && !calm()) stage.querySelectorAll('.pgx').forEach(a => a.animate([{ opacity: .35, transform: `perspective(1400px) translateX(${dir * -18}px) rotateY(${dir * 5}deg)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }));
    shown().forEach(i => { if (pages[i]) B.read[i] = 1; }); B.p = at; B.d = new Date().toISOString().slice(0, 10); B.n = pages.length; S.lastBook = id; X.persist();
    $('bkp').textContent = `صفحة ${at + 1} من ${pages.length} · قرأت ${pct()}٪`; $('bkI').style.width = pct() + '%'; $('bkP').disabled = at <= 0; $('bkN').disabled = at + shown().length >= pages.length; const on = B.bm.includes(at); $('bkS').setAttribute('aria-pressed', on);
    $('bkH').hidden = !shown().some(i => ['text', 'check'].includes(pages[i]?.k));
    stage.querySelectorAll('[data-icon-line]').forEach(e => { e.innerHTML = X.iconFor(e.dataset.iconLine); });
    wire(); stage.scrollTop = 0; window.scrollTo(0, 0);
  }
  const goTo = i => { const n = norm(Math.max(0, Math.min(pages.length - 1, i))); const d = Math.sign(n - at); if ('speechSynthesis' in window) speechSynthesis.cancel(); at = n; draw(d); };
  const step = d => goTo(at + d * shown().length);

  function wire() {
    stage.querySelectorAll('[data-go]').forEach(b => b.onclick = () => goTo(+b.dataset.go));
    stage.querySelectorAll('[data-chk]').forEach(el => { const [li, q] = el.dataset.chk.split(':'); const qs = X.tagQs(C, +li, C.lectures[li].questions); X.quizBox(el, q.split(',').map(i => qs[+i]), () => X.giveXP(2)); });
    stage.querySelectorAll('[data-test]').forEach(b => b.onclick = () => { const li = +b.dataset.test; const own = X.tagQs(C, li, C.lectures[li].questions || []), bank = X.shuffle(X.tagQs(C, -1, C.quiz)).slice(0, Math.max(0, 7 - own.length)); const box = b.closest('.pgx').querySelector('[data-testbox]'); b.closest('.end-a').hidden = true; X.quizBox(box, X.shuffle([...own, ...bank]), p => { B.ch[li] = { best: Math.max(B.ch[li]?.best || 0, p), d: B.d }; X.giveXP(Math.round(p / 10)); box.insertAdjacentHTML('beforeend', `<p>${p >= 60 ? 'اجتزت الفصل.' : 'ارجع إلى صفحات الفصل ثم أعد الاختبار.'}</p><button class="btn small" data-re>متابعة</button>`); box.querySelector('[data-re]').onclick = () => draw(); }); });
    stage.querySelectorAll('[data-say-lec]').forEach(b => b.onclick = () => { const t = document.createElement('div'); const L = C.lectures[+b.dataset.sayLec]; t.innerHTML = L.html; if (speechSynthesis.speaking) { speechSynthesis.cancel(); b.textContent = 'استمع إلى الفصل'; return; } [L.title, ...[...t.querySelectorAll('p,li')].map(e => e.textContent)].join('. ').match(/[^.؟!]{1,220}[.؟!]?/g).forEach(c => { const u = new SpeechSynthesisUtterance(c); u.lang = 'ar-SA'; speechSynthesis.speak(u); }); b.textContent = 'أوقف الاستماع'; });
    // التمييز والملاحظات على مستوى الفقرة
    stage.querySelectorAll('.pgx.text [data-b]').forEach(el => { const h = B.hl[el.dataset.b]; if (h) { el.classList.toggle('hl', !!h.c); if (h.n) el.insertAdjacentHTML('beforeend', `<span class="note">${esc(h.n)}</span>`); } });
    stage.querySelectorAll('.pgx.text').forEach(pg => pg.addEventListener('click', e => { const k = e.target.closest('.keyterm, b'); if (k && !k.closest('.note')) return term(k); const el = e.target.closest('[data-b]'); if (!el || /^H/.test(el.tagName) || String(getSelection())) return; tools(el); }));
    stage.querySelectorAll('.pgx.text .keyterm').forEach(k => { k.tabIndex = 0; k.setAttribute('role', 'button'); k.onkeydown = e => { if (e.key === 'Enter') term(k); }; });
  }
  function tools(el) {
    const old = stage.querySelector('.ptools'); if (old) { const same = old.previousElementSibling === el; old.remove(); if (same) return; }
    const h = B.hl[el.dataset.b] || {}; const d = document.createElement('div'); d.className = 'ptools'; d.innerHTML = `<button data-x="hl">${h.c ? 'أزل التمييز' : 'ميّز'}</button><button data-x="note">${h.n ? 'عدّل الملاحظة' : 'ملاحظة'}</button><button data-x="say">اقرأها</button>`; el.after(d);
    d.onclick = e => { const x = e.target.dataset.x; if (x === 'hl') { h.c = !h.c; keep(); } if (x === 'say') { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(el.textContent); u.lang = 'ar-SA'; speechSynthesis.speak(u); d.remove(); }
      if (x === 'note') { d.innerHTML = `<form><textarea maxlength="400" rows="2" aria-label="ملاحظتك">${esc(h.n || '')}</textarea><button class="btn small">احفظ</button></form>`; const f = d.querySelector('form'); f.querySelector('textarea').focus(); f.onsubmit = ev => { ev.preventDefault(); h.n = f.querySelector('textarea').value.trim(); keep(); }; } };
    const keep = () => { if (h.c || h.n) B.hl[el.dataset.b] = h; else delete B.hl[el.dataset.b]; X.persist(); draw(); };
  }
  // المصطلح: تعريفه من الترجمان، أو أول جملة تذكره في موضع آخر من الشرح
  function term(k) {
    const w = k.textContent.replace(/[⁦⁩:：]/g, '').trim(); const n = X.anorm(w); if (n.length < 2) return;
    const g = G.terms.find(t => X.anorm(t.ar) === n || t.en.toLowerCase().replace(/\s*\(.*\)/, '') === n) || G.terms.find(t => n.length > 4 && X.anorm(t.ar).includes(n));
    const hits = []; C.lectures.forEach((l, li) => { const t = document.createElement('div'); t.innerHTML = l.html; t.querySelectorAll('p,li').forEach(e => { if (hits.length < 3 && X.anorm(e.textContent).includes(n) && e.textContent.trim().slice(0, 60) !== k.closest('p,li')?.textContent.trim().slice(0, 60)) hits.push([li, e.textContent.trim()]); }); });
    sheet(esc(w), `${g ? X.termCard(g) : ''}${hits.length ? `<h3>ورد أيضًا في هذا الكتاب</h3>${hits.map(([li, t]) => `<div class="hit"><p>${esc(t.slice(0, 260))}</p><button class="linkb" data-g2="${li}">الفصل ${li + 1}: ${esc(C.lectures[li].title)}</button></div>`).join('')}` : g ? '' : '<p>لم يرد هذا المصطلح في موضع آخر من الكتاب، وليس له مدخل في الترجمان بعد.</p>'}<a class="btn ghost small" href="#/ask?q=${encodeURIComponent('ما ' + w + '؟')}">ابحث عنه في كل الشروح</a>`);
  }
  function sheet(title, body) {
    document.querySelector('.bsheet')?.remove(); const d = document.createElement('dialog'); d.className = 'bsheet'; d.innerHTML = `<div class="sheet-grab" aria-hidden="true"></div><header><h2>${title}</h2><button class="ibtn" data-x aria-label="إغلاق">${X.icon('close')}</button></header><div>${body}</div>`; document.body.appendChild(d); d.showModal();
    const cl = () => { d.close(); d.remove(); }; d.querySelector('[data-x]').onclick = cl; d.addEventListener('click', e => { if (e.target === d) cl(); if (e.target.closest('a[href]')) cl(); const g = e.target.closest('[data-g2]'); if (g) { cl(); goTo(startOf(+g.dataset.g2)); } const p = e.target.closest('[data-gp]'); if (p) { cl(); goTo(+p.dataset.gp); } }); return d;
  }
  // «لم أفهم»: طرق أخرى إلى الفكرة نفسها من مادة الكتاب، ثم السؤال في المنتدى
  $('bkH').onclick = () => { const p = pages[shown().find(i => ['text', 'check'].includes(pages[i]?.k))]; if (!p) return; const L = C.lectures[p.li]; const t = document.createElement('div'); t.innerHTML = L.html; const ex = [...t.querySelectorAll('.ex')], eq = [...t.querySelectorAll('.eq')]; const lb = LB.labs.filter(l => l.c.includes(`${id}:${p.li}`)), pr = P.forLecture(id, p.li);
    S.stuck ||= {}; S.stuck[`${id}:${p.li}`] = B.d; X.persist();
    sheet('طرق أخرى إلى الفكرة', `<h3>ابدأ من الأساس</h3>${t.querySelector('p')?.outerHTML || ''}${eq.length ? `<h3>العلاقة التي تحكمها</h3>${eq.slice(0, 2).map(e => e.outerHTML).join('')}` : ''}${ex.length ? `<h3>مثال محلول</h3>${ex[0].outerHTML}` : ''}<div class="end-a">${lb.map(l => `<a class="act" href="#/lab/${l.id}">${X.icon('flask')}<span><b>جرّبها بيدك</b><small>${esc(l.t)}</small></span></a>`).join('')}${pr.length ? `<a class="act" href="#/exams/problems?c=${id}&l=${p.li}">${X.icon('calculator')}<span><b>حلّ مسألة خطوة خطوة</b><small>${esc(pr[0].t)}</small></span></a>` : ''}${p.li > 0 ? `<button class="act" data-g2="${p.li - 1}">${X.icon('revision')}<span><b>راجع الفصل السابق</b><small>${esc(C.lectures[p.li - 1].title)}</small></span></button>` : ''}<a class="act" href="#/course/${id}/forum">${X.icon('community')}<span><b>اسأل زملاءك وأساتذتك</b><small>في منتدى المقرر</small></span></a></div>`); };
  $('bkM').onclick = () => { const hs = Object.entries(B.hl); const find = b => pages.findIndex(p => p.k === 'text' && p.html.includes(`data-b="${b}"`)); const tx = b => { const d = document.createElement('div'); d.innerHTML = pages[find(b)]?.html || ''; return d.querySelector(`[data-b="${b}"]`)?.textContent || ''; };
    sheet('علاماتي وملاحظاتي', `${B.bm.length ? `<h3>صفحات عليها علامة</h3><div class="chips">${B.bm.slice().sort((a, b) => a - b).map(p => `<button data-gp="${p}">صفحة ${p + 1}</button>`).join('')}</div>` : ''}${hs.length ? hs.map(([b, h]) => `<div class="hit"><p>${esc(tx(b).slice(0, 180))}</p>${h.n ? `<p><b>ملاحظتي:</b> ${esc(h.n)}</p>` : ''}<button class="linkb" data-gp="${find(b)}">اذهب إليها</button></div>`).join('') : B.bm.length ? '' : '<p>اضغط أي فقرة لتمييزها أو كتابة ملاحظة، وزر الوسام لوضع علامة على الصفحة. تظهر هنا كلها.</p>'}`); };
  $('bkS').onclick = () => { B.bm = B.bm.includes(at) ? B.bm.filter(x => x !== at) : [...B.bm, at]; X.persist(); $('bkS').setAttribute('aria-pressed', B.bm.includes(at)); X.toast(B.bm.includes(at) ? 'وُضعت علامة على الصفحة' : 'أُزيلت العلامة'); };
  $('bkA').onclick = () => { S.bookFs = { 1: 1.12, 1.12: 1.25, 1.25: .92, .92: 1 }[S.bookFs || 1] || 1; X.persist(); app.querySelector('.book').style.setProperty('--bfs', S.bookFs); };
  $('bkP').onclick = () => step(-1); $('bkN').onclick = () => step(1);
  // السحب: في الكتاب العربي تُقلب الصفحة بالسحب إلى اليمين للتقدم
  let x0 = null, y0 = 0; stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8 && !e.target.closest('.eq,pre')) step(dx > 0 ? 1 : -1); }, { passive: true });
  const key = e => { if (!stage.isConnected) return off(); if (e.target.matches('input,textarea') || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowLeft') step(1); if (e.key === 'ArrowRight') step(-1); };
  let w0 = wide(); const rs = () => { if (!stage.isConnected) return off(); if (wide() !== w0) { w0 = wide(); at = norm(at); draw(); } };
  const off = () => { removeEventListener('keydown', key); removeEventListener('resize', rs); document.body.classList.remove('book-on'); document.querySelector('.bsheet')?.remove(); };
  addEventListener('keydown', key); addEventListener('resize', rs); addEventListener('hashchange', () => { if (!location.hash.startsWith('#/book/')) { off(); if ('speechSynthesis' in window) speechSynthesis.cancel(); } }, { once: true });
  draw();
}

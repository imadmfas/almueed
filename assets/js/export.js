// «المعيد» — تحميل المقررات: ملف واحد مستقل يُفتح دون اتصال ويُطبع أو يُحفظ PDF
// يضم المفردات الرسمية بنصها ورابط وثيقتها، وشروح المعيد المرتبطة بها، وبنك الأسئلة ومفتاح الإجابات في آخره.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let load;
export function initExport(ctx) { load = ctx.load; }
const L = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
const CSS = `
*{box-sizing:border-box}body{font-family:"IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif;line-height:1.8;color:#14243B;max-width:860px;margin:0 auto;padding:24px 20px;background:#fff}
h1{font-size:1.7rem;margin:0 0 4px}h2{font-size:1.35rem;border-bottom:3px solid #D4A64E;padding-bottom:4px;margin-top:36px}h3{font-size:1.12rem;margin:22px 0 6px}h4{margin:14px 0 4px}
.meta{color:#5F6A82;font-size:.92rem}.ltr{direction:ltr;unicode-bidi:isolate}.note{background:#F7F8FC;border:1px solid #E1E6F0;border-radius:10px;padding:10px 14px;margin:12px 0}
.tag{display:inline-block;font-size:.78rem;font-weight:700;border-radius:999px;padding:0 8px;border:1px solid}.off{color:#12805E;border-color:#12805E}.gen{color:#6D3FD6;border-color:#6D3FD6}
ol.weeks{list-style:none;padding-inline-start:0}ol.weeks li{margin:4px 0}.x{color:#12805E;font-size:.85rem}
.eq{background:#F7F8FC;border-inline-start:3px solid #2F6FD6;padding:8px 12px;margin:8px 0;direction:ltr;text-align:left;overflow-x:auto}
.ex{background:#FFF8E6;border-radius:8px;padding:8px 12px;margin:8px 0}.keyterm{font-weight:700}.m{direction:ltr;unicode-bidi:isolate;font-family:Consolas,monospace}
pre{background:#0E1A30;color:#E8ECF5;padding:10px;border-radius:8px;direction:ltr;text-align:left;overflow-x:auto;white-space:pre-wrap}
.lec{page-break-inside:auto;margin-bottom:18px}.q{margin:10px 0;page-break-inside:avoid}.q ol{list-style:none;padding-inline-start:12px;margin:4px 0}
.key li{margin:4px 0}.bar{position:sticky;top:0;background:#14243B;color:#fff;padding:8px 14px;border-radius:10px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.bar button{font:inherit;font-weight:700;background:#D4A64E;color:#1B1404;border:0;border-radius:8px;padding:6px 14px;cursor:pointer}
img,svg{max-width:100%}a{color:#2F6FD6}
@media print{.bar{display:none}body{padding:0;max-width:none}h2{page-break-after:avoid}.pb{page-break-before:always}a{color:inherit;text-decoration:none}}`;

const lessonOf = id => load(`data/courses/${id}.json`);
// أسئلة الشرح كاملة: أسئلة المحاضرات ثم الاختبار الختامي
const qsOf = (Ls, used) => Ls.flatMap(C => [...C.lectures.flatMap((l, i) => used && !used.has(`${C.id}:${i}`) ? [] : (l.questions || [])), ...(C.quiz || [])]);

async function courseParts(P, c, { withLessons = true } = {}) {
  const ids = (c.lessons || []).map(l => l.id);
  const Ls = withLessons ? await Promise.all(ids.map(lessonOf).map(p => p.catch(() => null))).then(a => a.filter(Boolean)) : [];
  const used = new Set(c.weeks.filter(w => w.L).map(w => w.L.join(':')));
  const title = id => { const C = Ls.find(x => x.id === id[0]); return C ? C.lectures[id[1]]?.title : ''; };
  const weeks = `<ol class="weeks">${c.weeks.map(w => `<li><b>الأسبوع ${esc(w.w || '—')}</b> — <span dir="auto">${esc(w.t)}</span>${w.L && title(w.L) ? ` <span class="x">← شرحه: ${esc(title(w.L))}</span>` : ''}</li>`).join('')}</ol>`;
  // المحاضرات المرتبطة بمفردات المقرر أولًا، ثم بقية محاضرات الشروح المرتبطة لاكتمال المادة
  const lecs = Ls.flatMap(C => C.lectures.map((l, i) => ({ C, l, i, hit: used.has(`${C.id}:${i}`) }))).sort((a, b) => b.hit - a.hit);
  const qs = qsOf(Ls);
  return { Ls, weeks, lecs, qs };
}
const head = (P, c) => `<p class="meta">${esc(P.university)} — ${esc(P.college)} — ${esc(P.department)} · العام الدراسي <bdi class="ltr">${esc(P.year)}</bdi>${c && c.stage ? ` · المرحلة ${esc(c.stage)}` : ''}${c && c.semester ? ` · الفصل ${esc(c.semester)}` : ''}${c && c.code ? ` · <bdi class="ltr">${esc(c.code)}</bdi>` : ''}</p>`;
const legend = `<div class="note"><span class="tag off">رسمي</span> المفردات منقولة بنصها من وثيقة الجامعة المنشورة، مع رابطها. <span class="tag gen">من إعداد المعيد</span> الشروح والأسئلة كتبها المعيد على تلك المفردات للتعلم والتدريب، وليست صادرة عن الجامعة؛ ارجع إلى أستاذ المقرر في المعتمد للامتحان.</div>`;
function qBlock(qs, start = 1) {
  if (!qs.length) return '';
  return `<h2 class="pb">بنك الأسئلة (${qs.length})</h2><p class="meta">حلّ الأسئلة أولًا، ثم راجع مفتاح الإجابات في آخر الملف.</p>${qs.map((q, k) => `<div class="q"><b>${start + k}. <span dir="auto">${esc(q.q)}</span></b><ol>${q.options.map((o, j) => `<li>${L[j]}) <bdi>${esc(o)}</bdi></li>`).join('')}</ol></div>`).join('')}
  <h2 class="pb">مفتاح الإجابات</h2><ol class="key">${qs.map(q => `<li><b>${L[q.answer]}) <bdi>${esc(q.options[q.answer])}</bdi></b>${q.why ? ` — <span dir="auto">${esc(q.why)}</span>` : ''}</li>`).join('')}</ol>`;
}
const page = (title, body) => `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head><body>
<div class="bar"><span>«المعيد» — ${esc(title)}</span><button onclick="print()">اطبع أو احفظ PDF</button></div>${body}
<p class="meta" style="margin-top:40px">نُزّل من منصة «المعيد» almueed.murshiduk.com في ${new Date().toLocaleDateString('ar-IQ-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' })}.</p></body></html>`;

export async function courseHtml(P, c) {
  const { weeks, lecs, qs } = await courseParts(P, c);
  const body = `<h1>${esc(c.name)}</h1>${c.nameEn ? `<p class="ltr meta">${esc(c.nameEn)}</p>` : ''}${head(P, c)}${legend}
  <h2>المفردات الرسمية <span class="tag off">رسمي</span></h2>${c.source ? `<p class="meta">المصدر: <a href="${esc(c.source)}">${esc(c.source)}</a>${c.page ? ` (ص ${esc(c.page)})` : ''}</p>` : ''}${weeks}
  ${lecs.length ? `<h2 class="pb">الشروح <span class="tag gen">من إعداد المعيد</span></h2>${lecs.map(({ C, l, hit }) => `<div class="lec"><h3>${esc(l.title)}</h3><p class="meta">من شرح «${esc(C.title)}»${hit ? '' : ' · مادة مساندة لم ترد في مفردات هذا المقرر بنصها'}</p>${l.html}</div>`).join('')}`
    : '<div class="note">لم يُكتب شرح هذا المقرر بعد في المعيد. يمكنك طلبه من صفحة المقرر.</div>'}
  ${qBlock(qs)}`;
  return page(c.name, body);
}
export async function programmeHtml(P, onStep) {
  const parts = [], qsAll = []; const seen = new Set();
  for (const [k, c] of P.courses.entries()) {
    onStep && onStep(k + 1, P.courses.length);
    const { weeks, lecs, qs } = await courseParts(P, c);
    const fresh = lecs.filter(x => !seen.has(`${x.C.id}:${x.i}`)); fresh.forEach(x => seen.add(`${x.C.id}:${x.i}`));
    parts.push(`<h2 class="pb">${esc(c.name)}</h2>${head(P, c)}${c.source ? `<p class="meta">المصدر: <a href="${esc(c.source)}">${esc(c.source)}</a></p>` : ''}<h3>المفردات الرسمية</h3>${weeks}
      ${fresh.length ? `<h3>الشروح</h3>${fresh.map(({ C, l }) => `<div class="lec"><h4>${esc(l.title)}</h4><p class="meta">من شرح «${esc(C.title)}»</p>${l.html}</div>`).join('')}` : lecs.length ? '<p class="meta">شروح هذا المقرر وردت في مقرر سابق من هذا الملف.</p>' : '<p class="meta">لم يُكتب شرح هذا المقرر بعد.</p>'}`);
    qs.forEach(q => { const key = q.q + '|' + q.options.join('|'); if (!seen.has(key)) { seen.add(key); qsAll.push(q); } });
  }
  const toc = `<h2>المحتويات</h2><ol>${P.courses.map(c => `<li>${esc(c.name)} <span class="meta">(${c.weeks.length} مفردة${c.lessons ? ' · مشروح' : ''})</span></li>`).join('')}</ol>`;
  return page(`${P.department} — ${P.university}`, `<h1>${esc(P.department)}</h1>${head(P)}${legend}${toc}${parts.join('')}${qBlock(qsAll)}`);
}
const fname = s => String(s).replace(/[\\/:*?"<>|#&'%]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || 'almueed';
export function save(html, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  a.download = fname(name) + '.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export function openPrintable(html) {
  const w = window.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank');
  return !!w;
}
// حفظ للعمل دون اتصال: نطلب ملفات المقرر فيحفظها عامل الخدمة في ذاكرة المتصفح
export async function keepOffline(paths) {
  let ok = 0; for (const p of paths) { try { await load(p); ok++; } catch {} }
  return ok;
}
// شريط أزرار موحد يُستعمل في صفحة المقرر وصفحة المفردات
export function bindDownload(el, { build, name, offline }) {
  el.innerHTML = `<button type="button" class="btn small" data-dl>⬇ نزّل المقرر</button><button type="button" class="btn small ghost" data-pr>اطبع أو احفظ PDF</button>${offline ? '<button type="button" class="btn small ghost" data-off>احفظه للعمل دون اتصال</button>' : ''}<span class="meta" data-st role="status"></span>`;
  const st = el.querySelector('[data-st]');
  const run = async f => { st.textContent = 'يُجهَّز الملف…'; try { const h = await build(n => { st.textContent = `يُجهَّز… ${n}`; }); f(h); st.textContent = 'جاهز.'; } catch (e) { console.error(e); st.textContent = 'تعذر تجهيز الملف، أعد المحاولة.'; } };
  el.querySelector('[data-dl]').onclick = () => run(h => save(h, name));
  el.querySelector('[data-pr]').onclick = () => run(h => { if (!openPrintable(h)) save(h, name); });
  if (offline) el.querySelector('[data-off]').onclick = async () => { st.textContent = 'يُحفظ…'; const n = await keepOffline(offline()); st.textContent = navigator.serviceWorker?.controller ? `حُفظ ${n} ملفًّا في هذا المتصفح، فيفتح المقرر دون اتصال.` : 'افتح المعيد مرة أخرى ثم أعد الحفظ ليعمل دون اتصال.'; };
}

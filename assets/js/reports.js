// بلاغات الأخطاء العلمية في المحاضرات، ورسائل الإدارة الخاصة، ولوحة المشرف لحالة مراجعة الكتب.
// البلاغ صف في curriculum_requests بالعلامة period = 'content-report'؛ يقرؤه المشرف وحده، ولا يحتاج الطالب حسابًا لإرساله.
let X;
export function initReports(ctx) { X = ctx; }
export const MARK = 'content-report';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KINDS = ['معلومة علمية خاطئة', 'جواب سؤال خاطئ', 'خطأ في معادلة أو مثال أو شفرة', 'مصدر لا يعمل أو غير دقيق', 'خطأ لغوي أو في العرض', 'غير ذلك'];
const SITE = ['مشكلة تقنية', 'اقتراح', 'طلب حذف حسابي وبياناتي', 'غير ذلك'];
const ST = { new: 'جديد', exported: 'قيد النظر', fulfilled: 'صُحّح', rejected: 'لا خطأ فيه' };

export async function openReport(key) {
  const site = key === 'site', [cid, li] = key.split(':');
  const C = site ? null : (await X.load('data/catalog.json')).courses.find(c => c.id === cid);
  const where = site ? 'رسالة خاصة إلى إدارة المعيد' : `${C?.t || cid} — المحاضرة ${+li + 1}: ${C?.L[+li] || ''}`;
  document.getElementById('errDlg')?.remove();
  const d = document.createElement('dialog'); d.id = 'errDlg'; d.className = 'errdlg'; d.setAttribute('aria-labelledby', 'errT');
  d.innerHTML = `<form method="dialog"><h2 id="errT">${site ? 'راسل الإدارة' : 'بلّغ عن خطأ'}</h2><p class="meta">${esc(where)}</p>
    <label>${site ? 'الموضوع' : 'نوع الخطأ'}<select name="kind">${(site ? SITE : KINDS).map(k => `<option>${k}</option>`).join('')}</select></label>
    <label>${site ? 'رسالتك' : 'أين الخطأ؟ وما الصواب إن عرفته؟'}<textarea name="note" rows="5" required minlength="8" maxlength="900" placeholder="${site ? 'اكتب ما تريد إيصاله' : 'انسخ الجملة أو رقم السؤال، ثم اذكر الصواب ومصدره إن وُجد'}"></textarea></label>
    <p class="meta">يصل إلى المشرف وحده. لا تكتب بيانات شخصية لا حاجة إليها.${site ? ' لطلب حذف الحساب سجّل الدخول أولًا حتى نعرف الحساب المقصود.' : ''}</p>
    <p class="meta" role="status" id="errM"></p><div class="actions"><button class="btn" value="send">أرسل</button><button class="btn ghost" type="button" data-x>إلغاء</button></div></form>`;
  document.body.append(d); d.showModal();
  const f = d.querySelector('form'), m = d.querySelector('#errM');
  d.querySelector('[data-x]').onclick = () => d.close(); d.onclose = () => d.remove();
  f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('[value=send]'), note = f.note.value.trim(); if (note.length < 8) return;
    if (!X.forumReady) { m.textContent = 'الخدمة غير متصلة الآن.'; return; }
    b.disabled = true; m.textContent = 'جارٍ الإرسال…';
    const u = await X.currentUser().catch(() => null);
    const row = { university: site ? 'رسالة إلى الإدارة' : 'بلاغ عن محاضرة', period: MARK, department: f.kind.value, course: site ? 'site' : `${cid}:${li}`, note };
    if (u) row.user_id = u.id;
    let error; try { ({ error } = await (await X.sb()).from('curriculum_requests').insert(row)); } catch (x) { error = x; }
    if (error) { b.disabled = false; m.textContent = navigator.onLine ? 'تعذر الإرسال. نص رسالتك باقٍ، فحاول بعد قليل.' : 'أنت غير متصل بالإنترنت. نص رسالتك باقٍ، فأرسله عند عودة الاتصال.'; return; }
    f.innerHTML = `<h2>وصل ${site ? 'طلبك' : 'بلاغك'}، شكرًا لك</h2><p>${site ? 'يقرؤه المشرف وحده.' : 'يراجعه المشرف مع مختص، ويُصحَّح الشرح إذا ثبت الخطأ.'}</p><div class="actions"><button class="btn">إغلاق</button></div>`; f.onsubmit = null;
  };
}

/* ---------- لوحة المشرف ---------- */
const BOOK = { reviewed: 'راجعه مختص', auto: 'فُحص آليًّا', none: 'لم يُفحص' };
export async function reviewDesk(el) {
  const [C, Q] = await Promise.all([X.load('data/catalog.json'), X.load('data/quality.json')]);
  const { data, error } = await (await X.sb()).from('curriculum_requests').select('*').eq('period', MARK).order('created_at', { ascending: false }).limit(500);
  if (error) { el.innerHTML = '<p class="meta">تعذر تحميل البلاغات.</p>'; return; }
  const T = id => C.courses.find(c => c.id === id), open = data.filter(r => r.status === 'new' || r.status === 'exported');
  const per = {}; open.forEach(r => { const c = r.course?.split(':')[0]; per[c] = (per[c] || 0) + 1; });
  const card = r => { const [cid, li] = (r.course || '').split(':'), c = T(cid);
    return `<div class="card" style="margin-bottom:10px"><b>${esc(c ? `${c.t} — المحاضرة ${+li + 1}` : 'رسالة إلى الإدارة')}</b> <span class="pill">${ST[r.status]}</span><div class="meta">${esc(r.department)} · ${esc(r.created_at.slice(0, 10))}${r.user_id ? ` · من حساب مسجل <span class="ltr">${esc(r.user_id.slice(0, 8))}</span>` : ' · دون حساب'}</div><p>${esc(r.note)}</p>
    <div class="actions">${c ? `<a class="btn small ghost" href="#/course/${cid}/lectures?l=${li}">افتح المحاضرة</a>` : ''}${Object.entries(ST).filter(([k]) => k !== r.status && k !== 'new').map(([k, t]) => `<button class="btn small ghost" data-st="${r.id}:${k}">${cid === 'site' && k === 'fulfilled' ? 'أُنجز' : t}</button>`).join('')}</div></div>`; };
  const books = C.courses.map(c => ({ c, q: Q.courses[c.id] || {}, n: per[c.id] || 0 })).sort((a, b) => b.n - a.n || (b.q.sensitive ? 1 : 0) - (a.q.sensitive ? 1 : 0));
  const rev = books.filter(b => b.q.status === 'reviewed').length;
  el.innerHTML = `<h2>بلاغات المحاضرات والرسائل</h2><p>${open.length ? `${open.length} بلاغًا ينتظر النظر.` : 'لا بلاغات تنتظر النظر.'}</p>${open.map(card).join('')}
    ${data.length > open.length ? `<details><summary>المعالجة (${data.length - open.length})</summary>${data.filter(r => !open.includes(r)).map(card).join('')}</details>` : ''}
    <h2 class="section">حالة مراجعة الكتب</h2><p>${books.length} كتابًا: راجع مختص ${rev}، وفُحص آليًّا ${books.length - rev}. تُسجَّل المراجعة الفعلية في ملف <span class="ltr">reviews.json</span> بعد وصولها.</p>
    <input type="search" id="bkq" placeholder="ابحث باسم الكتاب…" aria-label="ابحث في الكتب"><ul class="mini" id="bkl"></ul>`;
  const draw = () => { const n = el.querySelector('#bkq').value.trim(); el.querySelector('#bkl').innerHTML = books.filter(b => b.c.t.includes(n)).map(({ c, q, n }) => `<li><a href="#/course/${c.id}">${esc(c.t)}</a><small>${BOOK[q.status] || 'فُحص آليًّا'}${q.sensitive ? ' · تنبيه مشدد' : ''} · ${c.L.length} محاضرة، منها موجزة ${q.brief || 0} · ${c.n} سؤالًا${n ? ` · <b>${n} بلاغ مفتوح</b>` : ''}</small></li>`).join(''); };
  el.querySelector('#bkq').oninput = draw; draw();
  el.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => { const [id, status] = b.dataset.st.split(':'); b.disabled = true;
    const { error } = await (await X.sb()).from('curriculum_requests').update({ status }).eq('id', +id); if (error) { alert('تعذّر: ' + error.message); b.disabled = false; return; } reviewDesk(el); });
}

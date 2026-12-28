// «المعيد» — المنتدى (Supabase)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cfg = window.ALMUEED_CONFIG || {};
export const forumReady = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

// غلاف واحد: إن تعذر الاتصال ظهرت رسالة وزر إعادة، فلا تبقى الصفحة على «جارٍ التحميل»
const guard = f => async function run(el, ...a) {
  try { return await f(el, ...a); } catch (e) { console.warn('forum', e); if (!el?.isConnected) return; el.innerHTML = '<div class="empty" role="alert"><p>تعذّر الاتصال بخدمة الحسابات والمنتدى. تحقق من الإنترنت ثم أعد المحاولة.</p><button type="button" class="btn small">أعد المحاولة</button></div>'; el.querySelector('button').onclick = () => run(el, ...a); }
};
export const renderForum = guard((...a) => renderForum0(...a)), renderUpload = guard((...a) => renderUpload0(...a)), renderQuestion = guard((...a) => renderQuestion0(...a));
let sbPromise = null;
function sb() {
  if (!sbPromise) sbPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
    .then(m => m.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } })).catch(e => { sbPromise = null; throw e; });
  return sbPromise;
}
async function currentUser() {
  const c = await sb();
  const { data } = await c.auth.getSession();
  return data.session?.user || null;
}

const COURSE_NAMES = {
  'human-rights': 'حقوق الإنسان والديمقراطية', computer: 'الحاسوب', arabic: 'اللغة العربية', english: 'اللغة الإنكليزية',
  general: 'عام', guides: 'التعليمات الجامعية', glossary: 'المصطلحات', request: 'طلب مادة أو ملزمة'
};
const courseName = id => COURSE_NAMES[id] || id;
const when = d => new Date(d).toLocaleDateString('ar-IQ-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
const fmt = t => esc(t).replace(/\n/g, '<br>');
const badge = r => r.author_role === 'admin' ? ` <span class="badge" style="background:var(--brass);color:var(--ink)">مشرف المنصة</span>`
  : r.author_verified ? ` <span class="badge">أستاذ موثّق</span>` : '';
async function myRole(user) {
  if (!user) return null;
  const { data } = await (await sb()).from('profiles').select('role').eq('id', user.id).maybeSingle();
  return data?.role || null;
}

function notReady(el) {
  el.innerHTML = `<div class="empty">المنتدى قيد الربط بقاعدة البيانات، وسيفتح قريبًا.</div>`;
}

async function authBox(el, user) {
  if (user) {
    const c = await sb();
    const { data: prof } = await c.from('profiles').select('display_name, role').eq('id', user.id).maybeSingle();
    el.innerHTML = `<div class="meta" style="margin-bottom:10px">اسمك الظاهر: <b id="dn">${esc(prof?.display_name || '')}</b> · <a href="#" id="rename">غيّر الاسم</a>${prof?.role === 'admin' ? ' · <a href="#/admin">لوحة المشرف</a>' : ''} · <a href="#" id="logout">خروج</a></div>
      <form id="renameForm" class="form" hidden><input type="text" name="n" minlength="2" maxlength="40" required value="${esc(prof?.display_name || '')}"><button class="btn small">احفظ الاسم</button><div class="meta" id="rnMsg"></div></form>`;
    el.querySelector('#logout').onclick = async e => { e.preventDefault(); await c.auth.signOut(); location.reload(); };
    el.querySelector('#rename').onclick = e => { e.preventDefault(); el.querySelector('#renameForm').hidden = false; };
    el.querySelector('#renameForm').onsubmit = async e => {
      e.preventDefault();
      const n = e.target.n.value.trim();
      const { error } = await c.from('profiles').update({ display_name: n }).eq('id', user.id);
      if (error) { el.querySelector('#rnMsg').textContent = 'تعذّر الحفظ: ' + error.message; return; }
      el.querySelector('#dn').textContent = n; e.target.hidden = true;
    };
    return;
  }
  el.innerHTML = `<form class="form" id="loginForm"><b>سجّل الدخول لتسأل وتجيب وتصوّت</b>
    <input type="email" name="email" required autocomplete="email" placeholder="بريدك الإلكتروني" aria-label="بريدك الإلكتروني" class="ltr">
    <button class="btn">أرسل رمز الدخول</button><div class="meta" id="loginMsg" role="status"></div></form>
    <form class="form" id="codeForm" hidden><b>اكتب الرمز الذي وصل إلى بريدك</b>
    <input type="text" name="code" required inputmode="numeric" autocomplete="one-time-code" maxlength="14" placeholder="رمز الدخول" aria-label="رمز الدخول" class="ltr">
    <button class="btn">دخول</button><div class="meta" id="codeMsg" role="status"></div>
    <button type="button" class="btn ghost small" id="codeBack">غيّر البريد أو أعد الإرسال</button></form>`;
  const lf = el.querySelector('#loginForm'), cf = el.querySelector('#codeForm'), msg = el.querySelector('#loginMsg'), cmsg = el.querySelector('#codeMsg');
  let mail = '';
  // يمنع الضغط المتكرر، ويحوّل انقطاع الاتصال إلى رسالة مفهومة
  const busy = async (form, out, job) => {
    const b = form.querySelector('button.btn'); if (b.disabled) return; b.disabled = true;
    try { await job(); } catch (e) { console.warn('login', e); out.textContent = 'تعذّر الاتصال. تحقق من الإنترنت ثم أعد المحاولة.'; } finally { b.disabled = false; }
  };
  lf.onsubmit = e => {
    e.preventDefault(); msg.textContent = 'جارٍ الإرسال…';
    busy(lf, msg, async () => {
      mail = lf.email.value.trim();
      const { error } = await (await sb()).auth.signInWithOtp({ email: mail, options: { emailRedirectTo: location.origin + location.pathname + '?after=' + encodeURIComponent(location.hash || '#/forum') } });
      if (error) { msg.textContent = error.status === 429 ? 'أُرسل طلب قبل قليل. انتظر دقيقة ثم أعد المحاولة.' : 'تعذّر الإرسال. تأكد من كتابة البريد ثم أعد المحاولة.'; return; }
      msg.textContent = ''; lf.hidden = true; cf.hidden = false; cf.code.value = '';
      cmsg.textContent = `أُرسل الرمز إلى ${mail}. إذا لم تجده فابحث في البريد المزعج.`; cf.code.focus();
    });
  };
  cf.onsubmit = e => {
    e.preventDefault();
    const token = cf.code.value.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/\D/g, '');
    if (token.length < 6) { cmsg.textContent = 'الرمز غير مكتمل.'; return; }
    cmsg.textContent = 'جارٍ التحقق…';
    busy(cf, cmsg, async () => {
      const { error } = await (await sb()).auth.verifyOtp({ email: mail, token, type: 'email' });
      if (error) { cmsg.textContent = error.status === 429 ? 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.' : 'الرمز غير صحيح أو انتهت مدته. راجعه، أو اطلب رمزًا جديدًا.'; return; }
      location.reload();
    });
  };
  el.querySelector('#codeBack').onclick = () => { cf.hidden = true; lf.hidden = false; lf.email.focus(); };
}

// إكمال الدخول بعد فتح رابط البريد (?code=...)
export async function finishLogin() {
  const q = new URLSearchParams(location.search);
  if (!forumReady || !q.has('code')) return false;
  const c = await sb();
  try { await c.auth.exchangeCodeForSession(q.get('code')); } catch {}
  await c.auth.getSession();
  history.replaceState(null, '', location.pathname + (q.get('after') || '#/forum'));
  return true;
}

async function renderForum0(el, { course = '', courseTitle = '', embedded = false } = {}) {
  if (!forumReady) return notReady(el);
  el.innerHTML = '<p class="meta">جارٍ التحميل…</p>';
  const c = await sb();
  const user = await currentUser();
  let query = c.from('questions_view').select('*').order('created_at', { ascending: false }).limit(50);
  if (course) query = query.eq('course', course);
  const { data, error } = await query;
  if (error) { el.innerHTML = `<div class="empty">تعذّر تحميل المنتدى.</div>`; return; }

  const opts = Object.entries(COURSE_NAMES).map(([k, v]) => `<option value="${k}" ${k === course ? 'selected' : ''}>${v}</option>`).join('');
  el.innerHTML = `
    ${!embedded ? `<div class="filters"><a class="btn small ${course ? 'ghost' : ''}" href="#/forum">الكل</a>${Object.entries(COURSE_NAMES).map(([k, v]) => `<a class="btn small ${k === course ? '' : 'ghost'}" href="#/forum?c=${k}">${v}</a>`).join('')}</div>` : ''}
    <div id="auth"></div>
    <div id="askWrap"></div>
    <h3 class="section">${course ? 'أسئلة ' + esc(courseTitle || courseName(course)) : 'أحدث الأسئلة'}</h3>
    ${data.length ? data.map(q => `<a class="card post" href="#/forum/q/${q.id}" style="margin-bottom:10px">
        <div class="votes"><b>${q.score}</b><span class="meta">تصويت</span></div>
        <div><h3 style="margin:0">${esc(q.title)}</h3>
        <div class="meta">${esc(courseName(q.course))} · ${esc(q.author_name)}${badge(q)} · ${when(q.created_at)} · ${q.answers_count} إجابة${q.accepted_answer ? ' · ✔ محلول' : ''}</div></div></a>`).join('')
      : `<div class="empty">لا أسئلة بعد. كن أول من يسأل.</div>`}`;

  await authBox(el.querySelector('#auth'), user);
  if (user) {
    const w = el.querySelector('#askWrap');
    w.innerHTML = `<form class="form section" id="ask"><b>اطرح سؤالًا</b>
      <select name="course" ${course && embedded ? 'disabled' : ''}>${opts}</select>
      <input type="text" name="title" required minlength="8" maxlength="160" placeholder="عنوان السؤال بإيجاز">
      <textarea name="body" required minlength="10" rows="5" placeholder="اشرح سؤالك: ما الذي فهمته، وأين توقفت؟"></textarea>
      <button class="btn">انشر السؤال</button><div class="meta" id="askMsg"></div></form>`;
    w.querySelector('#ask').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const { data: row, error } = await c.from('questions').insert({ course: course && embedded ? course : f.course.value, title: f.title.value.trim(), body: f.body.value.trim() }).select().single();
      if (error) { w.querySelector('#askMsg').textContent = 'تعذّر النشر: ' + error.message; return; }
      location.hash = `#/forum/q/${row.id}`;
    };
  }
}

async function renderQuestion0(el, id) {
  if (!forumReady) return notReady(el);
  const c = await sb();
  const user = await currentUser();
  const admin = (await myRole(user)) === 'admin';
  const [{ data: q }, { data: answers }] = await Promise.all([
    c.from('questions_view').select('*').eq('id', id).maybeSingle(),
    c.from('answers_view').select('*').eq('question_id', id).order('created_at')
  ]);
  if (!q) { el.innerHTML = `<div class="empty">السؤال غير موجود.</div>`; return; }
  const sorted = [...(answers || [])].sort((a, b) => (b.id === q.accepted_answer) - (a.id === q.accepted_answer) || b.author_verified - a.author_verified || b.score - a.score);
  const voteBtns = (type, row) => `<div class="votes"><button data-vote="${type}:${row.id}:1" aria-label="تصويت إيجابي">▲</button><b>${row.score}</b><button data-vote="${type}:${row.id}:-1" aria-label="تصويت سلبي">▼</button></div>`;
  el.innerHTML = `<div class="crumbs"><a href="#/forum">المنتدى</a> / <a href="#/forum?c=${esc(q.course)}">${esc(courseName(q.course))}</a></div>
    <div class="post">${voteBtns('q', q)}<div><h1 style="font-size:1.8rem">${esc(q.title)}</h1><div>${fmt(q.body)}</div>
    <div class="meta" style="margin-top:8px">${esc(q.author_name)}${badge(q)} · ${when(q.created_at)}${admin || (user && user.id === q.author) ? ` · <a href="#" data-del="questions:${q.id}">حذف السؤال</a>` : ''}${user && user.id !== q.author ? ` · <a href="#" data-rep="q:${q.id}">إبلاغ</a>` : ''}</div><div class="repbox" data-repbox="q:${q.id}"></div></div></div>
    <h2 class="section">${sorted.length} إجابة</h2>
    ${sorted.map(a => `<div class="post ${a.id === q.accepted_answer ? 'accepted' : ''}">${voteBtns('a', a)}<div>${a.id === q.accepted_answer ? '<b style="color:var(--ok)">✔ الإجابة المعتمدة</b><br>' : ''}${fmt(a.body)}
      <div class="meta" style="margin-top:8px">${esc(a.author_name)}${badge(a)} · ${when(a.created_at)}
      ${user && user.id === q.author && a.id !== q.accepted_answer ? ` · <a href="#" data-accept="${a.id}">اعتمدها إجابة</a>` : ''}${admin || (user && user.id === a.author) ? ` · <a href="#" data-del="answers:${a.id}">حذف</a>` : ''}${user && user.id !== a.author ? ` · <a href="#" data-rep="a:${a.id}">إبلاغ</a>` : ''}</div><div class="repbox" data-repbox="a:${a.id}"></div></div></div>`).join('')}
    <div id="auth" class="section"></div><div id="ansWrap"></div>`;

  await authBox(el.querySelector('#auth'), user);
  if (user) {
    const w = el.querySelector('#ansWrap');
    w.innerHTML = `<form class="form" id="ans"><b>أضف إجابتك</b><textarea name="body" rows="5" required minlength="2"></textarea><button class="btn">انشر الإجابة</button><div class="meta" id="ansMsg"></div></form>`;
    w.querySelector('#ans').onsubmit = async e => {
      e.preventDefault();
      const { error } = await c.from('answers').insert({ question_id: id, body: e.target.body.value.trim() });
      if (error) { w.querySelector('#ansMsg').textContent = 'تعذّر النشر: ' + error.message; return; }
      renderQuestion(el, id);
    };
  }
  el.querySelectorAll('[data-vote]').forEach(b => b.onclick = async () => {
    if (!user) { el.querySelector('#auth').scrollIntoView({ behavior: 'smooth' }); return; }
    const [t, tid, v] = b.dataset.vote.split(':');
    await c.from('votes').upsert({ user_id: user.id, target_type: t, target_id: +tid, value: +v });
    renderQuestion(el, id);
  });
  el.querySelectorAll('[data-del]').forEach(a => a.onclick = async e => {
    e.preventDefault();
    if (!confirm('حذف نهائي؟')) return;
    const [table, rid] = a.dataset.del.split(':');
    const { error } = await c.from(table).delete().eq('id', +rid);
    if (error) { alert('تعذّر الحذف: ' + error.message); return; }
    if (table === 'questions') location.hash = '#/forum'; else renderQuestion(el, id);
  });
  el.querySelectorAll('[data-rep]').forEach(a => a.onclick = e => {
    e.preventDefault();
    const key = a.dataset.rep, box = el.querySelector(`[data-repbox="${key}"]`);
    if (box.innerHTML) { box.innerHTML = ''; return; }
    box.innerHTML = `<form class="form repform"><b>سبب الإبلاغ</b>
      ${Object.entries(REASONS).map(([k, v], i) => `<label class="choice"><input type="radio" name="reason" value="${k}" ${i ? '' : 'checked'}> ${v}</label>`).join('')}
      <textarea name="note" rows="2" maxlength="500" placeholder="توضيح اختياري للمشرف" aria-label="توضيح للمشرف"></textarea>
      <div class="actions"><button class="btn small">أرسل البلاغ</button> <button type="button" class="btn small ghost" data-cancel>إلغاء</button></div><div class="meta" role="status"></div></form>`;
    box.querySelector('[data-cancel]').onclick = () => { box.innerHTML = ''; };
    box.querySelector('form').onsubmit = async ev => {
      ev.preventDefault();
      const f = ev.target, msg = f.querySelector('[role=status]'), [t, tid] = key.split(':');
      f.querySelector('button').disabled = true;
      const { error } = await c.from('reports').insert({ target_type: t, target_id: +tid, question_id: id, reason: f.reason.value, note: f.note.value.trim() || null });
      if (error && error.code !== '23505') { msg.textContent = 'تعذّر الإرسال: ' + error.message; f.querySelector('button').disabled = false; return; }
      box.innerHTML = `<p class="meta">${error ? 'أبلغت عن هذا من قبل، وبلاغك عند المشرف.' : 'وصل بلاغك إلى المشرف. شكرًا لك.'}</p>`;
    };
  });
  el.querySelectorAll('[data-accept]').forEach(a => a.onclick = async e => {
    e.preventDefault();
    await c.from('questions').update({ accepted_answer: +a.dataset.accept }).eq('id', id);
    renderQuestion(el, id);
  });
}

export async function renderAdmin(el) {
  if (!forumReady) return notReady(el);
  const user = await currentUser();
  if ((await myRole(user)) !== 'admin') { el.innerHTML = `<div class="empty">هذه الصفحة للمشرف فقط. سجّل الدخول من <a href="#/forum">المنتدى</a>.</div>`; return; }
  const c = await sb();
  const { data, error } = await c.rpc('admin_list_users');
  if (error) { el.innerHTML = `<div class="empty">تعذّر التحميل: ${esc(error.message)}</div>`; return; }
  const roleName = r => r.role === 'admin' ? 'مشرف' : r.role === 'lecturer' ? 'أستاذ موثّق' : 'طالب';
  el.innerHTML = `<div id="reps"></div><div id="subs"></div><h2 class="section">المستخدمون</h2><p>${data.length} مستخدم. وثّق الأستاذ بعد التأكد من بريده، فتظهر إجاباته بشارة «أستاذ موثّق» وتتقدم على غيرها.</p>` +
    data.map(u => `<div class="card" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div><b>${esc(u.display_name)}</b> <span class="pill">${roleName(u)}</span><div class="meta ltr">${esc(u.email)}</div></div>
      ${u.role === 'admin' ? '' : `<button class="btn small ${u.role === 'lecturer' ? 'ghost' : ''}" data-lec="${u.id}:${u.role !== 'lecturer'}">${u.role === 'lecturer' ? 'إلغاء التوثيق' : 'توثيق أستاذ'}</button>`}</div>`).join('');
  el.querySelectorAll('[data-lec]').forEach(b => b.onclick = async () => {
    const [target, make] = b.dataset.lec.split(':');
    const { error } = await c.rpc('admin_set_lecturer', { target, make: make === 'true' });
    if (error) { alert('تعذّر: ' + error.message); return; }
    renderAdmin(el);
  });
  renderReports(el.querySelector('#reps'));
  renderSubmissionsReview(el.querySelector('#subs'));
}

/* ---------- بلاغات المنتدى ---------- */
const REASONS = { abuse: 'إساءة أو كلام غير لائق', spam: 'إعلان أو محتوى مكرر', wrong: 'معلومة علمية خاطئة', privacy: 'نشر بيانات شخصية', other: 'سبب آخر' };
const REP_STATUS = { open: 'مفتوح', removed: 'حُذف المحتوى', dismissed: 'رُدّ البلاغ' };
async function renderReports(el) {
  const c = await sb();
  const { data, error } = await c.from('reports').select('*').order('status').order('created_at', { ascending: false }).limit(200);
  if (error) { el.innerHTML = `<div class="empty">تعذّر تحميل البلاغات: ${esc(error.message)}</div>`; return; }
  const open = data.filter(r => r.status === 'open');
  // تجميع البلاغات حسب المحتوى المبلّغ عنه
  const groups = new Map();
  open.forEach(r => { const k = r.target_type + ':' + r.target_id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
  const texts = {};
  const qids = [...groups.keys()].filter(k => k[0] === 'q').map(k => +k.slice(2));
  const aids = [...groups.keys()].filter(k => k[0] === 'a').map(k => +k.slice(2));
  if (qids.length) (await c.from('questions_view').select('id,title,body,author_name').in('id', qids)).data?.forEach(r => texts['q:' + r.id] = r);
  if (aids.length) (await c.from('answers_view').select('id,body,author_name').in('id', aids)).data?.forEach(r => texts['a:' + r.id] = r);
  el.innerHTML = `<h2 class="section">بلاغات المنتدى</h2><p>${open.length ? `${open.length} بلاغ مفتوح على ${groups.size} مشاركة.` : 'لا بلاغات مفتوحة.'}</p>` +
    [...groups].map(([k, rs]) => { const t = texts[k]; const r0 = rs[0];
      return `<div class="card" style="margin-bottom:10px"><div class="meta">${k[0] === 'q' ? 'سؤال' : 'إجابة'} · ${rs.length} بلاغ · ${[...new Set(rs.map(r => REASONS[r.reason]))].join('، ')}</div>
      ${t ? `<p><b>${esc(t.author_name)}:</b> ${esc((t.title ? t.title + ' — ' : '') + t.body).slice(0, 300)}</p>` : '<p class="meta">المحتوى حُذف من قبل.</p>'}
      ${rs.filter(r => r.note).map(r => `<p class="meta">ملاحظة المبلّغ: ${esc(r.note)}</p>`).join('')}
      <div class="actions"><a class="btn small ghost" href="#/forum/q/${r0.question_id}">افتح المشاركة</a>
      ${t ? `<button class="btn small" data-rm="${k}">احذف المحتوى</button>` : ''}<button class="btn small ghost" data-dis="${k}">ردّ البلاغ</button></div></div>`; }).join('') +
    (data.length > open.length ? `<details><summary>البلاغات المعالجة (${data.length - open.length})</summary>${data.filter(r => r.status !== 'open').map(r => `<div class="meta">${when(r.created_at)} · ${REASONS[r.reason]} · ${REP_STATUS[r.status]}</div>`).join('')}</details>` : '');
  const close = async (k, status) => {
    const [t, tid] = k.split(':');
    const { error } = await c.from('reports').update({ status, handled_at: new Date().toISOString() }).eq('target_type', t).eq('target_id', +tid).eq('status', 'open');
    if (error) { alert('تعذّر: ' + error.message); return false; } return true;
  };
  el.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => {
    if (!confirm('حذف المحتوى المبلّغ عنه نهائيًّا؟')) return;
    const k = b.dataset.rm, [t, tid] = k.split(':');
    if (!(await close(k, 'removed'))) return;
    const { error } = await c.from(t === 'q' ? 'questions' : 'answers').delete().eq('id', +tid);
    if (error) alert('تعذّر الحذف: ' + error.message);
    renderReports(el);
  });
  el.querySelectorAll('[data-dis]').forEach(b => b.onclick = async () => { if (await close(b.dataset.dis, 'dismissed')) renderReports(el); });
}

/* ---------- رفع المحتوى ---------- */
const KINDS = { syllabus: 'مفردات المادة', lecture: 'ملزمة أو محاضرات', questions: 'أسئلة سنوات سابقة', book: 'كتاب منهجي', competitive: 'إعلان الامتحان التنافسي', other: 'غير ذلك' };
const STATUS = { pending: 'قيد المراجعة', approved: 'معتمد', rejected: 'مرفوض' };
const sizeTxt = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' م.ب' : Math.ceil(b / 1024) + ' ك.ب';

async function renderUpload0(el, dept = '', structure = null) {
  if (!forumReady) return notReady(el);
  const user = await currentUser();
  el.innerHTML = `<p>ارفع الملفات المجانية لمواد قسمك: المفردات الرسمية، والملازم، وأسئلة السنوات السابقة، وإعلانات الامتحان التنافسي. يراجع المشرف كل ملف قبل أن يدخل المنصة.</p><div id="auth"></div><div id="upForm"></div><div id="mine"></div>`;
  await authBox(el.querySelector('#auth'), user);
  if (!user) return;
  const c = await sb();
  const depts = [];
  (structure?.colleges || []).forEach(col => col.departments.forEach(d => depts.push([d.id, `${d.name} — ${col.name}`])));
  depts.unshift(['common', 'المواد المشتركة'], ['national', 'الامتحان الوطني للكفاءة']);
  const f = el.querySelector('#upForm');
  f.innerHTML = `<form class="form section" id="up"><b>ملف جديد</b>
    <label>القسم<select name="dept" required>${depts.map(([k, v]) => `<option value="${k}" ${k === dept ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
    <label>اسم المادة<input type="text" name="course" required minlength="2" maxlength="160" placeholder="مثال: الرياضيات الهندسية 1"></label>
    <label>المرحلة<select name="stage"><option value="">—</option>${[1,2,3,4,5,6].map(n => `<option value="${n}">${n}</option>`).join('')}</select></label>
    <label>نوع الملف<select name="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <label>ملاحظة (الجامعة، السنة، اسم الأستاذ إن وافق على ذكره)<textarea name="note" rows="3" maxlength="2000"></textarea></label>
    <label>الملف (PDF أو Word أو PowerPoint أو صورة، حتى 25 م.ب)<input type="file" name="file" required accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.txt"></label>
    <button class="btn">ارفع الملف</button><div class="meta" id="upMsg"></div></form>`;
  f.querySelector('#up').onsubmit = async e => {
    e.preventDefault();
    const fm = e.target, file = fm.file.files[0], msg = f.querySelector('#upMsg');
    if (!file) return;
    if (file.size > 26214400) { msg.textContent = 'الملف أكبر من 25 م.ب'; return; }
    msg.textContent = 'جارٍ الرفع…';
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${user.id}/${Date.now()}.${ext}`;
    const up = await c.storage.from('submissions').upload(path, file, { contentType: file.type || undefined });
    if (up.error) { msg.textContent = 'تعذّر الرفع: ' + up.error.message; return; }
    const { error } = await c.from('submissions').insert({ dept: fm.dept.value, course_title: fm.course.value.trim(), stage: fm.stage.value ? +fm.stage.value : null, kind: fm.kind.value, note: fm.note.value.trim() || null, file_path: path, file_name: file.name.slice(0, 200), file_size: file.size });
    if (error) { msg.textContent = 'تعذّر الحفظ: ' + error.message; return; }
    msg.textContent = 'وصل الملف، وهو الآن قيد المراجعة. شكرًا لك.';
    fm.reset(); fm.dept.value = dept || fm.dept.value; listMine();
  };
  const listMine = async () => {
    const { data } = await c.from('submissions').select('*').eq('uploader', user.id).order('created_at', { ascending: false });
    el.querySelector('#mine').innerHTML = data?.length ? `<h3 class="section">ملفاتك (${data.length})</h3>` + data.map(r => `<div class="card" style="margin-bottom:8px"><b>${esc(r.course_title)}</b> <span class="pill">${KINDS[r.kind]}</span> <span class="pill">${STATUS[r.status]}</span><div class="meta">${esc(r.file_name)} · ${sizeTxt(r.file_size || 0)} · ${when(r.created_at)}</div></div>`).join('') : '';
  };
  listMine();
}

export async function renderSubmissionsReview(el) {
  const c = await sb();
  const { data, error } = await c.from('submissions').select('*').order('status').order('created_at', { ascending: false }).limit(200);
  if (error) { el.innerHTML = `<div class="empty">${esc(error.message)}</div>`; return; }
  const pend = data.filter(r => r.status === 'pending').length;
  el.innerHTML = `<h2 class="section">المحتوى المرسل (${data.length}، منها ${pend} قيد المراجعة)</h2>` + (data.length ? data.map(r => `<div class="card" style="margin-bottom:10px">
      <b>${esc(r.course_title)}</b> <span class="pill">${KINDS[r.kind]}</span> <span class="pill">${STATUS[r.status]}</span>
      <div class="meta">القسم: ${esc(r.dept)}${r.stage ? ` · المرحلة ${r.stage}` : ''} · ${esc(r.file_name)} · ${sizeTxt(r.file_size || 0)} · ${when(r.created_at)}</div>
      ${r.note ? `<div style="margin-top:6px">${fmt(r.note)}</div>` : ''}
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn small ghost" data-open="${esc(r.file_path)}">فتح الملف</button>
        ${r.status !== 'approved' ? `<button class="btn small" data-st="${r.id}:approved">اعتماد</button>` : ''}
        ${r.status !== 'rejected' ? `<button class="btn small ghost" data-st="${r.id}:rejected">رفض</button>` : ''}
      </div></div>`).join('') : `<div class="empty">لا ملفات بعد.</div>`);
  el.querySelectorAll('[data-open]').forEach(b => b.onclick = async () => {
    const { data: u, error } = await c.storage.from('submissions').createSignedUrl(b.dataset.open, 600);
    if (error) { alert(error.message); return; }
    window.open(u.signedUrl, '_blank', 'noopener');
  });
  el.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => {
    const [rid, st] = b.dataset.st.split(':');
    const { error } = await c.from('submissions').update({ status: st }).eq('id', +rid);
    if (error) { alert(error.message); return; }
    renderSubmissionsReview(el);
  });
}

export { sb, currentUser };

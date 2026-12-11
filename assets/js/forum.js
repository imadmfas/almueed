// «المعيد» — المنتدى (Supabase)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cfg = window.ALMUEED_CONFIG || {};
export const forumReady = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

let sbPromise = null;
function sb() {
  if (!sbPromise) sbPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
    .then(m => m.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } }));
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
const when = d => new Date(d).toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric' });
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
    <input type="email" name="email" required placeholder="بريدك الإلكتروني" class="ltr">
    <button class="btn">أرسل رابط الدخول</button><div class="meta" id="loginMsg"></div></form>`;
  el.querySelector('#loginForm').onsubmit = async e => {
    e.preventDefault();
    const msg = el.querySelector('#loginMsg');
    const { error } = await (await sb()).auth.signInWithOtp({ email: e.target.email.value.trim(), options: { emailRedirectTo: location.origin + location.pathname + '?after=' + encodeURIComponent(location.hash || '#/forum') } });
    msg.textContent = error ? 'تعذّر الإرسال: ' + error.message : 'أُرسل رابط الدخول إلى بريدك، افتحه من هذا الجهاز.';
  };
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

export async function renderForum(el, { course = '', courseTitle = '', embedded = false } = {}) {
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

export async function renderQuestion(el, id) {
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
    <div class="meta" style="margin-top:8px">${esc(q.author_name)}${badge(q)} · ${when(q.created_at)}${admin || (user && user.id === q.author) ? ` · <a href="#" data-del="questions:${q.id}">حذف السؤال</a>` : ''}</div></div></div>
    <h2 class="section">${sorted.length} إجابة</h2>
    ${sorted.map(a => `<div class="post ${a.id === q.accepted_answer ? 'accepted' : ''}">${voteBtns('a', a)}<div>${a.id === q.accepted_answer ? '<b style="color:var(--ok)">✔ الإجابة المعتمدة</b><br>' : ''}${fmt(a.body)}
      <div class="meta" style="margin-top:8px">${esc(a.author_name)}${badge(a)} · ${when(a.created_at)}
      ${user && user.id === q.author && a.id !== q.accepted_answer ? ` · <a href="#" data-accept="${a.id}">اعتمدها إجابة</a>` : ''}${admin || (user && user.id === a.author) ? ` · <a href="#" data-del="answers:${a.id}">حذف</a>` : ''}</div></div></div>`).join('')}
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
  el.innerHTML = `<p>${data.length} مستخدم. وثّق الأستاذ بعد التأكد من بريده، فتظهر إجاباته بشارة «أستاذ موثّق» وتتقدم على غيرها.</p>` +
    data.map(u => `<div class="card" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div><b>${esc(u.display_name)}</b> <span class="pill">${roleName(u)}</span><div class="meta ltr">${esc(u.email)}</div></div>
      ${u.role === 'admin' ? '' : `<button class="btn small ${u.role === 'lecturer' ? 'ghost' : ''}" data-lec="${u.id}:${u.role !== 'lecturer'}">${u.role === 'lecturer' ? 'إلغاء التوثيق' : 'توثيق أستاذ'}</button>`}</div>`).join('');
  el.querySelectorAll('[data-lec]').forEach(b => b.onclick = async () => {
    const [target, make] = b.dataset.lec.split(':');
    const { error } = await c.rpc('admin_set_lecturer', { target, make: make === 'true' });
    if (error) { alert('تعذّر: ' + error.message); return; }
    renderAdmin(el);
  });
}

// «المعيد» — غلاف الهاتف: لوحة «المزيد» السفلية، وصفحة الإعدادات، وسلوك لوحة المفاتيح، وحالة الاتصال.
let K = null;
export function initShell(ctx) { K = ctx; bindSheet(); bindKeyboard(); bindNetwork(); }

/* ---------- لوحة «المزيد» السفلية (الهاتف) ---------- */
// الوجهات الرئيسة في الشريط السفلي؛ هنا الوجهات الثانوية والإعدادات فقط، بلا تكرار.
const MORE = [['#/common', 'library', 'الكتب'], ['#/exams', 'exam', 'الاختبارات'], ['#/lab', 'flask', 'المختبر'], ['#/universities', 'directory', 'الجامعات'], ['#/map', 'network', 'خريطة المعرفة'], ['#/glossary', 'translator', 'الترجمان'],
  ['#/forum', 'community', 'المنتدى'], ['#/plan', 'organizer', 'منظِّمي'], ['#/life', 'profile', 'مرحلتي'], ['#/guides', 'guides', 'التعليمات'], ['#/settings', 'menu', 'الإعدادات'], ['#/about', 'quality', 'عن المنصة']];
let lastFocus = null, kbd = false;
addEventListener('keydown', () => { kbd = true; }, true); addEventListener('pointerdown', () => { kbd = false; }, true);
function sheetHtml() {
  return `<div class="sheet-back" data-close></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetT">
    <div class="sheet-grab" aria-hidden="true"></div>
    <div class="sheet-head"><h2 id="sheetT">المزيد</h2><button type="button" class="sheet-x" data-close aria-label="إغلاق">${K.icon('close', 'ic')}</button></div>
    <nav class="sheet-grid" aria-label="وجهات أخرى">${MORE.map(([h, i, t]) => `<a href="${h}" data-close>${K.icon(i)}<span>${t}</span></a>`).join('')}</nav>
    ${themeControl()}
  </div>`;
}
function themeControl() {
  const cur = K.store.get('theme', null) || 'system';
  const o = [['system', 'حسب الجهاز'], ['light', 'فاتح'], ['dark', 'داكن']];
  return `<fieldset class="seg" data-theme-seg><legend>المظهر</legend>${o.map(([v, t]) => `<label><input type="radio" name="thm" value="${v}" ${cur === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
}
function bindThemeSeg(root) {
  root.querySelectorAll('[data-theme-seg] input').forEach(r => r.onchange = () => {
    if (r.value === 'system') { try { localStorage.removeItem('almueed:theme'); } catch {} K.applyTheme(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
    else { K.store.set('theme', r.value); K.applyTheme(r.value); }
  });
}
function openSheet() {
  let host = document.getElementById('sheetHost');
  if (!host) { host = document.createElement('div'); host.id = 'sheetHost'; document.body.appendChild(host); }
  host.innerHTML = sheetHtml(); bindThemeSeg(host);
  lastFocus = document.activeElement;
  document.documentElement.classList.add('sheet-open');
  requestAnimationFrame(() => host.classList.add('on'));
  const sh = host.querySelector('.sheet'); sh.querySelector('a,button,input')?.focus({ preventScroll: true });
  host.querySelectorAll('[data-close]').forEach(e => e.addEventListener('click', closeSheet));
  host.onkeydown = e => {
    if (e.key === 'Escape') return closeSheet();
    if (e.key !== 'Tab') return;
    const f = [...sh.querySelectorAll('a,button,input')]; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };
  // سحب اللوحة إلى الأسفل يغلقها
  let y0 = null; sh.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 == null) return; const d = e.touches[0].clientY - y0; if (d > 0 && sh.scrollTop <= 0) sh.style.transform = `translateY(${d}px)`; }, { passive: true });
  sh.addEventListener('touchend', e => { const d = (e.changedTouches[0].clientY - (y0 ?? 0)); y0 = null; sh.style.transform = ''; if (d > 90) closeSheet(); });
  document.getElementById('menuBtn').setAttribute('aria-expanded', 'true');
}
export function closeSheet() {
  const host = document.getElementById('sheetHost'); if (!host || !host.classList.contains('on')) return;
  host.classList.remove('on'); document.documentElement.classList.remove('sheet-open');
  document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!host.classList.contains('on')) host.innerHTML = ''; }, 260);
  // إعادة التركيز إلى زر القائمة؛ يظهر إطار التركيز للوحة المفاتيح فقط
  lastFocus?.focus?.({ preventScroll: true, focusVisible: kbd });
}
function bindSheet() {
  const btn = document.getElementById('menuBtn');
  btn.onclick = () => {
    if (matchMedia('(max-width: 860px)').matches) return document.documentElement.classList.contains('sheet-open') ? closeSheet() : openSheet();
    const n = document.getElementById('mainnav'); n.classList.toggle('open'); btn.setAttribute('aria-expanded', n.classList.contains('open'));
  };
  addEventListener('hashchange', closeSheet);
}

/* ---------- لوحة المفاتيح على الهاتف: يختفي الشريط السفلي حين تُفتح ---------- */
function bindKeyboard() {
  const vv = window.visualViewport; if (!vv) return;
  const chk = () => document.body.classList.toggle('kb', innerHeight - vv.height > 140);
  vv.addEventListener('resize', chk);
  addEventListener('focusin', e => { if (e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea,select') && matchMedia('(pointer: coarse)').matches) document.body.classList.add('kb'); });
  addEventListener('focusout', () => setTimeout(chk, 120));
}

/* ---------- الاتصال: شريط واضح عند الانقطاع ---------- */
function bindNetwork() {
  const bar = document.createElement('div'); bar.className = 'netbar'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite'); document.body.appendChild(bar);
  const set = () => { const off = !navigator.onLine; bar.classList.toggle('on', off); bar.textContent = off ? 'أنت غير متصل الآن. تعرض المنصة ما حُفظ على جهازك، ويتزامن تقدمك حين يعود الاتصال.' : ''; };
  addEventListener('online', set); addEventListener('offline', set); set();
}

/* ---------- صفحة الإعدادات ---------- */
export function settingsView() {
  const calm = document.documentElement.classList.contains('calm');
  K.view(`${K.pagenav('', '')}<h1>الإعدادات</h1>
  <section class="panel"><h2 class="hic" data-hicon="profile">المظهر والحركة</h2>${themeControl()}
    <label class="switch"><input type="checkbox" id="setCalm" ${calm ? 'checked' : ''}><span>إيقاف الحركة الزخرفية</span></label>
    <p class="meta">يحترم المعيد إعداد «تقليل الحركة» في جهازك تلقائيًّا.</p></section>
  <section class="panel"><h2 class="hic" data-hicon="curriculum">ملفي الدراسي</h2><p class="meta">الجامعة والقسم والمرحلة والفصل التي تُبنى عليها مقرراتك.</p>
    <div class="row-links"><a class="btn ghost" href="#/start?reset=1">تغيير ملفي الدراسي</a><a class="btn ghost" href="#/life">تغيير مرحلتي</a></div></section>
  <section class="panel"><h2 class="hic" data-hicon="shield">بياناتي وخصوصيتي</h2><p class="meta">تقدمك محفوظ في هذا المتصفح، ويُزامَن مع حسابك إن سجلت الدخول. تصدير بياناتك ومسحها من صفحة «تقدمي».</p>
    <a class="btn ghost" href="#/progress">بياناتي في «تقدمي»</a></section>
  <section class="panel"><h2 class="hic" data-hicon="guides">عن المعيد</h2><p class="meta">منصة مجانية للطالب الجامعي العراقي، مبنية على المناهج الرسمية التي وثّقها المجمِّع الوطني.</p><a class="btn ghost" href="#/about">عن المنصة</a></section>`, 'settings', 'الإعدادات');
  bindThemeSeg(document.getElementById('app'));
  document.getElementById('setCalm').onchange = () => document.getElementById('calmBtn').click();
}

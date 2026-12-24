import { ART } from './art.js?v=1798143039';
// «المعيد» — الخلفية المعرفية المتحركة، والعدّادات، وخريطة المعرفة الوطنية.
// كلها خفيفة: لوحة واحدة بعشرات العقد، تتوقف حين تُخفى الصفحة أو تخرج اللوحة من الشاشة،
// وتُرسم إطارًا ثابتًا واحدًا عند تفضيل تقليل الحركة أو تفعيل «وضع الهدوء».
export const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function knowledgeField(canvas) {
  if (!canvas || canvas.dataset.on) return; canvas.dataset.on = 1;
  const ctx = canvas.getContext('2d'); let W = 0, H = 0, raf = 0, visible = true, last = 0;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const N = () => Math.round(Math.min(46, Math.max(18, (W * H) / 22000)));
  let nodes = [], pulses = [];
  const seed = () => {
    nodes = Array.from({ length: N() }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12,
      r: i % 7 === 0 ? 2.6 : 1.4 + Math.random(), gold: i % 5 === 0 }));
    pulses = [];
  };
  const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); seed(); };
  const LINK = () => Math.min(170, Math.max(110, W / 7));
  const dark = () => document.documentElement.dataset.theme === 'dark';
  // الكثافة تخفت خلف النص: النص في جهة اليمين على الشاشات العريضة، وفي الأسفل على الهاتف
  const fade = (x, y) => W > 720 ? Math.max(.12, Math.min(1, (W * .62 - x) / (W * .3))) : Math.max(.15, Math.min(1, (H * .42 - y) / (H * .3)));
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H);
    const L = LINK(), dk = dark();
    const C = dk ? { g: '212,166,78', c: '35,181,197', ng: 'rgba(240,211,138,', nc: 'rgba(150,220,230,' } : { g: '168,120,30', c: '20,110,140', ng: 'rgba(176,124,26,', nc: 'rgba(30,90,150,' };
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
      if (d < L) { const o = (1 - d / L) * (dk ? .28 : .22) * Math.min(fade(a.x, a.y), fade(b.x, b.y)); ctx.strokeStyle = a.gold || b.gold ? `rgba(${C.g},${o})` : `rgba(${C.c},${o * .8})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!calm() && pulses.length < 6 && Math.random() < .0009) pulses.push({ a, b, p: 0 }); }
    }
    for (const n of nodes) { const f = fade(n.x, n.y); ctx.fillStyle = n.gold ? `${C.ng}${(.85 * f).toFixed(2)})` : `${C.nc}${((dk ? .7 : .5) * f).toFixed(2)})`; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fill(); }
    pulses = pulses.filter(p => (p.p += .012) < 1);
    for (const p of pulses) { const x = p.a.x + (p.b.x - p.a.x) * p.p, y = p.a.y + (p.b.y - p.a.y) * p.p; const g = ctx.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, 'rgba(240,211,138,.9)'); g.addColorStop(1, 'rgba(240,211,138,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.283); ctx.fill(); }
  };
  const step = (t) => {
    raf = 0; if (!visible || document.hidden || calm()) return;
    if (t - last > 33) { last = t; for (const n of nodes) { n.x += n.vx; n.y += n.vy; if (n.x < -10) n.x = W + 10; if (n.x > W + 10) n.x = -10; if (n.y < -10) n.y = H + 10; if (n.y > H + 10) n.y = -10; } draw(t); }
    raf = requestAnimationFrame(step);
  };
  const go = () => { if (calm()) { draw(0); return; } if (!raf) raf = requestAnimationFrame(step); };
  size(); draw(0); go();
  new ResizeObserver(() => { size(); draw(0); }).observe(canvas);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; canvas.parentElement?.classList.toggle('off', !visible); if (visible) go(); }).observe(canvas);
  document.addEventListener('almueed:theme', () => draw(0));
  document.addEventListener('visibilitychange', () => { canvas.parentElement?.classList.toggle('off', document.hidden); go(); });
  document.addEventListener('almueed:calm', () => { draw(0); go(); });
}

// عدّاد يتحرك إلى القيمة الحقيقية مرة واحدة حين يظهر
export function counters(root) {
  const fmt = n => Math.round(n).toLocaleString('ar-IQ');
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; el.textContent = to ? fmt(to) : 'صفر'; if (calm() || !to) return;
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(), D = 900;
      const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / D)); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    io.observe(el);
  });
}

// خريطة المعرفة الوطنية: العراق ← المؤسسات ← البرامج، من البيانات المستوردة فقط
export function knowledgeMap(el, I, esc) {
  const progs = I.programmes;
  const unis = [...new Map(progs.map(p => [p.university, []])).keys()].map(u => ({ u, ps: progs.filter(p => p.university === u) }));
  const S = 640, C = S / 2, R1 = 170, R2 = 268;
  const maxW = Math.max(...progs.map(p => p.weeks));
  let k = 0; const totalP = progs.length;
  const nodes = [], links = [];
  unis.forEach((U, i) => {
    const span = (U.ps.length / totalP) * Math.PI * 2, start = k / totalP * Math.PI * 2; k += U.ps.length;
    const mid = start + span / 2 - Math.PI / 2;
    const ux = C + R1 * Math.cos(mid), uy = C + R1 * Math.sin(mid);
    const rows = U.ps.reduce((n, p) => n + p.weeks, 0), expl = U.ps.reduce((n, p) => n + (p.explained || 0), 0);
    nodes.push({ t: 'u', x: ux, y: uy, r: 7 + Math.sqrt(rows) / 6, label: U.u, rows, expl, n: U.ps.length, a: mid });
    links.push([C, C, ux, uy, 'u']);
    U.ps.forEach((p, j) => {
      const a = start + span * (j + .5) / U.ps.length - Math.PI / 2;
      const px = C + R2 * Math.cos(a), py = C + R2 * Math.sin(a);
      nodes.push({ t: 'p', x: px, y: py, r: 3.5 + 7 * Math.sqrt(p.weeks / maxW), label: `${p.department} (${p.year})`, uni: p.university, id: p.id, rows: p.weeks, expl: p.explained || 0, a });
      links.push([ux, uy, px, py, 'p']);
    });
  });
  const pct = n => n.rows ? Math.round(n.expl * 100 / n.rows) : 0;
  // اسم المؤسسة كاملًا على سطرين عند الحاجة، بلا قص، مع هالة تفصله عن الخطوط
  const wrap = t => { const w = t.split(' '); if (t.length <= 14 || w.length < 2) return [t]; let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' ').length, b = w.slice(i).join(' ').length, x = Math.max(a, b); if (x < d) { d = x; best = i; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; };
  const placed = [];
  const label = n => { const L = wrap(n.label.replace(/^(جامعة|كلية) /, '')), w = Math.max(...L.map(l => l.length)) * 7.8, h = L.length * 16 + 6;
    // تفادي التراكب: يبتعد الاسم شعاعيًّا حتى لا يلامس اسمًا سبقه
    let off = n.r + 8; const box = o => { const x = n.x + Math.cos(n.a) * o, y = n.y + Math.sin(n.a) * o, an = Math.cos(n.a) > .25 ? 'end' : Math.cos(n.a) < -.25 ? 'start' : 'middle'; const x0 = an === 'end' ? x - w : an === 'start' ? x : x - w / 2; return [x0, y - h / 2, x0 + w, y + h / 2]; };
    for (let k = 0; k < 9 && placed.some(b => { const a = box(off); return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }); k++) off += 15;
    placed.push(box(off)); return label0(n, L, off); };
  const label0 = (n, L, off) => { const cx = n.x + Math.cos(n.a) * off, cy = n.y + Math.sin(n.a) * off + 5 - (L.length - 1) * 8 * (Math.sin(n.a) < -.3 ? 1 : Math.sin(n.a) > .3 ? 0 : .5);
    const anchor = Math.cos(n.a) > .25 ? 'end' : Math.cos(n.a) < -.25 ? 'start' : 'middle';
    return `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="${anchor}" class="km-label">${L.map((l, i) => `<tspan x="${cx.toFixed(1)}" dy="${i ? 16 : 0}">${esc(l)}</tspan>`).join('')}</text>`; };
  el.innerHTML = `<svg viewBox="0 0 ${S} ${S}" class="kmap-svg" role="group" aria-label="خريطة المعرفة: ${unis.length} مؤسسة و${progs.length} برنامجًا وعامًا دراسيًّا في قاعدة المناهج">
    <defs><radialGradient id="kmglow"><stop offset="0" stop-color="#D4A64E" stop-opacity=".55"/><stop offset="1" stop-color="#D4A64E" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${C}" cy="${C}" r="${R1}" class="km-orbit"/><circle cx="${C}" cy="${C}" r="${R2}" class="km-orbit"/>
    ${links.map(([a, b, c, d, t], i) => `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" class="km-link km-${t}" style="--d:${(i % 12) * .25}s"/>`).join('')}
    <circle cx="${C}" cy="${C}" r="62" fill="url(#kmglow)"/><circle cx="${C}" cy="${C}" r="30" class="km-core"/><text x="${C}" y="${C + 6}" class="km-core-t">العراق</text>
    ${nodes.map((n, i) => `<g class="km-node km-${n.t}" tabindex="0" role="${n.t === 'p' ? 'link' : 'img'}" data-i="${i}" aria-label="${esc(n.label)}: ${n.rows} سجل، ${pct(n)}٪ مشروح">
<circle class="km-hit" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.t === 'p' ? 17 : n.r + 12).toFixed(1)}"/>
      <circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r.toFixed(1)}" style="--pct:${pct(n)}"/>
      ${n.t === 'u' ? label(n) : ''}</g>`).join('')}
  </svg><div class="km-tip" role="status" aria-live="polite">مرّر أو اضغط على أي عقدة لترى تغطيتها الحقيقية.</div>
  <details class="km-list"><summary>عرض الخريطة قائمةً</summary><ul>${unis.map(U => { const rows = U.ps.reduce((n, p) => n + p.weeks, 0), ex = U.ps.reduce((n, p) => n + (p.explained || 0), 0);
    return `<li><b>${esc(U.u)}</b><span>${U.ps.length} برنامج وعام · ${rows.toLocaleString('ar-IQ')} سجل · ${rows ? Math.round(ex * 100 / rows) : 0}٪ مشروح · تغطية جزئية</span><ul>${U.ps.map(p => `<li><a href="#/syl/${p.id}">${esc(p.department)} (${esc(p.year)})</a> <small>${p.weeks.toLocaleString('ar-IQ')} سجل · ${p.weeks ? Math.round((p.explained || 0) * 100 / p.weeks) : 0}٪ مشروح</small></li>`).join('')}</ul></li>`; }).join('')}</ul></details>`;
  const tip = el.querySelector('.km-tip');
  const show = n => { tip.innerHTML = n.t === 'u' ? `<b>${esc(n.label)}</b> · ${n.n} برنامج وعام · ${n.rows.toLocaleString('ar-IQ')} سجل محتوى · ${pct(n)}٪ منها مشروح · تغطية جزئية` : `<b>${esc(n.label)}</b> · ${esc(n.uni)} · ${n.rows.toLocaleString('ar-IQ')} سجل · ${pct(n)}٪ مشروح · اضغط لفتح المنهج`; };
  // اللمس: الضغطة الأولى تعرض التغطية، والثانية على العقدة نفسها تفتح المنهج
  let touch = false, armed = null;
  el.querySelectorAll('.km-node').forEach(g => { const n = nodes[+g.dataset.i];
    g.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(n); }); g.addEventListener('focus', () => show(n));
    g.addEventListener('click', () => { if (n.t !== 'p') { show(n); armed = n; return; }
      if (touch && armed !== n) { show(n); tip.insertAdjacentHTML('beforeend', ' · اضغط مرة ثانية لفتح المنهج'); armed = n; el.querySelectorAll('.km-node.sel').forEach(x => x.classList.remove('sel')); g.classList.add('sel'); return; }
      location.hash = `#/syl/${n.id}`; });
    if (n.t === 'p') g.addEventListener('keydown', e => { if (e.key === 'Enter') location.hash = `#/syl/${n.id}`; }); });
}

// تكوين بصري أصلي بجانب العنوان: كتاب مجسم في مركز شبكة أكاديمية، حوله خدمات المعيد على مدارين
// (البحث، والدراسات العليا، والمعيد الذكي، والجامعات، والمسار المهني، والتقدم)
export const heroArt = () => {
  const sat = [['research', 66, 70], ['postgrad', 250, 58], ['tutor', 288, 170], ['career', 248, 268], ['directory', 70, 268], ['progress', 30, 168]];
  const node = ([n, x, y], i) => `<g class="sat s${i}" style="--d:${(i * .9).toFixed(1)}s"><circle cx="${x}" cy="${y}" r="27" class="sat-bg"/><svg x="${x - 21}" y="${y - 21}" width="42" height="42" viewBox="0 0 64 64">${ART[n]}</svg></g>`;
  return `<svg class="hero-art" viewBox="0 0 320 330" aria-hidden="true">
  <defs><radialGradient id="hg2"><stop offset="0" stop-color="#23B5C5" stop-opacity=".32"/><stop offset=".6" stop-color="#D4A64E" stop-opacity=".10"/><stop offset="1" stop-color="#23B5C5" stop-opacity="0"/></radialGradient></defs>
  <circle cx="160" cy="168" r="150" fill="url(#hg2)"/>
  <ellipse cx="160" cy="168" rx="134" ry="118" class="ring r1"/><ellipse cx="160" cy="168" rx="92" ry="80" class="ring r2"/>
  <g class="links">${sat.map(([, x, y]) => `<path d="M160 168L${x} ${y}"/>`).join('')}</g>
  <ellipse cx="160" cy="238" rx="62" ry="10" class="plinth"/>
  <svg x="88" y="92" width="144" height="144" viewBox="0 0 64 64" class="core">${ART.curriculum}</svg>
  ${sat.map(node).join('')}
</svg>`;
};

// ضوء يتبع المؤشر على البطاقات (سطح المكتب فقط)
export function cardLight(root) {
  if (matchMedia('(hover: none)').matches) return;
  root.querySelectorAll('.card, .svc-card').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }));
}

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
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H);
    const L = LINK();
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
      if (d < L) { const o = (1 - d / L) * .28; ctx.strokeStyle = a.gold || b.gold ? `rgba(212,166,78,${o})` : `rgba(35,181,197,${o * .8})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!calm() && pulses.length < 6 && Math.random() < .0009) pulses.push({ a, b, p: 0 }); }
    }
    for (const n of nodes) { ctx.fillStyle = n.gold ? 'rgba(240,211,138,.85)' : 'rgba(150,220,230,.7)'; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fill(); }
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
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) go(); }).observe(canvas);
  document.addEventListener('visibilitychange', go);
  document.addEventListener('almueed:calm', () => { draw(0); go(); });
}

// عدّاد يتحرك إلى القيمة الحقيقية مرة واحدة حين يظهر
export function counters(root) {
  const fmt = n => Math.round(n).toLocaleString('ar-IQ');
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; el.textContent = to ? fmt(to) : 'صفر'; if (calm() || !to) return;
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(), D = 900;
      const f = t => { const k = Math.min(1, (t - t0) / D); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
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
  el.innerHTML = `<svg viewBox="0 0 ${S} ${S}" class="kmap-svg" role="group" aria-label="خريطة المعرفة: ${unis.length} مؤسسة و${progs.length} برنامجًا وعامًا دراسيًّا في قاعدة المناهج">
    <defs><radialGradient id="kmglow"><stop offset="0" stop-color="#D4A64E" stop-opacity=".55"/><stop offset="1" stop-color="#D4A64E" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${C}" cy="${C}" r="${R1}" class="km-orbit"/><circle cx="${C}" cy="${C}" r="${R2}" class="km-orbit"/>
    ${links.map(([a, b, c, d, t], i) => `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" class="km-link km-${t}" style="--d:${(i % 12) * .25}s"/>`).join('')}
    <circle cx="${C}" cy="${C}" r="62" fill="url(#kmglow)"/><circle cx="${C}" cy="${C}" r="30" class="km-core"/><text x="${C}" y="${C + 6}" class="km-core-t">العراق</text>
    ${nodes.map((n, i) => `<g class="km-node km-${n.t}" tabindex="0" role="${n.t === 'p' ? 'link' : 'img'}" data-i="${i}" aria-label="${esc(n.label)}: ${n.rows} سجل، ${pct(n)}٪ مشروح">
      <circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r.toFixed(1)}" style="--pct:${pct(n)}"/>
      ${n.t === 'u' ? `<text x="${(n.x + Math.cos(n.a) * (n.r + 6)).toFixed(1)}" y="${(n.y + Math.sin(n.a) * (n.r + 6) + 4).toFixed(1)}" text-anchor="${Math.cos(n.a) > .2 ? 'end' : Math.cos(n.a) < -.2 ? 'start' : 'middle'}" class="km-label">${esc(n.label.replace(/^(جامعة|كلية) /, '').slice(0, 18))}</text>` : ''}</g>`).join('')}
  </svg><div class="km-tip" role="status" aria-live="polite">مرّر أو اضغط على أي عقدة لترى تغطيتها الحقيقية.</div>`;
  const tip = el.querySelector('.km-tip');
  const show = n => { tip.innerHTML = n.t === 'u' ? `<b>${esc(n.label)}</b> · ${n.n} برنامج وعام · ${n.rows.toLocaleString('ar-IQ')} سجل محتوى · ${pct(n)}٪ منها مشروح · تغطية جزئية` : `<b>${esc(n.label)}</b> · ${esc(n.uni)} · ${n.rows.toLocaleString('ar-IQ')} سجل · ${pct(n)}٪ مشروح · اضغط لفتح المنهج`; };
  el.querySelectorAll('.km-node').forEach(g => { const n = nodes[+g.dataset.i];
    g.addEventListener('pointerenter', () => show(n)); g.addEventListener('focus', () => show(n));
    if (n.t === 'p') { const go = () => location.hash = `#/syl/${n.id}`; g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); } });
}

// تكوين بصري أصلي بجانب العنوان: كتاب مفتوح تخرج منه مدارات المعرفة (SVG خفيف، يدور ببطء)
export const heroArt = () => `<svg class="hero-art" viewBox="0 0 320 320" aria-hidden="true">
  <defs><linearGradient id="hg1" x1="0" x2="1"><stop offset="0" stop-color="#F0D38A"/><stop offset="1" stop-color="#D4A64E"/></linearGradient>
  <radialGradient id="hg2"><stop offset="0" stop-color="#23B5C5" stop-opacity=".35"/><stop offset="1" stop-color="#23B5C5" stop-opacity="0"/></radialGradient></defs>
  <circle cx="160" cy="150" r="120" fill="url(#hg2)"/>
  <g class="orb o1"><ellipse cx="160" cy="140" rx="128" ry="46" fill="none" stroke="#23B5C5" stroke-opacity=".45" stroke-dasharray="3 7"/><circle cx="288" cy="140" r="5" fill="#23B5C5"/><circle cx="60" cy="168" r="3.5" fill="#8FE3EC"/></g>
  <g class="orb o2"><ellipse cx="160" cy="140" rx="104" ry="104" fill="none" stroke="#D4A64E" stroke-opacity=".35" stroke-dasharray="2 9"/><circle cx="160" cy="36" r="4.5" fill="#F0D38A"/><circle cx="246" cy="200" r="3" fill="#F0D38A"/></g>
  <g class="orb o3"><ellipse cx="160" cy="140" rx="70" ry="132" fill="none" stroke="#8B5CF6" stroke-opacity=".4" stroke-dasharray="2 8"/><circle cx="104" cy="60" r="3.5" fill="#B49CFF"/></g>
  <g fill="none" stroke="url(#hg1)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M160 238c-26-16-58-20-92-12v-82c34-8 66-4 92 12z" fill="rgba(212,166,78,.10)"/><path d="M160 238c26-16 58-20 92-12v-82c-34-8-66-4-92 12z" fill="rgba(212,166,78,.16)"/>
    <path d="M160 156v82M84 160c22-4 44-2 62 6M84 180c22-4 44-2 62 6M176 166c18-8 40-10 62-6M176 186c18-8 40-10 62-6"/></g>
  <g stroke="#F0D38A" stroke-opacity=".7" stroke-width="1.2"><path d="M160 150L118 96M160 150l46-62M160 150l6-74"/></g>
  <circle cx="118" cy="96" r="4" fill="#F0D38A"/><circle cx="206" cy="88" r="5" fill="#23B5C5"/><circle cx="166" cy="76" r="3.5" fill="#B49CFF"/>
</svg>`;

// ضوء يتبع المؤشر على البطاقات (سطح المكتب فقط)
export function cardLight(root) {
  if (matchMedia('(hover: none)').matches) return;
  root.querySelectorAll('.card, .svc-card').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }));
}

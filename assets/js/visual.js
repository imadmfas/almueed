// «المعيد» — العدّادات، والانتقال المشترك بين البطاقة وعنوان صفحتها.
export const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

// عدّاد يتحرك إلى القيمة الحقيقية مرة واحدة حين يظهر
export function counters(root) {
  const fmt = n => Math.round(n).toLocaleString('ar-IQ');
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; el.textContent = to ? fmt(to) : 'صفر'; if (calm() || !to) return;
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(), D = 560;
      const f = t => { const k = Math.max(0, Math.min(1, (t - t0) / D)); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    io.observe(el);
  });
}


// عنوان البطاقة المضغوطة ينتقل إلى موضعه في الصفحة الجديدة، والصفحة تدخل بإزاحة قصيرة دون أن يختفي أي عنصر
let from = null;
addEventListener('click', e => { const a = e.target.closest?.('a[href^="#/"]'); if (!a) return; const h = a.querySelector('h3,b,h2'); from = h ? { r: h.getBoundingClientRect(), f: parseFloat(getComputedStyle(h).fontSize), t: performance.now() } : null; }, true);
export function enter(app) {
  const f = from; from = null; if (calm() || !app.animate) return;
  const h = app.querySelector('h1'); const rest = [...app.children].filter(n => !n.contains(h)).slice(0, 12);
  rest.forEach(n => n.animate([{ transform: 'translateY(10px)', opacity: .55 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }));
  if (h && f && performance.now() - f.t < 900) { const r = h.getBoundingClientRect(), k = Math.min(1.1, Math.max(.5, f.f / parseFloat(getComputedStyle(h).fontSize))); if (r.top < innerHeight && f.r.width) h.animate([{ transformOrigin: 'top right', transform: `translate(${f.r.right - r.right}px,${f.r.top - r.top}px) scale(${k})` }, { transformOrigin: 'top right', transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
}

// «المعيد» — هوية الرسوم: شخصية المعيد (فقاعة كلام تلبس السدارة وتحمل قلم القصب)، والملوية مقياسًا للتقدم، وأغلفة الكتب.
// كلها رسوم أصلية بلا ملفات صور. الألوان من رموز v4.css فتتبع الوضعين.
const EYES = {
  idle: '<ellipse cx="38" cy="56" rx="3.6" ry="4.8"/><ellipse cx="58" cy="56" rx="3.6" ry="4.8"/>',
  happy: '<path d="M33.500 57q4.500-6 9 0M53.500 57q4.500-6 9 0" fill="none" stroke-width="3.200" stroke-linecap="round"/>',
  think: '<ellipse cx="41" cy="53.500" rx="3.600" ry="4.600"/><ellipse cx="61" cy="53.500" rx="3.600" ry="4.600"/>',
  rest: '<path d="M33.500 56h9M53.500 56h9" fill="none" stroke-width="3.200" stroke-linecap="round"/>' };
const MOUTH = { idle: 'M43 65q5 4 10 0', happy: 'M42 64q6 7.500 12 0', think: 'M45 66h7', rest: 'M44 65q4 2 8 0' };
// المزاج: idle عادي، happy نجاح، think بحث، rest حالة فارغة
export const mueed = (mood = 'idle', cls = '') => `<svg class="mu mu-${mood} ${cls}" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
  <path class="mu-b" d="M42 32h12c18 0 27 9 27 25s-9 25-27 25H42c-3 0-6-.2-8.500-.8L20 90l3.200-13.500C17.500 72 15 65.500 15 57c0-16 9-25 27-25z"/>
  <rect class="mu-f" x="24" y="42" width="48" height="31" rx="15"/>
  <g class="mu-e">${EYES[mood] || EYES.idle}<path d="${MOUTH[mood] || MOUTH.idle}" fill="none" stroke-width="2.600" stroke-linecap="round"/></g>
  <g transform="translate(-1 5) rotate(3 48 30)"><path class="mu-c" d="M14 41C15 30 20 22 29 16 41 8 58 4 73 5c5 .4 8 3.500 8.500 8L83 35C61 26 36 28 14 41z"/><path class="mu-c2" d="M14 41C22 28 38 19 82 17.500L83 35C61 26 36 28 14 41z"/><path class="mu-l" d="M16.500 37.500C27 26 45 18.500 81.500 17.300" fill="none" stroke-width="1.800" stroke-linecap="round"/></g>
  <g class="mu-p"><path d="M88 46L77 77" stroke-width="4.600" stroke-linecap="round"/><path class="mu-n" d="M78.800 72l-4 11.500 7.600-9.700z"/></g></svg>`;

// الملوية: خمس دورات صاعدة، يمتلئ منها ذهبًا بقدر النسبة الحقيقية. بلا نسبة تظهر الدرجات وحدها.
export function malwiya(pct = null) {
  const B = [[14, 94, 78, 62], [22, 86, 62, 47], [30, 78, 47, 33], [37, 71, 33, 20], [43, 65, 20, 9]]; const p = pct == null ? 0 : Math.max(0, Math.min(100, pct)); let tip = null;
  const bands = B.map(([a, b, y1, y2], i) => { const na = i < 4 ? B[i + 1][0] : 46, nb = i < 4 ? B[i + 1][1] : 62, f = Math.max(0, Math.min(1, (p - i * 20) / 20)); const x = b - (b - a) * f, y = y1 + (y1 - 7 - y1) * f; if (f > 0) tip = [x, y - 4];
    return `<path class="mw-b" d="M${a} ${y1}L${na} ${y2 + 2}H${nb}L${b} ${y1}z"/><path class="mw-r" d="M${b} ${y1}L${a} ${y1 - 7}"/>${f > 0 ? `<path class="mw-g" d="M${b} ${y1}L${x.toFixed(1)} ${y.toFixed(1)}"/>` : ''}`; }).join('');
  return `<svg class="mw" viewBox="0 0 108 104" aria-hidden="true" focusable="false"><path class="mw-s" d="M8 84h92v12H8z"/><path class="mw-s" d="M0 96h108v8H0z"/>${bands}<path class="mw-s" d="M49 1h10v9H49z"/>${tip ? `<circle class="mw-h" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="4.600"/>` : ''}</svg>`;
}
// غلاف الكتاب: نسق آجرّي يختلف من كتاب إلى آخر بحسب معرّفه، ولونه من مجموعة المقرر
export const coverNo = id => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 4; };
// المستوى من نقاط الخبرة الحقيقية: كل مستوى يحتاج 50 نقطة أكثر من سابقه
export function level(xp) { let n = 1, a = 0; while (xp >= a + 50 * n) { a += 50 * n; n++; } return { n, have: xp - a, need: 50 * n, pct: Math.round((xp - a) * 100 / (50 * n)) }; }

// يعيد نسخ رسم البطل وتعريفات التدرجات إلى index.html (للعرض الفوري قبل تحميل السكربتات)
globalThis.matchMedia = () => ({ matches: false });
const v = await import(new URL('../../assets/js/visual.js', import.meta.url).href);
const a = await import(new URL('../../assets/js/art.js?v=1', import.meta.url).href);
import fs from 'fs';
let s = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const st = s.indexOf('<svg class="hero-art"'), en = s.indexOf('</svg>', s.lastIndexOf('<g class="sat', s.indexOf('</svg>', st) > 0 ? st : st)) ;
// استبدال الرسم القديم كاملًا: من بدايته إلى نهاية عنصر svg الخارجي
let depth = 0, i = st, end = -1;
const re = /<svg\b|<\/svg>/g; re.lastIndex = st; let m;
while ((m = re.exec(s))) { if (m[0] === '</svg>') { depth--; if (depth === 0) { end = m.index + 6; break; } } else depth++; }
s = s.slice(0, st) + v.heroArt().replace(/\n\s*/g, '') + s.slice(end);
if (!s.includes('id="art-defs"')) s = s.replace(/<body([^>]*)>/, `<body$1>\n<svg id="art-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${a.ART_DEFS}</defs></svg>`);
fs.writeFileSync(new URL('../../index.html', import.meta.url), s);
console.log('ok', end - st);

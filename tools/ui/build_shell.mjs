// يبني index.html من tools/ui/shell.html: يدرج أول شاشة من الرئيسة (بطاقة الزائر الجديد) بالدالة نفسها التي ترسمها الواجهة.
// الاستعمال: node tools/ui/build_shell.mjs   (بعد أي تعديل في shell.html أو في hero وHELLO من brand.js)
import fs from 'node:fs';
const R = new URL('../../', import.meta.url), rd = f => fs.readFileSync(new URL(f, R), 'utf8');
const { hero, HELLO } = await import('data:text/javascript;base64,' + Buffer.from(rd('assets/js/brand.js')).toString('base64'));
const home = `<div class="zg">${hero(HELLO)}<div class="skel zsk2"></div></div>`;
const v = rd('assets/js/app.js').match(/\?v=(\d+)/)[1];
const out = rd('tools/ui/shell.html').replace('<!--HOME-->', home).replace(/\?v=\d+/g, `?v=${v}`);
fs.writeFileSync(new URL('index.html', R), out); console.log('index.html', out.length);

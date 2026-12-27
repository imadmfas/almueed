// يبني index.html من tools/ui/shell.html: يدرج شخصية المعيد وأول شاشة من الرئيسة بالرسم نفسه الذي ترسمه الواجهة، فلا يختلفان.
// الاستعمال: node tools/ui/build_shell.mjs   (بعد أي تعديل في brand.js أو في تحية الرئيسة وبطاقة الزائر الجديد)
import fs from 'node:fs';
const R = new URL('../../', import.meta.url), rd = f => fs.readFileSync(new URL(f, R), 'utf8');
const { mueed, malwiya } = await import('data:text/javascript;base64,' + Buffer.from(rd('assets/js/brand.js')).toString('base64'));
const search = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"/></svg>';
const home = `<section class="hello" id="hello0"><div class="hi">${mueed('idle')}<div><p id="hiT">أهلًا بك في المُعيد</p><h1>ماذا ستتعلم اليوم؟</h1></div></div><form class="find" role="search" data-find><input name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="ابحث عن محاضرة أو تخصص…" aria-label="ابحث في المعيد"><button aria-label="بحث">${search}</button><div class="sugg" hidden></div></form><div class="tryq" id="tryq"></div></section><div class="homew" aria-busy="true"><div class="bento"><section class="focus b-hero" aria-labelledby="fT"><div class="f-x"><p class="f-k">مساحتك الدراسية</p><h2 id="fT" dir="auto">ابدأ رحلتك الجامعية</h2><p class="f-d">اختر قسمك، فتظهر مقرراتك ومفرداتها الرسمية</p><div class="f-cta"><a class="btn" href="#/start">اختر قسمك</a><a class="btn ghost" href="#/life">لست طالبًا</a></div></div><div class="f-art" aria-hidden="true">${malwiya()}</div></section><div class="skel sk-d b-day"></div></div></div>`;
const v = rd('assets/js/app.js').match(/\?v=(\d+)/)[1];
const out = rd('tools/ui/shell.html').replaceAll('<!--MU-->', mueed('idle')).replace('<!--HOME-->', home).replace(/\?v=\d+/g, `?v=${v}`);
fs.writeFileSync(new URL('index.html', R), out); console.log('index.html', out.length);

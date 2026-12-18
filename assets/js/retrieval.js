// «المعيد» — محرك الاسترجاع لـ«اسأل المعيد»: مجاني بالكامل ويعمل في المتصفح، دون أي خدمة خارجية.
// هجين معجمي: تطبيع عربي، وتجذيع خفيف، وBM25 على نص الفقرة، ووزن لعنوان المحاضرة والمقرر، وجسر مصطلحات عربي/إنكليزي
// من الترجمان وقاموس صغير، وتعزيز للفقرات التي فيها صيغة حين يسأل الطالب عن قانون أو معادلة، ثم إعادة ترتيب بنسبة تغطية السؤال
// وعتبة ثقة؛ فإن لم يبلغها أي نص قال المعيد إنه لم يجد، ولا يولّد نصًّا. الوحدة خالية من DOM لتُختبر آليًّا في Node.
export const anorm = s => String(s || '').toLowerCase().replace(/[\u2066-\u2069\u200e\u200f]/g, '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const STOP = new Set(('في من على الى عن ما ماذا هل كيف لماذا متى اين هو هي هذا هذه ذلك تلك التي الذي الذين ان او ثم مع كل بين عند قد لا لم لن كان كانت يكون اي او و ف ب ل ك '
  + 'ايش شنو شلون ليش اشرح عرف وضح بين اذكر ماهو ماهي معني مفهوم تعريف لي عن فرق الفرق اريد ممكن رجاء شرح تعمل يعمل تحسب يحسب نحسب احسب حساب طريقه طرق نستعمل يستعمل تستعمل يستخدم دور اهميه انواع نوع the a an of in on is are what how why define explain and or to for with by').split(' ').map(anorm));
export const stem = w => { w = w.replace(/^(وال|بال|فال|كال|لل|ال)/, ''); if (w.length > 4) w = w.replace(/^[وفبل](?=...)/, ''); if (w.length > 4) w = w.replace(/(ات|ون|ين|ها|هم|يه|يا)$/, ''); if (w.length > 3) w = w.replace(/[هي]$/, ''); if (/^[a-z]+$/.test(w) && w.length > 4) w = w.replace(/(ies|es|s)$/, ''); return w; };
export const toks = s => anorm(s).split(/[^a-z0-9ء-ي]+/).filter(w => w.length > 1 && !STOP.has(w) && !(/^[وف]/.test(w) && STOP.has(w.slice(1)))).map(stem).filter(w => w.length > 1 && !STOP.has(w));
// جسر صغير لأسماء القوانين والمصطلحات التي تُكتب بالعربية والإنكليزية معًا في الشروح
const BRIDGE = { 'اوم': ['ohm'], 'كيرشوف': ['kirchhoff'], 'ثيفينن': ['thevenin'], 'نورتن': ['norton'], 'نيوتن': ['newton'], 'هوك': ['hooke'], 'بويل': ['boyle'], 'ارخميدس': ['archimedes'], 'برنولي': ['bernoulli'], 'دارسي': ['darcy'], 'ستوكس': ['stokes'], 'فاراداي': ['faraday'],
  'مكدس': ['stack'], 'طابور': ['queue'], 'خوارزميه': ['algorithm'], 'تشفير': ['encryption', 'cipher'], 'مصفوفه': ['matrix', 'array'], 'شبكه': ['network'], 'مقاومه': ['resistance'], 'تيار': ['current'], 'جهد': ['voltage'], 'قدره': ['power'] };
const LAWQ = /(قانون|معادل|صيغ|علاق|قاعد|نظري|formula|equation|law|theorem|rule)/;

export function buildIndex(D, glossary) {
  const docs = D.p.map(([c, l, t, fl]) => {
    const tt = toks(t), tf = new Map(); tt.forEach(w => tf.set(w, (tf.get(w) || 0) + 1));
    const title = new Set(toks((D.lectures[c] || [])[l] || '')), course = new Set(toks(D.courses[c] || ''));
    return { c, l, t, e: fl === 'e' || /[=≈∝]/.test(t), tf, len: tt.length || 1, title, course };
  });
  const df = new Map(); docs.forEach(d => new Set([...d.tf.keys(), ...d.title]).forEach(w => df.set(w, (df.get(w) || 0) + 1)));
  const avg = docs.reduce((a, d) => a + d.len, 0) / (docs.length || 1);
  const N = docs.length, idf = w => Math.log(1 + (N - (df.get(w) || 0) + .5) / ((df.get(w) || 0) + .5));
  const vocab = [...df.keys()];
  const gl = (glossary?.terms || []).map(t => ({ en: anorm(t.en.replace(/\s*\(.*\)/, '')), ar: anorm(t.ar) })).filter(t => t.en.length > 3 || t.ar.length > 3);
  return { D, docs, idf, avg, vocab, gl };
}

// توسيع السؤال: المصطلح المقابل من الترجمان والجسر، وأقرب صيغة في المعجم حين لا تطابق الكلمة حرفيًّا
function expand(X, q) {
  const base = [...new Set(toks(q))], qa = anorm(q), extra = new Set();
  for (const t of X.gl) {
    if (t.en.length > 3 && qa.includes(t.en)) toks(t.ar).forEach(w => extra.add(w));
    if (t.ar.length > 3 && qa.includes(t.ar)) toks(t.en).forEach(w => extra.add(w));
  }
  for (const w of base) (BRIDGE[w] || []).forEach(x => extra.add(stem(x)));
  const known = new Set(X.vocab);
  const fuzzy = base.filter(w => !known.has(w) && w.length >= 4).flatMap(w => X.vocab.filter(v => v.length >= 4 && (v.startsWith(w) || w.startsWith(v))).slice(0, 3));
  return { base, extra: [...extra].filter(w => !base.includes(w)), fuzzy };
}

export function search(X, q, { only = null, n = 5, k1 = 1.2, b = .75 } = {}) {
  const { base, extra, fuzzy } = expand(X, q);
  if (!base.length) return { hits: [], qt: [], confidence: 0 };
  const terms = [...base.map(w => [w, 1]), ...extra.map(w => [w, .8]), ...fuzzy.map(w => [w, .5])];
  const law = LAWQ.test(anorm(q));
  const qn = anorm(q).replace(/[^a-z0-9ء-ي ]/g, ' ').replace(/\s+/g, ' ').trim();
  const bigrams = base.slice(0, -1).map((w, i) => w + ' ' + base[i + 1]);
  const maxIdf = base.reduce((a, w) => a + X.idf(w), 0) || 1;
  const cand = [];
  for (const d of X.docs) {
    if (only && !only.includes(d.c)) continue;
    let s = 0, cov = 0;
    for (const [w, wt] of terms) {
      const f = d.tf.get(w) || 0, inT = d.title.has(w), inC = d.course.has(w);
      if (!f && !inT && !inC) continue;
      const idf = X.idf(w);
      if (f) s += wt * idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / X.avg));
      if (inT) s += wt * idf * 1.6;          // عنوان المحاضرة يدل على موضوع الفقرة
      if (inC) s += wt * idf * .4;
      if (wt === 1) cov += idf; else if (wt >= .8) cov += idf * .8;
    }
    if (!s) continue;
    const dn = anorm(d.t);
    if (qn.length > 8 && dn.includes(qn)) s *= 1.5;
    const bg = bigrams.filter(x => dn.includes(x.split(' ')[0]) && dn.includes(x.split(' ')[1])).length;
    if (bg) s *= 1 + .1 * bg;
    if (law && d.e) s *= 1.35;
    cand.push({ d, bm: s, cov: Math.min(1, cov / maxIdf) });
  }
  if (!cand.length) return { hits: [], qt: [...base, ...extra], confidence: 0 };
  const top = Math.max(...cand.map(x => x.bm));
  cand.forEach(x => { x.sc = .55 * (x.bm / top) + .45 * x.cov; });
  cand.sort((a, b) => b.sc - a.sc);
  // تنويع: فقرتان على الأكثر من المحاضرة الواحدة
  const per = new Map(), hits = [];
  for (const h of cand) { const k = h.d.c + ':' + h.d.l; if ((per.get(k) || 0) >= 2) continue; per.set(k, (per.get(k) || 0) + 1); hits.push(h); if (hits.length >= n) break; }
  const best = hits[0];
  // الثقة: تغطية السؤال في أفضل نتيجة؛ دون 0.4 لا يُعرض جواب
  const confidence = best ? best.cov : 0;
  const keep = hits.filter(h => h.cov >= .4 && h.sc >= .45 * best.sc);
  return { hits: keep, qt: [...base, ...extra], confidence, level: confidence >= .75 ? 'high' : confidence >= .5 ? 'mid' : confidence >= .4 ? 'low' : 'none' };
}

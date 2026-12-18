// قياس دقة «اسأل المعيد»: node tools/ask_bench.mjs [old|new]
import fs from 'fs';
import { buildIndex, search, anorm } from '../assets/js/retrieval.js';
const B = JSON.parse(fs.readFileSync('tests/ask_benchmark.json', 'utf8')).q;
const G = JSON.parse(fs.readFileSync('data/glossary.json', 'utf8'));
const mode = process.argv[2] || 'new';
let run;
if (mode === 'new') {
  const X = buildIndex(JSON.parse(fs.readFileSync('data/passages.json', 'utf8')), G);
  run = q => search(X, q, { n: 5 }).hits.map(h => [h.d.c, h.d.l]);
} else {
  // المحرك السابق كما كان في learn.js، على فهرس الفقرات السابق
  const D = JSON.parse(fs.readFileSync(process.argv[3] || '/tmp/passages_old.json', 'utf8'));
  const STOP = new Set('في من على الى عن ما ماذا هل كيف لماذا متى اين هو هي هذا هذه ذلك تلك التي الذي الذين ان او ثم مع كل بين عند قد لا لم لن كان كانت يكون اي'.split(' '));
  const stem = w => { w = w.replace(/^(وال|بال|فال|كال|لل|ال)/, ''); if (w.length > 4) w = w.replace(/^[وفبل](?=..)/, ''); if (w.length > 4) w = w.replace(/(ات|ون|ين|ها|هم|ية|يه)$/, ''); return w; };
  const toks = s => anorm(s).split(/[^a-z0-9ء-ي]+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem).filter(w => w.length > 1);
  const docs = D.p.map(([c, l, t]) => ({ c, l, t, k: new Set(toks(t)) }));
  const df = new Map(); docs.forEach(d => d.k.forEach(w => df.set(w, (df.get(w) || 0) + 1)));
  const idf = w => Math.log(1 + docs.length / (1 + (df.get(w) || 0)));
  run = q => { const qt = [...new Set(toks(q))]; if (!qt.length) return []; const max = qt.reduce((a, w) => a + idf(w), 0); const qn = anorm(q).replace(/\s+/g, ' ').trim(); const hits = [];
    for (const d of docs) { let sc = 0, m = 0; for (const w of qt) { if (d.k.has(w)) { sc += idf(w); m++; } else if (w.length >= 4) { for (const k of d.k) if (k.startsWith(w) || w.startsWith(k) && k.length >= 4) { sc += idf(w) * .6; m++; break; } } } if (!m) continue; if (qn.length > 6 && anorm(d.t).includes(qn)) sc += max; hits.push({ d, sc: sc / max }); }
    hits.sort((a, b) => b.sc - a.sc); return hits.filter(h => h.sc >= .34).slice(0, 5).map(h => [h.d.c, h.d.l]); };
}
let t1 = 0, t3 = 0, inScope = 0, rej = 0, outScope = 0, mrr = 0; const fails = [];
for (const [q, field, gold] of B) {
  const r = run(q); const ok = i => gold.some(g => g[0] === r[i]?.[0] && g[1] === r[i]?.[1]);
  if (!gold.length) { outScope++; if (!r.length) rej++; else fails.push(`خارج النطاق وأجاب: ${q} → ${r[0]}`); continue; }
  inScope++; if (ok(0)) t1++; const k = [0, 1, 2].find(ok); if (k !== undefined) { t3++; mrr += 1 / (k + 1); } else fails.push(`${q} → ${r.slice(0, 2).map(x => x.join(':')).join(' ، ') || 'لا نتيجة'}`);
}
console.log(JSON.stringify({ mode, questions: B.length, top1: +(t1 / inScope).toFixed(3), top3: +(t3 / inScope).toFixed(3), mrr: +(mrr / inScope).toFixed(3), out_of_scope_rejected: `${rej}/${outScope}` }));
if (process.argv.includes('-v')) console.log(fails.join('\n'));

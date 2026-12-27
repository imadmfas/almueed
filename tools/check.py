#!/usr/bin/env python3
"""فحوص التناسق قبل النشر. يفشل (رمز خروج 1) إن خالف أي ملف مشتق ملفات الشروح نفسها:
- عدد الفصول والأسئلة في data/catalog.json وdata/quality.json يساوي المحسوب من data/courses/.
- كل مفردة مربوطة تشير إلى محاضرة موجودة.
- مقررات جرائم البعث بلا شرح ولا ربط ولا وجود لها في طابور الإعداد.
- مفاتيح الإجابات صالحة، ولكل سؤال تعليل، ولا خيارات مكررة.
الإصلاح عند الفشل: python3 tools/sync/apply.py --rebuild"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from excluded import excluded
J = lambda p: json.loads((ROOT / p).read_text(encoding="utf8"))
bad = []


def counts(c):
    """المصدر الواحد للأعداد: ملف الشرح نفسه."""
    return len(c["lectures"]), len(c["quiz"]) + sum(len(l.get("questions") or []) for l in c["lectures"])


C = {f.stem: json.loads(f.read_text(encoding="utf8")) for f in sorted((ROOT / "data/courses").glob("*.json"))}
cat = {x["id"]: x for x in J("data/catalog.json")["courses"]}
ql = J("data/quality.json")["courses"]
for i, c in C.items():
    if c["id"] != i:
        bad.append(f"{i}: المعرّف لا يطابق اسم الملف")
    L, Q = counts(c)
    k = cat.get(i)
    if not k or (len(k["L"]), k["n"]) != (L, Q):
        bad.append(f"{i}: الفهرس يعرض {k and (len(k['L']), k['n'])} والملف فيه {(L, Q)}")
    elif k["L"] != [l["title"] for l in c["lectures"]]:
        bad.append(f"{i}: عناوين الفهرس قديمة")
    q = ql.get(i)
    if not q or (q["lectures"], q["questions"]) != (L, Q):
        bad.append(f"{i}: تقرير الجودة قديم")
    for s, qs in [("عام", c["quiz"])] + [(l["title"], l.get("questions") or []) for l in c["lectures"]]:
        for n, x in enumerate(qs, 1):
            o = [str(v).strip() for v in x.get("options", [])]
            if len(o) < 2 or len(set(o)) != len(o) or not isinstance(x.get("answer"), int) or not 0 <= x["answer"] < len(o) or not (x.get("why") or "").strip():
                bad.append(f"{i} · {s} · سؤال {n}: خيارات أو مفتاح أو تعليل غير صالح")
bad += [f"{i}: في الفهرس بلا ملف" for i in cat.keys() - C.keys()]
KEYS = J("data/source/lecture-keys.json")
for i, v in KEYS.items():
    if i in C and isinstance(v, list) and len(v) != len(C[i]["lectures"]):
        bad.append(f"{i}: كلمات المحاضرات {len(v)} والمحاضرات {len(C[i]['lectures'])}")
nex = 0
for f in (ROOT / "data/syllabi").glob("*.json"):
    if f.name in ("index.json", "stats.json", "queue.json"):
        continue
    for c in json.loads(f.read_text(encoding="utf8"))["courses"]:
        if excluded(c["name"]):
            nex += 1
            if c.get("lessons") or any(w.get("L") for w in c["weeks"]):
                bad.append(f"{f.stem}: مقرر مستبعد مربوط بشرح: {c['name']}")
        for w in c["weeks"]:
            if w.get("L") and not (w["L"][0] in C and 0 <= w["L"][1] < len(C[w["L"][0]]["lectures"])):
                bad.append(f"{f.stem}: ربط بمحاضرة غير موجودة {w['L']}")
bad += [f"الطابور فيه مقرر مستبعد: {x['course']}" for x in J("data/syllabi/queue.json")["items"] if excluded(x["course"])]
bad += [f"شرح لمقرر مستبعد: {i}" for i, c in C.items() if excluded(c["title"])]
import subprocess
if subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / "ui/build_css.py"), "--check"]).returncode: bad.append("app.css أقدم من assets/css/src")
t = [counts(c) for c in C.values()]
print(f"{len(C)} شرحًا، {sum(a for a, _ in t)} محاضرة، {sum(b for _, b in t)} سؤالًا، {nex} مقررًا مستبعدًا من الشرح")
print("\n".join(bad[:60]) if bad else "سليم")
sys.exit(1 if bad else 0)

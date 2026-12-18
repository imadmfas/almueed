"""فحص آلي لجودة الشروح وبنوك الأسئلة. يكتب data/quality.json.
الحالة القصوى التي يمنحها هذا الفحص: «فُحص آليًّا». المراجعة الأكاديمية لا يمنحها إلا مراجع بشري (data/source/reviews.json)."""
import json, pathlib, re, collections, html
_R = json.loads(pathlib.Path("data/source/reviews.json").read_text(encoding="utf8")) if pathlib.Path("data/source/reviews.json").exists() else {}
REV = _R.get("entries", {}) if "entries" in _R else _R
# الحقول الحساسة: لا يُنشر شرحها على أنه معتمد قبل مراجعة مختص، ويظهر للطالب تنبيه صريح
FIELDS = json.loads(pathlib.Path("data/source/content_fields.json").read_text(encoding="utf8"))
def field_of(cid):
    for f, ids in FIELDS["fields"].items():
        if cid in ids: return f
    return "general"
out, totals = {}, collections.Counter()
allq = collections.defaultdict(list)
for f in sorted(pathlib.Path("data/courses").glob("*.json")):
    C = json.loads(f.read_text(encoding="utf8")); cid = C["id"]; issues = []
    lects = C.get("lectures", [])
    qs = [("quiz", i, q) for i, q in enumerate(C.get("quiz", []))] + [(f"l{li}", qi, q) for li, l in enumerate(lects) for qi, q in enumerate(l.get("questions") or [])]
    for where, i, q in qs:
        o = q.get("options", [])
        if not isinstance(q.get("answer"), int) or not (0 <= q["answer"] < len(o)): issues.append(f"مفتاح إجابة غير صالح ({where}#{i+1})")
        if len(o) < 2: issues.append(f"خيارات أقل من اثنين ({where}#{i+1})")
        if len(set(map(str.strip, o))) != len(o): issues.append(f"خيارات مكررة ({where}#{i+1})")
        if not (q.get("why") or "").strip(): issues.append(f"سؤال بلا تعليل ({where}#{i+1})")
        allq[re.sub(r"\s+", " ", q.get("q", "")).strip()].append(cid)
    words = 0; depth = []
    for li, l in enumerate(lects):
        t = html.unescape(re.sub(r"<[^>]+>", " ", l.get("html", "")))
        n = len(t.split()); words += n
        depth.append(n)
        if not l.get("questions"): issues.append(f"محاضرة بلا أسئلة: {l.get('title','')[:40]}")
    refs = sum(1 for l in lects if "class='refs'" in l.get("html", "") or 'class="refs"' in l.get("html", ""))
    totals["courses"] += 1; totals["lectures"] += len(lects); totals["questions"] += len(qs); totals["words"] += words; totals["brief_lectures"] += sum(1 for n in depth if n < 120); totals["detailed_lectures"] += sum(1 for n in depth if n >= 300)
    hard = [x for x in issues if x.startswith(("مفتاح", "خيارات أقل"))]
    st_ = REV.get(cid, {}).get("stage"); status = "withdrawn" if hard else ("reviewed" if st_ == "approved" else "in_review" if st_ else "auto")
    fld = field_of(cid)
    out[cid] = {"status": status, "lectures": len(lects), "questions": len(qs), "words": words, "cited": refs, "depth": depth, "brief": sum(1 for n in depth if n < 120), "issues": issues[:30], "field": fld, "sensitive": fld in FIELDS["sensitive"], **({"review": REV[cid]} if cid in REV else {})}
dups = {q: sorted(set(c)) for q, c in allq.items() if len(c) > 1 and len(q) > 15}
for q, cs in dups.items():
    for c in cs:
        if len(cs) > 1 and len(set(cs)) == 1: out[c]["issues"].append("سؤال مكرر داخل المقرر: " + q[:50])
st = collections.Counter(v["status"] for v in out.values())
pathlib.Path("data/quality.json").write_text(json.dumps({"generated": __import__("datetime").date.today().isoformat(), "totals": dict(totals), "status": dict(st), "courses": out}, ensure_ascii=False, indent=0), encoding="utf8")
bad = {k: v["issues"] for k, v in out.items() if v["issues"]}
print(dict(totals), dict(st), "مقررات فيها ملاحظات:", len(bad))
for k, v in list(bad.items())[:25]: print(k, v[:4])

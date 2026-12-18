#!/usr/bin/env python3
"""يبني reports/ACADEMIC_CONTENT_REVIEW_QUEUE.csv: طابور المراجعة الأكاديمية لكل محاضرة في شروح المعيد،
مرتبًا بالأولوية: الحقول الحساسة أولًا، ثم أثر الشرح (عدد مفردات الطلبة المرتبطة به)، ثم قصر الشرح."""
import csv, json, pathlib, re, html, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]
Q = json.loads((ROOT / "data/quality.json").read_text(encoding="utf8"))["courses"]
FL = json.loads((ROOT / "data/source/content_fields.json").read_text(encoding="utf8"))
REV = json.loads((ROOT / "data/source/reviews.json").read_text(encoding="utf8")).get("entries", {})
SPEC = {"medicine": "تدريسي في الطب أو الصيدلة أو التحليلات المرضية بحسب المقرر", "law": "تدريسي في القانون", "islamic": "تدريسي في العلوم الإسلامية", "general": "تدريسي في تخصص المقرر"}
# أثر كل محاضرة: عدد المفردات الرسمية المرتبطة بها في كل البرامج، وعدد المقررات والجامعات
impact, offs, unis = collections.Counter(), collections.defaultdict(set), collections.defaultdict(set)
for p in json.loads((ROOT / "data/syllabi/index.json").read_text(encoding="utf8"))["programmes"]:
    P = json.loads((ROOT / f"data/syllabi/{p['id']}.json").read_text(encoding="utf8"))
    for c in P["courses"]:
        for l in c.get("lessons") or []: offs[l["id"]].add(c["oid"]); unis[l["id"]].add(P["university"])
        for w in c["weeks"]:
            if w.get("L"): impact[tuple(w["L"])] += 1
rows = []
for f in sorted((ROOT / "data/courses").glob("*.json")):
    C = json.loads(f.read_text(encoding="utf8")); cid = C["id"]; q = Q.get(cid, {}); fld = q.get("field", "general"); sens = fld in FL["sensitive"]
    for i, L in enumerate(C["lectures"]):
        words = len(html.unescape(re.sub(r"<[^>]+>", " ", L["html"])).split()); im = impact[(cid, i)]
        pr = (100 if sens else 0) + min(60, im) + (20 if words < 120 else 0)
        rows.append({"الأولوية": pr, "معرف الشرح": cid, "عنوان الشرح": C["title"], "رقم المحاضرة": i + 1, "عنوان المحاضرة": L["title"], "الحقل": fld, "حساس": "نعم" if sens else "لا",
                     "عدد الكلمات": words, "مستوى العمق": "موجز" if words < 120 else "متوسط" if words < 300 else "مفصل", "أسئلة المحاضرة": len(L.get("questions") or []),
                     "مفردات الطلبة المرتبطة": im, "مقررات مرتبطة بالشرح": len(offs[cid]), "جامعات": len(unis[cid]), "مرحلة المراجعة الحالية": REV.get(cid, {}).get("stage", "لم تبدأ"),
                     "المراجع المطلوب": SPEC.get(fld, SPEC["general"]), "ملاحظات الفحص الآلي": "؛ ".join(x for x in q.get("issues", []) if L["title"][:20] in x) or "",
                     "المطلوب": "مراجعة علمية للمحتوى والأسئلة" + ("، وتوسيع الشرح بأمثلة ومصطلحات ومصادر" if words < 120 else "") + ("، ولا يُعتمد قبل مراجعة مختص" if sens else "")})
rows.sort(key=lambda r: -r["الأولوية"])
dst = ROOT / "reports/ACADEMIC_CONTENT_REVIEW_QUEUE.csv"
with dst.open("w", encoding="utf-8-sig", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(json.dumps({"lectures": len(rows), "sensitive": sum(r["حساس"] == "نعم" for r in rows), "brief": sum(r["مستوى العمق"] == "موجز" for r in rows), "linked_to_students": sum(1 for r in rows if r["مفردات الطلبة المرتبطة"])}, ensure_ascii=False))

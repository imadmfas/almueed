#!/usr/bin/env python3
"""يبني reports/NATIONAL_CURRICULUM_GAPS.csv: جرد وطني لكل مؤسسة وكلية وقسم (ولكل مرحلة حين تتوافر المفردات)
مع حالة المقررات والمفردات والشروح والمراجعة وسبب النقص. المدخلات:
  - data/directory.json (دليل القبول المركزي الوزاري 2026–2027)
  - سجل المجمِّع الوطني (قراءة فقط): iraq_universities.xlsx وiraq_colleges.xlsx وiraq_departments.xlsx وmissing_curricula.xlsx
  - data/syllabi/ (المناهج المعتمدة المطبقة في المعيد) وdata/source/reviews.json
الاستعمال: python3 tools/gaps/build_gaps.py <مجلد تصدير المجمِّع>"""
import csv, json, pathlib, re, sys, collections, datetime
import openpyxl
ROOT = pathlib.Path(__file__).resolve().parents[2]
EXP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "D:/iraq_curriculum/exports/national")
def n(s):
    s = re.sub(r"[ًٌٍَُِّْـ]", "", str(s or "")); s = re.sub("[أإآ]", "ا", s).replace("ة", "ه").replace("ى", "ي")
    s = re.sub(r"\b(قسم|كليه|الجامعه|الاهليه|الاهلي)\b", " ", s); return re.sub(r"\s+", " ", s).strip()
def rows(f, sheet=0):
    ws = openpyxl.load_workbook(EXP / f, read_only=True).worksheets[sheet]; it = ws.iter_rows(values_only=True); h = next(it)
    return [dict(zip(h, r)) for r in it]
TYPE = {"public_university": "حكومية", "private_university_or_college": "أهلية", "endowment_college": "وقف"}
GAP = {"official_source_not_yet_resolved": "لم يعثر المجمِّع على وثيقة منهج رسمية للمؤسسة", "partial_curriculum_available": "مناهج جزئية لبعض الأقسام", "verified_course_evidence_available": "وصف مقررات موثق دون مفردات أسبوعية مدمجة"}
U = rows("iraq_universities.xlsx"); C = rows("iraq_colleges.xlsx"); DP = rows("iraq_departments.xlsx"); M = {r["institution_id"]: r for r in rows("missing_curricula.xlsx")}
D = json.loads((ROOT / "data/directory.json").read_text(encoding="utf8"))
IDX = json.loads((ROOT / "data/syllabi/index.json").read_text(encoding="utf8"))
REV = json.loads((ROOT / "data/source/reviews.json").read_text(encoding="utf8")) if (ROOT / "data/source/reviews.json").exists() else {}
checked = datetime.date.today().isoformat()
uni_by = {n(u["name_ar"]): u for u in U}
col_by = collections.defaultdict(list); [col_by[c["institution_id"]].append(c) for c in C if c["status"] != "historical_discovery"]
dep_by = collections.defaultdict(list); [dep_by[d["college_id"]].append(d) for d in DP if d["status"] != "historical_discovery"]
# البرامج المعتمدة في المعيد مع تفصيل المراحل
progs = collections.defaultdict(list)
for p in IDX["programmes"]:
    P = json.loads((ROOT / f"data/syllabi/{p['id']}.json").read_text(encoding="utf8"))
    progs[n(p["university"])].append((p, P))
def match(un, dept):
    nd = n(dept)
    return [(p, P) for p, P in progs.get(un, []) if nd and (n(p["department"]) == nd or nd in n(p["department"]) or n(p["department"]) in nd)]
out, seen_inst = [], set()
F = ["معرف المؤسسة", "الاسم الرسمي", "المحافظة", "نوع المؤسسة", "الموقع الرسمي", "الكلية", "القسم", "مصدر الكلية والقسم", "المرحلة الدراسية", "النظام الدراسي",
     "العام الدراسي", "المقررات المتوقعة", "المقررات المكتشفة", "المقررات الموثقة", "سجلات المفردات الموثقة", "نسبة اكتمال المفردات الأسبوعية", "نسبة تغطية الشروح",
     "رابط الوثيقة الرسمية", "تاريخ التحقق", "حالة المراجعة", "سبب النقص"]
def emit(inst, cu, dept, src, stage_rows):
    u = uni_by.get(n(inst["name"]), {}); m = M.get(u.get("id"), {})
    base = {"معرف المؤسسة": u.get("id") or inst["id"], "الاسم الرسمي": inst["name"], "المحافظة": u.get("governorate") or "غير مذكورة في السجل",
            "نوع المؤسسة": TYPE.get(u.get("institution_type"), inst.get("kind", "")), "الموقع الرسمي": u.get("official_domain") or inst.get("site", ""),
            "الكلية": cu, "القسم": dept, "مصدر الكلية والقسم": src, "تاريخ التحقق": checked}
    if not stage_rows:
        out.append({**base, "المرحلة الدراسية": "", "النظام الدراسي": "", "العام الدراسي": "", "المقررات المتوقعة": "غير معروف: لا توجد خطة دراسية رسمية لدى المعيد",
                    "المقررات المكتشفة": 0, "المقررات الموثقة": 0, "سجلات المفردات الموثقة": 0, "نسبة اكتمال المفردات الأسبوعية": "0", "نسبة تغطية الشروح": "0",
                    "رابط الوثيقة الرسمية": "", "حالة المراجعة": "لا محتوى", "سبب النقص": GAP.get(m.get("coverage_class"), "لم تصل وثيقة منهج رسمية لهذا القسم")})
    for r in stage_rows: out.append({**base, **r})
def stage_rows_for(p, P):
    g = collections.defaultdict(list)
    for c in P["courses"]: g[(c.get("stage") or "غير محددة", c.get("system") or "", P.get("year") or "")].append(c)
    res = []
    for (st, sy, yr), cs in sorted(g.items()):
        w = sum(len(c["weeks"]) for c in cs); ex = sum(1 for c in cs for x in c["weeks"] if x.get("L"))
        withw = sum(1 for c in cs if c["weeks"]); srcs = sorted({c.get("source") for c in cs if c.get("source")})
        rv = [l["id"] for c in cs for l in (c.get("lessons") or []) if l["id"] in REV]
        res.append({"المرحلة الدراسية": st, "النظام الدراسي": sy, "العام الدراسي": yr, "المقررات المتوقعة": "غير معروف: الخطة الدراسية الكاملة للمرحلة غير موثقة",
                    "المقررات المكتشفة": len(cs), "المقررات الموثقة": len(cs), "سجلات المفردات الموثقة": w,
                    "نسبة اكتمال المفردات الأسبوعية": f"{round(withw * 100 / len(cs))} (من المقررات الموثقة فقط)", "نسبة تغطية الشروح": round(ex * 100 / w) if w else 0,
                    "رابط الوثيقة الرسمية": " | ".join(srcs[:5]), "حالة المراجعة": "شروح مراجعة أكاديميًّا" if rv else "مفردات رسمية موثقة · الشروح فُحصت آليًّا ولم يراجعها مختص",
                    "سبب النقص": "التغطية جزئية: لا يُعرف العدد الكامل لمقررات المرحلة"})
    return res
used = set()
for inst in D["universities"]:
    un = n(inst["name"]); u = uni_by.get(un, {})
    if inst["colleges"]:
        for c in inst["colleges"]:
            for dn in (c["departments"] or [c["name"]]):
                ms = match(un, dn); [used.add(p["id"]) for p, _ in ms]
                emit(inst, c["name"], dn, "دليل القبول الوزاري 2026–2027", [r for p, P in ms for r in stage_rows_for(p, P)])
    # أقسام اكتشفها المجمِّع في الموقع الرسمي ولم ترد في الدليل الوزاري (بحاجة إلى تحقق)
    known = {n(d) for c in inst["colleges"] for d in (c["departments"] or [c["name"]])}
    for c in col_by.get(u.get("id"), []):
        for d in dep_by.get(c["id"], []):
            if n(d["name_ar"]) in known: continue
            known.add(n(d["name_ar"])); ms = [x for x in match(un, d["name_ar"]) if x[0]["id"] not in used]; [used.add(p["id"]) for p, _ in ms]
            emit(inst, c["name_ar"], d["name_ar"], "مكتشف من الموقع الرسمي للمؤسسة (بحاجة إلى تحقق)", [r for p, P in ms for r in stage_rows_for(p, P)])
    # برامج لها مفردات رسمية ولم تقابل أي قسم أعلاه
    for p, P in progs.get(un, []):
        if p["id"] in used: continue
        used.add(p["id"]); emit(inst, p["college"], p["department"], "وثيقة المفردات الرسمية", stage_rows_for(p, P))
    if not any(r["الاسم الرسمي"] == inst["name"] for r in out[-500:]):
        emit(inst, "", "", "لا يفصّل الدليل الوزاري كليات المؤسسة، ولم يكتشفها المجمِّع بعد", [])
dst = ROOT / "reports" / "NATIONAL_CURRICULUM_GAPS.csv"; dst.parent.mkdir(exist_ok=True)
with dst.open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=F); w.writeheader(); w.writerows(out)
# ملخص للتقرير
inst_with = {r["الاسم الرسمي"] for r in out if r["سجلات المفردات الموثقة"]}
summary = {"rows": len(out), "institutions_directory": len(D["universities"]), "institutions_collector": len(U), "institutions_with_syllabi": len(inst_with),
           "institutions_without_syllabi": len(D["universities"]) - len(inst_with), "collector_without_evidence": sum(1 for m in M.values() if m["coverage_class"] == "official_source_not_yet_resolved"),
           "collector_with_evidence_not_integrated": sorted(m["institution_name_ar"] for m in M.values() if m["coverage_class"] != "official_source_not_yet_resolved" and n(m["institution_name_ar"]) not in {n(x) for x in inst_with}),
           "directory_not_in_collector": sorted(i["name"] for i in D["universities"] if n(i["name"]) not in uni_by),
           "rows_from_directory": sum(1 for r in out if r["مصدر الكلية والقسم"].startswith("دليل")), "rows_discovered": sum(1 for r in out if r["مصدر الكلية والقسم"].startswith("مكتشف")),
           "rows_with_syllabi": sum(1 for r in out if r["سجلات المفردات الموثقة"]), "unmatched_programmes": [p["id"] for p in IDX["programmes"] if p["id"] not in used]}
(ROOT / "reports" / "gaps_summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf8")
print(json.dumps(summary, ensure_ascii=False, indent=1))

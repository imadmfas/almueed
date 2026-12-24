#!/usr/bin/env python3
"""يبني data/catalog.json: فهرس خفيف للشروح (العنوان، المجال، عناوين المحاضرات، عدد الأسئلة) للبحث والمكتبة ومركز الاختبارات،
فلا تُحمَّل ملفات الشروح كلها لعرض قائمة. يستدعيه مستورد المناهج تلقائيًّا."""
import json, pathlib, collections
S = json.loads(pathlib.Path("data/structure.json").read_text(encoding="utf8"))
GROUPS = [("common", "المواد المشتركة", "common"), ("eng", "الهندسة والحاسوب", "explained"), ("medeng", "الهندسة والأجهزة الطبية", "explainedMedical"),
          ("env", "البيئة والهندسة المدنية", "explainedEnv"), ("health", "التقنيات الطبية والصحية", "explainedMedLab"), ("agri", "العلوم الزراعية", "explainedAgri"), ("other", "الإدارة واللغة والإنسانيات", "explainedOther")]
of = {}
for gid, _, key in GROUPS:
    for c in S.get(key, []): of[c] = gid   # الأخص يغلب
PH = ("pharmacology", "industrial-pharmacy", "medical", "clinical", "anatomy", "general-physics")
used = collections.Counter()
for f in pathlib.Path("data/syllabi").glob("*.json"):
    if f.name in ("index.json", "stats.json", "queue.json"): continue
    for c in json.loads(f.read_text(encoding="utf8"))["courses"]:
        for l in c.get("lessons", []): used[l["id"]] += 1
out = []
for f in sorted(pathlib.Path("data/courses").glob("*.json")):
    C = json.loads(f.read_text(encoding="utf8")); i = C["id"]
    g = of.get(i) or ("health" if i.startswith(("pharmacology", "industrial-pharmacy", "medical-biology")) else "other" if i in ("media-discourse-language",) else "eng")
    out.append({"id": i, "t": C["title"], "i": C["icon"], "g": g, "L": [l["title"] for l in C["lectures"]],
                "n": len(C["quiz"]) + sum(len(l.get("questions") or []) for l in C["lectures"]), "u": used[i]})
pathlib.Path("data/catalog.json").write_text(json.dumps({"groups": [[a, b] for a, b, _ in GROUPS], "courses": out}, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(len(out), "شرحًا في الفهرس،", collections.Counter(x["g"] for x in out))

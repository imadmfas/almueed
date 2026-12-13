#!/usr/bin/env python3
"""يبني data/directory.json من نسخة نصية لدليل القبول المركزي.

الاستعمال: python3 tools/import_directory.py data/source/guide-2026-2027.txt data/source/private-universities.txt

صيغة الملف النصي، سطر لكل عنصر:
  U|اسم الجامعة|الموقع      جامعة حكومية اتحادية
  W|اسم الديوان|            كليات الوقف
  K|اسم الجامعة|            جامعة في إقليم كردستان
  P|اسم الجامعة|الموقع|المحافظة   جامعة أو كلية أهلية
  # سطر تعليق
  C|اسم الكلية|قسم1/قسم2/...|فرع الدراسة الإعدادية
الكلية التي تتكرر في الجامعة نفسها تُدمج أقسامها.
"""
import json, sys, pathlib, collections

srcs = [pathlib.Path(a) for a in sys.argv[1:]] or [pathlib.Path("data/source/guide-2026-2027.txt"), pathlib.Path("data/source/private-universities.txt")]
KIND = {"U": "حكومية", "W": "وقف", "K": "إقليم كردستان", "P": "أهلية"}
clean = lambda s: " ".join(s.split())

unis, cur = [], None
lines = [l for src in srcs for l in src.read_text(encoding="utf8").splitlines()]
for n, line in enumerate(lines, 1):
    if not line.strip() or line.startswith("#"):
        continue
    parts = line.split("|")
    tag = parts[0]
    if tag in KIND:
        cur = {"name": clean(parts[1]), "kind": KIND[tag], "site": clean(parts[2]) if len(parts) > 2 else "", "gov": clean(parts[3]) if len(parts) > 3 else "", "colleges": collections.OrderedDict()}
        unis.append(cur)
    elif tag == "C":
        assert cur, f"سطر {n}: كلية قبل جامعة"
        name = clean(parts[1])
        deps = [clean(d) for d in (parts[2] if len(parts) > 2 else "").split("/") if d.strip()]
        branch = clean(parts[3]) if len(parts) > 3 else ""
        col = cur["colleges"].setdefault(name, {"name": name, "departments": [], "branches": []})
        for d in deps:
            if d not in col["departments"]:
                col["departments"].append(d)
        for b in branch.split("/"):
            if b and b not in col["branches"]:
                col["branches"].append(b)
    else:
        raise SystemExit(f"سطر {n}: وسم غير معروف «{tag}»")

out = {
    "source": "دليل الطالب للقبول المركزي للعام الدراسي 2026-2027 — وزارة التعليم العالي والبحث العلمي",
    "sourceUrl": "https://dirasat.mohesr.gov.iq/assets/documents/Docs-2026/دليل_الطالب_للعام_الدراسي_2026-2027.pdf",
    "universities": [],
}
for i, u in enumerate(unis, 1):
    out["universities"].append({
        "id": f"u{i}", "name": u["name"], "kind": u["kind"], "site": u["site"], **({"gov": u["gov"]} if u["gov"] else {}),
        "colleges": [{"name": c["name"], "departments": c["departments"], "branches": c["branches"]} for c in u["colleges"].values()],
    })
p = pathlib.Path("data/directory.json")
p.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
nc = sum(len(u["colleges"]) for u in out["universities"])
nd = sum(max(1, len(c["departments"])) for u in out["universities"] for c in u["colleges"])
kinds = collections.Counter(u["kind"] for u in out["universities"])
print(f"{len(unis)} جهة ({dict(kinds)})، {nc} كلية ومعهد، {nd} قسمًا ودراسة ← {p}")

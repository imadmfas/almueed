#!/usr/bin/env python3
"""يحوّل جدول الجامعات العراقية (xlsx) إلى data/directory.json.
الاستعمال: python3 tools/import_directory.py data/source/iraqi_universities.xlsx"""
import json, sys, pathlib, collections
import openpyxl

src = sys.argv[1] if len(sys.argv) > 1 else "data/source/iraqi_universities.xlsx"
wb = openpyxl.load_workbook(src, read_only=True)
sheets = {ws.title: [r for r in ws.iter_rows(values_only=True)][1:] for ws in wb.worksheets}
names = list(sheets)
uni_rows, dept_rows, col_rows = sheets[names[0]], sheets[names[1]], sheets[names[2]]
doc_rows = sheets[names[3]] if len(names) > 3 else []

clean = lambda s: " ".join(str(s).split()) if s else ""
unis = collections.OrderedDict()
for r in uni_rows:
    if not r or not r[1]: continue
    unis[clean(r[1])] = {"name": clean(r[1]), "kind": "حكومية", "status": clean(r[3]), "page": r[2], "colleges": collections.OrderedDict()}

def uni(name):
    name = clean(name)
    if name not in unis:
        unis[name] = {"name": name, "kind": "وقف" if "الوقف" in name else "حكومية", "status": "مستخرج جزئياً", "page": None, "colleges": collections.OrderedDict()}
    return unis[name]

for r in col_rows:
    if r and r[0] and r[1]: uni(r[0])["colleges"].setdefault(clean(r[1]), [])
for r in dept_rows:
    if not r or not r[0] or not r[1]: continue
    deps = uni(r[0])["colleges"].setdefault(clean(r[1]), [])
    if r[2] and clean(r[2]) not in deps: deps.append(clean(r[2]))

out = {
    "source": "دليل الطالب للقبول المركزي للعام الدراسي 2026-2027 — وزارة التعليم العالي والبحث العلمي",
    "sourceUrl": "https://dirasat.mohesr.gov.iq/assets/documents/Docs-2026/دليل_الطالب_للعام_الدراسي_2026-2027.pdf",
    "notes": [clean(f"{a}: {b}") for a, b, *_ in doc_rows if a],
    "universities": [],
}
for i, u in enumerate(unis.values(), 1):
    out["universities"].append({
        "id": f"u{i}", "name": u["name"], "kind": u["kind"], "status": u["status"],
        "colleges": [{"name": c, "departments": d} for c, d in u["colleges"].items()],
    })
p = pathlib.Path("data/directory.json")
p.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
nc = sum(len(u["colleges"]) for u in out["universities"]); nd = sum(len(c["departments"]) for u in out["universities"] for c in u["colleges"])
print(f"{len(out['universities'])} جهة، {nc} كلية، {nd} قسمًا ← {p}")

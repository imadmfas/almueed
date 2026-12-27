#!/usr/bin/env python3
"""يبني data/plans.json: الخطط الدراسية الرسمية المنشورة لقسمي الذكاء الاصطناعي والأمن السيبراني، حتى حين لا تنشر الجامعة مفردات أسبوعية.
المدخل data/source/plans/*.json (منقولة من وثائق الجامعات). تُستبعد مقررات جرائم البعث من العرض."""
import json, pathlib, sys
R = pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0, str(R / "tools"))
from excluded import excluded
out = {}
for f in sorted((R / "data/source/plans").glob("*.json")):
    P = json.loads(f.read_text(encoding="utf8"))
    for p in P["plans"]:
        p["courses"] = [c for c in p["courses"] if not excluded(c[2])]
    out[P["dept"]] = {"checked": P["checked"], "plans": P["plans"], "none": P["none"]}
(R / "data/plans.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print({k: [(p["university"], len(p["courses"])) for p in v["plans"]] for k, v in out.items()})

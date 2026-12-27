import json, pathlib
OUT = pathlib.Path(__file__).resolve().parents[2] / "data" / "courses"

import re
SUB = {"Th": "ₜₕ", "N": "ₙ", "L": "ₗ", "max": "ₘₐₓ", "T": "ₜ", "s": "ₛ", "p": "ₚ", "x": "ₓ", "avg": "ₐᵥ₉", "m": "ₘ", "ph": "ₚₕ", "ref": "ref", "clk": "clk", "A": "A", "B": "B"}
# عبارة عددية فيها عملية أو إشارة سالبة: تُعزل حتى تُقرأ من اليسار إلى اليمين
NUM = re.compile(r"\d[^\u0600-\u06FF]*[×÷=+−*/√≈^<>≤≥][^\u0600-\u06FF]*\d|[−√]\s*\(?\d|\d[²³⁰¹⁴-⁹⁻]")
def _iso(m):
    t = m.group(0)
    if not (re.search(r"[A-Za-z]", t) or NUM.search(t)) or not re.search(r"[\u0600-\u06FF]", ORIG[0]):
        return t
    core = t.strip().lstrip(":.").strip().rstrip(":.").strip()
    while core.count("(") > core.count(")") and core.endswith(("(", " ")): core = core[:-1].rstrip()
    while core.count(")") > core.count("(") and core.startswith((")", " ")): core = core[1:].lstrip()
    if core.count("(") != core.count(")") or not re.search(r"[A-Za-z0-9]", core): return t
    if not core: return t
    i = t.index(core)
    return t[:i] + "\u2066" + core + "\u2069" + t[i + len(core):]
ORIG = [""]
def _t(s):
    s = re.sub(r"<sub>(.*?)</sub>", lambda m: SUB.get(m.group(1), m.group(1)), s)
    ORIG[0] = s
    return re.sub(r"[^\u0600-\u06FF،؛؟]+", _iso, s)
def Q(q, options, answer, why):
    return {"q": _t(q), "options": [_t(o) for o in options], "answer": answer, "why": _t(why)}

PROT = re.compile(r"^<(pre|span class='m'|div class='eq'|code)")
def iso_html(h):
    """يعزل المقاطع اللاتينية والرياضية داخل النص العربي حتى لا ينقلب ترتيبها، خارج الصيغ والشفرات."""
    out, depth, stack = [], 0, []
    for part in re.split(r"(<[^>]+>)", h):
        if part.startswith("<"):
            if part.startswith("</"):
                if stack:
                    if stack.pop(): depth -= 1
            elif not part.endswith("/>") and not re.match(r"<(br|img|hr|input)\b", part):
                prot = bool(PROT.match(part)) or depth > 0
                stack.append(bool(PROT.match(part)))
                if stack[-1]: depth += 1
            out.append(part)
        elif depth == 0 and part.strip():
            ORIG[0] = "ع"
            out.append(re.sub(r"[^\u0600-\u06FF،؛؟<>]+", _iso, part))
        else:
            out.append(part)
    return "".join(out)

def save(cid, title, icon, summary, lectures, quiz, terms=None):
    for l in lectures:
        parts = re.split(r"(<pre class='code'>.*?</pre>)", l["html"], flags=re.S)
        l["html"] = iso_html("".join(p if p.startswith("<pre") else " ".join(p.split()) for p in parts).strip())
    body = {"id": cid, "title": title, "icon": icon, "summary": summary, "kind": "syllabus",
            "lectures": lectures, "quiz": quiz, "terms": terms or []}
    (OUT / f"{cid}.json").write_text(json.dumps(body, ensure_ascii=False, indent=1), encoding="utf8")
    print(cid, len(lectures), "محاضرة،", sum(len(l.get("questions", [])) for l in lectures) + len(quiz), "سؤالًا")

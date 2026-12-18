"""يبني data/passages.json: فقرات الشروح منزوعة الوسوم مع سياقها، ليبحث فيها «اسأل المعيد» دون أي خدمة خارجية.
كل فقرة: [المعرف، رقم المحاضرة، النص، علامات]؛ العلامة e تعني أن الفقرة تتضمن معادلة أو صيغة.
المعادلات القصيرة لا تُحذف، بل تُضم إلى الفقرة التي تليها (أو التي قبلها) حتى يبقى القانون مع شرحه،
والعنوان الفرعي (h4) يُلحق بأول فقرة بعده لأنه كثيرًا ما يحمل اسم القانون أو المفهوم."""
import json, pathlib, re, html
out = []
def clean(s):
    t = html.unescape(re.sub(r"<[^>]+>", " ", s))
    return re.sub(r"\s+", " ", t.replace("\u2066", "").replace("\u2069", "")).strip()
for f in sorted(pathlib.Path("data/courses").glob("*.json")):
    C = json.loads(f.read_text(encoding="utf8"))
    for li, L in enumerate(C.get("lectures", [])):
        h = re.sub(r"<p class='refs'>.*?</p>", "", L.get("html", ""), flags=re.S)
        blocks = []
        for tag, body in re.findall(r"<(p|li|div class='(?:eq|ex)[^']*'|pre[^>]*|h[34])[^>]*>(.*?)</(?:p|li|div|pre|h[34])>", h, flags=re.S):
            t = clean(body)
            if not t: continue
            kind = "h" if tag.startswith("h") else "e" if "eq" in tag or "class='m'" in body else "t"
            blocks.append([kind, t])
        merged, head, pend = [], "", ""
        for kind, t in blocks:
            if kind == "h": head = t; continue
            if kind == "e" and len(t) < 60: pend = (pend + " " + t).strip(); continue
            text = " ".join(x for x in (head, pend, t) if x)
            merged.append([text, "e" if pend or kind == "e" else ""]); head = pend = ""
        if pend or head:
            if merged: merged[-1][0] += " " + " ".join(x for x in (head, pend) if x); merged[-1][1] = merged[-1][1] or ("e" if pend else "")
            else: merged.append([" ".join(x for x in (head, pend) if x), "e" if pend else ""])
        for text, fl in merged:
            if len(text) >= 12:
                out.append([C["id"], li, text[:800], fl])
meta = {f.stem: json.loads(f.read_text(encoding="utf8"))["title"] for f in pathlib.Path("data/courses").glob("*.json")}
lect = {f.stem: [l["title"] for l in json.loads(f.read_text(encoding="utf8"))["lectures"]] for f in pathlib.Path("data/courses").glob("*.json")}
pathlib.Path("data/passages.json").write_text(json.dumps({"v": 2, "courses": meta, "lectures": lect, "p": out}, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(f"{len(out)} فقرة في data/passages.json")

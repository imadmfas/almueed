"""يبني data/passages.json: فقرات الشروح منزوعة الوسوم، ليبحث فيها «اسأل المعيد» دون أي خدمة خارجية."""
import json, pathlib, re, html
out = []
for f in sorted(pathlib.Path("data/courses").glob("*.json")):
    C = json.loads(f.read_text(encoding="utf8"))
    for li, L in enumerate(C.get("lectures", [])):
        h = re.sub(r"<p class='refs'>.*?</p>", "", L.get("html", ""), flags=re.S)
        for blk in re.findall(r"<(p|li|div class='(?:eq|ex)[^']*'|pre[^>]*|h[34])[^>]*>(.*?)</(?:p|li|div|pre|h[34])>", h, flags=re.S):
            t = html.unescape(re.sub(r"<[^>]+>", " ", blk[1]))
            t = re.sub(r"\s+", " ", t).strip()
            if len(t) >= 25:
                out.append([C["id"], li, t[:700]])
meta = {f.stem: json.loads(f.read_text(encoding="utf8"))["title"] for f in pathlib.Path("data/courses").glob("*.json")}
lect = {f.stem: [l["title"] for l in json.loads(f.read_text(encoding="utf8"))["lectures"]] for f in pathlib.Path("data/courses").glob("*.json")}
pathlib.Path("data/passages.json").write_text(json.dumps({"courses": meta, "lectures": lect, "p": out}, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print(f"{len(out)} فقرة في data/passages.json")

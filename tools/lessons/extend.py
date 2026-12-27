"""توسيع شرح قائم دون تغيير أرقام محاضراته ولا أسئلته: تُضاف المحاضرات الجديدة في الآخر، ويُلحق التفصيل بالمحاضرة القائمة.
آمن عند إعادة التشغيل: المحاضرة ذات العنوان نفسه تُستبدل، والتفصيل السابق يُزال قبل إضافته."""
import json, re
from common import OUT, iso_html
MARK = '<hr class="more">'
def _clean(h):
    parts = re.split(r"(<pre class='code'>.*?</pre>)", h, flags=re.S)
    return iso_html("".join(p if p.startswith("<pre") else " ".join(p.split()) for p in parts).strip())
def extend(cid, new=(), deepen=None, summary=None):
    f = OUT / f"{cid}.json"; C = json.loads(f.read_text(encoding="utf8")); base = len(C["lectures"])
    for i, d in (deepen or {}).items():
        l = C["lectures"][i]; l["html"] = l["html"].split(MARK)[0] + MARK + _clean(d["html"]); bare = lambda s: re.sub("[\u2066-\u2069]", "", s); mine = {bare(q["q"]) for q in d.get("questions", [])}
        l["questions"] = [q for q in l.get("questions") or [] if bare(q["q"]) not in mine] + d.get("questions", [])
    at = {l["title"]: i for i, l in enumerate(C["lectures"])}
    for l in new:
        l = {**l, "html": _clean(l["html"])}
        if l["title"] in at: C["lectures"][at[l["title"]]] = l
        else: C["lectures"].append(l)
    if summary: C["summary"] = summary
    f.write_text(json.dumps(C, ensure_ascii=False, indent=1), encoding="utf8")
    print(cid, base, "←", len(C["lectures"]), "محاضرة")

#!/usr/bin/env python3
"""يبني بنك أسئلة الاختبارات الوطنية للمعيد.

المدخلات (كلها في data/source/national/):
  batches/*.json   دفعات الأسئلة الواردة بالمخطط schema 1.0 (تُضاف دفعات جديدة ولا تُعدَّل القديمة)
  review.json      قرارات المراجعة العلمية الأولية: الاستبعاد والتصحيح والعائلات والمحاور الفرعية
  approvals.json   قرارات المراجع الأكاديمي المختص (اعتماد أو رفض) — المصدر الوحيد لحالة «معتمد»
  exams.json       إعدادات الامتحان من الصفحات الرسمية
  permissions.json حالة إذن إعادة النشر لكل مصدر
ويُضاف إليها أسئلة التدريب القديمة في data/national.json حتى لا تضيع.

المخرجات: data/national/index.json وdata/national/bank-<المادة>.json
ويفشل البناء إن وجد مفتاحًا خارج الخيارات أو خيارات مكررة أو سؤالًا بلا تفسير أو خطأً في المسائل المحسوبة.
"""
import json, pathlib, re, hashlib, sys, unicodedata, collections, datetime

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "data" / "source" / "national"
OUT = ROOT / "data" / "national"
J = lambda p, d=None: json.loads(p.read_text(encoding="utf8")) if p.exists() else d

REV = J(SRC / "review.json")
APP = J(SRC / "approvals.json", {"approved": {}, "rejected": {}})
EXAMS = J(SRC / "exams.json")
PERM = J(SRC / "permissions.json", {"sources": {}})
SUBJ = {"arabic": "اللغة العربية", "english": "اللغة الإنكليزية", "computer": "الحاسوب"}
ORIGIN = {  # الفئات الثلاث المعروضة للطالب
    "public_sample": "published", "public_sample_adapted_options": "published",
    "original_practice": "authored", "almueed_practice": "authored", "ministry_verified": "ministry",
}
errors, notes = [], []

def idnum(qid):
    m = re.search(r"(\d+)$", qid); return int(m.group(1)) if m else -1

def in_range(qid, a, b):
    pre = qid.rsplit("-", 1)[0]
    return pre == a.rsplit("-", 1)[0] and idnum(a) <= idnum(qid) <= idnum(b)

def normtxt(s):
    s = unicodedata.normalize("NFKC", s).lower()
    s = re.sub(r"[\u064B-\u0652\u0640«»\"'“”.,،؟?!:;()\[\]_\-–—]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

# ---------- 1) تجميع الأسئلة ----------
qs, sources = [], {}
for f in sorted((SRC / "batches").glob("*.json")):
    B = J(f)
    for s in B.get("sources", []):
        sources[s["id"]] = s
    for q in B["questions"]:
        q = dict(q); q["_batch"] = f.name; qs.append(q)

# أسئلة التدريب السابقة في المعيد (data/national.json) تُضم إلى البنك بالمخطط نفسه
LEG_TOPIC = {
    "computer": ["Word 2016", "Word 2016", "Word 2016", "Computer fundamentals and Windows", "Computer fundamentals and Windows", "Computer fundamentals and Windows",
                 "Computer fundamentals and Windows", "Excel 2016", "Excel 2016", "PowerPoint 2016", "PowerPoint 2016", "Computer fundamentals and Windows",
                 "Computer fundamentals and Windows", "Internet email security and AI", "Internet email security and AI", "Internet email security and AI",
                 "Computer fundamentals and Windows", "Computer fundamentals and Windows"],
    "arabic": ["النحو", "النحو", "النحو", "النحو", "النحو", "النحو", "الإملاء والأخطاء اللغوية", "الإملاء والأخطاء اللغوية", "النحو", "النحو",
               "الإملاء والأخطاء اللغوية", "الإملاء والأخطاء اللغوية", "النحو", "الإملاء والأخطاء اللغوية"],
    "english": ["Grammar"] * 9 + ["Reading comprehension"] * 4,
}
NAT = J(ROOT / "data" / "national.json")
for t in NAT["tracks"]:
    passage = None
    for i, q in enumerate(t["quiz"]):
        passage = q.get("passage") or (passage if LEG_TOPIC[t["id"]][i] == "Reading comprehension" else None)
        L = "ABCD"
        qs.append({"id": f"LEG-{t['id']}-{i+1:02d}", "subject": t["id"], "topic": LEG_TOPIC[t["id"]][i], "language": "en" if t["id"] == "english" else "ar",
                   "type": "mcq", "question": q["q"], "options": [{"id": L[j], "text": o} for j, o in enumerate(q["options"])],
                   "correct_option_id": L[q["answer"]], "explanation_ar": q["why"], "origin": "almueed_practice", "source_ids": [],
                   "passage": passage, "_batch": "data/national.json"})

# ---------- 2) تطبيق قرارات المراجعة ----------
fam_of = lambda qid: next((k for k, v in REV["families"].items() if k != "_" and in_range(qid, v[0], v[1])), None)
def subtopic(q):
    for a, b, name in REV["subtopics"].get(q["subject"], []):
        if in_range(q["id"], a, b): return name
    return None

for q in qs:
    fx = REV["fix"].get(q["id"], {})
    if "topic" in fx: q["topic"] = fx["topic"]
    if "why" in fx: q["explanation_ar"] = fx["why"]
    for oid, txt in fx.get("options", {}).items():
        next(o for o in q["options"] if o["id"] == oid)["text"] = txt

# ---------- 3) تحقق آلي من المفاتيح والصياغة ----------
IRR = {"go": ("went", "gone"), "see": ("saw", "seen"), "take": ("took", "taken"), "write": ("wrote", "written"), "eat": ("ate", "eaten"),
       "drink": ("drank", "drunk"), "speak": ("spoke", "spoken"), "break": ("broke", "broken"), "choose": ("chose", "chosen"), "drive": ("drove", "driven"),
       "give": ("gave", "given"), "swim": ("swam", "swum"), "sing": ("sang", "sung"), "begin": ("began", "begun"), "fall": ("fell", "fallen"),
       "fly": ("flew", "flown"), "know": ("knew", "known"), "grow": ("grew", "grown"), "throw": ("threw", "thrown"), "wear": ("wore", "worn")}
HOLLOW = {"باع": ("بائع", "مبيع"), "قال": ("قائل", "مقول")}
HAMZ = {"قرأ": ("قارئ", "مقروء")}  # مهموز اللام: تتغير صورة الهمزة بحسب حركة ما قبلها

def ans_text(q):
    return next(o["text"] for o in q["options"] if o["id"] == q["correct_option_id"])

def auto_check(q):
    """يعيد (نتيجة الفحص، تفسيرًا محسّنًا أو None)."""
    t, a = q["question"], ans_text(q)
    m = re.match(r"Cells A1, A2 and A3 contain (\d+), (\d+) and (\d+)\. What is the result of =(SUM|MAX|MIN)\(A1:A3\)\?", t)
    if m:
        v = list(map(int, m.group(1, 2, 3))); f = m.group(4)
        exp = {"SUM": sum(v), "MAX": max(v), "MIN": min(v)}[f]
        ok = int(a) == exp
        how = {"SUM": f"{v[0]} + {v[1]} + {v[2]} = {exp}", "MAX": f"أكبر القيم {v[0]} و{v[1]} و{v[2]} هي {exp}", "MIN": f"أصغر القيم {v[0]} و{v[1]} و{v[2]} هي {exp}"}[f]
        return ok, f"الدالة {f} على المدى A1:A3: {how}."
    m = re.match(r"If B2 contains (\d+), what does =IF\(B2>=7,100,0\) return\?", t)
    if m:
        b = int(m.group(1)); exp = 100 if b >= 7 else 0
        why = f"قيمة B2 هي {b}، " + ("وهي أكبر من 7 أو تساويها فالشرط متحقق، فتعيد الدالة القيمة الأولى 100." if b >= 7 else "وهي أصغر من 7 فالشرط غير متحقق، فتعيد الدالة القيمة الثانية 0.")
        return int(a) == exp, why
    m = re.match(r"Choose the (simple past form|past participle) of '(\w+)'\.", t)
    if m:
        v = m.group(2); p2, p3 = IRR[v]; exp = p2 if m.group(1).startswith("simple") else p3
        return a == exp, f"تصاريف الفعل: {v} ← {p2} ← {p3}؛ " + ("التصريف الثاني للماضي البسيط." if exp == p2 else "التصريف الثالث (اسم المفعول) يُستعمل مع have والمبني للمجهول.")
    m = re.match(r"ما اسم (الفاعل|المفعول) من الفعل «(.+)»؟", t)
    if m:
        root = m.group(2)
        if root in HOLLOW:
            exp = HOLLOW[root][0 if m.group(1) == "الفاعل" else 1]
            why = (f"الفعل «{root}» أجوف، فتُقلب عينه همزة في اسم الفاعل: «{exp}»." if m.group(1) == "الفاعل"
                   else f"الفعل «{root}» أجوف، فيُحذف حرف من صيغة مفعول في اسم المفعول: «{exp}».")
        elif root in HAMZ:
            exp = HAMZ[root][0 if m.group(1) == "الفاعل" else 1]
            why = f"الفعل «{root}» مهموز اللام، واسم {m.group(1)} منه «{exp}» على وزن «{'فاعل' if m.group(1) == 'الفاعل' else 'مفعول'}»، وتُكتب الهمزة على ما يناسب حركة ما قبلها."
        else:
            r = list(root)
            exp = (r[0] + "ا" + r[1] + r[2]) if m.group(1) == "الفاعل" else ("م" + r[0] + r[1] + "و" + r[2])
            why = (f"اسم الفاعل من الثلاثي على وزن «فاعل»: {root} ← {exp}، ويدل على من قام بالفعل." if m.group(1) == "الفاعل"
                   else f"اسم المفعول من الثلاثي على وزن «مفعول»: {root} ← {exp}، ويدل على من وقع عليه الفعل.")
        return a == exp, why
    return None, None

def passage_why(q):
    """تفسير سؤال القطعة: الجملة الأقرب إلى الإجابة الصحيحة من القطعة نفسها."""
    if not q.get("passage") or q["topic"] != "Reading comprehension": return None
    sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", q["passage"]) if s.strip()]
    words = lambda s: {w for w in re.findall(r"[a-z]+", s.lower()) if len(w) > 2}
    target = words(ans_text(q)) | words(q["question"])
    best = max(sents, key=lambda s: len(words(s) & target))
    return f"الدليل من القطعة: «{best}»"

out, seen_q = [], {}
stat = collections.Counter()
for q in qs:
    qid = q["id"]; why = (q.get("explanation_ar") or "").strip()
    ids = [o["id"] for o in q["options"]]; texts = [unicodedata.normalize("NFC", o["text"]).strip() for o in q["options"]]
    if q["correct_option_id"] not in ids: errors.append(f"{qid}: المفتاح خارج الخيارات")
    if len(set(texts)) != len(texts): errors.append(f"{qid}: خيارات مكررة")
    if len(ids) < 3: errors.append(f"{qid}: خيارات أقل من ثلاثة")
    if not why: errors.append(f"{qid}: بلا تفسير")
    ok, better = auto_check(q)
    if ok is False: errors.append(f"{qid}: المفتاح يخالف الحساب الآلي")
    if ok: stat["auto_verified"] += 1
    pw = passage_why(q)
    if better: why = better
    elif pw and 'مستندة إلى مضمون القطعة' in why: why = pw
    # التكرار الحرفي: نص السؤال والقطعة والإجابة الصحيحة متطابقة بعد التطبيع
    key = normtxt((q.get("passage") or "") + "|" + q["question"] + "|" + ans_text(q))
    status = "excluded" if qid in REV["exclude"] else None
    if not status and key in seen_q and not q["question"].startswith(("الصواب", "Choose the correct")):
        REV["exclude"][qid] = f"مكرر حرفيًّا مع {seen_q[key]}"; status = "excluded"
    seen_q.setdefault(key, qid)
    if qid in APP.get("rejected", {}): status = "rejected"
    elif qid in APP.get("approved", {}): status = "approved"
    elif not status: status = "checked"
    stat[status] += 1
    if status in ("excluded", "rejected"): continue
    out.append({
        "id": qid, "s": q["subject"], "t": q["topic"], "st": subtopic(q), "lang": q.get("language", "ar"),
        "q": q["question"], "o": [[o["id"], o["text"]] for o in q["options"]], "a": q["correct_option_id"],
        "why": why, "org": ORIGIN.get(q["origin"], "authored"), "raw": q["origin"], "src": q.get("source_ids", []),
        "rev": status, "fam": fam_of(qid), "p": hashlib.sha1(q["passage"].encode()).hexdigest()[:8] if q.get("passage") else None,
        "_ptxt": q.get("passage"),
    })

if errors:
    print("\n".join(errors)); sys.exit("فشل البناء: صحح الأخطاء أعلاه.")

# ---------- 4) الكتابة ----------
OUT.mkdir(parents=True, exist_ok=True)
index = {"generated": datetime.date.today().isoformat(), "checked": EXAMS["checked"], "fees_note": EXAMS["fees_note"],
         "weights_note": EXAMS["weights_note"], "pages": EXAMS["pages"], "subjects": {}, "review": {
             "checked": stat["checked"], "approved": stat["approved"], "excluded": stat["excluded"], "rejected": stat["rejected"],
             "auto_verified": stat["auto_verified"], "exclusions": REV["exclude"]}}
for s, title in SUBJ.items():
    mine = [x for x in out if x["s"] == s]
    passages = {x["p"]: x.pop("_ptxt") for x in mine if x["p"]}
    for x in mine: x.pop("_ptxt", None)
    E = EXAMS["subjects"][s]
    topics = collections.Counter(x["t"] for x in mine)
    axes = [{"name": a["name"], "topics": a["topics"], "count": sum(topics[t] for t in a["topics"])} for a in E["axes"]]
    missing = set(topics) - {t for a in E["axes"] for t in a["topics"]}
    if missing: sys.exit(f"{s}: محاور غير مربوطة بمحاور الامتحان الرسمية: {missing}")
    body = {"subject": s, "title": title, "questions": mine, "passages": passages}
    (OUT / f"bank-{s}.json").write_text(json.dumps(body, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    index["subjects"][s] = {
        "title": title, "code": E["code"], "total": len(mine), "minutes": E["minutes"], "questions": E["questions"],
        "questions_note": E.get("questions_note"), "sources": E["sources"], "axes": axes, "topics": dict(topics),
        "origins": dict(collections.Counter(x["org"] for x in mine)), "pass": E["pass"], "pass_sources": E["pass_sources"],
    }
# سجل المصادر مع حالة إذن إعادة النشر
index["sources"] = [{**{k: sources[i][k] for k in ("id", "type", "title", "url")}, "use": sources[i].get("note", ""),
                     **PERM["sources"].get(i, {"permission": "unknown"})} for i in sources]
index["permission_note"] = PERM.get("_", "")
(OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf8")

# عدد أسئلة كل مادة يُكتب في data/national.json لتعرضه بطاقات المنصة الأخرى
for t in NAT["tracks"]:
    t["count"] = index["subjects"][t["id"]]["total"]
(ROOT / "data" / "national.json").write_text(json.dumps(NAT, ensure_ascii=False, indent=1), encoding="utf8")
print(json.dumps({"published": len(out), **{k: v for k, v in stat.items()}, "by_subject": {s: index["subjects"][s]["total"] for s in SUBJ}}, ensure_ascii=False))

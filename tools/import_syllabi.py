#!/usr/bin/env python3
"""يستورد المفردات الأسبوعية المعتمدة من «السجل الوطني للمناهج» (INCR) إلى data/syllabi/.

الاستعمال:
  python3 tools/import_syllabi.py D:/iraq_curriculum/exports/national/iraq_weekly_topics.xlsx

يأخذ الصفوف المعتمدة (approved) فقط من الورقة الأولى، ويجمعها:
برنامج (جامعة + كلية + قسم + عام دراسي) ← مقررات ← أسابيع.
الأسماء الإنكليزية للكليات والأقسام تُطابق بأسماء دليل الوزارة عبر MAP أدناه.
"""
import json, sys, re, pathlib, hashlib, collections
import openpyxl
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from course_names_ar import ar_name
from text_fix import fix as fix_text

# مطابقة أسماء INCR غير العربية أو المختلفة بأسماء دليل القبول المركزي
MAP = {
    "Technical Engineering College for Computer and AI / Mosul": "الكلية التقنية الهندسية للحاسوب والذكاء الاصطناعي / الموصل",
    "Cloud Computing and Internet of Things Techniques Engineering Department": "هندسة تقنيات الحوسبة السحابية وإنترنت الأشياء",
    "Agriculture & Marshlands": "كلية الزراعة والأهوار",
    "Field Crops": "المحاصيل الحقلية",
}
src = sys.argv[1] if len(sys.argv) > 1 else "iraq_weekly_topics.xlsx"
wb = openpyxl.load_workbook(src, read_only=True)
rows = list(wb.worksheets[0].iter_rows(values_only=True))
H = {k: i for i, k in enumerate(rows[0])}
g = lambda r, k: r[H[k]] if k in H else None
clean = lambda s: " ".join(str(s).split()) if s not in (None, "") else ""
dept_name = lambda s: re.sub(r"^قسم\s+", "", MAP.get(clean(s), clean(s)))

progs = collections.OrderedDict()
for r in rows[1:]:
    if g(r, "verification_status") != "approved":
        continue
    uni, col, dep, year = clean(g(r, "university_name_ar")), MAP.get(clean(g(r, "college_name_ar")), clean(g(r, "college_name_ar"))), dept_name(g(r, "department_name_ar")), clean(g(r, "academic_year"))
    pid = hashlib.sha1(f"{uni}|{col}|{dep}|{year}".encode()).hexdigest()[:10]
    p = progs.setdefault(pid, {"id": pid, "university": uni, "college": col, "department": dep, "year": year, "courses": collections.OrderedDict()})
    oid = g(r, "offering_id")
    c = p["courses"].setdefault(oid, {
        "name": ar_name(clean(g(r, "course_name_ar")) or clean(g(r, "course_name_en"))),
        "nameEn": "" if clean(g(r, "course_name_ar")) else clean(g(r, "course_name_en")),
        "code": clean(g(r, "course_code")), "stage": clean(g(r, "academic_stage")), "semester": clean(g(r, "semester")),
        "system": clean(g(r, "academic_system")), "oid": str(oid), "period": clean(g(r, "period_label")) if "period_label" in H else "", "source": clean(g(r, "source_url")), "page": clean(g(r, "source_page")),
        "weeks": []})
    topic = fix_text(clean(g(r, "topic_normalized")) or clean(g(r, "topic_raw")))
    if not topic:
        continue
    wk, we = clean(g(r, "week_number")), clean(g(r, "week_end"))
    c["weeks"].append({"w": wk + (f"–{we}" if we and we != wk else ""), "t": topic, "k": clean(g(r, "teaching_track")) or clean(g(r, "content_type"))})

STOP = set("""the and of to in for with on a an its it by as at from using use their there this that be is are or into vs via lab introduction basic basics review exam final midterm week part concepts concept applications application examples example problems solved its types type definition""".split())
STOP_AR = set("في من على إلى عن مع ثم أو و ال هذه هذا التي الذي بين عند كل حالات تطبيقية تطبيقات تمارين عرض حول".split())
_LCACHE = {}
def lecture_tokens(cid):
    if cid not in _LCACHE:
        d = json.loads(pathlib.Path(f"data/courses/{cid}.json").read_text(encoding="utf8"))
        out = []
        for l in d["lectures"]:
            txt = re.sub(r"<[^>]+>", " ", l["title"] + " " + l["title"] + " " + l["html"]).lower()
            out.append(set(tokens(txt)))
        _LCACHE[cid] = out
    return _LCACHE[cid]
def tokens(t):
    t = t.lower()
    en = [w.rstrip("s") for w in re.findall(r"[a-z][a-z\-]{2,}", t) if w not in STOP]
    ar = [re.sub(r"^(وال|بال|فال|كال|لل|ال|و)", "", w) for w in re.findall(r"[\u0621-\u064A]{3,}", t) if w not in STOP_AR]
    return [w for w in en + ar if len(w) >= 3]
KEYS = json.loads(pathlib.Path("data/source/lecture-keys.json").read_text(encoding="utf8"))
def match_topics(weeks, lesson_ids):
    """يطابق كل مفردة رسمية بمحاضرة من شرح المعيد عبر كلمات مفتاحية مكتوبة يدويًّا لكل محاضرة."""
    for w in weeks:
        t = w["t"].lower()
        best = (0, None)
        for cid in lesson_ids:
            for i, keys in enumerate(KEYS.get(cid, [])):
                sc = sum(len(k) for k in keys if k.lower() in t)
                if sc > best[0]:
                    best = (sc, [cid, i])
        if best[1]:
            w["L"] = best[1]

def wkey(x):
    m = re.match(r"\d+", x["w"] or "")
    return int(m.group()) if m else 999

LINKS = {}
lp = pathlib.Path("data/source/lesson-links.json")
if lp.exists():
    for e in json.loads(lp.read_text(encoding="utf8"))["links"]:
        for m in e["match"]:
            LINKS.setdefault(tuple(m), []).append(e["course"])
out_dir = pathlib.Path("data/syllabi"); out_dir.mkdir(parents=True, exist_ok=True)
for f in out_dir.glob("*.json"):
    f.unlink()
index = []
for p in progs.values():
    courses = []
    for c in p["courses"].values():
        seen, weeks = set(), []
        for w in sorted(c["weeks"], key=wkey):
            k = (w["w"], w["t"], w["k"])
            if k not in seen:
                seen.add(k); weeks.append(w)
        c["weeks"] = weeks
        for w in weeks:
            w["id"] = hashlib.sha1(f'{c["oid"]}|{w["w"]}|{w["k"]}|{w["t"]}'.encode()).hexdigest()[:12]
        lk = LINKS.get((p["university"], p["department"], c["name"]))
        if lk:
            c["lessons"] = [{"id": i, "title": json.loads(pathlib.Path(f"data/courses/{i}.json").read_text(encoding="utf8"))["title"]} for i in lk]
            match_topics(weeks, lk)
        courses.append(c)
    courses.sort(key=lambda c: (int(c["stage"]) if c["stage"].isdigit() else 9, int(c["semester"]) if c["semester"].isdigit() else 9, c["name"]))
    body = {k: p[k] for k in ("id", "university", "college", "department", "year")} | {"courses": courses}
    (out_dir / f"{p['id']}.json").write_text(json.dumps(body, ensure_ascii=False, indent=0), encoding="utf8")
    index.append({k: p[k] for k in ("id", "university", "college", "department", "year")} | {"courses": len(courses), "weeks": sum(len(c["weeks"]) for c in courses), "lessons": sum(1 for c in courses if c.get("lessons")),
       "explained": sum(1 for c in courses for w in c["weeks"] if w.get("L")), "slots": len({(c["oid"], w["w"]) for c in courses for w in c["weeks"]}),
       "systems": sorted({c["system"] for c in courses if c["system"]}),
       "periods": [{"stage": st, "semester": se, "courses": n} for (st, se), n in sorted(collections.Counter((c["stage"], c["semester"]) for c in courses).items())]})
index.sort(key=lambda x: (x["department"], x["university"], x["year"]), reverse=False)
(out_dir / "index.json").write_text(json.dumps({"source": "السجل الوطني للمناهج الجامعية العراقية (INCR) — الصفوف المعتمدة فقط", "programmes": index}, ensure_ascii=False, indent=1), encoding="utf8")
print(f"{sum(x['lessons'] for x in index)} مقررًا مربوطًا بشرح، {len(index)} برنامجًا، {len({x['university'] for x in index})} جامعات، {sum(x['courses'] for x in index)} مقررًا، {sum(x['weeks'] for x in index)} سجل محتوى، {sum(x['slots'] for x in index)} أسبوعًا تدريسيًّا مميزًا، {sum(x['explained'] for x in index)} سجلًّا له شرح ← {out_dir}")
import subprocess, sys as _s; subprocess.run([_s.executable, "tools/build_passages.py"], check=True); subprocess.run([_s.executable, "tools/audit_content.py"], check=True)

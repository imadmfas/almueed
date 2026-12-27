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
from excluded import excluded
from manual_rows import manual_rows

# مطابقة أسماء INCR غير العربية أو المختلفة بأسماء دليل القبول المركزي
MAP = {
    "Technical Engineering College for Computer and AI / Mosul": "الكلية التقنية الهندسية للحاسوب والذكاء الاصطناعي / الموصل",
    "Cloud Computing and Internet of Things Techniques Engineering Department": "هندسة تقنيات الحوسبة السحابية وإنترنت الأشياء",
    "Agriculture & Marshlands": "كلية الزراعة والأهوار",
    "Field Crops": "المحاصيل الحقلية",
    # لا يذكر دليل القبول أقسام كلية الرافدين الجامعة؛ هذه ترجمة عرض حتى يرد الاسم الرسمي
    "College of Engineering and Engineering Techniques": "كلية الهندسة والتقنيات الهندسية",
    "Mechanical Power Techniques Engineering": "هندسة تقنيات ميكانيك القوى",
    # كلية الحدباء الجامعة: وثائقها بالإنكليزية؛ ترجمة عرض للكليات والأقسام
    "College of Administration and Economics": "كلية الإدارة والاقتصاد",
    "College of Health and Medical Techniques": "كلية التقنيات الصحية والطبية",
    "College of Engineering": "كلية الهندسة",
    "College of Computer Science": "كلية علوم الحاسوب",
    "College of Technical Engineering": "كلية الهندسة التقنية",
    "College of Arts": "كلية الآداب",
    "College of Law": "كلية القانون",
    "College of Nursing": "كلية التمريض",
    "Department of Accounting": "المحاسبة",
    "Department of Anesthesia Techniques": "تقنيات التخدير",
    "Department of Architectural Engineering": "الهندسة المعمارية",
    "Department of Business Administration": "إدارة الأعمال",
    "Department of Civil engineering": "الهندسة المدنية",
    "Department of Computer Science": "علوم الحاسوب",
    "Department of Computer Technology Engineering - Electronics": "هندسة تقنيات الحاسوب - الإلكترونيات",
    "Department of English": "اللغة الإنكليزية",
    "Department of Financial and Banking Sciences": "العلوم المالية والمصرفية",
    "Department of Law": "القانون",
    "Department of Medical Equipment Technology Engineering": "هندسة تقنيات الأجهزة الطبية",
    "Department of Nursing": "التمريض",
    "Department of Artificial Kidney Techniques": "تقنيات الكلية الصناعية",
    "Department of Medical Laboratory Techniques": "تقنيات المختبرات الطبية",
    "Department of Computer Technology Engineering - Networks": "هندسة تقنيات الحاسوب - الشبكات",
    "College of Dentistry": "كلية طب الأسنان",
    "Department of Dentistry": "طب الأسنان",
    "Department Cosmetic Techniques and Laser": "تقنيات التجميل والليزر",
    "College of Pharmacy": "كلية الصيدلة",
    "Department of Pharmacy": "الصيدلة",
}
import argparse, gzip
_ap = argparse.ArgumentParser()
_ap.add_argument("src", nargs="?", default="sync/current/snapshot.json.gz", help="لقطة json.gz أو ملف iraq_weekly_topics.xlsx")
_ap.add_argument("--out", default="data/syllabi")
_ap.add_argument("--no-post", action="store_true", help="لا تُعِد بناء الفقرات وتقرير الجودة")
ARGS = _ap.parse_args()
src = ARGS.src
if src.endswith(".json.gz"):
    ROWS = json.loads(gzip.decompress(pathlib.Path(src).read_bytes()))["rows"]
else:
    _wb = openpyxl.load_workbook(src, read_only=True)
    _it = _wb.worksheets[0].iter_rows(values_only=True); _h = next(_it)
    ROWS = [dict(zip(_h, r)) for r in _it]
H = {k: 1 for r in ROWS[:1] for k in r}
ROWS = ROWS + manual_rows()   # وثائق رسمية جُمعت خارج المجمِّع
g = lambda r, k: r.get(k)
clean = lambda s: " ".join(str(s).split()) if s not in (None, "") else ""
# اسم المقرر: التعريب أولًا، ثم إصلاح ما أفسده استخراج PDF (الاسم ليس معرّفًا؛ المعرّف oid)
def course_name(n):
    a = ar_name(n)
    if a != n: return a
    return ar_name(fix_text(re.sub(r"([\u0600-\u06ff])(I{1,3}|IV|V)$", r"\1 \2", n)))
dept_name = lambda s: re.sub(r"^قسم\s+", "", MAP.get(clean(s), clean(s)))

progs = collections.OrderedDict()
for r in ROWS:
    if g(r, "verification_status") != "approved":
        continue
    uni, col, dep, year = clean(g(r, "university_name_ar")), MAP.get(clean(g(r, "college_name_ar")), clean(g(r, "college_name_ar"))), dept_name(g(r, "department_name_ar")), clean(g(r, "academic_year"))
    legacy_pid = hashlib.sha1(f"{uni}|{col}|{dep}|{year}".encode()).hexdigest()[:10]
    # معرّف البرنامج الثابت: من معرّفات المجمِّع، فلا يتغير بتصحيح الأسماء. والقديم يبقى اسمًا بديلًا.
    pid = hashlib.sha1(f'{g(r, "institution_id")}|{g(r, "department_id")}|{year}'.encode()).hexdigest()[:10] if g(r, "institution_id") else legacy_pid
    p = progs.setdefault(pid, {"id": pid, "alias": set(), "university": uni, "college": col, "department": dep, "year": year, "courses": collections.OrderedDict()})
    if legacy_pid != pid: p["alias"].add(legacy_pid)
    oid = g(r, "offering_id")
    c = p["courses"].setdefault(oid, {
        "name": course_name(clean(g(r, "course_name_ar")) or clean(g(r, "course_name_en"))),
        "nameEn": "" if clean(g(r, "course_name_ar")) and not r.get("manual") else clean(g(r, "course_name_en")),
        "code": clean(g(r, "course_code")), "stage": clean(g(r, "academic_stage")), "semester": clean(g(r, "semester")),
        "system": clean(g(r, "academic_system")), "oid": str(oid), "period": clean(g(r, "period_label")) if "period_label" in H else "", "source": clean(g(r, "source_url")), "page": clean(g(r, "source_page")),
        "weeks": []})
    topic = clean(g(r, "topic_raw")) if r.get("manual") else fix_text(clean(g(r, "topic_normalized")) or clean(g(r, "topic_raw")))
    if not topic:
        continue
    wk, we = clean(g(r, "week_number")), clean(g(r, "week_end"))
    c["weeks"].append({"w": wk + (f"–{we}" if we and we != wk else ""), "t": topic, "k": clean(g(r, "teaching_track")) or clean(g(r, "content_type")), "u": clean(g(r, "weekly_topic_id"))})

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
# شروح اللغة العامة تتكرر فيها مصطلحات النحو في كل محاضرة، فلا تصلح للمطابقة الاحتياطية
NO_FALLBACK = {"arabic", "english", "nahw-taysir"}
KEYS = json.loads(pathlib.Path("data/source/lecture-keys.json").read_text(encoding="utf8"))
_rp = pathlib.Path("data/source/related.json")
RELATED = json.loads(_rp.read_text(encoding="utf8")) if _rp.exists() else {}
def match_topics(weeks, lesson_ids):
    """يطابق كل مفردة رسمية بمحاضرة من شرح المعيد عبر كلمات مفتاحية مكتوبة يدويًّا لكل محاضرة."""
    for w in weeks:
        t = w["t"].lower()
        if re.match(r"\s*(preparatory week|الأسبوع التحضيري|أسبوع الإعداد)", t):
            continue
        best = (0, None)
        rel = [r for c in lesson_ids for r in RELATED.get(c, []) if r not in lesson_ids]
        groups = [list(lesson_ids) + rel] if any(c in RELATED.get("_compete", []) for c in lesson_ids) else [lesson_ids, rel]
        for g in groups:
            if best[1]: break
            for cid in dict.fromkeys(g):
                for i, keys in enumerate(KEYS.get(cid, [])):
                    sc = sum(len(k) for k in keys if k.lower() in t)
                    if sc > best[0]:
                        best = (sc, [cid, i])
        if best[1]:
            w["L"] = best[1]
            continue
        # احتياط محافظ حين لا تطابق الكلمات المفتاحية: ثلاث كلمات مشتركة على الأقل بين المفردة ونص محاضرة واحدة، وتفوق بكلمتين على أقرب محاضرة أخرى
        wt = set(tokens(w["t"]))
        if len(wt) < 2:
            continue
        sc = sorted(((len(wt & lt), cid, i) for cid in lesson_ids if cid not in NO_FALLBACK for i, lt in enumerate(lecture_tokens(cid))), reverse=True)
        if sc and sc[0][0] >= 3 and (len(sc) == 1 or sc[0][0] >= sc[1][0] + 2):
            w["L"] = [sc[0][1], sc[0][2]]; w["m"] = "auto"

def wkey(x):
    m = re.match(r"\d+", x["w"] or "")
    return int(m.group()) if m else 999

# مفتاح المطابقة: الاسم بعد الإصلاح ودون مسافات، فلا يفك تصحيحُ العرض ربطًا قائمًا
NK = lambda s: "".join(fix_text(s).split())
LINKS, SKIP = {}, []
lp = pathlib.Path("data/source/lesson-links.json")
if lp.exists():
    _ll = json.loads(lp.read_text(encoding="utf8"))
    for e in _ll["links"]:
        for m in e["match"]:
            LINKS.setdefault((m[0], m[1], NK(m[2])), []).append(e["course"])
    # استثناءات مراجَعة يدويًّا: [الجامعة، القسم، المقرر، جزء من نص المفردة] تبقى بلا ربط لأن المطابقة الآلية خاطئة فيها
    SKIP = [(x[0], x[1], NK(x[2]), x[3]) for x in _ll.get("skip", [])]
# ربط يدوي بالأسبوع لمقررات أفسد استخراج النص مطابقتها الآلية
_tp = pathlib.Path("data/source/topic-links.json")
TOPIC = {(e["match"][0], e["match"][1], NK(e["match"][2])): e["weeks"] for e in json.loads(_tp.read_text(encoding="utf8"))["courses"]} if _tp.exists() else {}
# اسم القسم في دليل القبول حين يختلف عن اسمه في وثيقة المنهج: يُستعمل للمطابقة والعرض، ويبقى اسم الوثيقة كما هو
_dp = pathlib.Path("data/source/dept-alias.json")
DEPT_ALIAS = {(a[0], a[1]): a[2] for a in json.loads(_dp.read_text(encoding="utf8"))["alias"]} if _dp.exists() else {}
out_dir = pathlib.Path(ARGS.out); out_dir.mkdir(parents=True, exist_ok=True)
for f in out_dir.glob("*.json"):
    f.unlink()
index = []
for p in progs.values():
    courses = []
    for c in p["courses"].values():
        seen, weeks = set(), []
        for w in sorted(c["weeks"], key=wkey):
            k = w["u"] or (w["w"], w["t"], w["k"])
            if k not in seen:
                seen.add(k); weeks.append(w)
        c["weeks"] = weeks
        for w in weeks:
            legacy = hashlib.sha1(f'{c["oid"]}|{w["w"]}|{w["k"]}|{w["t"]}'.encode()).hexdigest()[:12]
            u = w.pop("u", "")
            # معرّف المفردة الثابت مأخوذ من weekly_topic_id؛ والقديم (x) يبقى لترحيل تقدم الطلبة السابق.
            w["id"] = u.replace("-", "")[:12] if u else legacy
            if w["id"] != legacy: w["x"] = legacy
            # تنظيف عرض فقط (بعد حساب المعرّف القديم): رموز الاستعمال الخاص التي يخلّفها استخراج PDF
            w["t"] = " ".join(re.sub("[\ue000-\uf8ff]", " ", w["t"]).split())
        if excluded(c["name"]):   # قرار صاحب المشروع: لا شرح ولا ربط
            c["noex"] = 1; courses.append(c); continue
        tl = TOPIC.get((p["university"], p["department"], NK(c["name"])))
        lk = list(dict.fromkeys(v.split(":")[0] for v in tl.values())) if tl else LINKS.get((p["university"], p["department"], NK(c["name"])))
        if lk:
            c["lessons"] = [{"id": i, "title": json.loads(pathlib.Path(f"data/courses/{i}.json").read_text(encoding="utf8"))["title"]} for i in lk]
            if tl:
                for w in weeks:
                    if w["w"] in tl:
                        a, b = tl[w["w"]].split(":"); w["L"] = [a, int(b)]
            else:
                match_topics(weeks, lk)
                # الشقيق الذي أُخذت منه محاضرة يُذكر مع شروح المقرر
                for x in dict.fromkeys(w["L"][0] for w in weeks if w.get("L")):
                    if x not in lk: c["lessons"].append({"id": x, "title": json.loads(pathlib.Path(f"data/courses/{x}.json").read_text(encoding="utf8"))["title"], "rel": 1})
            for w in weeks:
                if any(sk[:3] == (p["university"], p["department"], NK(c["name"])) and sk[3] in w["t"] for sk in SKIP):
                    w.pop("L", None)
        courses.append(c)
    courses.sort(key=lambda c: (int(c["stage"]) if c["stage"].isdigit() else 9, int(c["semester"]) if c["semester"].isdigit() else 9, c["name"]))
    p["alias"] = sorted(p["alias"])
    body = {k: p[k] for k in ("id", "alias", "university", "college", "department", "year")} | ({"dir": DEPT_ALIAS[(p["university"], p["department"])]} if (p["university"], p["department"]) in DEPT_ALIAS else {}) | {"courses": courses}
    (out_dir / f"{p['id']}.json").write_text(json.dumps(body, ensure_ascii=False, indent=0), encoding="utf8")
    index.append({k: p[k] for k in ("id", "alias", "university", "college", "department", "year")} | ({"dir": DEPT_ALIAS[(p["university"], p["department"])]} if (p["university"], p["department"]) in DEPT_ALIAS else {}) | {"courses": len(courses), "weeks": sum(len(c["weeks"]) for c in courses), "lessons": sum(1 for c in courses if c.get("lessons")),
       "explained": sum(1 for c in courses for w in c["weeks"] if w.get("L")), "slots": len({(c["oid"], w["w"]) for c in courses for w in c["weeks"]}),
       "systems": sorted({c["system"] for c in courses if c["system"]}),
       "periods": [{"stage": st, "semester": se, "courses": n} for (st, se), n in sorted(collections.Counter((c["stage"], c["semester"]) for c in courses).items())]})
index.sort(key=lambda x: (x["department"], x["university"], x["year"]), reverse=False)
(out_dir / "index.json").write_text(json.dumps({"source": "السجل الوطني للمناهج الجامعية العراقية (INCR) — الصفوف المعتمدة فقط", "programmes": index}, ensure_ascii=False, indent=1), encoding="utf8")
print(f"{sum(x['lessons'] for x in index)} مقررًا مربوطًا بشرح، {len(index)} برنامجًا، {len({x['university'] for x in index})} جامعات، {sum(x['courses'] for x in index)} مقررًا، {sum(x['weeks'] for x in index)} سجل محتوى، {sum(x['slots'] for x in index)} أسبوعًا تدريسيًّا مميزًا، {sum(x['explained'] for x in index)} سجلًّا له شرح ← {out_dir}")
if not ARGS.no_post:
    import subprocess, sys as _s; subprocess.run([_s.executable, "tools/build_passages.py"], check=True); subprocess.run([_s.executable, "tools/audit_content.py"], check=True); subprocess.run([_s.executable, "tools/build_catalog.py"], check=True)

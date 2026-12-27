#!/usr/bin/env python3
"""يطبّق «لقطة مناهج» على «المعيد» تطبيقًا تزايديًّا قابلًا للتراجع.

  python3 tools/sync/apply.py                       # يطبّق sync/incoming/snapshot.json.gz
  python3 tools/sync/apply.py --preview             # معاينة الفروق دون أي تغيير
  python3 tools/sync/apply.py --rollback <snapshot_id>   # يعيد تطبيق لقطة سابقة محفوظة
  python3 tools/sync/apply.py --list                # سجل الاستيرادات واللقطات المحفوظة

الضمانات:
- لا يُطبَّق شيء قبل التحقق من بصمة اللقطة وبنيتها واتساقها المرجعي.
- اللقطة المطابقة لآخر لقطة مطبّقة لا تُستورد مرتين (منع التكرار).
- الاستيراد يُبنى في مجلد مؤقت ثم يحل محل data/syllabi دفعة واحدة؛ فإن فشل أي فحص بقي الموقع كما هو.
- الشروح وروابطها وتقدم الطلبة لا تُمس: الشروح في data/courses، والتقدم في أجهزة الطلبة وحساباتهم،
  ومعرّفات المفردات ثابتة من المجمِّع، والمعرّفات القديمة محفوظة أسماءً بديلة لترحيل التقدم.
- كل استيراد أو تراجع يُسجَّل في sync/history.json، وتُحفظ آخر 12 لقطة في sync/snapshots/.
"""
import argparse, gzip, hashlib, json, pathlib, shutil, subprocess, sys, datetime, collections, tempfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
SYNC = ROOT / "sync"
INCOMING, CURRENT, SNAPS = SYNC / "incoming", SYNC / "current", SYNC / "snapshots"
HIST = SYNC / "history.json"
SYL = ROOT / "data" / "syllabi"
KEEP_SNAPS = 12
sys.path.insert(0, str(ROOT / "tools" / "sync"))
from snapshot import validate, REQUIRED  # noqa: E402


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")


def load_snap(d):
    d = pathlib.Path(d)
    raw = (d / "snapshot.json.gz").read_bytes() if (d / "snapshot.json.gz").exists() else None
    if raw is None:
        return None, None
    meta = json.loads((d / "snapshot.meta.json").read_text(encoding="utf8"))
    body = gzip.decompress(raw)
    if hashlib.sha256(body).hexdigest() != meta["content_sha256"]:
        raise SystemExit("خطأ: بصمة محتوى اللقطة لا تطابق بيانها؛ رُفضت اللقطة.")
    rows = json.loads(body)["rows"]
    missing = [k for k in REQUIRED if rows and k not in rows[0]]
    if missing:
        raise SystemExit(f"خطأ: أعمدة مفقودة في اللقطة {missing}")
    errs = validate(rows)
    if errs:
        raise SystemExit("خطأ في الاتساق:\n" + "\n".join(errs[:30]))
    return meta, rows


def history():
    return json.loads(HIST.read_text(encoding="utf8")) if HIST.exists() else {"imports": []}


def diff(old, new):
    """الفروق بمعرّف المفردة الثابت."""
    sig = lambda r: (r.get("topic_normalized") or r.get("topic_raw"), r.get("week_number"), r.get("week_end"), r.get("teaching_track"), r.get("content_type"), r.get("course_name_ar"), r.get("course_name_en"), r.get("academic_stage"), r.get("semester"))
    O = {r["weekly_topic_id"]: r for r in old or []}
    N = {r["weekly_topic_id"]: r for r in new}
    added = [k for k in N if k not in O]
    removed = [k for k in O if k not in N]
    changed = [k for k in N if k in O and sig(N[k]) != sig(O[k])]
    offs = lambda rows: {r["offering_id"] for r in rows or []}
    return {"rows_added": len(added), "rows_changed": len(changed), "rows_withdrawn": len(removed), "rows_unchanged": len(N) - len(added) - len(changed),
            "offerings_added": len(offs(new) - offs(old)), "offerings_withdrawn": len(offs(old) - offs(new)),
            "institutions_added": len({r["institution_id"] for r in new} - {r["institution_id"] for r in old or []}),
            "years": dict(sorted(collections.Counter(N[k]["academic_year"] for k in added).items()))}


def legacy_diff(new_syl_dir):
    """أول تشغيل دون لقطة سابقة: يقارن بالمنشور الحالي عبر المعرّفات القديمة (x)."""
    def ids(d):
        out = set()
        for f in pathlib.Path(d).glob("*.json"):
            if f.name in ("index.json", "stats.json", "queue.json"):
                continue
            for c in json.loads(f.read_text(encoding="utf8"))["courses"]:
                for w in c["weeks"]:
                    out.add(w.get("x") or w["id"])
        return out
    if not SYL.exists():
        return {}
    a, b = ids(SYL), ids(new_syl_dir)
    return {"vs_published_rows_before": len(a), "vs_published_rows_after": len(b), "vs_published_kept": len(a & b), "vs_published_new": len(b - a), "vs_published_gone": len(a - b)}


def lesson_links(d):
    out = {}
    for f in pathlib.Path(d).glob("*.json"):
        if f.name in ("index.json", "stats.json", "queue.json"):
            continue
        P = json.loads(f.read_text(encoding="utf8"))
        for c in P["courses"]:
            if c.get("lessons"):
                out[c["oid"]] = (tuple(l["id"] for l in c["lessons"] if not l.get("rel")), sum(1 for w in c["weeks"] if w.get("L")))
    return out


def teaching_weeks(rows):
    """تعريف المجمِّع نفسه: نطاق الأسابيع موسَّع، ودون أسابيع التقويم والامتحان والمراجعة."""
    out = set()
    for r in rows:
        try:
            a = int(r["week_number"]); b = int(r.get("week_end") or a)
        except (TypeError, ValueError):
            continue
        if r.get("content_type") in ("assessment", "examination", "revision"):
            continue
        out.update((r["offering_id"], w) for w in range(a, b + 1))
    return len(out)


def build_stats(syl, meta, rows):
    idx = json.loads((syl / "index.json").read_text(encoding="utf8"))
    Q = json.loads((ROOT / "data" / "quality.json").read_text(encoding="utf8")) if (ROOT / "data" / "quality.json").exists() else {"courses": {}}
    by_year = collections.defaultdict(lambda: {"offerings": set(), "rows": 0})
    for r in rows:
        y = by_year[r["academic_year"]]; y["offerings"].add(r["offering_id"]); y["rows"] += 1
    linked = set()
    for f in syl.glob("*.json"):
        if f.name in ("index.json", "stats.json", "queue.json"):
            continue
        for c in json.loads(f.read_text(encoding="utf8"))["courses"]:
            for l in c.get("lessons", []):
                linked.add(l["id"])
    qc = Q["courses"]
    prog = meta.get("collector_progress", {})
    return {
        "last_sync": now(), "snapshot_id": meta["snapshot_id"], "collector_generated_at": meta["collector_generated_at"],
        "institutions": len({r["institution_id"] for r in rows}), "colleges": len({r["college_id"] for r in rows}),
        "departments": len({r["department_id"] for r in rows}), "programmes": len(idx["programmes"]),
        "programme_years": len({(r["institution_id"], r["department_id"], r["academic_year"]) for r in rows}),
        "course_identities": len({r["course_id"] for r in rows}), "offerings": len({r["offering_id"] for r in rows}),
        "teaching_rows": len(rows), "teaching_weeks": teaching_weeks(rows),
        "years": {y: {"offerings": len(v["offerings"]), "rows": v["rows"]} for y, v in sorted(by_year.items())},
        "offerings_with_explanations": sum(x["lessons"] for x in idx["programmes"]),
        "rows_with_explanations": sum(x.get("explained", 0) for x in idx["programmes"]),
        "explanation_files": len(qc), "explanation_files_linked": len(linked & set(qc)),
        "reviewed_explanations": sum(1 for v in qc.values() if v["status"] == "reviewed"),
        "assessed_explanations": sum(1 for v in qc.values() if v["questions"] > 0), "questions": sum(v["questions"] for v in qc.values()),
        "missing": {"institutions_without_curriculum_evidence": prog.get("institutions_without_curriculum_evidence"),
                    "known_programmes_without_complete_curriculum": prog.get("known_programmes_without_complete_curriculum"),
                    "fully_verified_curricula": prog.get("fully_verified_curricula"), "partially_verified_curricula": prog.get("partially_verified_curricula")},
        "coverage_note": "تغطية جزئية: الأرقام تشمل المفردات المأخوذة من وثائق رسمية منشورة وحدها، ولا تعني اكتمال مناهج البرامج.",
    }


DISC = [("طب|صيدل|تمريض|مختبر|صحي|أسنان|بصري|حياتية|تحليلات", "medical"), ("قانون|حقوق", "law"), ("إسلام|شريعة|فقه|أصول الدين|قرآن", "islamic"),
        ("حاسوب|حاسبات|برمج|معلومات|ذكاء|سحابية|إنترنت الأشياء|سيبران", "computing"), ("هندس|تقنيات", "engineering"),
        ("محاسب|إدار|اقتصاد|مال|مصرف", "business"), ("زراع|محاصيل|بيئ|تربة", "agriculture"), ("عربي|إنكليز|لغة|آداب|ترجم", "languages")]


def build_queue(syl):
    """طابور إعداد المحتوى: كل مفردة رسمية بلا شرح، مع التخصص والمرحلة واللغة."""
    import re
    sys.path.insert(0, str(ROOT / "tools"))
    from excluded import excluded
    q = []
    for f in syl.glob("*.json"):
        if f.name in ("index.json", "stats.json", "queue.json"):
            continue
        P = json.loads(f.read_text(encoding="utf8"))
        d = next((v for k, v in DISC if re.search(k, P["department"] + " " + P["college"])), "other")
        for c in P["courses"]:
            if excluded(c["name"]):
                continue
            todo = [w for w in c["weeks"] if not w.get("L")]
            if not todo:
                continue
            ar = sum(1 for w in todo if re.search(r"[؀-ۿ]", w["t"]))
            q.append({"prog": P["id"], "university": P["university"], "department": P["department"], "year": P["year"], "oid": c["oid"], "course": c["name"],
                      "stage": c["stage"], "discipline": d, "lang": "ar" if ar * 2 >= len(todo) else "en", "topics": len(todo), "has_explanation": bool(c.get("lessons")),
                      "sensitive": d in ("medical", "law", "islamic"), "status": "queued"})
    q.sort(key=lambda x: (-x["topics"], x["university"]))
    return {"generated": now(), "rule": "لا يُنشر شرح قبل الفحص الآلي. وتُنشر المواد الطبية والقانونية والدينية بتنبيه مشدد بأن مختصًّا لم يراجعها، ويبقى التنبيه حتى تُسجَّل مراجعة فعلية.", "items": q,
            "totals": {"courses": len(q), "topics": sum(x["topics"] for x in q), "sensitive_courses": sum(1 for x in q if x["sensitive"])}}


def run_import(snap_path, out_dir):
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "import_syllabi.py"), str(snap_path), "--out", str(out_dir), "--no-post"], cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit("خطأ في المستورد:\n" + r.stderr[-3000:])
    return r.stdout.strip()


def apply(src_dir, kind="import", preview=False):
    meta, rows = load_snap(src_dir)
    if meta is None:
        raise SystemExit("لا توجد لقطة واردة.")
    cur_meta, cur_rows = load_snap(CURRENT)
    H = history()
    if cur_meta and cur_meta["content_sha256"] == meta["content_sha256"] and kind == "import":
        print(json.dumps({"status": "duplicate", "message": "اللقطة مطابقة للمطبّقة حاليًّا؛ لم يُستورد شيء.", "snapshot_id": meta["snapshot_id"]}, ensure_ascii=False))
        if INCOMING.exists() and pathlib.Path(src_dir).resolve() == INCOMING.resolve():
            shutil.rmtree(INCOMING)
        return "duplicate"
    d = diff(cur_rows, rows)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp); new_syl = tmp / "syllabi"
        out = run_import(pathlib.Path(src_dir) / "snapshot.json.gz", new_syl)
        before, after = lesson_links(SYL) if SYL.exists() else {}, lesson_links(new_syl)
        # إضافة شرح جديد لمقرر مربوط مسموحة؛ المرفوض هو سقوط شرح كان مربوطًا
        lost = [oid for oid in before if oid in after and not set(before[oid][0]) <= set(after[oid][0])]
        lost += [oid for oid in before if oid not in after and oid in {r["offering_id"] for r in rows}]
        if not cur_meta:
            d.update(legacy_diff(new_syl))
        d["links_before"], d["links_after"] = len(before), len(after)
        report = {"snapshot_id": meta["snapshot_id"], "kind": kind, "at": now(), "rows": meta["rows"], "offerings": meta["offerings"],
                  "institutions": meta["institutions"], "collector_generated_at": meta["collector_generated_at"], **d, "importer": out}
        if lost:
            raise SystemExit(f"خطأ: الاستيراد كان سيفك ربط شروح {len(lost)} مقررًا ما زال موجودًا: {lost[:5]}. أُلغي.")
        if preview:
            print(json.dumps({"status": "preview", **report}, ensure_ascii=False, indent=1))
            return "preview"
        # تطبيق ذري: الجديد جاهز ومفحوص، ثم يحل محل القديم
        (new_syl / "queue.json").write_text(json.dumps(build_queue(new_syl), ensure_ascii=False, indent=0), encoding="utf8")
        backup = tmp / "old"
        if SYL.exists():
            shutil.move(str(SYL), str(backup))
        try:
            shutil.copytree(new_syl, SYL)
        except Exception:
            if backup.exists():
                shutil.rmtree(SYL, ignore_errors=True); shutil.move(str(backup), str(SYL))
            raise
    for f in ("snapshot.json.gz", "snapshot.meta.json"):
        SNAPS.joinpath(meta["snapshot_id"]).mkdir(parents=True, exist_ok=True)
        if pathlib.Path(src_dir).resolve() != SNAPS.joinpath(meta["snapshot_id"]).resolve():
            shutil.copy2(pathlib.Path(src_dir) / f, SNAPS / meta["snapshot_id"] / f)
        CURRENT.mkdir(parents=True, exist_ok=True)
        if pathlib.Path(src_dir).resolve() != CURRENT.resolve():
            shutil.copy2(pathlib.Path(src_dir) / f, CURRENT / f)
    subprocess.run([sys.executable, "tools/build_passages.py"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run([sys.executable, "tools/audit_content.py"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run([sys.executable, "tools/build_catalog.py"], cwd=ROOT, check=True, capture_output=True)
    from manual_rows import manual_rows
    stats = build_stats(SYL, meta, rows + manual_rows(rows))
    (SYL / "stats.json").write_text(json.dumps(stats, ensure_ascii=False, indent=1), encoding="utf8")
    H["imports"].append(report)
    keep = sorted(SNAPS.iterdir(), key=lambda p: p.name)
    for old in keep[:-KEEP_SNAPS]:
        if old.name != meta["snapshot_id"]:
            shutil.rmtree(old)
    HIST.write_text(json.dumps(H, ensure_ascii=False, indent=1), encoding="utf8")
    if kind == "import" and INCOMING.exists() and pathlib.Path(src_dir).resolve() == INCOMING.resolve():
        shutil.rmtree(INCOMING)
    print(json.dumps({"status": "applied", **{k: v for k, v in report.items() if k != "importer"}}, ensure_ascii=False, indent=1))
    return "applied"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=str(INCOMING))
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--rollback")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--rebuild", action="store_true", help="أعد بناء اللقطة الحالية بعد تعديل الروابط أو الأسماء أو الشروح")
    a = ap.parse_args()
    if a.list:
        for i in history()["imports"]:
            print(i["at"], i["kind"], i["snapshot_id"], f'+{i["rows_added"]} ~{i["rows_changed"]} -{i["rows_withdrawn"]}')
        print("اللقطات المحفوظة:", ", ".join(p.name for p in sorted(SNAPS.iterdir())) if SNAPS.exists() else "لا شيء")
        sys.exit(0)
    if a.rebuild:
        if not (CURRENT / "snapshot.json.gz").exists():
            raise SystemExit("لا لقطة حالية لإعادة بنائها.")
        tmpd = pathlib.Path(tempfile.mkdtemp())
        for f in ("snapshot.json.gz", "snapshot.meta.json"):
            shutil.copy2(CURRENT / f, tmpd / f)
        apply(tmpd, kind="rebuild", preview=a.preview)
        shutil.rmtree(tmpd)
    elif a.rollback:
        d = SNAPS / a.rollback
        if not d.exists():
            raise SystemExit(f"لا توجد لقطة محفوظة بالمعرّف {a.rollback}")
        apply(d, kind="rollback")
    else:
        apply(a.src, preview=a.preview)

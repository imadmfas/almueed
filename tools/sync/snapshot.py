#!/usr/bin/env python3
"""يبني «لقطة مناهج» من مُصدَّرات المجمِّع الوطني المستقل، دون أي وصول إلى قاعدة بياناته.

يعمل على حاسوب المجمِّع (ويندوز) أو في أي مكان، بالمكتبة القياسية و openpyxl فقط:
  python tools/sync/snapshot.py D:\\iraq_curriculum\\exports\\national --out sync/incoming

ما يفعله:
1. يقرأ export_manifest.json ويتحقق من بصمة SHA-256 وحجم iraq_weekly_topics.xlsx.
2. يتحقق من البنية: الأعمدة الإلزامية موجودة، وكل صف معتمد فيه معرّفاته الثابتة.
3. يتحقق من الاتساق المرجعي: كل مقرر مطروح (offering) ينتمي إلى مؤسسة وقسم ومقرر وعام واحد،
   وكل مفردة (weekly_topic_id) فريدة.
4. يكتب sync/incoming/snapshot.json.gz (ضغط حتمي) و snapshot.meta.json.
ولا ينقل إلا الحقول التعليمية العامة: لا مسارات ملفات محلية ولا مقتطفات الأدلة.
"""
import argparse, gzip, hashlib, json, pathlib, sys, datetime, io

REQUIRED = ["institution_id", "university_name_ar", "college_id", "college_name_ar", "department_id", "department_name_ar",
            "academic_year", "course_id", "offering_id", "weekly_topic_id", "verification_status"]
KEEP = ["institution_id", "university_name_ar", "university_name_en", "institution_type", "college_id", "college_name_ar",
        "department_id", "department_name_ar", "specialization_id", "specialization_name_ar", "degree_type", "curriculum_id",
        "academic_year", "coverage_status", "course_id", "course_name_ar", "course_name_en", "course_code", "course_type",
        "offering_id", "academic_stage", "semester", "academic_system", "period_kind", "period_label", "credits", "ects",
        "weekly_topic_id", "week_number", "week_end", "content_type", "teaching_track", "topic_raw", "topic_normalized",
        "source_url", "source_page", "source_sha256", "retrieval_date", "publication_date", "verification_status"]
TOPICS = "iraq_weekly_topics.xlsx"


class SnapshotError(Exception):
    pass


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def norm(v):
    if v is None:
        return None
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v.isoformat()[:10]
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    s = " ".join(str(v).split())
    return s or None


def read_rows(xlsx):
    import openpyxl
    wb = openpyxl.load_workbook(xlsx, read_only=True)
    it = wb.worksheets[0].iter_rows(values_only=True)
    head = [str(h) if h is not None else "" for h in next(it)]
    missing = [c for c in REQUIRED if c not in head]
    if missing:
        raise SnapshotError(f"أعمدة إلزامية مفقودة: {missing}")
    for r in it:
        yield dict(zip(head, r))


def validate(rows):
    errs, seen, off = [], set(), {}
    for i, r in enumerate(rows):
        for k in REQUIRED:
            if not r.get(k):
                errs.append(f"صف {i}: الحقل {k} فارغ")
        t = r.get("weekly_topic_id")
        if t in seen:
            errs.append(f"صف {i}: معرّف مفردة مكرر {t}")
        seen.add(t)
        sig = (r["institution_id"], r["department_id"], r["course_id"], r["academic_year"])
        o = off.setdefault(r["offering_id"], sig)
        if o != sig:
            errs.append(f"صف {i}: المقرر المطروح {r['offering_id']} يشير إلى أكثر من مؤسسة/قسم/مقرر/عام")
        if len(errs) > 50:
            break
    return errs


def build(export_dir, out_dir):
    export_dir, out_dir = pathlib.Path(export_dir), pathlib.Path(out_dir)
    man_p = export_dir / "export_manifest.json"
    if not man_p.exists():
        raise SnapshotError("export_manifest.json غير موجود في مجلد التصدير")
    man = json.loads(man_p.read_text(encoding="utf8"))
    ent = man.get("files", {}).get(TOPICS)
    if not ent:
        raise SnapshotError(f"{TOPICS} غير مذكور في البيان")
    x = export_dir / TOPICS
    if x.stat().st_size != ent["size"] or sha256(x) != ent["sha256"]:
        raise SnapshotError(f"بصمة {TOPICS} لا تطابق البيان: الملف تغير بعد التصدير أو نُقل ناقصًا")
    rows = [{k: norm(r.get(k)) for k in KEEP} for r in read_rows(x) if norm(r.get("verification_status")) == "approved"]
    rows.sort(key=lambda r: r["weekly_topic_id"])
    errs = validate(rows)
    if errs:
        raise SnapshotError("فشل التحقق:\n" + "\n".join(errs[:50]))
    prog = {}
    pp = export_dir / "national_progress.json"
    if pp.exists():
        prog = json.loads(pp.read_text(encoding="utf8"))
    body = json.dumps({"rows": rows}, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf8")
    content_sha = hashlib.sha256(body).hexdigest()
    meta = {"snapshot_id": f"{man['generated_at'][:19].replace(':', '').replace('-', '')}-{content_sha[:8]}",
            "content_sha256": content_sha, "collector_generated_at": man["generated_at"],
            "source_file": TOPICS, "source_sha256": ent["sha256"], "rows": len(rows),
            "offerings": len({r["offering_id"] for r in rows}), "institutions": len({r["institution_id"] for r in rows}),
            "built_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
            "collector_progress": {k: prog[k] for k in ("approved_coverage", "institutions_without_curriculum_evidence",
                                                         "known_programmes_without_complete_curriculum", "fully_verified_curricula",
                                                         "partially_verified_curricula") if k in prog}}
    out_dir.mkdir(parents=True, exist_ok=True)
    buf = io.BytesIO()
    with gzip.GzipFile(fileobj=buf, mode="wb", mtime=0, filename="") as gz:
        gz.write(body)
    (out_dir / "snapshot.json.gz").write_bytes(buf.getvalue())
    (out_dir / "snapshot.meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf8")
    return meta


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("export_dir")
    ap.add_argument("--out", default="sync/incoming")
    ap.add_argument("--current", help="بيان آخر لقطة مطبّقة؛ إن طابقها المحتوى خرج بالرمز 3 دون تغيير")
    a = ap.parse_args()
    try:
        m = build(a.export_dir, a.out)
    except SnapshotError as e:
        print("خطأ:", e, file=sys.stderr)
        sys.exit(2)
    if a.current and pathlib.Path(a.current).exists():
        if json.loads(pathlib.Path(a.current).read_text(encoding="utf8")).get("content_sha256") == m["content_sha256"]:
            print("unchanged", m["snapshot_id"])
            sys.exit(3)
    print(json.dumps({k: m[k] for k in ("snapshot_id", "rows", "offerings", "institutions")}, ensure_ascii=False))

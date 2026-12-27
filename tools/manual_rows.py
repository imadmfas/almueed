"""مفردات رسمية جُمعت من مواقع الجامعات خارج المجمِّع (data/source/manual-syllabi/*.json)، بصيغة صفوف المجمِّع نفسها.
كل ملف برنامج واحد: الجامعة والكلية والقسم والعام، ولكل مقرر رابط وثيقته ورقم صفحته. المعرّفات ثابتة (uuid5) فلا يضيع تقدم الطلبة عند إعادة البناء."""
import json, pathlib, uuid
DIR = pathlib.Path(__file__).resolve().parents[1] / "data" / "source" / "manual-syllabi"
NS = uuid.UUID("6f1d6d1e-9b1a-5c55-8a57-a11a1ee0d000")
u5 = lambda *a: str(uuid.uuid5(NS, "|".join(map(str, a))))


def manual_rows(base=()):
    """base: صفوف المجمِّع. تُستعمل في الإحصاء وحده كي لا تُعدّ الجامعة أو الكلية الواحدة مرتين."""
    known = {}
    for r in base:
        known.setdefault((r["university_name_ar"],), r["institution_id"]); known.setdefault((r["university_name_ar"], r["college_name_ar"]), r["college_id"])
    out = _rows()
    for r in out if base else ():
        r["institution_id"] = known.get((r["university_name_ar"],), r["institution_id"])
        r["college_id"] = known.get((r["university_name_ar"], r["college_name_ar"]), r["college_id"])
    return out


def _rows():
    out = []
    for f in sorted(DIR.glob("*.json")):
        P = json.loads(f.read_text(encoding="utf8"))
        ins, col, dep = P["university"], P["college"], P["department"]
        for c in P["courses"]:
            off = u5(ins, col, dep, P["year"], c["code"], c["nameEn"])
            for i, (wk, topic, track) in enumerate(c["weeks"]):
                out.append({
                    "institution_id": u5(ins), "college_id": u5(ins, col), "department_id": u5(ins, col, dep), "course_id": u5(ins, col, dep, c["code"], c["nameEn"]), "offering_id": off,
                    "university_name_ar": ins, "college_name_ar": col, "department_name_ar": dep, "academic_year": P["year"], "academic_stage": c["stage"], "semester": c["semester"],
                    "academic_system": "bologna", "course_name_ar": c["name"], "course_name_en": c["nameEn"], "course_code": c["code"], "ects": c["ects"], "topic_raw": topic, "topic_normalized": topic,
                    "week_number": wk, "teaching_track": track, "content_type": "lecture_topic", "weekly_topic_id": u5(off, track, wk, i), "source_url": c["source"], "source_page": c["page"],
                    "verification_status": "approved", "manual": True, "retrieval_date": P["retrieved"]})
    return out

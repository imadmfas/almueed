#!/usr/bin/env python3
"""فحص الصياغة العربية في ملفات المنصة: الألفاظ والتراكيب الممنوعة."""
import re, sys, pathlib
WORDS = ["التراث", "مجرد", "مجردة", "بوصفه", "بوصفها"]
PAIRS = [("ليس", "بل"), ("ليست", "بل"), ("لا", "بل"), ("لم يكن", "بل"), ("لم تكن", "بل"), ("ما كان", "بل"),
         ("ليس المقصود", "وإنما"), ("لا يعني", "وإنما")]
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
bad = 0
for p in root.rglob("*"):
    if p.suffix not in {".json", ".js", ".html", ".md"} or ".git" in p.parts or p.name in ("lint_ar.py", "CLAUDE.md", "directory.json") or "source" in p.parts or "syllabi" in p.parts or "sync" in p.parts[:1]:
        continue
    text = p.read_text(encoding="utf8")
    for w in WORDS:
        for m in re.finditer(rf"(?<![\u0621-\u064A]){w}(?![\u0621-\u064A])", text):
            bad += 1; print(f"{p}: لفظ ممنوع «{w}»")
    for sent in re.split(r"[.!؟?\n]", text):
        for a, b in PAIRS:
            if re.search(rf"(?<![\u0621-\u064A])[وف]?{a}(?![\u0621-\u064A]).{{0,80}}[،,]?\s*(?<![\u0621-\u064A]){b}(?![\u0621-\u064A])", sent):
                bad += 1; print(f"{p}: تركيب «{a}…{b}»: {sent.strip()[:90]}")
print("سليم" if not bad else f"{bad} ملاحظة"); sys.exit(1 if bad else 0)

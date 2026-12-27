"""مقررات لا تُشرح ولا تُربط بشرح بقرار صاحب المشروع: مقرر «جرائم نظام البعث في العراق» بكل صيغ اسمه في كل الجامعات.
يستعملها المستورد وطابور إعداد المحتوى وفحص tools/check.py، فلا يُكرَّر النمط في مكان آخر."""
import re

_EN = re.compile(r"\bba(?:['’`]a?|a)th(?:ist|ists)?\b|\bbath\s+(?:party|regime)\b", re.I)


def _n(s):
    s = re.sub(r"[\u064b-\u0652\u0640]", "", str(s or ""))
    return re.sub(r"\s+", "", s.replace("ﺑ", "ب"))


def excluded(name):
    """هل الاسم (أو نص المفردة) من مقرر جرائم البعث؟ يشمل النص المعكوس الذي ينتجه استخراج PDF."""
    k = _n(name)
    return bool(re.search(r"(?:ال|ل)بعث(?!ات|ه|ة|ي)|ثعبلا|(?:حزب|نظام)بعث", k) or _EN.search(str(name or "")))

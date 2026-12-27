#!/usr/bin/env python3
"""يجمع ملفات assets/css/src في ملف واحد assets/css/app.css.

يحذف كل محدِّد يذكر صنفًا أو معرّفًا لا يرد في أي ملف من ملفات الواجهة أو المحتوى، ويضغط الفراغات.
المسارات داخل src مكتوبة نسبةً إلى موضع app.css.
"""
import re, glob, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
ORDER = ['fonts', 'style', 'design', 'v3', 'v4', 'v5']
js = '\n'.join(Path(f).read_text(encoding='utf8') for f in glob.glob(str(R/'assets/js/**/*.js'), recursive=True))
js += (R/'tools/ui/shell.html').read_text(encoding='utf8')
used = set(re.findall(r'[A-Za-z_][\w-]*', js))
prefix = tuple({m for m in re.findall(r'([A-Za-z][\w-]*)\$\{', js)})            # أصناف تُركَّب وقت التشغيل: k-${…}
for f in glob.glob(str(R/'data/**/*.json'), recursive=True):
    for m in re.findall(r'(?:class|id)=\\?["\']([^"\'\\]+)', Path(f).read_text(encoding='utf8')): used.update(m.split())
stat = [0, 0]

def split(s, sep):
    out, d, cur, q = [], 0, '', ''
    for c in s:
        if q: q = '' if c == q else q
        elif c in '"\'': q = c
        elif c in '([': d += 1
        elif c in ')]': d -= 1
        if c == sep and d == 0 and not q: out.append(cur); cur = ''
        else: cur += c
    return out + [cur]

def alive(sel):
    s = re.sub(r':(?:not|is|where|has)\((?:[^()]|\([^()]*\))*\)', lambda m: '' if not m[0].startswith((':is', ':where')) else m[0], sel)
    def ok(n): return n in used or n.startswith(prefix)
    for m in re.findall(r':(?:is|where)\(((?:[^()]|\([^()]*\))*)\)', s):
        if not any(all(ok(n) for n in re.findall(r'[.#]([A-Za-z_][\w-]*)', p)) for p in split(m, ',')): return False
    s = re.sub(r':(?:is|where)\((?:[^()]|\([^()]*\))*\)', '', s); s = re.sub(r'\[[^\]]*\]', '', s)
    return all(ok(n) for n in re.findall(r'[.#]([A-Za-z_][\w-]*)', s))

def blocks(css):
    i = 0
    while i < len(css):
        j = i; q = ''; par = 0
        while j < len(css) and (q or par or css[j] not in '{;'):
            c = css[j]
            if q: q = '' if c == q else q
            elif c in '"\'': q = c
            elif c == '(': par += 1
            elif c == ')': par -= 1
            j += 1
        if j >= len(css): return
        head = css[i:j].strip()
        if css[j] == ';': yield head, None; i = j+1; continue
        d, k, q = 1, j+1, ''
        while d:
            c = css[k]
            if q: q = '' if c == q else q
            elif c in '"\'': q = c
            elif c == '{': d += 1
            elif c == '}': d -= 1
            k += 1
        yield head, css[j+1:k-1]; i = k

def squeeze(body):
    return ';'.join(p for p in (re.sub(r'\s+', ' ', x).strip() for x in split(body, ';')) if p)

def run(css):
    out = []
    for head, body in blocks(css):
        h = re.sub(r'\s+', ' ', head)
        if body is None: out.append(h + ';'); continue
        if h.startswith(('@media', '@supports', '@layer', '@container')):
            inner = run(body)
            if inner: out.append(f'{h}{{{inner}}}')
        elif h.startswith('@keyframes'): out.append(f'{h}{{{re.sub(chr(92)+"s+", " ", body).strip()}}}')
        elif h.startswith('@'): out.append(f'{h}{{{squeeze(body)}}}')
        else:
            sels = [s.strip() for s in split(h, ',')]; keep = [s for s in sels if alive(s)]
            stat[0] += len(sels); stat[1] += len(sels) - len(keep)
            b = squeeze(body)
            if keep and b: out.append(f'{",".join(keep)}{{{b}}}')
    return '\n'.join(out) if css is TOP else ''.join(out)

parts = []
for n in ORDER:
    TOP = re.sub(r'/\*.*?\*/', '', (R/f'assets/css/src/{n}.css').read_text(encoding='utf8'), flags=re.S)
    parts.append(run(TOP))
css = '/* مولَّد من assets/css/src بالأمر tools/ui/build_css.py — لا يُعدَّل يدويًّا */\n' + '\n'.join(parts) + '\n'
kf = {k for k in re.findall(r'@keyframes ([\w-]+)', css)}
for k in kf:
    if not re.search(r'animation[^;}]*\b' + re.escape(k) + r'\b', css) and k not in used:
        css = re.sub(r'@keyframes ' + re.escape(k) + r'\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}\n?', '', css)
out = R/'assets/css/app.css'
if '--check' in sys.argv: sys.exit(0 if out.read_text(encoding='utf8') == css else 'app.css قديم: شغّل tools/ui/build_css.py')
out.write_text(css, encoding='utf8'); print(f'app.css {len(css.encode())} بايت، حُذف {stat[1]} من {stat[0]} محدِّدًا غير مستعمل')

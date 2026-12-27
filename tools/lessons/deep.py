"""إكمال المحاضرة الموجزة إلى القالب الكامل دون المساس بنصها: مدخل، ومثال محلول، ومصطلحات، وأخطاء شائعة، وخلاصة، ومصادر، وأسئلة معللة.
- chk: أزواج (قيمة محسوبة هنا، القيمة المكتوبة في النص)؛ يتوقف البناء إذا اختلفتا.
- code: (اللغة، الشفرة، الناتج)؛ تُشغَّل الشفرة عند البناء ويتوقف إذا اختلف ناتجها عن المكتوب."""
import html, math, pathlib, subprocess, sys, tempfile
from common import Q
from extend import extend
from lec import REF
_o = "https://openstax.org/books/"
REF.update({
 **{f"c1-{n}": (f"OpenStax, Calculus Volume 1, ch. {n}", f"{_o}calculus-volume-1/pages/{n}-introduction") for n in range(1, 7)},
 **{f"c2-{n}": (f"OpenStax, Calculus Volume 2, ch. {n}", f"{_o}calculus-volume-2/pages/{n}-introduction") for n in (1, 2, 3)},
 **{f"c3-{n}": (f"OpenStax, Calculus Volume 3, ch. {n}", f"{_o}calculus-volume-3/pages/{n}-introduction") for n in (1, 2, 4, 5)},
 **{f"up2-{n}": (f"OpenStax, University Physics Volume 2, ch. {n}", f"{_o}university-physics-volume-2/pages/{n}-introduction") for n in (9, 10, 14, 15)},
 "up3-9": ("OpenStax, University Physics Volume 3, ch. 9: Condensed Matter Physics", f"{_o}university-physics-volume-3/pages/9-introduction"),
 **{f"py-{k}": (f"The Python Tutorial: {t}", f"https://docs.python.org/3/tutorial/{k}.html") for k, t in dict(introduction="An Informal Introduction", controlflow="More Control Flow Tools", datastructures="Data Structures", inputoutput="Input and Output", errors="Errors and Exceptions", classes="Classes", modules="Modules").items()},
 "mit-cpp": ("MIT OpenCourseWare 6.096, Introduction to C++", "https://ocw.mit.edu/courses/6-096-introduction-to-c-january-iap-2011/"),
 "lcpp": ("Learn C++", "https://www.learncpp.com/"),
 "core": ("C++ Core Guidelines", "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines"),
 "gcc": ("GCC: Warning Options", "https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html"),
 "mit-dig": ("MIT OpenCourseWare 6.004, Computation Structures", "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/"),
 "mit-cir": ("MIT OpenCourseWare 6.002, Circuits and Electronics", "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/"),
 "mit-dev": ("MIT OpenCourseWare 6.012, Microelectronic Devices and Circuits", "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/"),
 "mit-la": ("MIT OpenCourseWare 18.06SC, Linear Algebra", "https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/"),
 "mit-de": ("MIT OpenCourseWare 18.03SC, Differential Equations", "https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/"),
 "unicode": ("Unicode Consortium", "https://home.unicode.org/"),
 **{f"rfc{n}": (f"RFC {n}: {t}", f"https://www.rfc-editor.org/rfc/rfc{n}.html") for n, t in {791: "Internet Protocol", 9293: "Transmission Control Protocol", 768: "User Datagram Protocol", 1034: "Domain Names", 9110: "HTTP Semantics", 4632: "CIDR", 826: "Address Resolution Protocol", 1122: "Requirements for Internet Hosts", 2131: "DHCP", 8200: "IPv6", 1918: "Private Address Allocation"}.items()},
})
SEEN = {"code": 0, "chk": 0}
def run(lang, src):
    if lang == "py":
        with tempfile.TemporaryDirectory() as d:
            return subprocess.run([sys.executable, "-I", "-c", src], capture_output=True, text=True, timeout=20, cwd=d, check=True).stdout.strip()
    with tempfile.TemporaryDirectory() as d:
        p = pathlib.Path(d); (p / "a.cpp").write_text(src, encoding="utf8")
        subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-Werror", "-o", str(p / "a"), str(p / "a.cpp")], check=True)
        return subprocess.run([str(p / "a")], capture_output=True, text=True, timeout=20, cwd=d, check=True).stdout.strip()
def deep(intro, ex, terms, errors, summary, refs, *qs, chk=(), code=None):
    for a, b in chk:
        assert math.isclose(a, b, rel_tol=6e-3, abs_tol=1e-9), (summary[:40], a, b); SEEN["chk"] += 1
    if code:
        lang, src, out = code; src = src.strip("\n"); got = run(lang, src)
        assert got == out.strip(), (src[:60], got); SEEN["code"] += 1
        ex += f"<pre class='code'>{html.escape(src)}</pre><p>الناتج عند التشغيل:</p><pre class='code'>{html.escape(out.strip())}</pre>"
    T = "، ".join(f"<bdi class='ltr'>{a.strip()}</bdi>: {b.strip()}" for a, b in (t.split("=", 1) for t in terms.split(";")))
    R = "؛ ".join(f"<a href='{REF[r][1]}' target='_blank' rel='noopener'><bdi class='ltr'>{REF[r][0]}</bdi></a>" if r in REF else f"<bdi class='ltr'>{r}</bdi>" for r in refs)
    for q in qs: assert len(set(q[1])) == len(q[1]) and 0 <= q[2] < len(q[1]), q[0]
    h = (f"<h4>الفكرة ببساطة</h4><p>{intro}</p><h4>مثال محلول</h4><div class='ex'>{ex}</div><h4>المصطلحات</h4><p>{T}.</p>"
         f"<h4>أخطاء شائعة</h4><ul>{''.join(f'<li>{e}</li>' for e in errors)}</ul><h4>الخلاصة</h4><p>{summary}</p><p class='refs'><b>المصادر:</b> {R}.</p>")
    return dict(html=h, questions=[Q(*q) for q in qs])

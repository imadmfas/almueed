#!/usr/bin/env python3
"""تحقق مستقل من شروح المرحلة الأولى الجديدة: يترجم برامج C ويشغلها، ويشغل شيفرات بايثون، ويعيد حساب المسائل والأسئلة العددية من قوانينها.
الاستعمال: cd tools/lessons && python3 verify_first_year.py   (يحتاج gcc وnumpy وpandas وscikit-learn)"""
import heapq, json, math, pathlib, re, subprocess, sys, tempfile
from collections import deque
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))
D = pathlib.Path(__file__).resolve().parents[2] / "data" / "courses"
fails = []; n = 0
def ok(name, cond):
    global n; n += 1
    if not cond: fails.append(name); print("✗", name)
near = lambda a, b, t=0.01: abs(a - b) <= t * max(1e-9, abs(b))
# ---------- 1) الشيفرات ----------
import prog_c, first_year_ext
for i, (src, out, inp) in enumerate(prog_c.PROGS):
    with tempfile.TemporaryDirectory() as t:
        (pathlib.Path(t) / "a.c").write_text(src)
        r = subprocess.run(["gcc", "-Wall", "-Wextra", "-std=c11", "a.c", "-o", "a"], cwd=t, capture_output=True, text=True)
        ok(f"C{i+1} يترجم بلا تحذير: {r.stderr[:200]}", r.returncode == 0 and not r.stderr)
        g = subprocess.run(["./a"], cwd=t, input=inp, capture_output=True, text=True).stdout
        ok(f"C{i+1} الناتج {g!r}", [x.rstrip() for x in g.strip().split("\n")] == [x.rstrip() for x in out.strip().split("\n")])
for i, (src, out, _) in enumerate(first_year_ext.PY):
    r = subprocess.run([sys.executable, "-c", src], capture_output=True, text=True)
    ok(f"PY{i+1}: {r.stdout!r} {r.stderr[-200:]}", r.stdout.strip() == out.strip())
# كل كتلة بايثون في كتابي الذكاء والأمن
for cid in ("ai-fundamentals", "cybersecurity-fundamentals"):
    import html
    for l in json.loads((D / f"{cid}.json").read_text())["lectures"]:
        for c in re.findall(r"<pre class='code'>(.*?)</pre>", l["html"], re.S):
            c = html.unescape(c)
            if "import" in c or "def " in c:
                r = subprocess.run([sys.executable, "-c", c], capture_output=True, text=True); ok(f"{cid}: {l['title']}: {r.stderr[-200:]}", r.returncode == 0)
                if "bfs('A', 'F')" in c: ok("BFS", r.stdout.strip() == "['A', 'C', 'F']")
# ---------- 2) الأسئلة العددية: الجواب المحسوب يجب أن يطابق الخيار المؤشر ----------
def pick(cid, frag, val, tol=0.02):
    C = json.loads((D / f"{cid}.json").read_text()); Q = C["quiz"] + [q for l in C["lectures"] for q in l.get("questions", [])]
    strip = lambda s: re.sub("[\u2066-\u2069]", "", s)
    m = [q for q in Q if frag in strip(q["q"])]
    if len(m) != 1: ok(f"{cid}: «{frag}» وُجد {len(m)}", False); return
    q = m[0]; o = strip(q["options"][q["answer"]]).replace("−", "-").replace(",", "")
    x = re.search(r"-?\d+(?:\.\d+)?", o); ok(f"{cid}: {frag} ← {o} والمحسوب {val}", bool(x) and near(float(x[0]), val, tol))
A, Y, C_, H, T, M, K = "ai-fundamentals", "cybersecurity-fundamentals", "programming-c", "engineering-chemistry", "thermodynamics-basics", "engineering-dynamics", "critical-thinking"
g = 9.81
for a in [
 (A, "مسألة الدلوين", 5*4), (A, "عامل التفرع 10", 10**5), (A, "b = 10 وd = 5: عدد", sum((5-i)*10**(i+1) for i in range(5))), (A, "g(n) = 6", 9),
 (A, "مسافة مانهاتن:", 2+1), (A, "القيمة 30 في بيانات", 2), (A, "TP = 30 وFP = 10", 30/40), (A, "بخمسة أقسام", 5), (A, "لثلاث ساعات ونصف", 6.8*3.5+45),
 (A, "دالة سيغمويد عند الصفر", .5), (A, "إنتروبي مجموعة كلها", 0), (A, "المسافة الإقليدية بين", math.hypot(3, 4)), (A, "‖w‖ = 4", .5), (A, "P(مزعج) = 0.5", .3/.4), (A, "مركز المجموعة", 5), (A, "إنتروبي مجموعة نصفها", 1), (A, "95٪ سليمة", 95),
 (Y, "لخمسة أشخاص", 10), (Y, "رمز من 4 أرقام", 10**4),
 (C_, "ناتج 17 / 5", 17//5), (C_, "ناتج 17 % 5", 17 % 5), (C_, "قيمة 10 - 4 / 2", 8), (C_, "9 / 2 * 2", 9//2*2), (C_, "n = 508", 13), (C_, "r <= 5", 15), (C_, "حلقة خارجية 6", 24), (C_, "int m[3][4]", 12), (C_, "speed_for(50)", 60), (C_, "i -= 3", len(range(10, 0, -3))), (C_, "الأعداد الزوجية من 1 إلى 10", 30),
 (H, "22 g من CO₂", .5), (H, "0.5 mol في 250", 2), (H, "ناتج نظري 50", 80), (H, "C₃H₈", 5), (H, "E للألياف 200", 102), (H, "50 طبقة", 50*400e-12*100*1e6), (H, "[A] = 0.5", 2), (H, "E°(Ag⁺/Ag)", .46), (H, "12 V و5 Ah", 60), (H, "بطارية 4 Ah", 8), (H, "كتلته المولية 60", 60), (H, "2 kg منتجًا", 15), (H, "0.25 mol من NaOH", 10), (H, "8 g من CH₄", 22),
 (T, "−40 °م", -40), (T, "2 kg ماء 10", 2*4.186*10), (T, "Q = 800 J", 500), (T, "2000 J ويبذل 500", 25), (T, "بين 500 K و300 K", 40), (T, "COP = 4", 800), (T, "600 J دخلت", 2), (T, "من 600 إلى 800 K", 62.5), (T, "COP = 3.5", 7), (T, "0.2 kg ماء عند 100", .2*2256),
 (M, "108 km/h", 30), (M, "سقط من السكون 2 s", .5*g*4), (M, "s = 2t² + 3t", 19), (M, "v = 10 m/s في دائرة", 5), (M, "قوة 24 N", 4), (M, "كتلة 2 kg بسرعة 3", 9), (M, "كرة تسقط من 5 m", math.sqrt(2*g*5)), (M, "قوة 100 N بسرعة 4", 400), (M, "كرة 0.5 kg", 7), (M, "3 kg عند x = 0", 1), (M, "300 rpm تساوي", 300*2*math.pi/60), (M, "عجلة R = 0.3", 3), (M, "قرص 4 kg", .5), (M, "عزم 6 N·m", 20), (M, "k = 100 N/m", 10), (M, "تعجيل 3 m/s² لمدة 5", 37.5), (M, "قرص يتدحرج نسبتها", 1.5),
 (K, "خطر انخفض من 4٪", 2), (K, "مرض يصيب 1٪", 100*.009/(.009+.099)), (K, "ربح 50 باحتمال", 15),
 ("engineering-drawing-autocad", "طول 2 m بمقياس", 100), ("engineering-drawing-autocad", "إفراد أسطوانة d = 20", 20*math.pi), ("engineering-drawing-autocad", "مخروط r = 20", 90), ("engineering-drawing-autocad", "بعد حدّاه", .1),
 ("engineering-workshops", "240 V ومقاومة 3", 80), ("engineering-workshops", "أصفر، بنفسجي", 47), ("engineering-workshops", "473 على", 47), ("engineering-workshops", "R = 2 kΩ وC", .1), ("engineering-workshops", "بعد زمن τ", 100*math.exp(-1)), ("engineering-workshops", "ثانوي 12 V", 12*math.sqrt(2)), ("engineering-workshops", "مقاومة LED", 500),
 ("python-programming", "Dense بـ 10", 210),
]: pick(*a)
# ---------- 3) الأمثلة المحلولة ----------
# الدلوين بالبحث بالعرض
q, seen = deque([(0, 0, 0)]), {(0, 0)}
while q:
    x, y, d = q.popleft()
    if x == 2: break
    t1, t2 = min(x, 3-y), min(y, 4-x)
    for s in [(4, y), (x, 3), (0, y), (x, 0), (x-t1, y+t1), (x+t2, y-t2)]:
        if s not in seen: seen.add(s); q.append((*s, d+1))
ok("الدلوان: ستة أفعال", d == 6)
G = {"S": {"A": 1, "B": 4}, "A": {"B": 2, "G": 12}, "B": {"G": 5}, "G": {}}; h = dict(S=7, A=6, B=4, G=0)
pq = [(7, 0, "S", "S")]
while pq:
    f, c, u, p = heapq.heappop(pq)
    if u == "G": break
    for v, w in G[u].items(): heapq.heappush(pq, (c+w+h[v], c+w, v, p+v))
ok("A*", (p, c) == ("SABG", 8)); hs = dict(S=8, A=7, B=5, G=0); ok("h مقبولة ومتسقة", all(h[k] <= hs[k] for k in h) and all(h[u] <= w + h[v] for u in G for v, w in G[u].items()))
ok("الجشع 9", 4+5 == 9)
x, y = np.array([1, 2, 3, 4]), np.array([52, 58, 66, 72]); ok("الانحدار", np.allclose(np.polyfit(x, y, 1), [6.8, 45]))
Hh = lambda p: -p*math.log2(p)-(1-p)*math.log2(1-p); ok("كسب المعلومات", near(1-Hh(.8), .278, .01))
ok("التقييم", near(170/200, .85) and near(40/60, .667) and near(2*.8*(2/3)/(.8+2/3), .727))
from sklearn.cluster import KMeans
km = KMeans(2, init=np.array([[1.], [2.]]), n_init=1).fit(np.array([[1.], [2.], [9.], [10.]])); ok("k-means", sorted(km.cluster_centers_.ravel()) == [1.5, 9.5] and near(km.inertia_, 1))
ok("مرشح البريد", near(.2/.23, .87)); ok("z", near((30-20)/np.std([10, 20, 30]), 1.225))
ok("كلمات المرور", near(94**8, 6.1e15) and near(26**15, 1.68e21, .02) and near(26**15/94**8, 275e3, .02))
import hashlib; caesar = lambda s, k: "".join(chr((ord(c)-65+k) % 26+65) for c in s); ok("قيصر", caesar("SAFE", 3) == "VDIH" and caesar("BAG", 3) == "EDJ")
ok("محدِّد", near(min(2/2, .75)*2*18, 27) and near(21.6/27, .8)); ok("طلاء", near(2*3600*63.55/(2*96485), 2.37)); ok("تآكل", near(87.6*200/(7.87*50*720), .0618)); ok("ألياف", near(230*.6+3*.4, 139.2))
ok("مقاومة نوعية", near(400/7.85, 51) and near(280/2.7, 104, .01)); ok("Kc", near(.1**2/(.5*.2**3), 2.5)); ok("تخمر", near(92/180*100, 51.1)); ok("بطارية", near(11.1*2.2, 24.42) and near(1.6, .8*2.2/1.1))
ok("ثلج", near(.5*334000+.5*4186*20, 208860)); ok("متساوي الحرارة", near(8.314*300*math.log(2), 1729)); ok("إنتروبي", 1000/250-1000/500 == 2 and near(334000/273, 1223))
ok("كبح", near(400/12+20, 53.3)); ok("مقذوف", near(2*20*.5/g, 2.04) and near(100/(2*g), 5.1) and near(400*math.sin(math.pi/3)/g, 35.3))
ok("سحب", near((50-.2*98.1)/10, 3.04)); ok("مصعد", near(70*(g+2), 826.7)); ok("منعطف", near(math.sqrt(.7*g*50), 18.5) and near(math.hypot(5, 2), 5.39)); ok("رافع", near(200*g*.5/.8, 1226)); ok("نابض", near(math.sqrt(8/.5), 4))
v = np.linalg.solve([[2, 1], [-1, 1]], [12, 3]); ok("تصادم", np.allclose(v, [3, 6])); ok("وسادة", near(5*12/.005, 12000) and near(5*12/.06, 1000)); ok("عجلة", near(120*2*math.pi/60, 12.57) and near(12.57*.05, .628))
ok("ذراع", near(1.2/(2*.36/3), 5) and near(1.2/(.24+.5*.36), 2.86)); ok("كاميرا", near(math.sqrt(4000)/(2*math.pi), 10.07) and near(math.sqrt(16000)/(2*math.pi), 20.1) and near(2*math.sqrt(1000), 63.2))
ok("معدل الأساس", near(95/(95+.05*99900)*100, 1.87, .02)); ok("EVPI", near(.4*100-(.4*100-.6*30), 18)); ok("مصدر القدرة", near(9*math.sqrt(2)-1.4, 11.33) and near(.2/(100*.0022), .91)); ok("شحن", near(12*(1-math.exp(-1)), 7.58, .002))
ok("خلوص", near(20-19.993, .007) and near(20.021-19.98, .041)); ok("مخروط", near(360*30/50, 216)); ok("منظور L", 60*30*40-40*30*25 == 42000); ok("صعق", near(220/20000, .011) and near(220/2000, .11)); ok("فهرنهايت", near(5/9*(75-32), 23.89))
print(f"{n} فحصًا، {len(fails)} إخفاقًا"); sys.exit(bool(fails))

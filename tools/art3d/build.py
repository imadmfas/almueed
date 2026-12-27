"""python3 tools/art3d/build.py <مجلد الإخراج> <الحجم> <العينات> [أسماء]"""
import sys, os, traceback; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from items2 import *
out, S, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); only = sys.argv[4:]
J = {k: (lambda f=f: f(), S, S, 22) for k, f in {**ITEMS, **ITEMS2}.items()}
for p, r in (('hello', 14), ('think', -16), ('cheer', 0), ('rest', 14)): J['m_'+p] = (lambda p=p, r=r: mueed(p, rot=(0, 0, r)), S, S, 12)
J['hero'] = (hero, int(S*1.9), int(S*1.75), 16)
for n, (f, w, h, e) in J.items():
    if only and n not in only: continue
    try: reset(); f(); render(f'{out}/{n}.png', w, h, spp, e, pad=1.04); print('ok', n, flush=True)
    except Exception: traceback.print_exc()

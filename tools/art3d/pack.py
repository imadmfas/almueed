"""python3 tools/art3d/pack.py <مجلد صور PNG>: يقص الفراغ، ويحفظ webp بحجمين في assets/art، ويكتب الأبعاد في brand.js."""
import sys, glob, os, re, json
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); O = R + 'assets/art/'; os.makedirs(O + 's', exist_ok=True); D = {}
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    n = os.path.basename(f)[:-4]; m = Image.open(f); m = m.crop(m.getchannel('A').point(lambda a: 255 if a > 6 else 0).getbbox()); D[n] = m.size
    m.save(f'{O}{n}.webp', quality=82, method=6); s = m.copy(); s.thumbnail((96, 96), Image.LANCZOS)
    if n != 'hero': s.save(f'{O}s/{n}.webp', quality=84, method=6)
p = R + 'assets/js/brand.js'; t = open(p, encoding='utf8').read(); open(p, 'w', encoding='utf8').write(re.sub(r'/\*DIM\*/.*?/\*END\*/', lambda _: '/*DIM*/' + json.dumps(D, separators=(',', ':')).replace('"', '') + '/*END*/', t)); print(len(D))

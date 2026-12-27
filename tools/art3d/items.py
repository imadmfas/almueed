"""مجسمات الخدمات والمقررات. كل دالة تبني مشهدًا واحدًا."""
from mueed import *
from kit import _fin
def book(par, w, d, h, c, loc=(0, 0, 0), rot=(0, 0, 0)):
    g = grp(loc, rot, 1, par); cv = mat(c); t = .055
    box((w, d, t), cv, (0, 0, t/2), r=.03, par=g); box((w, d, t), cv, (0, 0, h-t/2), r=.03, par=g); box((t*1.6, d, h), cv, (-w/2+t*.6, 0, h/2), r=.045, par=g)
    box((w-.12, d-.12, h-2*t+.01), mat('cream', .8, 0), (.03, 0, h/2), r=.02, par=g)
    for y in (-.28, .28): box((t*1.7, .06, h+.012), GOLD(), (-w/2+t*.55, y*d, h/2), r=.02, par=g)
    return g
def courses():
    g = grp(rot=(0, 0, -28)); z = 0
    for w, d, h, c, r in [(1.9, 1.35, .34, 'violet', 4), (1.75, 1.25, .28, 'teal', -7), (1.6, 1.15, .32, 'orange', 9)]: book(g, w, d, h, c, (0, 0, z), (0, 0, r)); z += h
    tube([(.35, -.62, z-.02), (.36, -.70, z-.18), (.34, -.68, z-.5)], .05, mat('pink'), par=g)
    lathe(smoothp([(0, 0), (.34, 0), (.38, .05), (.36, .30), (.40, .52), (.36, .54), (.32, .30), (0, .26)]), mat('white'), (-.25, .05, z), par=g)
    for x, y, a, c in [(-.32, .02, 9, 'pink'), (-.16, .12, -12, 'gold'), (-.24, -.04, -3, 'indigo')]: cyl(.05, .85, mat(c), (x, y, z+.62), (4, a, 0), par=g); lathe([(.05, 0), (.012, .14), (0, .15)], mat('cream'), (x+math.sin(math.radians(a))*.43, y-.03, z+1.04), (4, a, 0), par=g)
def ebook():
    g = grp(rot=(-48, 0, -20)); box((2.5, .10, 1.7), mat('indigo'), (0, .06, 0), r=.05, par=g)
    for s in (-1, 1):
        for k in range(4):
            n = 14; vs, fs = [], []; lift = .30-.055*k
            for i in range(n+1):
                u = i/n; x = s*u*(1.16-.01*k); y = -(math.sin(u*math.pi)**.8*lift*.9+.05*(4-k)*(1-u)*.6) - .02
                vs += [(x, y, -.78), (x, y, .78)]
            fs = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)]; me = D.meshes.new('p'); me.from_pydata(vs, [], fs); o = D.objects.new('p', me); C.scene.collection.objects.link(o); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .03; _fin(o, mat('white' if k == 0 else 'cream', .6, .1), par=g)
    pg = lambda s, u: (s*u*1.16, -(math.sin(u*math.pi)**.8*.27+.06*(1-u)+.055))
    for i, L in enumerate([.8, .7, .8, .5]):
        tube([(*pg(-1, u), .46-.2*i) for u in (.2, .35, .5, .2+L*.75)], .026, mat('lilac'), par=g)
    tube([(*pg(1, u), z) for u, z in [(.18, -.15), (.34, .1), (.5, -.02), (.66, .32), (.82, .42)]], .035, mat('pink'), par=g)
    q = grp((0, 0, 1.28), (0, 0, -8)); cyl(.40, .20, mat('violet'), rot=(90, 0, 0), par=q, b=.08); extr([[(-.12, -.17), (.19, 0), (-.12, .17)]], .08, mat('white'), (0, -.12, 0), par=q, b=.02); tor(.52, .035, GOLD(), (0, 0, 0), (90, 0, 0), q)
    for x, y, z, c, r in [(-.95, 0, .95, 'gold', .12), (.85, 0, 1.25, 'teal', .16), (1.15, 0, .75, 'pink', .09), (-.62, 0, 1.55, 'pink', .08)]: sph(r, mat(c), (x, y, z))
def check(par, loc, s=1, c='white'): tube([(-.12*s, 0, 0), (-.03*s, 0, -.10*s), (.15*s, 0, .13*s)], .035*s, mat(c), loc, par=par, smooth=False)
def exam():
    g = grp(rot=(0, 0, -20)); b = grp((0, 0, 0), (-10, 0, 0), 1, g); box((1.6, .12, 2.1), mat('violet'), r=.16, par=b); box((1.36, .06, 1.78), mat('white', .6, .1), (0, -.09, -.06), r=.08, par=b)
    box((.62, .16, .24), GOLD(), (0, -.10, .98), r=.08, par=b); tor(.12, .035, GOLD(), (0, -.08, 1.14), (90, 0, 0), b)
    for i, c in enumerate(['teal', 'teal', 'lilac']):
        z = .48-.5*i; sph(.17, mat(c), (-.42, -.14, z), (1, .45, 1), par=b); check(b, (-.43, -.24, z), .8) if i < 2 else None
        box((.62, .05, .09), mat('lilac'), (.2, -.13, z+.07), r=.045, par=b); box((.42, .05, .09), mat('#E5DEFF'), (.1, -.13, z-.10), r=.045, par=b)
    t = grp((.78, -.55, -.62), (4, 0, -10), 1, g); cyl(.52, .24, mat('orange'), rot=(90, 0, 0), par=t, b=.09); cyl(.40, .06, mat('white', .5, .2), (0, -.12, 0), (90, 0, 0), par=t)
    cyl(.09, .16, mat('coral'), (0, 0, .58), par=t); [cyl(.07, .12, mat('coral'), (s*.38, 0, .42), (0, s*42, 0), par=t) for s in (-1, 1)]
    tube([(0, -.18, 0), (0, -.18, .26)], .03, mat('night'), par=t); tube([(0, -.18, 0), (.17, -.18, -.07)], .03, mat('pink'), par=t); sph(.05, mat('night'), (0, -.18, 0), par=t)
def glass(c): return mat(c, .06, 1, 0, 0, .82)
def lab():
    """الإنبيق: دورق تقطير برقبة منحنية يصب في قنينة."""
    g = grp(rot=(0, 0, -10)); body = smoothp([(0, 0), (.45, .02), (.72, .30), (.74, .62), (.50, .98), (.24, 1.16), (.20, 1.35), (.24, 1.42)])
    lathe(body, glass('#D9CCFF'), (-.45, 0, .5), par=g); lathe(smoothp([(0, .04), (.42, .06), (.67, .32), (.69, .60), (.66, .68)])+[(0, .68)], mat('violet', .2, 1), (-.45, 0, .5), par=g)
    for x, y, z, r in [(-.7, -.60, 1.0, .07), (-.30, -.62, .85, .10), (-.5, -.64, .72, .05)]: sph(r, mat('lilac', .2, 1), (x, y, z), par=g)
    tube([(-.45, 0, 1.95), (-.38, 0, 2.28), (0, 0, 2.38), (.50, 0, 2.02), (.80, 0, 1.45), (.82, 0, 1.18)], .15, glass('#D9CCFF'), par=g, radii=[1.55, 1.7, 1.2, .75, .6, .55]); tor(.23, .05, GOLD(), (-.45, 0, 1.93), par=g)
    lathe(smoothp([(0, 0), (.36, .01), (.42, .10), (.38, .45), (.16, .72), (.15, .95), (.19, 1.0)]), glass('#C9FFF4'), (.82, 0, .06), par=g); lathe([(0, .04), (.33, .04), (.385, .12), (.35, .42), (0, .42)], mat('teal', .2, 1), (.82, 0, .06), par=g)
    tor(.46, .07, GOLD(), (-.45, 0, .50), par=g); [tube([(-.45+.44*math.cos(a), .44*math.sin(a), .48), (-.45+.6*math.cos(a), .6*math.sin(a), .02)], .055, GOLD(), par=g) for a in (-.5, 1.6, 3.7)]
    lathe(smoothp([(0, .42), (.05, .34), (.15, .20), (.13, .06), (0, .02)]), mat('orange', .4, .2, 0, 1.2), (-.45, 0, .02), par=g); cyl(1.55, .10, mat('indigo'), (.12, 0, -.05), par=g, b=.05)
def national():
    g = grp(rot=(0, 0, -30)); t = grp((0, 0, 0), (-8, 0, 0), 1, g)
    for i, (r, c) in enumerate([(1.1, 'pink'), (.86, 'white'), (.62, 'pink'), (.38, 'white'), (.17, 'gold')]): cyl(r, .26-.0*i, mat(c), (0, -.05*i, 0), (90, 0, 0), par=t, b=.05)
    a = grp((0, -.28, 0), (24, 0, 28), 1, t); tube([(0, 0, 0), (0, -1.35, 0)], .055, mat('indigo'), par=a)
    for k in range(3): extr([[(0, 0), (.24, .14), (.24, .46), (0, .34)]], .05, mat('teal'), (0, -1.02, 0), (90, 120*k, 90), par=grp((0, 0, 0), (0, 120*k, 0), 1, a), b=.015) if 0 else None
    for k in range(3):
        f = grp((0, -1.18, 0), (0, 120*k+30, 0), 1, a); box((.05, .46, .26), mat('teal'), (0, 0, .15), r=.024, par=f)
    for s in (-1, 1): tube([(s*.45, .05, -.9), (s*.75, .25, -1.35)], .08, mat('deep'), par=g)
    tube([(0, .2, -.6), (0, .85, -1.35)], .08, mat('deep'), par=g)
def research():
    g = grp(rot=(0, 0, 32)); m, i = mat('white'), mat('violet'); box((1.5, 1.15, .20), mat('indigo'), (0, 0, .10), r=.10, par=g)
    tube([(.42, 0, .2), (.66, 0, .75), (.60, 0, 1.35), (.22, 0, 1.72)], .15, m, par=g); box((.95, .8, .10), mat('night'), (-.12, 0, .82), r=.05, par=g); box((.5, .3, .03), mat('mint', .1, 1), (-.16, -.05, .885), r=.01, par=g); sph(.07, mat('pink'), (-.16, -.05, .91), (1, 1, .4), par=g)
    t = grp((-.02, 0, 1.55), (0, -24, 0), 1, g); cyl(.22, .95, i, (0, 0, .12), par=t, b=.06); cyl(.17, .30, m, (0, 0, .70), par=t); cyl(.21, .12, mat('night'), (0, 0, .88), par=t); tor(.225, .035, GOLD(), (0, 0, .42), par=t); tor(.225, .035, GOLD(), (0, 0, -.22), par=t); cyl(.13, .32, GOLD(), (0, 0, -.46), par=t); cyl(.09, .12, mat('teal'), (0, 0, -.66), par=t)
    for z, r in ((.62, .20), (1.05, .15)): cyl(r, .5, GOLD(), (.63, 0, z), (90, 0, 0), par=g, b=.05)
def university():
    """بوابة جامعية بعقد مدبب وأبراج، من عمارة المدارس العراقية القديمة."""
    g = grp(rot=(0, 0, -26)); w, dk = mat('#F3E3C3', .6, .15), mat('indigo')
    box((3.0, 1.3, .16), mat('violet'), (0, 0, -.08), r=.06, par=g); box((2.7, 1.1, .12), mat('lilac'), (0, 0, .05), r=.05, par=g)
    for s in (-1, 1):
        box((.85, .7, 1.05), w, (s*.95, .05, .62), r=.05, par=g)
        for k in (-1, 1): extr([arch(.24, .52, .30)], .06, dk, (s*.95+k*.19, -.33, .34), par=g, b=.012)
        box((.92, .76, .10), mat('teal'), (s*.95, .05, 1.17), r=.04, par=g); [box((.13, .13, .16), w, (s*.95+k*.29, -.24, 1.28), r=.03, par=g) for k in (-1, 0, 1)]
    o = [(-.62, 0), (-.62, 1.86), (.62, 1.86), (.62, 0)]; extr([o, [(x, y+.001) for x, y in arch(.74, 1.42, .82)]], .62, w, (0, -.12, .10), par=g, b=.03); extr([arch(.78, 1.46, .82)], .12, mat('deep'), (0, .10, .10), par=g, b=.02)
    tube([(x, 0, y) for x, y in arch(.80, 1.47, .84)], .035, mat('teal'), (0, -.44, .10), par=g, smooth=False); box((1.34, .74, .12), mat('teal'), (0, -.12, 2.0), r=.04, par=g)
    lathe(smoothp([(.42, 0), (.47, .12), (.44, .34), (.26, .58), (.05, .74), (0, .78)]), mat('violet', .3, .6), (0, -.10, 2.06), par=g); cyl(.43, .12, w, (0, -.10, 2.08), par=g); sph(.07, GOLD(), (0, -.10, 2.88), par=g); lathe([(.03, 0), (.01, .22), (0, .23)], GOLD(), (0, -.10, 2.93), par=g)
    box((.5, .3, .06), mat('cream'), (0, -.62, .10), r=.02, par=g)
def bubble(par, w, h, c, loc, tail, rot=(0, 0, 0)):
    g = grp(loc, rot, 1, par); box((w, .34, h), mat(c), r=.165, par=g, seg=8); lathe([(.17, 0), (.10, -.18), (.0, -.36)], mat(c), (tail*w*.28, 0, -h/2+.08), (0, -tail*22, 0), par=g); return g
def translator():
    g = grp(rot=(0, 0, -12)); a = bubble(g, 1.55, 1.25, 'violet', (-.42, .12, .52), -1, (0, 0, -6)); text('ض', 1.85, mat('white'), (0, -.20, .30), par=a, font='/tmp/am.ttf')
    b = bubble(g, 1.35, 1.05, 'teal', (.58, -.42, -.45), 1, (0, 0, 6)); text('A', .85, mat('white'), (0, -.22, 0), par=b)
    tube([(.62, 0, 1.0), (.98, 0, .92), (1.08, 0, .52)], .055, GOLD(), par=g); lathe([(.14, 0), (0, -.22)], GOLD(), (1.08, 0, .50), par=g)
    tube([(-.62, -.2, -.95), (-.98, -.2, -.86), (-1.08, -.2, -.46)], .055, GOLD(), par=g); lathe([(.14, 0), (0, .22)], GOLD(), (-1.08, -.2, -.48), par=g)
def planner():
    g = grp(rot=(0, 0, -24)); c = grp((0, 0, 0), (-12, 0, 0), 1, g); box((2.0, .22, 1.8), mat('white', .5, .2), r=.10, par=c); box((2.0, .25, .50), mat('pink'), (0, 0, .67), r=.10, par=c)
    for x in (-.6, -.2, .2, .6): tor(.12, .032, GOLD(), (x, 0, .93), (0, 90, 0), c)
    for r in range(3):
        for k in range(4):
            hot = (r, k) == (1, 2); box((.30, .08, .26), mat('violet' if hot else ['#E5DEFF', '#D5F5EE', '#E5DEFF', '#FFE9C7'][(r+k) % 4]), (-.63+.42*k, -.12-(.04 if hot else 0), .20-.37*r), r=.035, par=c)
    check(c, (.21, -.24, -.17), .7); box((2.2, .9, .12), mat('indigo'), (0, .1, -.98), r=.05, par=g)
    b = grp((1.0, -.52, -.52), (0, 0, 0), 1, g); lathe(smoothp([(0, .62), (.10, .60), (.24, .42), (.28, .12), (.40, -.06), (.38, -.12), (0, -.12)]), GOLD(), (0, 0, 0), par=b); sph(.09, mat('coral'), (0, 0, -.15), par=b); sph(.06, GOLD(), (0, 0, .66), par=b)
def career():
    g = grp(rot=(0, 0, -24)); box((2.1, .7, 1.35), mat('orange'), r=.20, par=g, seg=8); box((2.14, .74, .16), mat('#C97508'), (0, 0, .06), r=.06, par=g); tube([(-.38, 0, .62), (-.36, 0, .95), (0, 0, 1.0), (.36, 0, .95), (.38, 0, .62)], .08, mat('deep'), par=g); box((.32, .14, .30), GOLD(), (0, -.38, .04), r=.06, par=g)
    p = grp((.72, -.62, .18), (-6, 8, 8), 1, g); box((.98, .07, 1.28), mat('white', .5, .2), r=.034, par=p); sph(.17, mat('violet'), (0, -.06, .32), (1, .4, 1), par=p); lathe(smoothp([(0, .22), (.12, .20), (.24, .08), (.26, 0)])+[(0, 0)], mat('violet'), (0, -.05, -.08), par=p); [box((w, .04, .07), mat('lilac'), (0, -.05, z), r=.02, par=p) for w, z in ((.66, -.22), (.50, -.36), (.60, -.50))]
def trophy():
    g = grp(rot=(0, 0, -16)); G = mat('gold', .22, .6, .6); lathe(smoothp([(0, .02), (.12, .02), (.14, .12), (.10, .34), (.22, .50), (.58, .82), (.72, 1.30), (.74, 1.62)])+[(.68, 1.64), (.62, 1.30), (.40, .85), (0, .72)], G, (0, 0, .42), par=g)
    for s in (-1, 1): tube([(s*.70, 0, 1.92), (s*1.12, 0, 1.92), (s*1.10, 0, 1.45), (s*.55, 0, 1.18)], .07, G, par=g)
    cyl(.46, .16, mat('violet'), (0, 0, .36), par=g); box((1.15, .95, .34), mat('deep'), (0, 0, .12), r=.08, par=g); box((.6, .05, .16), G, (0, -.48, .12), r=.02, par=g)
    extr([star(.34, .16)], .12, mat('white', .3, .6), (0, -.72, 1.58), (82, 0, 0), par=g, b=.03)
    for x, y, z, c, r in [(-1.1, -.3, 2.35, 'pink', .10), (1.15, -.2, 2.45, 'teal', .13), (-.75, 0, 2.62, 'violet', .08), (.55, 0, 2.72, 'orange', .07)]: sph(r, mat(c), (x, y, z), par=g)
def flame():
    g = grp()
    def fl(R, H, bend, m, loc, sq=.62):
        o = lathe(smoothp([(0, 0), (.55*R, .04*H), (.95*R, .20*H), (R, .36*H), (.78*R, .56*H), (.42*R, .76*H), (.15*R, .92*H), (0, H)]), m, loc, par=g)
        for v in o.data.vertices: t = v.co.z/H; v.co.x += bend*(t**2.2) - bend*.35*math.sin(t*math.pi); v.co.y *= sq
    fl(.80, 2.3, .30, mat('#F97316', .3, .7), (0, 0, 0)); fl(.42, 1.35, -.42, mat('#F97316', .3, .7), (-.46, 0, .22)); fl(.36, 1.05, .34, mat('#F97316', .3, .7), (.52, 0, .20))
    fl(.52, 1.35, .16, mat('#FBBF24', .3, .7), (0, -.30, .06)); fl(.28, .72, .08, mat('#FFF3C4', .3, .5), (0, -.52, .10))
def gem():
    g = grp(rot=(0, 0, 18)); m = mat('violet', .12, 1); vs = [(0, 0, -1)]+[(math.cos(i*math.pi/4)*.95, math.sin(i*math.pi/4)*.95, .22) for i in range(8)]+[(math.cos((i+.5)*math.pi/4)*.58, math.sin((i+.5)*math.pi/4)*.58, .62) for i in range(8)]
    fs = [(0, 1+(i+1) % 8, 1+i) for i in range(8)]+[(1+i, 1+(i+1) % 8, 9+i) for i in range(8)]+[(1+(i+1) % 8, 9+(i+1) % 8, 9+i) for i in range(8)]+[tuple(range(9, 17))]
    me = D.meshes.new('g'); me.from_pydata(vs, [], fs); o = D.objects.new('g', me); C.scene.collection.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .03; b.segments = 3; _fin(o, m, par=g, smooth=False)
# ---- أغلفة المقررات ----
def c_code():
    g = grp(rot=(0, 0, -24)); box((2.2, 1.45, .12), mat('lilac'), (0, 0, 0), r=.055, par=g); s = grp((0, .70, .05), (-16, 0, 0), 1, g); box((2.2, .10, 1.45), mat('lilac'), (0, 0, .72), r=.05, par=s); box((2.0, .04, 1.25), mat('night', .2, .8), (0, -.05, .74), r=.02, par=s)
    for z, x, w, c in [(1.15, -.55, .5, 'pink'), (1.15, .1, .6, 'teal'), (.95, -.3, .7, 'gold'), (.75, -.2, .5, 'lilac'), (.75, .4, .4, 'pink'), (.55, -.45, .7, 'teal'), (.35, -.65, .3, 'gold')]: box((w, .03, .09), mat(c, .4, 0, 0, .7), (x, -.08, z), r=.014, par=s)
    for r in range(4): [box((.17, .17, .05), mat('white'), (-.83+.208*k, .30-.21*r, .075), r=.02, par=g) for k in range(9)]
    box((.7, .30, .03), mat('white'), (0, -.55, .065), r=.014, par=g); q = grp((1.05, -.75, .75), (0, 0, 8), 1, g)
    box((.85, .22, .62), mat('violet'), r=.10, par=q); tube([(-.12, -.14, .14), (-.26, -.14, 0), (-.12, -.14, -.14)], .035, mat('white'), par=q, smooth=False); tube([(.12, -.14, .14), (.26, -.14, 0), (.12, -.14, -.14)], .035, mat('white'), par=q, smooth=False)
def c_draw():
    g = grp(rot=(0, 0, -18)); box((2.6, 1.8, .10), mat('white', .6, .1), (0, 0, 0), r=.04, par=g); [box((2.4, .012, .012), mat('lilac'), (0, y, .053), r=.004, par=g) for y in (-.6, -.3, 0, .3, .6)]
    box((.72, .72, .72), mat('teal'), (-.62, .22, .42), (0, 0, 20), r=.05, par=g); lathe([(.36, 0), (0, .82)], mat('pink'), (.10, .58, .06), par=g)
    extr([[(0, 0), (1.3, 0), (0, 1.0)], [(.22, .2), (.68, .2), (.22, .56)]], .06, mat('orange', .2, 1), (.10, -.72, .10), (0, 0, 8), par=g, b=.015)
    k = grp((.72, .10, 1.62), (0, 0, 20), 1, g); [tube([(0, 0, 0), (s*.42, 0, -1.35)], .055, mat('indigo', .3, .8), par=k) or lathe([(.05, 0), (0, -.18)], GOLD(), (s*.43, 0, -1.37), (0, -s*17, 0), par=k) for s in (-1, 1)]; cyl(.14, .16, GOLD(), (0, 0, 0), (90, 0, 0), par=k); cyl(.05, .28, mat('indigo'), (0, 0, .22), par=k)
def c_math():
    g = grp(rot=(0, 0, -14)); tube([(-1.1, 0, -.15), (-.65, 0, .72), (-.15, 0, -.35), (.35, 0, .85), (.85, 0, .55), (1.2, 0, 1.15)], .09, mat('pink'), par=g)
    tube([(-1.25, .25, -.9), (1.35, .25, -.9)], .05, mat('lilac'), par=g); tube([(-1.25, .25, -.9), (-1.25, .25, 1.3)], .05, mat('lilac'), par=g); [lathe([(.12, 0), (0, .22)], mat('lilac'), l, r, par=g) for l, r in (((1.35, .25, -.9), (0, 90, 0)), ((-1.25, .25, 1.3), (0, 0, 0)))]
    [box((.34, .34, h), mat(c), (x, .12, -.88+h/2), r=.06, par=g) for x, h, c in ((-.85, .5, 'teal'), (-.40, .35, 'violet'), (.05, .75, 'orange'), (.50, 1.0, 'teal'), (.95, 1.25, 'violet'))]
    tor(.30, .12, GOLD(), (-.55, -.45, 1.22), (62, 20, 0), g); sph(.13, mat('white'), (.35, -.05, .88), par=g)
def c_phys():
    g = grp(rot=(0, 0, 10)); sph(.36, mat('orange'), par=g); [sph(.20, mat(c), p, par=g) for c, p in (('coral', (.22, -.24, .12)), ('orange', (-.20, -.26, -.10)), ('coral', (-.10, -.14, .28)), ('orange', (.12, -.24, -.24)))]
    for i, (r, c) in enumerate([((72, 0, 0), 'violet'), ((72, 60, 0), 'teal'), ((72, -60, 0), 'pink')]):
        a = grp(rot=r, par=g); n = 48; tube([(1.35*math.cos(2*math.pi*k/n), .62*math.sin(2*math.pi*k/n), 0) for k in range(0, n, 2)], .042, mat('lilac'), par=a, cyc=True); t = .6+i*1.9; sph(.14, mat(c), (1.35*math.cos(t), .62*math.sin(t), 0), par=a)
def c_chem():
    g = grp(rot=(0, 0, -20)); P0 = [(-.8, 0, .2), (0, 0, .75), (.8, .1, .3), (.55, -.2, -.6), (-.45, -.1, -.7), (1.5, .1, .75), (-1.45, .1, .65)]; [tube([P0[a], P0[b]], .085, mat('white'), par=g) for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 0), (2, 5), (0, 6))]; [sph(r, mat(c, .25, .8), p, par=g) for p, r, c in zip(P0, (.36, .42, .34, .40, .32, .22, .24), ('teal', 'violet', 'pink', 'orange', 'teal', 'lilac', 'gold'))]
def c_arab():
    g = grp(rot=(0, 0, -16)); lathe(smoothp([(0, 0), (.55, .01), (.66, .10), (.62, .50), (.40, .72), (.34, .80), (.40, .88)])+[(.30, .88), (.28, .76), (0, .74)], mat('indigo', .2, .9), (-.62, 0, -.85), par=g); tor(.37, .05, GOLD(), (-.62, 0, -.05), par=g); cyl(.29, .03, mat('night', .1, 1), (-.62, 0, -.08), par=g)
    pen(g, (-.30, -.05, .62), (0, 26, 0), 1.35); text('ض', 2.7, mat('pink', .3, .6), (.80, -.15, .12), par=g, font='/tmp/am.ttf', depth=.30); box((2.8, 1.2, .10), mat('cream', .7, .1), (.05, 0, -.90), r=.045, par=g)
def c_work():
    g = grp(rot=(0, 0, -14)); n = 12; pl = []
    for i in range(n):
        for da, r in ((-.42, .86), (-.24, 1.08), (.24, 1.08), (.42, .86)): a = 2*math.pi*(i+da*.9)/n; pl.append((r*math.cos(a), r*math.sin(a)))
    hole = [(.40*math.cos(t*math.pi/18), .40*math.sin(t*math.pi/18)) for t in range(36)]; extr([pl, hole], .42, mat('violet', .3, .6), (-.35, .2, .1), par=g, b=.05); tor(.52, .05, GOLD(), (-.35, -.02, .1), (90, 0, 0), g)
    extr([[(x*.55, y*.55) for x, y in pl], [(x*.6, y*.6) for x, y in hole]], .34, mat('teal', .3, .6), (.92, 0, .82), par=g, b=.04)
    w = grp((.55, -.45, -.45), (0, 42, 0), 1, g); box((.26, .14, 1.5), mat('orange', .3, .6, .1), r=.06, par=w); extr([[(.42*math.cos(math.radians(a)), .42*math.sin(math.radians(a))) for a in range(125, 416, 10)]+[(.14, .10), (.14, -.05), (-.14, -.05), (-.14, .10)]], .16, mat('orange', .3, .6, .1), (0, 0, .92), par=w, b=.03)
def malwiya(par=None, loc=(0, 0, 0), s=1):
    """المئذنة الملوية: مخروط يلتف حوله طريق صاعد ذهبي."""
    g = grp(loc, (0, 0, 0), s, par); w = mat('#EBD6AE', .65, .1); box((2.0, 2.0, .34), w, (0, 0, .17), r=.05, par=g); box((2.24, 2.24, .10), mat('violet'), (0, 0, .03), r=.04, par=g)
    H, R0, R1, T, n = 2.9, .92, .26, 5, 400; vs, fs = [], []   # سطح حلزوني متدرج: لكل زاوية وارتفاع نصف قطر يصغر مع كل لفة
    m = 200; a = 96
    for j in range(m+1):
        z = H*j/m
        for i in range(a):
            th = i/a; f = (z/H*T - th); k = math.floor(f); fr = f-k; q = max(0, min(1, (k+th)/T)); r = R0+(R1-R0)*q - (R0-R1)/T*(.9*fr**6)
            vs.append((r*math.cos(2*math.pi*th), r*math.sin(2*math.pi*th), .34+z))
    fs = [(j*a+i, j*a+(i+1) % a, (j+1)*a+(i+1) % a, (j+1)*a+i) for j in range(m) for i in range(a)]; me = D.meshes.new('mw'); me.from_pydata(vs, [], fs); o = D.objects.new('mw', me); C.scene.collection.objects.link(o); _fin(o, w, par=g)
    pt = []
    for i in range(0, 241):
        q = i/240; th = q*T; r = R0+(R1-R0)*q+.015; pt.append((r*math.cos(2*math.pi*th), r*math.sin(2*math.pi*th), .34+H*q+.02))
    tube(pt, .034, mat('gold', .25, .5, .4), par=g, smooth=False); cyl(.25, .42, w, (0, 0, .34+H+.18), par=g); [extr([arch(.10, .26, .15)], .04, mat('deep'), (.245*math.sin(t), -.245*math.cos(t), .34+H+.04), (90, 0, math.degrees(t)), par=g, b=.008) for t in (-1.1, -.35, .4, 1.15)]; cyl(.29, .06, GOLD(), (0, 0, .34+H+.41), par=g); sph(.06, GOLD(), (0, 0, .34+H+.50), par=g)
    return g
def palm(par, loc, s=1, rz=0):
    g = grp(loc, (0, 0, rz), s, par); [cyl(.10-.004*i, .16, mat('#B9793F' if i % 2 else '#A5672F', .7, .1), (.012*i*i*.35, 0, .08+.145*i), (0, 1.5*i, 0), par=g, b=.05) for i in range(10)]; T = (.36, 0, 1.55)
    for k in range(9):
        a = 2*math.pi*k/9; d = (math.cos(a), math.sin(a)); tube([T, (T[0]+.42*d[0], T[1]+.42*d[1], T[2]+.24), (T[0]+.85*d[0], T[1]+.85*d[1], T[2]-.16)], .075, mat('teal' if k % 2 else '#0F9485', .5, .2), par=g, radii=[.6, 1.15, .3])
    [sph(.07, mat('orange'), (T[0]+.12*math.cos(a), T[1]+.12*math.sin(a), T[2]-.10), par=g) for a in (0, 1.5, 3, 4.5)]
def hero():
    g = grp(); cyl(2.75, .22, mat('#6D3BEA', .4, .4), (.1, .2, -.11), par=g, b=.10); cyl(2.45, .10, mat('lilac', .5, .2), (.1, .2, .03), par=g, b=.05)
    malwiya(g, (.62, .95, .08), 1.02); palm(g, (2.1, .55, .08), .92, -20); palm(g, (-1.55, 1.35, .08), 1.05, 150)
    b = grp((-1.35, -.35, .08), (0, 0, 14), 1, g); z = 0
    for w, d, h, c, r in ((1.45, 1.05, .26, 'indigo', 0), (1.35, .98, .22, 'pink', 8), (1.25, .92, .24, 'teal', -6)): book(b, w, d, h, c, (0, 0, z), (0, 0, r)); z += h
    mueed('hello', (-1.35, -.35, .08+z), (0, 0, 10), .86, g)
    q = grp((1.75, -.95, .08), (0, 0, -30), .62, g); sph(.55, mat('sky', .3, .7), (0, 0, .95), par=q); tor(.68, .045, GOLD(), (0, 0, .95), (70, 20, 0), q); cyl(.36, .10, GOLD(), (0, 0, .06), par=q); cyl(.06, .4, GOLD(), (0, 0, .24), par=q); [sph(r, mat('mint'), p, (1, 1, .9), par=q) for p, r in (((-.2, -.36, 1.1), .20), ((.22, -.36, .78), .17))]
    for x, y, z, c, r in ((-2.5, -.2, 2.9, 'pink', .15), (2.4, -.3, 3.1, 'teal', .19), (-.55, 0, 3.75, 'orange', .11), (1.95, .2, 4.0, 'violet', .12)): sph(r, mat(c), (x, y, z), par=g)
    tor(.20, .07, mat('teal'), (-2.35, -.2, 1.55), (60, 25, 0), g); extr([star(.24, .11)], .12, GOLD(), (2.55, -.2, 2.2), (84, 14, 0), par=g, b=.03)
ITEMS = dict(courses=courses, ebook=ebook, exam=exam, lab=lab, national=national, research=research, university=university, translator=translator, planner=planner, career=career, trophy=trophy, flame=flame, gem=gem, c_code=c_code, c_draw=c_draw, c_math=c_math, c_phys=c_phys, c_chem=c_chem, c_arab=c_arab, c_work=c_work)

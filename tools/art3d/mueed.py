"""شخصية المعيد: مساعد أكاديمي رقمي بسدارة عراقية وروب جامعي ووشاح ذهبي وقلم قصب."""
from kit import *
def sidara(par, loc=(0, 0, 0), rot=(0, 0, 0), s=1):
    g = grp(loc, rot, s, par)
    def shell(a, b, H, hmax, m, off=0, dip=0):
        n, k = 72, 16; vs, fs = [], []
        for j in range(k+1):
            h = hmax*j/k
            for i in range(n):
                t = 2*math.pi*i/n; y = math.sin(t); w = (1-h**1.9)*.90+.10
                lift = H*(.90+.13*y*y - .07*y); hh = h*(1-dip*(math.cos(t)**2)*h)
                vs.append((a*math.cos(t)*w, b*y*(1-.13*h*h), hh*lift))
        for j in range(k):
            for i in range(n): q = (i+1) % n; fs.append((j*n+i, j*n+q, (j+1)*n+q, (j+1)*n+i))
        me = D.meshes.new('s'); me.from_pydata(vs, [], fs); o = D.objects.new('s', me); C.scene.collection.objects.link(o)
        if hmax >= .99: pass
        so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .05; so.offset = 0; be = o.modifiers.new('b', 'SUBSURF'); be.levels = be.render_levels = 1
        _ = [setattr(p, 'use_smooth', True) for p in me.polygons]; me.materials.append(m); o.parent = g; return vs[-n:]
    shell(.56, .80, .62, 1.0, mat('#2A2170', .6, .1))
    top = shell(.62, .88, .62, .56, mat('#35298F', .6, .1), dip=.12)
    tube([top[i] for i in range(0, 72, 3)], .022, GOLD(), par=g, cyc=True)
    return g
def pen(par, loc, rot, s=1):
    g = grp(loc, rot, s, par); cyl(.055, 1.1, mat('#C98A3B', .5), (0, 0, 0), par=g); tor(.056, .014, GOLD(), (0, 0, .28), par=g); tor(.056, .014, GOLD(), (0, 0, -.30), par=g)
    lathe([(.055, 0), (.045, -.10), (.004, -.26)], mat('night'), (0, 0, -.55), par=g); return g
def mueed(pose='hello', loc=(0, 0, 0), rot=(0, 0, 0), s=1, par=None):
    g = grp(loc, rot, s, par); body = mat('white', .35, .5); robe = mat('#5B3FE0', .5, .2); robe2 = mat('#4A2FC4', .5, .2)
    lathe(smoothp([(0, 0), (.50, 0), (.60, .05), (.60, .14), (.50, .45), (.40, .80), (.30, 1.02), (.16, 1.10), (0, 1.11)]), robe, par=g)
    tor(.585, .035, GOLD(), (0, 0, .09), par=g)
    for sx in (-1, 1):       # الوشاح
        tube([(sx*.13, -.26, 1.05), (sx*.17, -.40, .82), (sx*.18, -.475, .55), (sx*.19, -.545, .30)], .055, mat('gold', .35, .4, .3), par=g)
    h = grp((0, 0, 1.62), {'think': (0, 7, -6), 'cheer': (-8, 0, 0), 'rest': (12, -6, 0)}.get(pose, (0, -4, 0)), 1, g)
    box((1.42, 1.06, 1.06), body, r=.44, par=h, seg=10); cyl(.17, .16, mat('lilac'), (0, 0, -.55), par=h)
    box((1.12, .22, .74), mat('#17123A', .15, 1), (0, -.47, -.02), r=.105, par=h, seg=8)
    f = -.60; gl = mat('#A7F3FF', .3, 0, 0, 3.2)
    def arc(cx, cz, w, up, r=.034): tube([(cx-w, f, cz), (cx, f-.012, cz+up), (cx+w, f, cz)], r, gl, par=h)
    if pose == 'cheer': arc(-.25, .03, .105, .11, .042); arc(.25, .03, .105, .11, .042); extr([[(-.15, .06), (.15, .06), (.11, -.05), (.05, -.10), (-.05, -.10), (-.11, -.05)]], .03, gl, (0, f+.01, -.17), par=h, b=.012)
    elif pose == 'rest': arc(-.25, .03, .10, -.04, .034); arc(.25, .03, .10, -.04, .034); arc(0, -.18, .05, 0, .024)
    else:
        dx = .05 if pose == 'think' else 0; dz = .07 if pose == 'think' else .03
        for sx in (-1, 1): sph(.088, gl, (sx*.25+dx, f+.03, dz), (1, .45, 1.45), par=h)
        arc(dx, -.16 if pose != 'think' else -.17, .10 if pose != 'think' else .06, -.055 if pose != 'think' else 0, .026)
    for sx in (-1, 1): cyl(.17, .14, mat('violet'), (sx*.74, 0, -.02), (0, 90, 0), par=h); cyl(.09, .18, GOLD(), (sx*.74, 0, -.02), (0, 90, 0), par=h)
    sidara(h, (.04, .02, .44), (3, -6, 66 if pose == 'think' else 34), .94)
    def arm(sx, e, w):
        tube([(sx*.33, -.04, .90), e, w], .125, robe2, par=g, radii=[1, 1.05, 1.2]); d = (Vector(w)-Vector(e)).normalized(); p = Vector(w)+d*.13
        tor(.125, .035, GOLD(), Vector(w)+d*.03, [math.degrees(a) for a in d.to_track_quat('Z', 'Y').to_euler()], g); sph(.155, body, p, par=g); return p
    if pose == 'hello':
        p = arm(1, (.78, -.12, .92), (1.02, -.22, 1.28)); [tube([p, p+Vector((a, -.02, b))], .05, body, par=g) for a, b in ((-.10, .23), (.02, .26), (.13, .20))]; tube([p, p+Vector((-.21, -.02, .07))], .05, body, par=g)
        q = arm(-1, (-.66, -.20, .62), (-.60, -.52, .60)); pen(g, q+Vector((0, -.05, .14)), (18, -24, 0), .95)
    elif pose == 'think':
        q = arm(1, (.70, -.24, .72), (.45, -.62, .90)); tube([q, q+Vector((-.08, -.03, .20))], .052, body, par=g)
        arm(-1, (-.64, -.22, .60), (-.30, -.58, .52))
    elif pose == 'cheer':
        for sx in (-1, 1):
            p = arm(sx, (sx*.76, -.06, 1.02), (sx*1.02, -.12, 1.52))
            if sx < 0: pen(g, p+Vector((0, -.08, .12)), (0, -18, 0), .9)
    else:
        for sx in (-1, 1): arm(sx, (sx*.62, -.14, .58), (sx*.42, -.50, .40))
    return g

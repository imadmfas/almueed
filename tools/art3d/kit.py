"""أدوات بناء المجسمات: خامة صلصالية واحدة، وإضاءة واحدة، وكاميرا متعامدة واحدة لكل الرسوم."""
import bpy, math, sys
from mathutils import Vector, Matrix
D, C = bpy.data, bpy.context
P = dict(violet='#7C3AED', indigo='#4F46E5', lilac='#C4B5FD', gold='#E5B93C', teal='#14B8A6', pink='#EC4899', orange='#F59E0B',
         white='#F7F4FF', night='#1B1740', deep='#3B2A9B', coral='#FB7185', sky='#60A5FA', cream='#FFF3DC', mint='#99F0DF', blush='#FBCFE8', slate='#8B86AD')
_m = {}
def lin(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c) + (1,)
def mat(c, rough=.42, coat=.35, metal=0, emit=0, trans=0):
    k = (c, rough, coat, metal, emit, trans)
    if k in _m: return _m[k]
    m = D.materials.new(str(k)); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    col = lin(P.get(c, c)); b.inputs['Base Color'].default_value = col; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .18; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = .15 if not metal else 0
    if emit: b.inputs['Emission Color'].default_value = col; b.inputs['Emission Strength'].default_value = emit
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = 1.25
    _m[k] = m; return m
GOLD = lambda: mat('gold', .28, .4, .55)
def _fin(o, m, loc=(0, 0, 0), rot=(0, 0, 0), par=None, smooth=True):
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    if m is not None: o.data.materials.clear(); o.data.materials.append(m if not isinstance(m, str) else mat(m))
    if smooth and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    if par: o.parent = par
    return o
def grp(loc=(0, 0, 0), rot=(0, 0, 0), s=1, par=None):
    e = D.objects.new('g', None); C.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]; e.scale = (s,)*3 if not isinstance(s, tuple) else s
    if par: e.parent = par
    return e
def box(size, m, loc=(0, 0, 0), rot=(0, 0, 0), r=.08, par=None, seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1); o = C.object; o.data.transform(Matrix.Diagonal((*size, 1)))
    b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, min(size)*.499); b.segments = seg; b.limit_method = 'NONE'
    return _fin(o, m, loc, rot, par)
def cyl(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), b=.04, par=None, v=72):
    b = min(b, h*.49, r*.9); n = 5
    pr = [(0, -h/2)] + [(r-b+b*math.sin(i/n*math.pi/2), -h/2+b-b*math.cos(i/n*math.pi/2)) for i in range(n+1)]
    pr += [(x, -z) for x, z in reversed(pr)]
    return lathe(pr, m, loc, rot, par, v)
def lathe(prof, m, loc=(0, 0, 0), rot=(0, 0, 0), par=None, v=72):
    vs, fs = [], []
    for x, z in prof:
        for i in range(v): a = 2*math.pi*i/v; vs.append((x*math.cos(a), x*math.sin(a), z))
    for j in range(len(prof)-1):
        for i in range(v): k = (i+1) % v; fs.append((j*v+i, j*v+k, (j+1)*v+k, (j+1)*v+i))
    me = D.meshes.new('l'); me.from_pydata(vs, [], fs); me.validate(); o = D.objects.new('l', me); C.scene.collection.objects.link(o)
    w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .0005
    return _fin(o, m, loc, rot, par)
def smoothp(pts, n=8):
    """يمرر منحنى ناعمًا بنقاط المقطع الجانبي."""
    out = []; q = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(q)-2):
        for k in range(n):
            t = k/n; out.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3) for a, b, c, d in zip(q[i-1], q[i], q[i+1], q[i+2])))
    return out + [tuple(pts[-1])]
def sph(r, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), par=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=28); o = C.object; o.data.transform(Matrix.Diagonal((*scale, 1))); return _fin(o, m, loc, rot, par)
def tor(R, r, m, loc=(0, 0, 0), rot=(0, 0, 0), par=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=24); return _fin(C.object, m, loc, rot, par)
def tube(pts, r, m, loc=(0, 0, 0), rot=(0, 0, 0), par=None, cyc=False, radii=None, smooth=True):
    cu = D.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True; cu.resolution_u = 16
    s = cu.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(pts)-1)
        for i, p in enumerate(pts): b = s.bezier_points[i]; b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = radii[i] if radii else 1
    else:
        s.points.add(len(pts)-1)
        for i, p in enumerate(pts): s.points[i].co = (*p, 1)
    s.use_cyclic_u = cyc; o = D.objects.new('t', cu); C.scene.collection.objects.link(o); _fin(o, m, loc, rot, par, False)
    if not cyc:
        for i in (0, -1): sph(r*(radii[i] if radii else 1), m, pts[i], par=o)
    return o
def extr(polys, depth, m, loc=(0, 0, 0), rot=(90, 0, 0), b=.04, par=None, smooth=False):
    """يبثق شكلًا مستويًا (قائمة مضلعات؛ الداخلي ثقب). الافتراضي واقف مواجه للكاميرا."""
    cu = D.curves.new('e', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(.001, depth/2-b); cu.bevel_depth = b; cu.bevel_resolution = 4; cu.offset = -b
    for poly in polys:
        s = cu.splines.new('POLY'); s.points.add(len(poly)-1); s.use_cyclic_u = True
        for i, p in enumerate(poly): s.points[i].co = (p[0], p[1], 0, 1)
    o = D.objects.new('e', cu); C.scene.collection.objects.link(o); return _fin(o, m, loc, rot, par, False)
def text(t, size, m, loc=(0, 0, 0), rot=(90, 0, 0), depth=.12, font='/tmp/la.ttf', par=None):
    cu = D.curves.new('x', 'FONT'); cu.body = t; cu.font = D.fonts.load(font, check_existing=True); cu.size = size; cu.extrude = depth/2; cu.bevel_depth = .015; cu.bevel_resolution = 3; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    o = D.objects.new('x', cu); C.scene.collection.objects.link(o); return _fin(o, m, loc, rot, par, False)
def rrect(w, h, r, n=8):
    out = []
    for cx, cy, a in [(w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)]:
        for i in range(n+1): t = math.radians(a+90*i/n); out.append((cx+r*math.cos(t), cy+r*math.sin(t)))
    return out
def star(R, r, n=5, rot=90):
    return [((R if i % 2 == 0 else r)*math.cos(math.radians(rot+180*i/n)), (R if i % 2 == 0 else r)*math.sin(math.radians(rot+180*i/n))) for i in range(2*n)]
def arch(w, h, sh, n=14):
    """عقد مدبب عراقي: عرض وارتفاع كلي وارتفاع الكتف."""
    R = ((w/2)**2+(h-sh)**2)/(w); a0 = math.atan2(h-sh, R-w/2); L = [(-w/2, 0), (-w/2, sh)]
    for i in range(1, n+1): a = a0*i/n; L.append((-w/2+R-R*math.cos(a), sh+R*math.sin(a)))
    return L + [(-x, y) for x, y in reversed(L[:-1])]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
def light(loc, energy, size, col, tgt=(0, 0, 0)):
    l = D.lights.new('a', 'AREA'); l.energy = energy; l.size = size; l.color = lin(col)[:3]; o = D.objects.new('a', l); C.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def render(out, w=640, h=640, spp=48, elev=20, az=0, pad=1.06, frame=None):
    sc = C.scene; r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = spp; cy.use_denoising = True; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.max_bounces = 6; cy.transparent_max_bounces = 8
    r.film_transparent = True; r.resolution_x = w; r.resolution_y = h; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = out
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    W = D.worlds.new('w'); sc.world = W; W.use_nodes = True; bg = next(n for n in W.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#E9E2FF'); bg.inputs[1].default_value = .55
    C.view_layer.update(); dg = C.evaluated_depsgraph_get(); pts = []
    for ob in sc.objects:
        if ob.type in ('MESH', 'CURVE', 'FONT') and not ob.hide_render:
            ev = ob.evaluated_get(dg); me = ev.to_mesh()
            if me: pts += [ob.matrix_world @ v.co for v in me.vertices]
            ev.to_mesh_clear()
    e, a = math.radians(elev), math.radians(az); d = Vector((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)))
    q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix(); inv = R.transposed(); v = [inv @ p for p in pts]
    x0, x1, y0, y1 = min(p.x for p in v), max(p.x for p in v), min(p.y for p in v), max(p.y for p in v)
    if frame: x0, x1, y0, y1 = frame
    cen = R @ Vector(((x0+x1)/2, (y0+y1)/2, 0)); sz = max((x1-x0), (y1-y0)*w/h) if w >= h else max(y1-y0, (x1-x0)*h/w)
    cam = D.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = sz*pad; co = D.objects.new('c', cam); sc.collection.objects.link(co); co.location = cen+d*30; co.rotation_euler = q.to_euler(); cam.clip_end = 100; sc.camera = co
    k = max(sz, .1)/3; T = cen
    light(T+Vector((-3.2, -4, 5))*k, 420*k*k, 3.2*k, '#FFF6EA', T); light(T+Vector((4.5, -3, 1.5))*k, 110*k*k, 4*k, '#C9B8FF', T); light(T+Vector((2.5, 4, 3.5))*k, 330*k*k, 2.4*k, '#FF9AD5', T); light(T+Vector((-4, 3, 1))*k, 180*k*k, 2.5*k, '#8FA8FF', T)
    bpy.ops.render.render(write_still=True)

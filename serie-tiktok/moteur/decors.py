"""Décors 3D (Blender/Cycles). decors.py <nom> <sortie.png> [échelle%] [échantillons]"""
import bpy, sys, math, random
nom, out = sys.argv[1:3]; ech = int(sys.argv[3]) if len(sys.argv) > 3 else 100; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 96
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(7)
def hexa(h): return tuple((int(h[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)
_m = {}
def mat(c, r=.6, m=0, e=0, bump=0, wet=False, trans=0):
    k = (c, r, m, e, bump, wet, trans)
    if k in _m: return _m[k]
    M = bpy.data.materials.new('m'); M.use_nodes = True; N = M.node_tree.nodes; L = M.node_tree.links; b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = hexa(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if e: b.inputs['Emission Color'].default_value = hexa(c); b.inputs['Emission Strength'].default_value = e
    if bump or wet:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6 if wet else 40; n.inputs['Detail'].default_value = 8
        co = N.new('ShaderNodeNewGeometry'); L.new(co.outputs['Position'], n.inputs['Vector'])
        if wet:
            q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .42; q.inputs[2].default_value = .6; q.inputs[3].default_value = .1; q.inputs[4].default_value = .38
            L.new(n.outputs[0], q.inputs[0]); L.new(q.outputs[0], b.inputs['Roughness'])
        else:
            B = N.new('ShaderNodeBump'); B.inputs['Strength'].default_value = bump; L.new(n.outputs[0], B.inputs['Height']); L.new(B.outputs[0], b.inputs['Normal'])
    _m[k] = M; return M
def motif(c1, c2, s, brique=False, r=.5):
    M = bpy.data.materials.new('p'); M.use_nodes = True; N = M.node_tree.nodes; L = M.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = r
    g = N.new('ShaderNodeNewGeometry'); v = g.outputs['Position']
    if brique:
        mp = N.new('ShaderNodeSeparateXYZ'); L.new(v, mp.inputs[0]); cb = N.new('ShaderNodeCombineXYZ'); ad = N.new('ShaderNodeMath')
        L.new(mp.outputs[0], ad.inputs[0]); L.new(mp.outputs[1], ad.inputs[1]); L.new(ad.outputs[0], cb.inputs[0]); L.new(mp.outputs[2], cb.inputs[1])
        t = N.new('ShaderNodeTexBrick'); L.new(cb.outputs[0], t.inputs['Vector']); t.inputs['Color1'].default_value = hexa(c1); t.inputs['Color2'].default_value = hexa(c2)
        t.inputs['Mortar'].default_value = hexa('#8c8078' if brique == 1 else '#cfd6d2'); t.inputs['Scale'].default_value = s; t.inputs['Mortar Size'].default_value = .015
        if brique == 2: t.offset = 0; t.inputs['Brick Width'].default_value = .5; t.inputs['Row Height'].default_value = .5
        B = N.new('ShaderNodeBump'); B.inputs['Strength'].default_value = .4; B.invert = True; L.new(t.outputs['Fac'], B.inputs['Height']); L.new(B.outputs[0], b.inputs['Normal'])
    else:
        t = N.new('ShaderNodeTexChecker'); L.new(v, t.inputs['Vector']); t.inputs['Color1'].default_value = hexa(c1); t.inputs['Color2'].default_value = hexa(c2); t.inputs['Scale'].default_value = s
    L.new(t.outputs['Color'], b.inputs['Base Color']); return M
def box(x0, x1, y0, y1, z0, z1, m, bev=.01):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)); o = bpy.context.object
    o.scale = (x1-x0, y1-y0, z1-z0); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 2
    return o
def cyl(x, y, z0, z1, r, m, r2=None, v=40):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=z1-z0, location=(x, y, (z0+z1)/2))
    o = bpy.context.object; o.data.materials.append(m); [setattr(p, 'use_smooth', len(p.vertices) == 4) for p in o.data.polygons]; return o
def boule(x, y, z, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z)); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def zone(x, y, z, p, c, s=1, cible=None):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = p; d.color = hexa(c)[:3]; d.size = s; o = bpy.data.objects.new('a', d); o.location = (x, y, z); sc.collection.objects.link(o)
    if cible:
        from mathutils import Vector; o.rotation_euler = (Vector(cible) - o.location).to_track_quat('-Z', 'Y').to_euler()
def texte(t, x, y, z, s, m):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = s; c.extrude = .03; c.bevel_depth = .012; c.align_x = 'CENTER'
    o = bpy.data.objects.new('t', c); o.location = (x, y, z); o.rotation_euler = (math.pi/2, 0, 0); c.materials.append(m); sc.collection.objects.link(o); return o
def monde(c, f):
    W = bpy.data.worlds.new('w'); sc.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = hexa(c); W.node_tree.nodes['Background'].inputs[1].default_value = f
def camera(y=-6.2, z=1.55, vise=1.45, f=30, net=6.5, ouv=1.6, x=0):
    d = bpy.data.cameras.new('c'); d.lens = f; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; o = bpy.data.objects.new('c', d); sc.collection.objects.link(o); o.location = (x, y, z)
    o.rotation_euler = (math.pi/2 + math.atan2(vise - z, -y), 0, 0); d.dof.use_dof = True; d.dof.focus_distance = net; d.dof.aperture_fstop = ouv; sc.camera = o
def immeuble(x0, x1, y0, y1, h, mur, allume, face, p=.3):
    box(x0, x1, y0, y1, 0, h, mur, .03); cadre = mat('#2b2f38', .4)
    n = int(((y1-y0) if face in 'EW' else (x1-x0)) / 1.5)
    for i in range(n):
        for k in range(int((h-3.6)/2.5)):
            z = 4 + k*2.5; on = random.random() < p; M = mat(random.choice(allume), .5, 0, 2.2) if on else mat('#141c2b', .08, .2)
            if face in 'EW':
                y = y0 + .75 + i*1.5; X = x1 if face == 'E' else x0; s = 1 if face == 'E' else -1; a, b = sorted((X, X+s*.03)); box(a, b, y-.42, y+.42, z, z+1.5, M, 0); a, b = sorted((X, X+s*.16)); box(a, b, y-.55, y+.55, z-.12, z, cadre); box(a, b, y-.03, y+.03, z, z+1.5, cadre, 0)
            else:
                x = x0 + .75 + i*1.5; box(x-.42, x+.42, y0-.03, y0, z, z+1.5, M, 0); box(x-.55, x+.55, y0-.16, y0, z-.12, z, cadre); box(x-.03, x+.03, y0-.08, y0, z, z+1.5, cadre, 0)
def lampadaire(x, y, c, p, s=1):
    m = mat('#15181f', .35, .8); cyl(x, y, 0, 4.6, .07, m, .045); cyl(x, y, 0, .5, .13, m, .09); box(min(x, x+s*1.1), max(x, x+s*1.1), y-.03, y+.03, 4.55, 4.63, m); box(x+s*1.1-.3, x+s*1.1+.3, y-.11, y+.11, 4.45, 4.55, mat(c, .5, 0, 14)); zone(x+s*1.1, y, 4.35, p, c, .5)

if nom == 'rue':
    monde('#23365f', .55); box(-30, 30, -10, 60, -.2, 0, mat('#1b1f27', .3, wet=True), 0)
    tr = mat('#4a4d55', .5, bump=.25); box(-8, -2.3, -10, 45, 0, .14, tr); box(2.3, 8, -10, 45, 0, .14, tr)
    for i in range(14): box(-.07, .07, -4+i*3, -2.4+i*3, .001, .006, mat('#b9bcc4', .5), 0)
    A = ['#ffc56b', '#ffdf9e', '#7fd6ff']
    immeuble(-10, -4, -4, 8, 15, motif('#6b3a33', '#57302c', 4, 1), A, 'E'); immeuble(-10, -4.4, 8.4, 20, 19, mat('#3a4560', .7, bump=.2), A, 'E'); immeuble(-10, -4, 20.4, 40, 14, motif('#54434a', '#463840', 4, 1), A, 'E')
    immeuble(4, 10, -4, 9, 17, mat('#46506b', .7, bump=.2), A, 'W'); immeuble(4.3, 10, 9.4, 22, 13, motif('#7a4a3a', '#643b30', 4, 1), A, 'W'); immeuble(4, 10, 22.4, 40, 20, mat('#333c55', .7), A, 'W'); immeuble(-9, 9, 44, 50, 26, mat('#2a3550', .7), A, 'S', .4)
    for y, c in ((3, '#ff3b4e'), (11.5, '#1fd0c0')):   # stores
        box(-4, -3, y-1.8, y+1.8, 2.75, 2.9, mat(c, .5)); box(-4.02, -3.95, y-1.6, y+1.6, .5, 2.6, mat('#ffcf80', .4, 0, 3), 0); zone(-3.2, y, 2.6, 160, '#ffb860', 1.4, (-1, y, 0))
    box(3.9, 4.02, 4, 8, .5, 2.7, mat('#8fe3ff', .4, 0, 2), 0); box(2.9, 3.95, 5.9, 6.1, 3.2, 4.5, mat('#ff2f6d', .4, 0, 5)); zone(3, 6, 3.8, 130, '#ff2f6d', 1, (0, 5, 0))
    for y in (1.2, 9, 17, 25): lampadaire(-2.6, y, '#ffc070', 260, 1); lampadaire(2.6, y+4, '#ffc070', 260, -1)
    for x, y, c in ((2.0, 7.5, '#b3202e'), (-2.0, 13, '#2255aa')):  # voitures garées
        box(x-.85, x+.85, y-2, y+2, .35, .95, mat(c, .15, .4), .12); box(x-.72, x+.72, y-1.1, y+1.3, .95, 1.5, mat('#10151f', .05, .3), .16)
        for a in (-.6, .6): box(x+a-.17, x+a+.17, y-2.03, y-1.98, .62, .78, mat('#ff2020' if x > 0 else '#fff2c8', .3, 0, 9))
        for a in (-.8, .8):
            for b in (-1.25, 1.25): o = cyl(x+a, y+b, .1, .3, .33, mat('#0b0b0d', .6)); o.rotation_euler = (0, math.pi/2, 0); o.location.z = .33
    zone(0, -7, 6, 260, '#7fa4ff', 4, (0, 2, 0)); camera(vise=2.0)
elif nom == 'pizzeria':
    monde('#40302a', .35); box(-5, 5, -8, 5, -.1, 0, motif('#e9dfcd', '#a8242c', 1.6, r=.18), 0); box(-5, 5, 4, 4.2, 0, 5, motif('#a4513c', '#8a4030', 3.2, 1), 0); box(-3.6, -3.4, -8, 4, 0, 5, mat('#e0b06a', .7, bump=.15), 0); box(3.4, 3.6, -8, 4, 0, 5, mat('#e0b06a', .7, bump=.15), 0); box(-5, 5, -8, 5, 4.6, 4.7, mat('#3a2922', .8), 0)
    box(-3.4, 1.0, 1.7, 2.5, 0, 1.05, motif('#1f6b4f', '#1a5b43', 5, 2, .2)); box(-3.4, 1.15, 1.55, 2.6, 1.05, 1.14, mat('#e8e2d6', .15))
    # four
    boule(2.0, 4.0, 1.55, 1.25, mat('#c9b7a0', .8, bump=.5)); box(.9, 3.1, 2.7, 4, 0, 1.0, motif('#b4614a', '#96492f', 4, 1)); o = cyl(2, 2.8, 1.3, 1.36, .48, mat('#ff8a1e', .5, 0, 11)); o.rotation_euler = (math.pi/2, 0, 0); o.location = (2, 2.76, 1.5); o = cyl(2, 3, 1.3, 1.36, .6, mat('#5a4034', .7)); o.rotation_euler = (math.pi/2, 0, 0); o.location = (2, 2.84, 1.5); zone(2, 2.4, 1.5, 120, '#ff7a1c', .8, (0, -2, .3)); cyl(2, 4.0, 2.5, 4.6, .28, mat('#30302f', .3, .8))
    for x in (-2.4, -.9, .6): cyl(x, .9, 3.3, 4.6, .012, mat('#111111')); cyl(x, .9, 3.0, 3.35, .34, mat('#c3202c', .3), .08); boule(x, .9, 2.98, .12, mat('#ffd89a', .5, 0, 22)); zone(x, .9, 2.85, 90, '#ffc37a', .5)
    texte('PIZZA', -1.25, 3.85, 3.15, .95, mat('#ff3d3d', .4, 0, 7)); zone(-1.25, 3.4, 3.3, 60, '#ff4d3d', 1.5, (-1, 0, 1))
    for i in range(6): box(-3.1+i*.05, -2.55+i*.05, 1.75, 2.3, 1.14+i*.07, 1.2+i*.07, mat('#e9dcc0', .8))
    for x in (-1.8, -.9, 0): cyl(x, 2.0, 1.14, 1.18, .3, mat('#d79a4a', .7)); cyl(x, 2.0, 1.18, 1.2, .25, mat('#d2321e', .4))
    for i in range(7): cyl(-3.05+i*.33, 3.85, 1.95, 2.3, .08, mat(random.choice(['#2f7a4a', '#a11d2b', '#d9a23a']), .1))
    box(-3.3, -.9, 3.65, 4, 1.88, 1.95, mat('#6b4327', .5)); zone(0, -5, 4.2, 170, '#ffe2bd', 3, (0, 1, 1)); camera(vise=1.55)
elif nom == 'parc':
    monde('#ff9e6b', .75)
    box(-40, 40, -10, 60, -.2, 0, mat('#5b4a63', .5, bump=.25), 0); box(-3.2, 3.2, -10, 14, 0, .012, mat('#5b57a6', .5, bump=.2), 0)
    bl = mat('#fff1e0', .5); box(-3.0, -2.9, -10, 13.6, .012, .018, bl, 0); box(2.9, 3.0, -10, 13.6, .012, .018, bl, 0); box(-3, 3, 13.5, 13.6, .012, .018, bl, 0); box(-3, 3, 4, 4.1, .012, .018, bl, 0)
    # panier
    P = mat('#232838', .35, .7); cyl(0, 13.2, 0, 4.2, .09, P); box(-1.0, 1.0, 12.4, 12.5, 3.4, 4.8, mat('#f4f0ea', .3)); box(-.35, .35, 12.36, 12.41, 3.65, 4.15, mat('#e8342f', .4)); box(-.05, .05, 12.5, 13.2, 3.9, 4.0, P)
    bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.025, location=(0, 12.05, 3.6)); bpy.context.object.data.materials.append(mat('#ff5a1f', .3))
    G = mat('#3b4258', .4, .6)
    for x in [-6 + i*2 for i in range(7)]: cyl(x, 14.6, 0, 4, .04, G)
    for i in range(61): box(-6+i*.2, -5.988+i*.2, 14.6, 14.61, .1, 3.9, G, 0)
    for i in range(20): box(-6, 6, 14.6, 14.61, .2+i*.2, .212+i*.2, G, 0)
    A = ['#ffd27a', '#ffe9b8']
    for x0, x1, y, h, c in ((-14, -6.5, 22, 15, '#a8586a'), (-6, -1, 26, 21, '#7d4f78'), (-.5, 4, 24, 13, '#c06a5c'), (4.6, 12, 25, 18, '#8a527c')): immeuble(x0, x1, y, y+5, h, mat(c, .8), A, 'S', .25)
    boule(3.5, 60, 13, 5, mat('#ffe3a3', .5, 0, 9))
    for x, y in ((-4.9, 7), (5, 9.5), (-5.2, 12)):
        cyl(x, y, 0, 2.2, .14, mat('#5a3a2e', .9), .09)
        for k in range(26): boule(x+random.gauss(0, .55), y+random.gauss(0, .5), 3+random.gauss(0, .5), random.uniform(.3, .55), mat(random.choice(['#2f7f63', '#3f9a6c', '#27705c']), .8, bump=.8))
    b = mat('#e2a23b', .5); box(-4.6, -3.5, 1, 3.4, .42, .5, b); box(-4.7, -4.6, 1, 3.4, .5, 1.05, b)
    for y in (1.2, 3.2): box(-4.4, -3.6, y-.04, y+.04, 0, .42, P)
    zone(9, 12, 9, 2600, '#ff9a4d', 3, (0, 2, 0)); zone(-4, -7, 6, 420, '#c9a6ff', 5, (0, 2, 1)); camera(vise=1.95, ouv=1.8)
elif nom in ('cuisine', 'salon'):
    monde('#2a2f4a', .3); box(-5, 5, -8, 5, -.1, 0, motif('#d9b48a', '#c79d70', 1.0, r=.35), 0); box(-5, 5, 4, 4.2, 0, 5, mat('#8fb0a6', .8, bump=.1), 0); box(-3.7, -3.5, -8, 4, 0, 5, mat('#86a69c', .8), 0); box(3.5, 3.7, -8, 4, 0, 5, mat('#86a69c', .8), 0); box(-5, 5, -8, 5, 4.4, 4.5, mat('#f0dfc4', .9), 0)
    V = mat('#2c5f73', .4); W = mat('#f2e8d8', .25); Or = mat('#e0b050', .25, .9)
    if nom == 'cuisine':
        box(-3.5, 3.5, 3.98, 4.0, 1.0, 2.0, motif('#f7f1e6', '#e4efe9', 4, 2, .12), 0)
        for i in range(7): box(-3.45+i*1.0, -2.49+i*1.0, 3.3, 4, .1, .95, V); box(-3.05+i*1.0, -2.89+i*1.0, 3.25, 3.3, .8, .83, Or)
        box(-3.5, 3.5, 3.22, 4, .95, 1.03, W)
        for i in (0, 1, 5, 6): box(-3.45+i*1.0, -2.49+i*1.0, 3.55, 4, 2.2, 3.4, V); box(-3.05+i*1.0, -2.89+i*1.0, 3.5, 3.55, 2.28, 2.31, Or)
        box(-1.35, 1.35, 3.9, 4.0, 1.55, 3.35, W); box(-1.22, 1.22, 3.87, 3.92, 1.68, 3.22, mat('#223a73', .1, 0, 1.2), 0); box(-.04, .04, 3.84, 3.95, 1.68, 3.22, W); box(-1.22, 1.22, 3.84, 3.95, 2.42, 2.48, W)
        for s in (-1, 1): 
            for k in range(6): cyl(s*(.95+k*.1), 3.78, 1.5, 3.4, .06, mat('#d8433f', .9))
        cyl(-2.2, 3.6, 1.03, 1.3, .17, mat('#d8433f', .2)); cyl(2.3, 3.6, 1.03, 1.45, .12, mat('#f6f0e2', .3)); cyl(1.9, 3.6, 1.03, 1.35, .1, mat('#2f7a4a', .3)); boule(1.9, 3.6, 1.5, .2, mat('#3f9a5c', .8, bump=.9))
        cyl(0, 1.6, 3.4, 4.4, .012, mat('#111111')); cyl(0, 1.6, 3.05, 3.45, .5, mat('#e8562f', .35), .12); boule(0, 1.6, 3.05, .14, mat('#ffdc9e', .5, 0, 20)); zone(0, 1.6, 2.9, 170, '#ffc987', .6)
    else:
        box(-3.5, 3.5, 3.95, 4, 0, .25, W); box(-1.6, 1.6, 3.5, 3.98, 0, .9, mat('#7a4a2b', .4)); box(-1.7, 1.7, 3.42, 3.98, .9, .98, mat('#8c5733', .35))
        for x in (-.8, .8): box(x-.7, x+.7, 3.46, 3.5, .1, .8, mat('#8c5733', .4)); boule(x, 3.42, .5, .04, Or)
        cyl(-1.25, 3.7, .98, 1.25, .14, mat('#1f7f86', .2), .09); cyl(-1.25, 3.7, 1.5, 1.9, .3, mat('#ffe0a8', .8, 0, 2.5), .2); zone(-1.25, 3.4, 1.6, 70, '#ffbf70', .4)
        cyl(1.25, 3.7, .98, 1.3, .1, mat('#d8433f', .2)); [boule(1.25+random.gauss(0, .13), 3.7, 1.5+random.gauss(0, .13), .1, mat('#ffd9e2', .7)) for _ in range(14)]
    zone(1.5, -4.5, 4, 210, '#ffd9ab', 2.5, (0, 1, 1)); camera(vise=1.55)
elif nom in ('porte', 'porte_ouverte'):
    ouv = nom != 'porte'; monde('#20283f', .3); box(-5, 5, -8, 1, -.1, 0, motif('#d9b48a', '#c79d70', 1.0, r=.3), 0)
    p = mat('#6f8f8c', .8, bump=.12); W = mat('#efe3cf', .35)
    box(-5, -1.15, 1, 1.25, 0, 5, p, 0); box(1.15, 5, 1, 1.25, 0, 5, p, 0); box(-1.15, 1.15, 1, 1.25, 3.55, 5, p, 0)
    box(-1.32, -1.12, .9, 1.3, 0, 3.7, W); box(1.12, 1.32, .9, 1.3, 0, 3.7, W); box(-1.36, 1.36, .88, 1.32, 3.52, 3.74, W); box(-5, -1.32, .95, 1, 0, .25, W); box(1.32, 5, .95, 1, 0, .25, W); box(-5, 5, -8, 1, 4.6, 4.7, mat('#e6d6b8', .9), 0)
    D = mat('#a3262f', .3); Or = mat('#e0b050', .2, .95)
    if not ouv:
        box(-1.12, 1.12, 1.05, 1.18, .01, 3.52, D)
        for z0, z1 in ((.3, 1.4), (1.75, 3.2)):
            for x in (-.52, .52): box(x-.38, x+.38, 1.0, 1.06, z0, z1, mat('#8c1c26', .3), .04)
        boule(.92, .95, 1.58, .08, Or); boule(0, 1.0, 2.42, .05, Or)
        zone(0, -5.5, 4.2, 260, '#ffc98f', 2, (0, 1, 1.5))
    else:
        o = box(-1.12, -1.0, -1.1, 1.05, .01, 3.52, D); box(-6, 6, 1.25, 14, -.1, 0, mat('#3a4666', .12, wet=True), 0); box(-1.9, -1.7, 1.25, 14, 0, 5, mat('#33507a', .6, bump=.1), 0); box(1.7, 1.9, 1.25, 14, 0, 5, mat('#33507a', .6, bump=.1), 0); box(-2, 2, 1.25, 14, 4.4, 4.5, mat('#26334f', .8), 0); box(-2, 2, 14, 14.2, 0, 5, mat('#1b2740', .7), 0)
        for y in (4, 7.5, 11): box(-.5, .5, y-.12, y+.12, 4.34, 4.4, mat('#a9d8ff', .5, 0, 16)); zone(0, y, 4.2, 260, '#8fc4ff', 1)
        box(-.6, .6, 13.9, 14, 1.2, 3.4, mat('#9fd0ff', .5, 0, 5), 0); zone(0, 6, 3, 500, '#7fb8ff', 2, (0, -2, 0)); zone(0, -5.5, 4.2, 110, '#ffc98f', 2, (0, 1, 1.5))
    camera(vise=1.6)
elif nom == 'voiture':   # vue de l'avant vers la banquette ; vitres transparentes (la rue défile derrière)
    monde('#2a3557', .5); sc.render.film_transparent = True; Cu = mat('#5a2a22', .32, bump=.12); N = mat('#17181f', .5, bump=.1); Ch = mat('#c9ced8', .15, 1)
    box(-1.1, 1.1, .75, 1.0, -.2, 1.22, Cu, .06); box(-1.1, 1.1, .1, .85, -.2, .42, Cu, .08)
    for x in (-.72, -.36, 0, .36, .72): box(x-.17, x+.17, .70, .8, .5, 1.17, Cu, .05)
    for x in (-.45, .45): box(x-.17, x+.17, .74, .9, 1.24, 1.46, Cu, .06); [cyl(x+d, .82, 1.15, 1.3, .012, Ch) for d in (-.07, .07)]
    box(-1.2, 1.2, 1.0, 1.6, 1.1, 1.22, N); box(-1.2, 1.2, 1.55, 1.62, 1.86, 2.2, N, .03)
    for s in (-1, 1): box(min(s*.78, s*1.2), max(s*.78, s*1.2), 1.5, 1.62, 1.1, 2.1, N, .04); box(min(s*.92, s*1.1), max(s*.92, s*1.1), -2.4, 1.6, -.2, 1.12, N, .04); box(min(s*.92, s*1.05), max(s*.92, s*1.05), .75, 1.6, 1.0, 2.1, N, .05); box(min(s*.9, s*1.0), max(s*.9, s*1.0), -2.4, 1.0, 1.1, 1.15, Ch, .01)
    box(-1.2, 1.2, -2.4, 1.62, 1.95, 2.05, mat('#33343f', .9, bump=.1), .03); box(-.16, .16, .1, .3, 1.92, 1.95, mat('#ffe2b0', .5, 0, 7), .01); zone(0, .2, 1.88, 26, '#ffd09a', .3); zone(0, -1.8, 1.7, 42, '#8fb0ff', .8, (0, .8, .9)); zone(0, 2.6, 1.8, 20, '#7fa8ff', 1, (0, 0, 1.2))
    camera(y=-1.5, z=1.2, vise=1.12, net=2.3, ouv=4)
elif nom == 'tour':
    monde('#1a2a52', .5); box(-60, 60, -10, 90, -.2, 0, mat('#1b1f2b', .3, wet=True), 0); V = mat('#0b0e18', .08, .6); F = mat('#26304a', .3, .8)
    box(-5.2, 5.2, 18, 28, 0, 70, V, .05)
    for i in range(14): box(-5.2+i*.8-.03, -5.2+i*.8+.03, 17.9, 18.02, 5.2, 70, F, 0)
    for k in range(24): box(-5.2, 5.2, 17.88, 18.02, 5.2+k*2.2, 5.3+k*2.2, F, 0)
    for _ in range(26): i, k = random.randrange(13), random.randrange(24); 0 if 3 < k < 6 else box(-5.12+i*.8, -4.5+i*.8, 17.95, 18.0, 5.4+k*2.2, 7.3+k*2.2, mat(random.choice(['#ffd9a0', '#9fd0ff']), .5, 0, 1.6), 0)
    texte('VERITAS', 0, 17.7, 14.6, 2.3, mat('#ffffff', .4, 0, 9)); box(-5.3, 5.3, 17.85, 17.95, 13.9, 17.0, V)
    box(-1.7, 1.7, 17.8, 17.98, 0, 4.2, mat('#fff0cf', .5, 0, 6), 0); box(-.05, .05, 17.7, 17.95, 0, 4.2, F); box(-2.6, 2.6, 15.8, 18, 4.3, 4.6, F)
    for s in (-1, 1): box(s*1.8-.1, s*1.8+.1, 17.6, 17.9, 0, 4.3, F); zone(s*4, 14, 6, 700, '#7fb0ff', 2, (0, 18, 14))
    box(-1.4, 1.4, 4, 17.6, 0, .012, mat('#8c1524', .8), 0); zone(0, 15.5, 3.5, 420, '#ffdca8', 2, (0, 6, 0)); zone(0, -6, 6, 420, '#8fb0ff', 4, (0, 3, 0))
    for y in (5, 9, 13): lampadaire(-3.2, y, '#bfdcff', 180, 1); lampadaire(3.2, y, '#bfdcff', 180, -1)
    for x0, x1, y, h, c in ((-22, -9, 34, 24, '#26345a'), (9, 24, 36, 30, '#2b3a63'), (-9, -5.5, 45, 40, '#202c4d')): immeuble(x0, x1, y, y+6, h, mat(c, .8), ['#ffd27a', '#7fd6ff'], 'S', .3)
    camera(vise=3.4, net=14, ouv=2.8)
elif nom == 'hall':
    monde('#39466b', .35); M = mat('#e9e4da', .12); D = mat('#1a2036', .25, .3); Or = mat('#e0b050', .2, .95); box(-6, 6, -8, 9, -.1, 0, motif('#e6dfd2', '#2a3150', .7, r=.08), 0); box(-6, 6, 8, 8.2, 0, 9, D, 0)
    for s in (-1, 1):
        box(min(s*4, s*4.2), max(s*4, s*4.2), -8, 8, 0, 9, mat('#39456e', .4), 0)
        for y in (1, 4, 7): cyl(s*3.1, y, 0, 9, .3, M); cyl(s*3.1, y, 0, .3, .42, Or); zone(s*3.0, y-.7, .5, 45, '#ffcf8a', .3, (s*3.1, y, 5))
    box(-6, 6, -8, 8, 8.8, 9, D, 0)
    for r0 in (1.1, 1.7):
        bpy.ops.mesh.primitive_torus_add(major_radius=r0, minor_radius=.05, location=(0, 3.5, 7.2 - r0*.6)); bpy.context.object.data.materials.append(mat('#ffe2a8', .5, 0, 9))
    zone(0, 3.5, 6, 420, '#ffdba0', 1.5); texte('VERITAS', 0, 7.9, 4.3, 1.25, mat('#ffd98a', .3, 0, 6))
    box(-2.2, 2.2, 4.2, 5.2, 0, 1.15, D, .05); box(-2.35, 2.35, 4.1, 5.3, 1.15, 1.24, Or, .03); box(-2.2, 2.2, 4.17, 4.2, .1, .16, mat('#8fd0ff', .5, 0, 8), 0)
    for x in (-1.5, 1.5): box(x-.62, x+.62, 7.9, 8, 0, 2.9, mat('#c9ced8', .2, 1)); box(x-.01, x+.01, 7.88, 7.9, 0, 2.9, D, 0); box(x-.2, x+.2, 7.88, 7.95, 3.0, 3.15, mat('#ff4a3a', .5, 0, 8), 0)
    zone(0, -5, 5, 320, '#bcd0ff', 3, (0, 2, 1)); camera(vise=2.0, ouv=2.4)
elif nom == 'ascenseur':
    monde('#30405f', .3); A = mat('#aeb8cc', .22, 1, bump=.02); D = mat('#1a2036', .3, .4); box(-1.6, 1.6, -7, 1.6, -.1, 0, motif('#23294a', '#e6dfd2', 1.2, r=.1), 0)
    for i in range(6): box(-1.6+i*.535, -1.08+i*.535, 1.55, 1.62, .15, 3.7, A, .015)
    for s in (-1, 1):
        for i in range(7): box(min(s*1.55, s*1.62), max(s*1.55, s*1.62), -5.4+i, -4.45+i, .15, 3.7, A, .015)
        cyl(s*1.42, 0, 0, .01, .01, D); o = cyl(s*1.44, -1.8, 0, 6.4, .045, mat('#e0b050', .2, .95)); o.rotation_euler = (math.pi/2, 0, 0); o.location = (s*1.44, -1.8, 1.05)
        box(min(s*1.3, s*1.36), max(s*1.3, s*1.36), -6, 1.4, 3.68, 3.72, mat('#9fd4ff', .5, 0, 14), 0)
    box(-1.7, 1.7, -7, 1.7, 3.75, 3.85, D, 0); box(-1.3, 1.3, 1.4, 1.46, 3.68, 3.72, mat('#9fd4ff', .5, 0, 14), 0); box(-.62, .62, 1.48, 1.56, 2.75, 3.4, mat('#07080d', .15), .03); o = cyl(0, 1.5, 0, .02, .02, D)
    zone(0, -1, 3.6, 130, '#cfe4ff', 1.5); camera(y=-4.6, vise=1.75, net=5.5, ouv=3)
elif nom == 'miroirs':
    monde('#10152a', .4); sc.cycles.max_bounces = 14; Mi = mat('#dfe9ff', .015, 1); Or = mat('#e0b050', .2, .95); box(-2.6, 2.6, -9, 9, -.1, 0, mat('#0b0d18', .04, .3), 0); box(-2.6, 2.6, -9, 9, 5.4, 5.5, mat('#0b0d18', .1, .5), 0)
    for s in (-1, 1): box(min(s*2.5, s*2.6), max(s*2.5, s*2.6), -9, 9, 0, 5.4, Mi, 0)
    box(-2.6, 2.6, 8.9, 9, 0, 5.4, mat('#131a33', .3, .2), 0)
    for i in range(0, 8, 2):
        y = -3 + i*2; L = mat('#7fd0ff' if i % 4 else '#c79bff', .5, 0, 2.2)
        for s in (-1, 1): box(min(s*2.44, s*2.5), max(s*2.44, s*2.5), y-.03, y+.03, 0, 5.4, L, 0)
        box(-2.5, 2.5, y-.03, y+.03, 5.34, 5.4, L, 0)
    for x in (-2.45, 2.45): box(x-.03, x+.03, 8.84, 8.9, 0, 5.4, Or, 0)
    zone(0, -8, 5.2, 60, '#b9c8ff', 2, (0, 2, 1)); zone(0, 6, 5.3, 40, '#7f9cff', 1.5); camera(vise=1.9, net=8, ouv=3)
elif nom == 'bureau':
    monde('#26366b', .6); D = mat('#171b2d', .3, .3); Or = mat('#e0b050', .2, .95); B = mat('#4a2a1c', .3); box(-7, 7, -8, 5, -.1, 0, mat('#1a1d2c', .08, .2), 0); box(-2.4, 2.4, -4, 3.4, 0, .02, mat('#7a1526', .9, bump=.3), 0); box(-7, 7, -8, 5, 5.2, 5.3, D, 0)
    for i in range(6): box(-5+i*2-.05, -5+i*2+.05, 4.9, 5.1, 0, 5.2, D, 0)
    box(-7, 7, 4.9, 5.1, 0, .25, D, 0); box(-7, 7, 4.9, 5.05, 3.6, 3.68, D, 0)
    for i in range(46):   # ville au loin, vue d'en haut
        x = random.uniform(-34, 34); y = random.uniform(34, 62); h = random.uniform(-9, 4.4); box(x-1.5, x+1.5, y, y+3, -40, h, mat(random.choice(['#1d2747', '#232f55', '#182040']), .8), 0)
        for _ in range(9): wx, wz = x+random.uniform(-1.2, 1.2), h-random.uniform(.5, 9); box(wx-.18, wx+.18, y-.06, y, wz-.28, wz+.28, mat(random.choice(['#ffd27a', '#ffe9b8', '#8fd6ff', '#ff8a5a']), .5, 0, 5), 0)
    boule(5.5, 70, 15.5, 2.6, mat('#fff4d8', .5, 0, 7))
    for s in (-1, 1):
        box(min(s*2.9, s*3.5), max(s*2.9, s*3.5), 3.9, 4.7, 0, 4.2, B)
        for k in range(5): box(min(s*2.88, s*3.4), max(s*2.88, s*3.4), 3.8, 3.9, .3+k*.8, .36+k*.8, Or, 0); [box(s*3.2-.26+j*.08, s*3.2-.2+j*.08, 3.75, 3.9, .36+k*.8, .36+k*.8+random.uniform(.35, .58), mat(random.choice(['#a11d2b', '#2f7a6a', '#d9a23a', '#2467a9']), .6), 0) for j in range(7)]
        zone(s*2.6, 3.2, 3.8, 45, '#ffbf70', .4)
    zone(0, -5, 4.8, 260, '#ffd3a0', 3, (0, 1, 1)); zone(0, 4, 4.8, 160, '#8fb0ff', 3, (0, 0, 0)); camera(vise=1.9, net=7, ouv=1.8)
elif nom == 'tribunal':
    monde('#5a4a3a', .3); B = mat('#6b3a20', .3, bump=.08); B2 = mat('#4c2715', .35); Or = mat('#e0b050', .2, .95); P = mat('#e8dcc4', .8); box(-6, 6, -8, 8, -.1, 0, motif('#e6d8bd', '#8a5a3a', 1.1, r=.15), 0); box(-6, 6, 7, 7.2, 0, 9, P, 0)
    for i in range(12): box(-5.5+i*.92, -4.64+i*.92, 6.85, 7, .2, 3.2, B, .04)
    box(-6, 6, 6.8, 7, 3.2, 3.4, B2)
    for s in (-1, 1):
        box(min(s*4, s*4.2), max(s*4, s*4.2), -8, 7, 0, 9, P, 0)
        for y in (0, 3.2, 6.2): cyl(s*3.6, y, .4, 7.4, .3, mat('#f2e9d8', .4)); box(s*3.6-.42, s*3.6+.42, y-.42, y+.42, 0, .4, P); box(s*3.6-.42, s*3.6+.42, y-.42, y+.42, 7.4, 7.7, Or)
        for y in (1.6, 4.7): box(min(s*3.96, s*4), max(s*3.96, s*4), y-.6, y+.6, 2, 6.6, mat('#ffe9bd', .5, 0, 3), 0)
    box(-2.6, 2.6, 4.6, 5.8, 0, 2.0, B, .05); box(-2.8, 2.8, 4.45, 5.9, 2.0, 2.15, B2, .03); box(-.8, .8, 5.6, 6, 2.1, 4.6, mat('#8c1c26', .5), .08); box(-.95, .95, 5.75, 6.1, 1.9, 4.8, B2, .05)
    # balance de la justice
    cyl(0, 6.7, 5.0, 6.9, .05, Or); boule(0, 6.7, 6.95, .12, Or); box(-1.0, 1.0, 6.67, 6.73, 6.55, 6.62, Or)
    for s in (-1, 1): [cyl(s*.95+d, 6.7, 5.75, 6.55, .012, Or) for d in (-.22, .22)]; cyl(s*.95, 6.7, 5.62, 5.75, .18, Or, .36)
    for s in (-1, 1): box(s*2.2-.9, s*2.2+.9, 2.2, 2.9, 0, 1.1, B, .04)
    zone(-3, 0, 7, 420, '#ffdca0', 2, (0, 5, 1)); zone(0, -5, 5, 260, '#ffe2b8', 3, (0, 3, 1)); camera(vise=2.2, ouv=2.2)
elif nom == 'cheminee':
    monde('#2a2338', .25); BR = motif('#8a4030', '#6f3226', 4, 1); BO = mat('#5a3520', .4, bump=.1); box(-5, 5, -8, 4, -.1, 0, motif('#8a5a38', '#744a2e', 1.0, r=.3), 0); box(-5, 5, 4, 4.2, 0, 5, mat('#5f6f7a', .85, bump=.1), 0); box(-3.7, -3.5, -8, 4, 0, 5, mat('#566570', .8), 0); box(3.5, 3.7, -8, 4, 0, 5, mat('#566570', .8), 0); box(-5, 5, -8, 4, 4.5, 4.6, mat('#3d3540', .9), 0)
    box(-1.9, -1.0, 3.1, 4, 0, 2.0, BR, .02); box(1.0, 1.9, 3.1, 4, 0, 2.0, BR, .02); box(-1.9, 1.9, 3.1, 4, 1.75, 2.2, BR, .02); box(-1.35, 1.35, 3.4, 4, 2.2, 4.6, BR, .02); box(-2.1, 2.1, 2.9, 4, 2.2, 2.36, BO, .03); box(-1, 1, 3.95, 4, 0, 1.8, mat('#120c0c', .9), 0); box(-2.0, 2.0, 2.5, 3.1, 0, .08, mat('#3a3a42', .6), .02)
    for a, z in ((.25, .2), (-.3, .32), (.1, .42)): o = cyl(0, 3.5, 0, 1.3, .11, mat('#2a1710', .9, bump=.8)); o.location = (0, 3.5, z); o.rotation_euler = (0, math.pi/2 + a*.4, a)
    for i in range(30): boule(random.uniform(-.7, .7), 3.5+random.uniform(-.2, .2), .12+random.uniform(0, .15), random.uniform(.03, .08), mat('#ff5a14', .6, 0, random.choice([6, 10, 16])))
    zone(0, 3.3, .7, 260, '#ff7a24', .8, (0, -2, .9)); zone(0, 3.0, 1.2, 90, '#ff9a40', 1, (0, -3, 3))
    for x, h, c in ((-1.6, .5, '#c9962e'), (1.55, .42, '#2f7a6a'), (-1.1, .34, '#a11d2b')): cyl(x, 3.35, 2.36, 2.36+h, .1, mat(c, .3), .06)
    box(-.55, .55, 3.3, 3.36, 2.6, 3.7, mat('#c9962e', .3, .8), .02); box(-.45, .45, 3.27, 3.31, 2.7, 3.6, mat('#2a3a52', .3), 0)
    box(-3.2, -2.2, 1.2, 2.4, 0, .5, mat('#7a2f3a', .8), .1); box(-3.3, -3.0, 1.2, 2.4, .4, 1.5, mat('#7a2f3a', .8), .1); zone(0, -5, 4, 170, '#9fb4ff', 3, (0, 1, 1)); zone(-2.5, 0, 4, 60, '#ffb46a', 1.5, (0, 4, 2)); camera(vise=1.6, ouv=2)
elif nom == 'boite':
    monde('#1c2238', .25); box(-3, 3, -3, 3, .7, .8, motif('#8a5a34', '#7d5130', .8, r=.35), 0); F = mat('#2a2a30', .45, .9, bump=.35); C = mat('#4a474a', .95, bump=1.0)
    for x0, x1, y0, y1 in ((-.62, .62, -.42, -.39), (-.62, .62, .39, .42), (-.62, -.59, -.42, .42), (.59, .62, -.42, .42)): box(x0, x1, y0, y1, .8, 1.12, F, .008)
    box(-.6, .6, -.4, .4, .8, .82, F, 0); o = box(-.63, .63, 0, .85, 0, .03, F, .008); o.location = (0, .66, 1.42); o.rotation_euler = (math.radians(68), 0, 0)
    for i in range(170): boule(random.uniform(-.56, .56), random.uniform(-.36, .36), .9+random.gauss(0, .035), random.uniform(.03, .075), mat(random.choice(['#4a474a', '#5c585a', '#37353a', '#6d686a']), .95, bump=1.0))
    for i in range(26):
        o = box(-.07, .07, -.05, .05, 0, .004, mat(random.choice(['#1d1a1b', '#3a3032', '#8a7458']), .9), 0); o.location = (random.uniform(-.5, .5), random.uniform(-.3, .3), .98); o.rotation_euler = (random.uniform(-.6, .6), random.uniform(-.6, .6), random.uniform(0, 3))
    for i in range(14): boule(random.uniform(-.5, .5), random.uniform(-.3, .3), .96, .014, mat('#ff6a1c', .6, 0, 14))
    cyl(1.05, .5, .8, 1.05, .13, mat('#d8433f', .2)); boule(-1.0, -.45, .82, .05, C); zone(-.9, -.5, 2.6, 80, '#ffe0b8', .5, (0, 0, .9)); zone(1.4, 1.6, 2.2, 60, '#7fa0ff', .8, (0, 0, .9)); zone(0, -2.6, 1.6, 45, '#ffd2a0', 1.2, (0, -.4, .95))
    camera(y=-1.55, z=2.25, vise=.98, net=2.0, ouv=5)
elif nom == 'poker':
    monde('#1a1a2c', .25); B = mat('#4a2416', .35, bump=.1); V = mat('#0f7a4a', .9, bump=.3); Or = mat('#e0b050', .2, .95); box(-5, 5, -8, 5, -.1, 0, mat('#4a1626', .95, bump=.5), 0); box(-5, 5, 4, 4.2, 0, 5, mat('#4b1f35', .8, bump=.1), 0); box(-3.9, -3.7, -8, 4, 0, 5, mat('#42192d', .8), 0); box(3.7, 3.9, -8, 4, 0, 5, mat('#42192d', .8), 0); box(-5, 5, 3.9, 4, 0, 1.3, B)
    for x in (-3, -1, 1, 3): box(x-.8, x+.8, 3.85, 3.92, .15, 1.15, mat('#5c3020', .35), .05)
    o = cyl(0, 1.2, .82, .95, 2.3, B, None, 80); o.scale = (1, .62, 1); o = cyl(0, 1.2, .95, .98, 2.05, V, None, 80); o.scale = (1, .62, 1); cyl(0, 1.2, 0, .82, .5, B)
    for i in range(34): x, y = random.gauss(0, .55), 1.1+random.gauss(0, .3); [cyl(x, y, .98+k*.045, 1.02+k*.045, .1, mat(random.choice(['#d8202f', '#2458c8', '#f2f0ea', '#14121a', '#e0b050']), .3)) for k in range(random.randint(1, 7))]
    for i in range(5): o = box(-.13, .13, -.18, .18, 0, .006, mat('#fffdf6', .4), 0); o.location = (-.8+i*.4, .25, .985); o.rotation_euler = (0, 0, random.uniform(-.2, .2))
    cyl(0, 1.2, 3.3, 5, .015, B); cyl(0, 1.2, 2.95, 3.4, .8, mat('#0f5a3a', .3), .25); boule(0, 1.2, 2.95, .2, mat('#ffe3a8', .5, 0, 14)); zone(0, 1.2, 2.85, 330, '#ffdca0', .7)
    for x, c in ((-2.4, '#ff2f6d'), (2.4, '#2fd0ff')): box(x-.5, x+.5, 3.85, 3.95, 2.4, 3.4, mat(c, .4, 0, 4), .1); zone(x, 3.4, 2.8, 70, c, 1, (x*.5, 0, 1))
    zone(0, -5, 4, 150, '#ffd9b0', 3, (0, 1, 1)); camera(vise=1.5)
elif nom == 'redaction':
    monde('#28324a', .3); box(-5, 5, -8, 5, -.1, 0, mat('#4a4f5c', .4, bump=.1), 0); box(-5, 5, 4, 4.2, 0, 5, motif('#8a5a48', '#764a3a', 3.4, 1), 0); box(-3.8, -3.6, -8, 4, 0, 5, mat('#3a4560', .8), 0); box(3.6, 3.8, -8, 4, 0, 5, mat('#3a4560', .8), 0); box(-2.4, 2.4, 3.85, 3.98, 1.5, 4.1, mat('#c89a62', .95, bump=.6), .02); box(-2.5, 2.5, 3.9, 4, 1.4, 4.2, mat('#5a3a22', .5), .03)
    for i in range(20): x, z = random.uniform(-2.1, 2.1), random.uniform(1.75, 3.85); box(x-.18, x+.18, 3.82, 3.84, z-.14, z+.14, mat(random.choice(['#f2ecdc', '#ffe58a', '#dfe6f5', '#ffc9b8']), .8), 0); boule(x, 3.8, z+.1, .025, mat('#e0142f', .3))
    for i in range(9): a, b = random.uniform(-2, 2), random.uniform(1.8, 3.8); o = cyl(0, 3.79, -.8, .8, .008, mat('#e0142f', .5)); o.location = (a*.6, 3.79, b*.5+1.4); o.rotation_euler = (0, random.uniform(-1.5, 1.5), 0)
    for s in (-1, 1): box(s*2.3-1.1, s*2.3+1.1, 1.6, 2.6, .78, .86, mat('#c9a070', .5)); box(s*2.3-1, s*2.3+1, 1.8, 2.5, 0, .78, mat('#3a3f4e', .5)); box(s*2.3-.45, s*2.3+.45, 2.2, 2.26, 1.0, 1.55, mat('#8fd0ff', .3, 0, 2.5), .02); [box(s*2.3-.9+k*.02, s*2.3-.5+k*.02, 1.7, 2.05, .86+k*.05, .9+k*.05, mat('#e9e2d4', .8)) for k in range(6)]; zone(s*2.3, 1.9, 1.5, 30, '#8fd0ff', .6, (s*1.5, 0, 1))
    for x in (-1.6, 1.6): cyl(x, 1.4, 3.6, 5, .012, mat('#111111')); cyl(x, 1.4, 3.35, 3.7, .3, mat('#e0a030', .3), .1); zone(x, 1.6, 3.3, 110, '#ffd9a0', .5)
    zone(0, 1.5, 4.4, 120, '#ffe2b8', 1.5, (0, 4, 2.8)); zone(0, -5, 4, 170, '#cfe0ff', 3, (0, 1, 1)); camera(vise=1.9)
elif nom == 'estrade':
    monde('#1b2c66', .4); box(-8, 8, -8, 8, -.1, 0, mat('#1c2a55', .25), 0); box(-3.4, 3.4, 1.2, 6, 0, .3, mat('#dfe6f5', .3), .04); box(-3.5, 3.5, .8, 1.2, 0, .15, mat('#b9c4dc', .3), .03)
    for i in range(16): x = -4.2+i*.56; c = '#2458c8' if i < 5 else '#f4f6fb' if i < 11 else '#d8202f'; cyl(x, 5.6, 0, 6, .3, mat(c, .75))
    for i in range(12): a = i*math.pi/6; o = boule(math.cos(a)*1.0, 5.2, 4.1+math.sin(a)*1.0, .1, mat('#ffd23c', .3, 0, 4))
    box(-.75, .75, 2.2, 2.9, .3, 1.35, mat('#2a3f86', .3), .05); box(-.9, .9, 2.1, 3.0, 1.35, 1.45, mat('#e0b050', .25, .8), .02)
    for x in (-.3, 0, .3): cyl(x, 2.4, 1.45, 1.85, .015, mat('#15181f', .4)); boule(x, 2.4, 1.88, .05, mat('#15181f', .5))
    for s in (-1, 1):
        for k in range(3): cyl(s*(2.6+k*.35), 4.6, .3, 4.4, .03, mat('#e0b050', .2, .9)); box(min(s*(2.6+k*.35), s*(2.95+k*.35)), max(s*(2.6+k*.35), s*(2.95+k*.35)), 4.58, 4.62, 2.6, 4.2, mat(['#2458c8', '#f4f6fb', '#d8202f'][k], .7), .02)
        zone(s*3, -2, 5, 420, '#ffffff', 1, (0, 3, 1.5))
    zone(0, -5, 5, 260, '#e6eeff', 3, (0, 3, 1)); camera(vise=1.9)
elif nom == 'plateau':
    monde('#20104a', .4); box(-8, 8, -8, 8, -.1, 0, mat('#1a1040', .08, .3), 0); cyl(0, 2, 0, .15, 3.2, mat('#5a2fd0', .15), None, 80); cyl(0, 2, .15, .17, 3.0, mat('#e9e4ff', .1), None, 80)
    for i in range(9): a = math.pi*(.1+.8*i/8); x, y = math.cos(a)*4.6, 2.2+math.sin(a)*3.4; o = box(-.5, .5, -.05, .05, .3, 4.8, mat(['#ff2f8f', '#7a3cff', '#22c8f0'][i%3], .4, 0, 2.4), .05); o.location.x += x; o.location.y += y; o.rotation_euler = (0, 0, a-math.pi/2)
    box(-1.5, 1.5, 4.6, 4.75, 1.7, 3.9, mat('#0c0a1c', .2), .05); box(-1.4, 1.4, 4.55, 4.6, 1.8, 3.8, mat('#22c8f0', .3, 0, 1.6), 0); texte('EN DIRECT', 0, 4.5, 2.6, .55, mat('#ffffff', .4, 0, 7))
    o = cyl(0, 2.4, .17, 1.0, 1.2, mat('#ff2f8f', .2), 1.5, 80); o.scale = (1, .5, 1); o = cyl(0, 2.4, 1.0, 1.08, 1.6, mat('#f4f0ff', .1), None, 80); o.scale = (1, .5, 1)
    for x in (-3, -1.5, 0, 1.5, 3): cyl(x, .5, 4.7, 5.1, .16, mat('#111111', .4)); boule(x, .5, 4.68, .12, mat('#fff4d8', .4, 0, 25)); zone(x, .5, 4.6, 130, '#fff0d8', .4)
    zone(-4, -4, 3, 180, '#ff5fb0', 2, (0, 2, 1)); zone(4, -4, 3, 180, '#4fc8ff', 2, (0, 2, 1)); camera(vise=1.9)
elif nom == 'labo':
    monde('#8fb8c8', .3); W2 = mat('#eef5f7', .35); box(-5, 5, -8, 5, -.1, 0, motif('#e4eef1', '#cfdfe4', 1.2, r=.12), 0); box(-5, 5, 4, 4.2, 0, 5, mat('#d9ecee', .6), 0); box(-3.8, -3.6, -8, 4, 0, 5, W2, 0); box(3.6, 3.8, -8, 4, 0, 5, W2, 0); box(-3.6, 3.6, 3, 4, 0, 1.0, mat('#3f9aa8', .4), .03); box(-3.6, 3.6, 2.9, 4, 1.0, 1.08, W2)
    box(-3.4, 3.4, 3.5, 4, 2.3, 2.38, W2); box(-1.2, 1.2, 3.9, 3.98, 2.7, 4.2, mat('#7fe8ff', .3, 0, 1.4), .04)
    for i in range(8): z = 2.85+i*.17; [boule(math.sin(i*.9+k*math.pi)*.45, 3.8, z, .05, mat(['#ff4f7f', '#2458c8'][k], .3, 0, 2)) for k in (0, 1)]; box(-abs(math.sin(i*.9))*.45, abs(math.sin(i*.9))*.45, 3.79, 3.81, z-.012, z+.012, mat('#ffffff', .4, 0, 2), 0)
    for i in range(12): x = -3.1+i*.55; cyl(x, 3.6, 2.38, 2.38+random.uniform(.25, .5), .1, mat(random.choice(['#ff7a5a', '#4fd08a', '#5fa8ff', '#ffd23c', '#c77dff']), .05, 0, .6), .06)
    for x, c in ((-2.4, '#4fd08a'), (-2.0, '#ff5f7a'), (2.1, '#5fa8ff')): cyl(x, 3.3, 1.08, 1.4, .16, mat(c, .05, 0, .7), .05); cyl(x, 3.3, 1.4, 1.6, .05, W2)
    box(.4, 1.3, 3.1, 3.7, 1.08, 1.6, mat('#5a6a78', .4), .05); box(.5, 1.2, 3.07, 3.1, 1.2, 1.5, mat('#3df08a', .3, 0, 3), 0)
    for x in (-1.8, 1.8): box(x-.7, x+.7, -1, 2.5, 4.7, 4.75, mat('#ffffff', .4, 0, 3), 0)
    zone(0, 0, 4.6, 90, '#f0fbff', 3); zone(0, -5, 3.5, 60, '#bfe6ff', 3, (0, 2, 1)); camera(vise=1.8)
elif nom == 'sous_sol':
    monde('#0c1c2c', .35); M = mat('#3a4452', .45, .6, bump=.1); box(-5, 5, -8, 16, -.1, 0, mat('#26303c', .2, .3, wet=True), 0); box(-5, 5, 15, 15.2, 0, 5, M, 0); box(-5, 5, -8, 16, 4.2, 4.3, mat('#1a222c', .7), 0)
    for s in (-1, 1):
        box(min(s*3.4, s*3.6), max(s*3.4, s*3.6), -8, 15, 0, 5, M, 0)
        for i in range(6):
            y = .4+i*2.4; X = s*2.75; cyl(X, y, 0, .35, .62, mat('#1a222c', .3, .8)); cyl(X, y, 3.0, 3.4, .62, mat('#1a222c', .3, .8)); cyl(X, y, .35, 3.0, .54, mat('#4fc8ff', .15, 0, .9)); [cyl(X+math.cos(a)*.57, y+math.sin(a)*.57, .35, 3.0, .025, mat('#9fb0c0', .2, .9)) for a in (0, 1.57, 3.14, 4.71)]
            zone(s*2.0, y, 1.8, 55, '#4fc8ff', .8, (0, y, .5))
    cyl(0, 13.6, 0, .4, 1.0, mat('#1a222c', .3, .8)); cyl(0, 13.6, .4, 3.2, .9, mat('#ff4055', .2, 0, 1.6)); zone(0, 12, 2, 180, '#ff4055', 1, (0, 6, 0)); 
    for y in (1, 5, 9, 13): box(-.25, .25, y-.7, y+.7, 4.12, 4.2, mat('#cfeaff', .4, 0, 8), 0); zone(0, y, 4.0, 60, '#bfe0ff', .8)
    zone(0, -5, 4, 160, '#a8d0ff', 3, (0, 2, 1)); camera(vise=1.7)
elif nom == 'antenne':
    monde('#141c44', .6); T2 = mat('#2a3040', .5, .6); box(-6, 6, -8, 8, -.1, 0, mat('#2e3444', .25, wet=True), 0); box(-6, 6, 7.6, 8, 0, .9, mat('#3a4256', .6), .03)
    for i in range(30): x, y = random.uniform(-40, 40), random.uniform(25, 60); h = random.uniform(-6, 3.5); box(x-1.6, x+1.6, y, y+3, -20, h, mat('#1c2440', .7), 0); [box(x-1.3+k*.6, x-1.0+k*.6, y-.03, y, h-1-j*1.1, h-.5-j*1.1, mat('#ffcf80', .5, 0, 3), 0) for k in range(5) for j in range(5) if random.random() < .45]
    for i in range(9):
        z = i*1.05; w = 1.05-i*.1; w2 = w-.1
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): o = cyl(sx*(w+w2)/2, 4.5+sy*(w+w2)/2, z, z+1.08, .05, T2)
        box(-w, w, 4.5-w-.03, 4.5-w+.03, z, z+.06, T2, 0); o = box(-w*1.35, w*1.35, -.025, .025, -.025, .025, T2, 0); o.location = (0, 4.5-w, z+.55); o.rotation_euler = (0, .82*(-1)**i, 0)
    cyl(0, 4.5, 9.2, 12, .05, T2); boule(0, 4.5, 7.9, .35, mat('#ff4055', .3, 0, 12)); zone(0, 3.6, 7, 260, '#ff4055', 1, (0, 1, 1))
    for i, z in enumerate((2.6, 4.2, 5.8)): bpy.ops.mesh.primitive_torus_add(major_radius=1.25-i*.22, minor_radius=.06, location=(0, 4.5, z)); bpy.context.object.data.materials.append(mat('#5fd0ff', .3, 0, 7)); zone(0, 3.0, z, 90, '#5fd0ff', 1, (0, 0, 0))
    for s in (-1, 1): box(s*3-.6, s*3+.6, 4, 5.4, 0, 1.6, mat('#4a5468', .5, .4), .04); [box(s*3-.4, s*3+.4, 3.96, 4, .3+k*.3, .42+k*.3, mat('#1a2030', .6), 0) for k in range(4)]
    zone(0, -5, 4, 190, '#9fb8ff', 3, (0, 3, 1.5)); camera(vise=2.5)
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; r.threads_mode = 'AUTO'
r.resolution_x, r.resolution_y, r.resolution_percentage = 1188, 2112, ech; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .3
r.image_settings.file_format = 'PNG'; r.filepath = out; bpy.ops.render.render(write_still=True)

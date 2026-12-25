"""What stands on the water. Each one says YOUR CLIENT, because none of them is a real brand."""
import math
import bpy
from stage import box, lathe, material, put, words

wave = lambda a, r: (r * math.cos(a), r * math.sin(a))


def label(size, at, **how):
    words('YOUR CLIENT', size, at, material('print', color=0.92, rough=0.5), **how)


def curved(points, r, mat):
    """A round bar bent through these points."""
    c = bpy.data.curves.new('bar', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = '3D', r, 10, 24
    s = c.splines.new('NURBS')
    s.points.add(len(points) - 1)
    s.use_endpoint_u, s.order_u = True, 4
    for p, q in zip(s.points, points):
        p.co = (*q, 1)
    put(bpy.data.objects.new('bar', c), mat)


def wires(lines, r, mat, roundness):
    c = bpy.data.curves.new('wires', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution = '3D', r, roundness
    for line in lines:
        s = c.splines.new('POLY')
        s.points.add(len(line) - 1)
        for p, q in zip(s.points, line):
            p.co = (*q, 1)
    put(bpy.data.objects.new('wires', c), mat)


def bottle():
    """A heavy square perfume bottle: thick glass, a little liquid, a black cap."""
    glass = material('glass', color=1.0, rough=0.0, ior=1.5, through=1.0)
    box(1.02, 0.46, 1.22, 0.012, 0.03, glass, corner=0.10)
    # The hollow is the same glass, turned inside out.
    box(0.86, 0.30, 0.98, 0.17, 0.05, glass, corner=0.055).data.flip_normals()
    box(0.862, 0.302, 0.74, 0.169, 0.05, material('juice', color=0.86, rough=0.0, ior=1.36, through=1.0), corner=0.055)
    lathe([(0, 1.232), (0.17, 1.232), (0.17, 1.285), (0.0, 1.285)], material('steel', color=0.62, metal=1.0, rough=0.16))
    box(0.40, 0.40, 0.40, 1.285, 0.018, material('lacquer', color=0.004, rough=0.05, ior=1.6, coat=1.0), corner=0.03)
    label(0.082, (0, -0.2325, 0.66), spacing=1.5)


def mic():
    """A studio microphone in its cradle, on a stand rising out of the water."""
    steel = material('steel', color=0.55, metal=1.0, rough=0.22)
    dark = material('dark', color=0.012, rough=0.28, coat=0.6)
    mesh = material('mesh', color=0.6, metal=1.0, rough=0.25)
    # Two layers of grille with a flattened dome, the bars that hold them, and the round capsule behind
    for r, wire in ((0.36, 0.0046), (0.33, 0.004)):
        z0, z1, dome = 1.30, 2.16, r * 0.62
        side = [(r, z0 + (z1 - dome - z0) * i / 40) for i in range(41)]
        top = [(r * math.cos(a), z1 - dome + dome * math.sin(a)) for a in (math.pi / 2 * k / 12 for k in range(1, 12))]
        w = lathe(side + top + [(0.02, z1)], mesh).modifiers.new('wire', 'WIREFRAME')
        w.thickness, w.use_even_offset = wire, False
    for x in (0.345, -0.345):
        box(0.055, 0.05, 0.86, 1.28, 0.01, dark).location.x = x
    capsule = lathe([(0, -0.045), (0.21, -0.045), (0.235, -0.02), (0.235, 0.02), (0.21, 0.045), (0, 0.045)], steel)
    capsule.rotation_euler, capsule.location = (math.pi / 2, 0, 0), (0, 0, 1.74)
    lathe([(0.0, 1.30), (0.375, 1.30), (0.385, 1.285), (0.385, 1.235), (0.375, 1.22), (0, 1.22)], steel)
    lathe([(0, 0.32), (0.30, 0.32), (0.33, 0.345), (0.36, 0.42), (0.36, 1.18), (0.35, 1.22), (0, 1.22)], dark)
    lathe([(0.361, 0.50), (0.368, 0.505), (0.368, 0.525), (0.361, 0.53)], steel)
    lathe([(0, 0.18), (0.10, 0.18), (0.115, 0.20), (0.115, 0.31), (0.10, 0.33), (0, 0.33)], steel)
    # The cradle: two hoops held apart by posts, with elastic between them and the body
    for z in (0.62, 1.02):
        lathe([(0.62 + 0.017 * math.cos(a), z + 0.017 * math.sin(a)) for a in (2 * math.pi * k / 14 for k in range(15))], steel)
    corners = [math.pi / 4 + k * math.pi / 2 for k in range(4)]
    for a in corners:
        lathe([(0.0, 0.62), (0.013, 0.62), (0.013, 1.02), (0, 1.02)], steel, steps=16).location = (*wave(a, 0.62), 0)
    elastic = []
    for k in range(8):
        a, b = 2 * math.pi * k / 8 + 0.2, 2 * math.pi * (k + 0.5) / 8 + 0.2
        elastic += [[(*wave(a, 0.62), z), (*wave(b, 0.366), inner)] for z, inner in ((1.02, 0.86), (0.62, 0.78))]
    wires(elastic, 0.011, material('rubber', color=0.004, rough=0.5), 3)
    lathe([(0.0, -1), (0.03, -1), (0.03, 0.12), (0.055, 0.13), (0.055, 0.17), (0, 0.17)], steel, steps=48)
    bend = [i / 9 * math.pi / 2 for i in range(10)]
    wires([[(*wave(a, 0.04 + 0.58 * math.sin(t)), 0.15 + 0.47 * (1 - math.cos(t))) for t in bend] for a in corners], 0.014, steel, 4)


def kettlebell():
    """Cast iron with a fine, uneven skin."""
    iron = material('iron', color=0.018, rough=0.30, ior=1.7)
    t = iron.node_tree
    grain, bump = t.nodes.new('ShaderNodeTexNoise'), t.nodes.new('ShaderNodeBump')
    grain.inputs['Scale'].default_value, grain.inputs['Detail'].default_value = 55, 5
    bump.inputs['Strength'].default_value, bump.inputs['Distance'].default_value = 0.22, 0.01
    t.links.new(grain.outputs[0], bump.inputs['Height'])
    t.links.new(bump.outputs[0], t.nodes['Principled BSDF'].inputs['Normal'])
    ball = [math.radians(-50 + 140 * k / 40) for k in range(41)]
    lathe([(0, 0.0), (0.34, 0.0), (0.37, 0.02)] + [(0.56 * math.cos(a), 0.52 + 0.56 * math.sin(a)) for a in ball], iron)
    half = [(0.33, 0.86), (0.44, 1.12), (0.40, 1.44), (0.22, 1.50)]
    curved([(-x, 0, z) for x, z in half] + [(0, 0, 1.50)] + [(x, 0, z) for x, z in reversed(half)], 0.078, iron)
    label(0.078, (0, -0.585, 0.55))


def cup():
    """An espresso cup on its saucer."""
    china = material('china', color=0.012, rough=0.12, coat=1.0, ior=1.6)
    lathe([(0.0, 0.10), (0.26, 0.10), (0.28, 0.12), (0.30, 0.20), (0.40, 0.42), (0.475, 0.72), (0.495, 0.94), (0.488, 0.955), (0.474, 0.94), (0.45, 0.72), (0.37, 0.42), (0.26, 0.22), (0.0, 0.20)], china)
    lathe([(0, 0.80), (0.462, 0.80)], material('coffee', color=0.004, rough=0.02, ior=1.33))
    lathe([(0, 0.02), (0.36, 0.02), (0.40, 0.03), (0.78, 0.115), (0.79, 0.13), (0.775, 0.135), (0.40, 0.065), (0.30, 0.055), (0, 0.055)], china)
    curved([(0.41, 0, 0.82), (0.60, 0, 0.88), (0.74, 0, 0.74), (0.68, 0, 0.50), (0.50, 0, 0.40), (0.36, 0, 0.40)], 0.042, china)
    label(0.062, (0, -0.462, 0.60), turn=(math.pi / 2 - 0.22, 0, 0))

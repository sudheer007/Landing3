"""The set: black water, one round light, and something standing in front of it. Everything is built here, nothing is imported."""
import math
import bmesh
import bpy
from mathutils import Vector


def reset(w, h, samples, noise):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = samples, True, noise, 12
    c.use_denoising, c.denoiser = True, 'OPENIMAGEDENOISE'
    c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.diffuse_bounces, c.transparent_max_bounces = 12, 12, 6, 1, 16
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.render.image_settings.file_format, s.render.image_settings.color_mode, s.render.image_settings.color_depth = 'OPEN_EXR', 'BW', '16'
    s.world = bpy.data.worlds.new('night')
    s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0


def material(name, **look):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    slots = {'color': 'Base Color', 'metal': 'Metallic', 'rough': 'Roughness', 'ior': 'IOR', 'through': 'Transmission Weight', 'coat': 'Coat Weight'}
    for key, v in look.items():
        m.node_tree.nodes['Principled BSDF'].inputs[slots[key]].default_value = (v, v, v, 1) if key == 'color' else v
    return m


def put(obj, mat):
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def box(w, d, h, z, bevel, mat, corner=None):
    """A box standing on z, with rounded edges. `corner` rounds the upright edges more than the rest."""
    me = bpy.data.meshes.new('box')
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h + z + h / 2))
    if corner:
        up = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > h * 0.5]
        bmesh.ops.bevel(bm, geom=up, offset=corner, segments=16, profile=0.5, affect='EDGES')
        flat = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6 and len(e.link_faces) == 2 and any(abs(f.normal.z) > 0.9 for f in e.link_faces)]
        bmesh.ops.bevel(bm, geom=flat, offset=bevel, segments=6, profile=0.5, affect='EDGES')
    else:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=6, profile=0.5, affect='EDGES')
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    return smooth(put(bpy.data.objects.new('box', me), mat))


def lathe(points, mat, steps=128):
    """Spins a profile of (radius, height) around the upright axis."""
    me = bpy.data.meshes.new('turned')
    n = len(points)
    turns = [2 * math.pi * i / steps for i in range(steps)]
    verts = [(r * math.cos(a), r * math.sin(a), z) for a in turns for r, z in points]
    faces = [(i * n + k, (i + 1) % steps * n + k, (i + 1) % steps * n + k + 1, i * n + k + 1) for i in range(steps) for k in range(n - 1)]
    me.from_pydata(verts, [], faces)
    me.validate()
    me.update()
    o = smooth(put(bpy.data.objects.new('turned', me), mat))
    o.modifiers.new('weld', 'WELD').merge_threshold = 0.0005
    return o


def words(text, size, at, mat, turn=(math.pi / 2, 0, 0), spacing=1.45):
    c = bpy.data.curves.new('words', 'FONT')
    c.body, c.size, c.align_x, c.align_y, c.space_character, c.extrude = text, size, 'CENTER', 'CENTER', spacing, 0.0015
    o = put(bpy.data.objects.new('words', c), mat)
    o.location, o.rotation_euler = at, turn
    return o


def disc(radius, at, power, name='moon', seas=0.55):
    """The round light. It's a thing you can see, so it shows up in glass and water."""
    steps = 256
    rim = [(radius * math.cos(2 * math.pi * i / steps), 0, radius * math.sin(2 * math.pi * i / steps)) for i in range(steps)]
    me = bpy.data.meshes.new(name)
    me.from_pydata([(0, 0, 0)] + rim, [], [(0, i + 1, (i + 1) % steps + 1) for i in range(steps)])
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    new, link = t.nodes.new, t.links.new
    e = new('ShaderNodeEmission')
    e.inputs[1].default_value = power
    link(e.outputs[0], new('ShaderNodeOutputMaterial').inputs[0])
    if seas:
        ramp = lambda a, b, c, d: dict(zip(('From Min', 'From Max', 'To Min', 'To Max'), (a, b, c, d)))
        scale = new('ShaderNodeVectorMath')
        scale.operation, scale.inputs['Scale'].default_value = 'SCALE', 1 / radius
        link(new('ShaderNodeTexCoord').outputs['Object'], scale.inputs[0])
        noise = new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value, noise.inputs['Detail'].default_value, noise.inputs['Roughness'].default_value = 1.35, 7, 0.56
        link(scale.outputs[0], noise.inputs['Vector'])
        dark = new('ShaderNodeMapRange')
        dark.interpolation_type = 'SMOOTHSTEP'
        reach = new('ShaderNodeVectorMath')
        reach.operation = 'LENGTH'
        link(scale.outputs[0], reach.inputs[0])
        limb = new('ShaderNodeMapRange')
        for node, values in ((dark, ramp(0.40, 0.62, 1 - seas, 1)), (limb, ramp(0.55, 1, 1, 0.72))):
            for key, v in values.items():
                node.inputs[key].default_value = v
        link(noise.outputs[0], dark.inputs['Value'])
        link(reach.outputs['Value'], limb.inputs['Value'])
        both = new('ShaderNodeMath')
        both.operation = 'MULTIPLY'
        link(dark.outputs[0], both.inputs[0])
        link(limb.outputs[0], both.inputs[1])
        # The lit side of a ball, seen as a disc: waxing from the right, waning to the left.
        apart = new('ShaderNodeSeparateXYZ')
        link(scale.outputs[0], apart.inputs[0])

        def calc(kind, a, b=0.0, c=0.0):
            n = new('ShaderNodeMath')
            n.operation = kind
            for socket, v in zip(n.inputs, (a, b, c)):
                link(v, socket) if hasattr(v, 'links') else setattr(socket, 'default_value', v)
            return n

        depth = calc('SQRT', calc('MAXIMUM', calc('SUBTRACT', 1.0, calc('MULTIPLY', reach.outputs['Value'], reach.outputs['Value']).outputs[0]).outputs[0], 0.0).outputs[0])
        across, away = calc('MULTIPLY', apart.outputs[0], 0.0), calc('MULTIPLY', depth.outputs[0], 1.0)
        across.name, away.name = 'across', 'away'
        lit = new('ShaderNodeMapRange')
        lit.interpolation_type = 'SMOOTHSTEP'
        for key, v in ramp(-0.03, 0.14, 0.002, 1).items():
            lit.inputs[key].default_value = v
        link(calc('ADD', across.outputs[0], away.outputs[0]).outputs[0], lit.inputs['Value'])
        link(calc('MULTIPLY', both.outputs[0], lit.outputs[0]).outputs[0], e.inputs[0])
    o = put(bpy.data.objects.new(name, me), m)
    o.location = at
    return o, e.inputs[1]


def phase(moon, turn):
    """0 is full, 0.5 is new, and 1 is full again a month later."""
    nodes = moon.data.materials[0].node_tree.nodes
    a = -2 * math.pi * turn
    nodes['across'].inputs[1].default_value, nodes['away'].inputs[1].default_value = math.sin(a), math.cos(a)


def only(light, objects):
    """The light falls on these things and nowhere else, so it leaves no streaks on the water."""
    c = bpy.data.collections.new('lit by ' + light.name)
    for o in objects:
        c.objects.link(o)
    light.light_linking.receiver_collection = c


def strip(w, h, at, look, power, name):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape, l.size, l.size_y, l.energy = 'RECTANGLE', w, h, power
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    aim(o, at, look)
    o.visible_camera = False
    return o


def water(rings, chop):
    """Rings around whatever stands in the water, dying away with distance, and a little wind."""
    s = 30
    me = bpy.data.meshes.new('water')
    me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    m = material('water', color=0.0008, rough=0.012, ior=1.33)
    t = m.node_tree
    new, link = t.nodes.new, t.links.new

    def math_(kind, a, b=None, c=None):
        n = new('ShaderNodeMath')
        n.operation = kind
        for socket, v in zip(n.inputs, (a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                socket.default_value = v
            else:
                link(v, socket)
        return n

    where = new('ShaderNodeNewGeometry').outputs['Position']
    reach = new('ShaderNodeVectorMath')
    reach.operation = 'LENGTH'
    link(where, reach.inputs[0])
    away = reach.outputs['Value']
    phase = math_('SUBTRACT', math_('MULTIPLY', away, 15).outputs[0], 0)
    wave = math_('DIVIDE', math_('SINE', phase.outputs[0]).outputs[0], math_('MULTIPLY_ADD', away, 0.55, 0.35).outputs[0])
    height = math_('MULTIPLY', wave.outputs[0], rings)
    drift = new('ShaderNodeMapping')
    drift.inputs['Scale'].default_value = (0.9, 2.1, 1)
    link(where, drift.inputs[0])
    noise = new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value, noise.inputs['Detail'].default_value = 1.7, 3
    link(drift.outputs[0], noise.inputs['Vector'])
    bump = new('ShaderNodeBump')
    bump.inputs['Strength'].default_value, bump.inputs['Distance'].default_value = 1, 0.06
    link(math_('ADD', height.outputs[0], math_('MULTIPLY', noise.outputs[0], chop).outputs[0]).outputs[0], bump.inputs['Height'])
    link(bump.outputs[0], t.nodes['Principled BSDF'].inputs['Normal'])
    return put(bpy.data.objects.new('water', me), m), {'phase': phase.inputs[1], 'rings': height.inputs[1], 'drift': drift.inputs['Location']}


def camera(at, look, lens):
    o = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    aim(o, at, look, lens)
    return o


def aim(o, at, look, lens=None):
    o.location = at
    o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    if lens:
        o.data.lens = lens

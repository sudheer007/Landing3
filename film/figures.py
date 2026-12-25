"""
The two people in the film: a giant robot with a text cursor for a face (your AI), and you.

Both start from MakeHuman's body, which is in the public domain (CC0). It's downloaded into film/out the first time.
"""
import json
import math
import os
import urllib.request
import bpy
import numpy as np
from mathutils import Matrix
from stage import material, put, smooth

HERE = os.path.dirname(os.path.abspath(__file__))
KEEP = os.path.join(HERE, 'out', 'body')
FROM = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
FILES = {'base.obj': '3dobjs/base.obj', 'default.mhskel': 'rigs/default.mhskel', 'default_weights.mhw': 'rigs/default_weights.mhw'}

#: Which bones move as one piece on the robot.
PIECES = {
    'hips': ('root', 'pelvis', 'spine05'), 'waist': ('spine04',), 'chest': ('spine03', 'spine02', 'spine01', 'clavicle', 'breast'), 'neck': ('neck',),
    'shoulder': ('shoulder01', 'upperarm01'), 'upperarm': ('upperarm02',), 'forearm': ('lowerarm',), 'hand': ('wrist', 'metacarpal'), 'finger': ('finger',),
    'thigh': ('upperleg',), 'shin': ('lowerleg',), 'foot': ('foot', 'toe'),
}


def read(name):
    path = os.path.join(KEEP, name)
    if not os.path.exists(path):
        os.makedirs(KEEP, exist_ok=True)
        urllib.request.urlretrieve(FROM + FILES[name], path)
    return open(path)


def upright(v):
    """MakeHuman's metres-by-ten, facing us with Y up, to a figure one unit tall that stands on 0 and faces -Y."""
    v = np.asarray(v, float)
    return np.stack([v[:, 0], -v[:, 2], v[:, 1] + 8.17], 1) / 16.66


class Body:
    """The body, once split into four finer faces each, with its bones and what each one moves."""
    made = None

    def __new__(cls):
        if not cls.made:
            cls.made = super().__new__(cls)
            cls.made.load()
        return cls.made

    def load(self):
        verts, faces, group = [], [], ''
        for line in read('base.obj'):
            if line.startswith('v '):
                verts.append([float(x) for x in line.split()[1:4]])
            elif line.startswith('g '):
                group = line.split()[1]
            elif line.startswith('f ') and group == 'body':
                faces.append([int(t.split('/')[0]) - 1 for t in line.split()[1:]])
        verts = upright(verts)
        rig = json.load(read('default.mhskel'))
        joint = {name: verts[ids].mean(0) for name, ids in rig['joints'].items()}
        bones = {n: (b['parent'], joint[b['head']], joint[b['tail']]) for n, b in rig['bones'].items()}
        self.order = []
        while len(self.order) < len(bones):
            self.order += [n for n in bones if n not in self.order and (not bones[n][0] or bones[n][0] in self.order)]
        self.bones = bones
        weights = json.load(read('default_weights.mhw'))['weights']

        used = sorted({v for f in faces for v in f})
        index = {v: i for i, v in enumerate(used)}
        me = bpy.data.meshes.new('body')
        me.from_pydata(verts[used].tolist(), [], [[index[v] for v in f] for f in faces])
        o = bpy.data.objects.new('body', me)
        bpy.context.scene.collection.objects.link(o)
        self.names = [n for n in self.order if n in weights]
        for name in self.names:
            g = o.vertex_groups.new(name=name)
            for v, w in weights[name]:
                if v in index and w > 0:
                    g.add([index[v]], w, 'REPLACE')
        o.modifiers.new('finer', 'SUBSURF').levels = 1
        dg = bpy.context.evaluated_depsgraph_get()
        fine = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        self.verts = np.array([v.co[:] for v in fine.vertices])
        self.faces = np.array([p.vertices[:] for p in fine.polygons])
        self.weights = np.zeros((len(self.verts), len(self.names)))
        for i, v in enumerate(fine.vertices):
            for g in v.groups:
                self.weights[i, g.group] = g.weight
        self.weights /= np.maximum(self.weights.sum(1, keepdims=True), 1e-9)
        bpy.data.objects.remove(o)
        edges = np.array([e.vertices[:] for e in fine.edges])
        self.near = np.concatenate([edges, edges[:, ::-1]])

    def piece(self, name):
        """How much each point belongs to a piece, left and right apart."""
        out = {}
        for i, bone in enumerate(self.names):
            for p, starts in PIECES.items():
                if bone.startswith(starts):
                    side = bone[-2:] if bone[-2:] in ('.L', '.R') and p not in ('hips', 'chest', 'neck') else ''
                    key = p + side if p != 'finger' else bone
                    out[key] = out.get(key, 0) + self.weights[:, i]
        return out if name is None else out[name]

    def even(self, v, times, where=1.0):
        """Rubs detail away."""
        n = len(v)
        count = np.bincount(self.near[:, 0], minlength=n)[:, None]
        for _ in range(times):
            mean = np.stack([np.bincount(self.near[:, 0], v[self.near[:, 1], k], n) for k in range(3)], 1) / count
            v = v + (mean - v) * 0.6 * where
        return v


def normals(v, faces):
    n = np.cross(v[faces[:, 2]] - v[faces[:, 0]], v[faces[:, 3]] - v[faces[:, 1]])
    out = np.stack([sum(np.bincount(faces[:, c], n[:, k], len(v)) for c in range(4)) for k in range(3)], 1)
    return out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-12)


soft = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))


def spin(x=0, y=0, z=0):
    (a, b, c), (p, q, r) = ([f(math.radians(v)) for v in (x, y, z)] for f in (math.cos, math.sin))
    return np.array([[c * b, c * q * p - r * a, c * q * a + r * p], [r * b, r * q * p + c * a, r * q * a - c * p], [-q, b * p, b * a]])


class Figure:
    """Something with the body's bones. `pose` bends it; angles are (x, y, z) in degrees, and x is nodding forwards."""

    def __init__(self, height, at=(0, 0, 0), facing=0, sharp=1):
        self.body = Body()
        self.height, self.at, self.facing = height, np.array(at, float), facing
        w = self.body.weights ** sharp
        self.weights = w / np.maximum(w.sum(1, keepdims=True), 1e-9)
        self.parts = []  # things fixed to one bone: (object, bone)
        self.shape = self.body.verts
        self.mesh = None

    def skin(self, keep, mat):
        """Makes the mesh from the faces whose corners are all in `keep`."""
        inside = keep[self.body.faces].all(1)
        used = np.unique(self.body.faces[inside])
        back = np.full(len(self.shape), -1)
        back[used] = np.arange(len(used))
        me = bpy.data.meshes.new('skin')
        me.from_pydata(self.shape[used].tolist(), [], back[self.body.faces[inside]].tolist())
        self.used = used
        arms = sum(self.body.weights[:, i] for i, name in enumerate(self.body.names) if name.startswith(('shoulder01', 'upperarm', 'lowerarm', 'wrist', 'metacarpal', 'finger')))
        self.grounded = used[arms[used] < 0.5]
        self.mesh = smooth(put(bpy.data.objects.new('skin', me), mat))
        return self.mesh

    def fix(self, obj, bone):
        self.parts.append((obj, bone))
        return obj

    def frames(self, lean, bend, only=None):
        """Which way every bone points, and where it starts. `only` some of them, to be quick."""
        angles = {}
        for name, a in bend.items():
            if name[-2:] in ('_L', '_R'):
                angles[name[:-2] + '.' + name[-1]] = a
            elif name + '.L' in self.body.bones:
                angles.setdefault(name + '.L', a)
                angles.setdefault(name + '.R', (a[0], -a[1], -a[2]))
            else:
                angles[name] = a
        turn, place = {}, {}
        for n in only or self.body.order:
            parent, head, _ = self.body.bones[n]
            turn[n], place[n] = (turn[parent], turn[parent] @ (head - self.body.bones[parent][1]) + place[parent]) if parent else (spin(*lean), head.copy())
            if n in angles:
                turn[n] = turn[n] @ spin(*angles[n])
        return turn, place

    def pose(self, lean=(0, 0, 0), sink=0.0, **bend):
        """`bend` names bones with _ for the dot; a name without a side bends both, mirrored. The lowest point rests on the ground, or `sink` below it."""
        turn, place = self.frames(lean, bend)
        world = spin(z=self.facing) * self.height
        v = np.zeros_like(self.shape)
        for i, n in enumerate(self.body.names):
            w = self.weights[:, i:i + 1]
            if w.any():
                v += w * ((self.shape - self.body.bones[n][1]) @ turn[n].T + place[n])
        lift = np.array([0, 0, -v[self.grounded, 2].min() - sink])
        v = (v + lift) @ world.T + self.at
        place = {n: p + lift for n, p in place.items()}
        self.lift = lift[2]
        self.mesh.data.vertices.foreach_set('co', v[self.used].astype(np.float32).ravel())
        self.mesh.data.update()
        for obj, bone in self.parts:
            m = np.eye(4)
            m[:3, :3] = world @ turn[bone]
            m[:3, 3] = world @ (place[bone] - turn[bone] @ self.body.bones[bone][1]) + self.at
            obj.matrix_world = Matrix(m.tolist())
        self.turn, self.place, self.world = turn, place, world
        return self

    def palm(self, turn, place):
        """The middle of the right palm, the way it faces, and the way its fingers point."""
        wrist, long, first, last = (self.body.bones[n + '.R'][1] for n in ('wrist', 'finger3-1', 'finger2-1', 'finger5-1'))
        along = (long - wrist) / np.linalg.norm(long - wrist)
        face = np.cross(first - last, along)
        face *= np.sign(-face[2]) / np.linalg.norm(face)
        t, h = turn['wrist.R'], place['wrist.R']
        return t @ ((long - wrist) * 0.72 + face * 0.0165) + h, t @ face, t @ along

    @staticmethod
    def arm(q):
        """Nine numbers as the angles of the right arm."""
        q = np.asarray(q) * 60
        return dict(shoulder01_R=(q[0], 0, q[1]), upperarm01_R=(0, q[2], 0), lowerarm01_R=(q[3], 0, q[4]), lowerarm02_R=(0, q[5], 0), wrist_R=(q[6], q[7], q[8]))

    def reach(self, target, was, fingers=None, **pose):
        """Bends the right arm until its open palm faces up at `target` (in the scene). `was` is the answer for the frame before."""
        lift = np.array([0, 0, self.lift])
        goal = np.linalg.inv(self.world) @ (np.array(target) - self.at) - lift
        aim = None if fingers is None else np.linalg.inv(self.world / self.height) @ np.array(fingers)
        bend = {k: v for k, v in pose.items() if k not in ('lean', 'sink')}
        chain = ['wrist.R']
        while self.body.bones[chain[0]][0]:
            chain.insert(0, self.body.bones[chain[0]][0])

        def cost(q):
            at, face, along = self.palm(*self.frames(pose.get('lean', (0, 0, 0)), {**bend, **self.arm(q)}, chain))
            c = 900 * ((at - goal) ** 2).sum() + 1.6 * (1 - face[2]) + 0.03 * ((q - was) ** 2).sum() + 0.004 * (q ** 2).sum()
            return c + (0.25 * (1 - along @ aim) if aim is not None else 0)

        from scipy.optimize import minimize
        found = minimize(cost, was, method='BFGS', options={'maxiter': 60})
        return found.x, self.arm(found.x)

    def where(self, bone, out=(0, 0, 0)):
        """Where a bone starts, in the scene. `out` is an offset in the bone's own directions, on a figure one unit tall."""
        return self.world @ (self.turn[bone] @ np.array(out) + self.place[bone]) + self.at


def ball(size, at, mat, name='ball', squash=None):
    """A round shape with half-widths `size`. `squash` may push its points about."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=1)
    o = bpy.context.object
    o.name = name
    p = np.array([v.co[:] for v in o.data.vertices])
    if squash:
        p = squash(p)
    p = p * np.array(size) + np.array(at)
    o.data.vertices.foreach_set('co', p.astype(np.float32).ravel())
    o.data.materials.append(mat)
    return smooth(o)


def giant(height=3.4, at=(0, 0, 0), facing=0):
    """A calm robot in black satin. Its face is a dark visor with a text cursor in it."""
    shell = material('shell', color=0.012, rough=0.30, metal=0.25, coat=0.6)
    glass = material('visor', color=0.002, rough=0.05, coat=1.0)
    f = Figure(height, at, facing, sharp=3)
    b = f.body
    # No skin, no muscles: rub the detail away, then press a seam between each piece and the next.
    pieces = b.piece(None)
    amounts = np.stack(list(pieces.values()), 1)
    hands = sum(v for k, v in pieces.items() if k.startswith(('hand', 'finger')))
    v = b.even(b.verts, 40, (1 - 0.88 * soft(hands))[:, None])
    front = soft((b.verts[:, 2] - 0.56) / 0.08) * soft((0.80 - b.verts[:, 2]) / 0.06) * soft((0.10 - np.abs(b.verts[:, 0])) / 0.03)
    v[:, 1] = np.where(v[:, 1] < -0.070, v[:, 1] + front * (-0.070 - v[:, 1]) * 0.75, v[:, 1])
    v = b.even(v, 14, (1 - soft(hands))[:, None])
    broad = soft((b.verts[:, 2] - 0.62) / 0.14)[:, None]
    v = v * (1 + broad * np.array([0.10, 0, 0])) + broad * (v - [0, 0.0, 0]) * np.array([0, 0.10, 0])
    top = np.sort(amounts, 1)
    seam = 1 - soft((top[:, -1] - top[:, -2]) / 0.34)
    n = normals(v, b.faces)
    v = v + n * (0.004 - 0.0125 * seam)[:, None]
    f.shape = v
    head = sum(b.weights[:, i] for i, name in enumerate(b.names) if not any(name.startswith(s) for p in PIECES.values() for s in p))
    f.skin((head < 0.45) & ((b.verts[:, 2] < 0.835) | (np.abs(b.verts[:, 0]) > 0.05)), shell)
    joint = material('joint', color=0.004, rough=0.5)
    base, tip = b.bones['neck01'][1], b.bones['head'][1]
    f.fix(ball((0.026, 0.028, 0.062), (base + tip) / 2 + [0, 0, 0.004], joint, 'neck'), 'neck02')

    # The head: a smooth helmet, a visor set into its front, and an ear on each side.
    hx, hy, hz = b.bones['head'][1]
    middle = (0, hy - 0.026, hz + 0.052)
    egg = lambda p: p * np.stack([1 - 0.13 * np.clip(-p[:, 2], 0, 1) ** 1.6] * 2 + [np.ones(len(p))], 1)
    f.fix(ball((0.0535, 0.0640, 0.0720), middle, shell, 'helmet', egg), 'head')
    f.fix(ball((0.0475, 0.0545, 0.0600), (0, middle[1] - 0.0125, middle[2] + 0.002), glass, 'visor', egg), 'head')
    for side in (-1, 1):
        f.fix(ball((0.0085, 0.021, 0.021), (side * 0.0535, middle[1] + 0.004, middle[2] - 0.002), shell, 'ear'), 'head')
    f.cursor, f.lit = cursor(0.0062, 0.040, 0.0022, (0, middle[1] - 0.0125 - 0.0545 - 0.0002, middle[2] + 0.002))
    f.fix(f.cursor, 'head')
    return f


def cursor(w, h, round_, at):
    """The bar that blinks in every chat box."""
    m = bpy.data.materials.new('cursor')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    e = t.nodes.new('ShaderNodeEmission')
    t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    points = []
    for cx, cz, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        points += [(cx * (w / 2 - round_) + round_ * math.cos(math.radians(a + d)), cz * (h / 2 - round_) + round_ * math.sin(math.radians(a + d))) for d in range(0, 91, 15)]
    me = bpy.data.meshes.new('cursor')
    me.from_pydata([(at[0] + x, at[1], at[2] + z) for x, z in points], [], [list(range(len(points)))])
    o = put(bpy.data.objects.new('cursor', me), m)
    return o, e.inputs[1]


def you(height=0.36, at=(0, 0, 0), facing=0):
    """A person in loose clothes, small enough that the clothes are only an outline."""
    cloth = material('cloth', color=0.02, rough=0.8)
    f = Figure(height, at, facing)
    b = f.body
    v = b.verts
    n = normals(b.even(v, 6), b.faces)
    x, y, z = v.T
    arm = sum(b.weights[:, i] for i, name in enumerate(b.names) if name.startswith(('shoulder01', 'upperarm', 'lowerarm')))
    hand = sum(b.weights[:, i] for i, name in enumerate(b.names) if name.startswith(('wrist', 'metacarpal', 'finger')))
    leg = (z < 0.50) & (hand < 0.5) & (arm < 0.5)
    top = (z > 0.44) & (z < 0.845) & (hand < 0.5)
    out = np.zeros(len(v))
    out = np.where(leg & (z > 0.045), 0.012 + 0.010 * soft((0.30 - z) / 0.25), out)          # trousers, wider at the hem
    out = np.where(leg & (z <= 0.045), 0.006, out)                                            # shoes
    out = np.where(top, 0.017 + 0.006 * np.sin(z * 70 + x * 40) * 0.4, out)                   # a jacket
    hair = (z > 0.93) | ((z > 0.875) & (y > -0.012))
    out = np.where(hair, 0.011, out)
    f.shape = b.even(v + n * out[:, None], 2)
    f.skin(np.ones(len(v), bool), cloth)
    return f

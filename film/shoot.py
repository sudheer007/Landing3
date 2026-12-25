"""
Shoots the pictures on the site as light (EXR files in film/out). develop.py turns them into the black and white prints in public/film.

    python film/shoot.py rise closer talk        the three moves the scroll plays
    python film/shoot.py talk 0 20               two frames of one of them
    python film/shoot.py ads 7 12                ads 7 and 12 of the twenty
    python film/shoot.py glow edges keys game clips close alone
    python film/shoot.py ads 7 --draft           small and rough, to try something out
"""
import math
import os
import sys
import time
import bpy
import things
from stage import aim, camera, disc, only, reset, strip, water

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
DRAFT = '--draft' in sys.argv
SOLID = ('MESH', 'CURVE', 'FONT')


class Set:
    """One set-up: a thing on the water, where the light is, where the camera is."""

    def __init__(self, thing='bottle', w=1120, h=700, samples=14, noise=0.05, floor=True, rings=0.34, chop=0.30):
        if DRAFT:
            w, h, samples, noise = w // 4, h // 4, 8, 0.08
        reset(w, h, samples, noise)
        getattr(things, thing)()
        self.things = [o for o in bpy.data.objects if o.type in SOLID]
        ground, self.water = water(rings, chop)
        ground.hide_render = not floor
        self.moon, self.power = disc(1.5, (0, 8, 1.86), 1.25)
        self.sides = [strip(0.35, 3, (x, 1.0, 1.2), (0, 0, 0.7), 14, name) for x, name in ((-2.8, 'left'), (2.8, 'right'))]
        self.front = strip(0.5, 0.5, (0.3, -3.4, 2.6), (0, -0.2, 0.7), 5, 'front')
        for side in self.sides:
            only(side, self.things)
        # The label has a light of its own, so nothing else shows it.
        only(self.front, [o for o in self.things if o.type == 'FONT'])
        self.camera = camera((0, -10, 1.0), (0, 0, 0.8), 66)

    def look(self, *view):
        aim(self.camera, *view)

    def lights(self, moon=1.25, sides=14, front=5):
        self.power.default_value, self.moon.hide_render = moon, moon == 0
        for light, energy in (*((side, sides) for side in self.sides), (self.front, front)):
            light.data.energy, light.hide_render = energy, energy == 0

    def moon_at(self, x=0, z=1.86, y=8, r=1.5):
        self.moon.location, self.moon.scale = (x, y, z), (r / 1.5,) * 3
        bpy.context.view_layer.update()

    def shade(self, dx=0, dz=0, size=1.0):
        """Something round and dark in front of the moon leaves a crescent, or a ring."""
        x, y, z = self.moon.location
        disc(self.moon.dimensions.x / 2 * 0.985, (x + dx, y - 0.3, z + dz), 0, 'shade', seas=0)[0].scale = (size,) * 3

    def clear(self):
        for o in [o for o in bpy.data.objects if o.name.startswith('shade')]:
            bpy.data.objects.remove(o)

    def turn(self, deg=0, tilt=0, sink=0):
        hand = bpy.data.objects.new('hand', None)
        bpy.context.scene.collection.objects.link(hand)
        for o in self.things:
            o.parent = hand
        hand.rotation_euler, hand.location = (0, math.radians(tilt), math.radians(deg)), (0, 0, -sink)

    def light(self, new):
        for light, objects in (*((side, new) for side in self.sides), (self.front, [o for o in new if o.type == 'FONT'])):
            for o in objects:
                light.light_linking.receiver_collection.objects.link(o)

    def copies(self, places):
        """More of the same, further back. Only the first one's label is lit."""
        for x, y in places:
            for o in self.things:
                c = o.copy()
                c.location.x += x
                c.location.y += y
                bpy.context.scene.collection.objects.link(c)
                for side in self.sides:
                    side.light_linking.receiver_collection.objects.link(c)

    def add(self, thing, x, y):
        before = set(bpy.data.objects)
        getattr(things, thing)()
        new = [o for o in bpy.data.objects if o not in before and o.type in SOLID]
        for o in new:
            o.location.x += x
            o.location.y += y
        self.light(new)

    def shoot(self, name):
        t = time.time()
        bpy.context.scene.render.filepath = os.path.join(OUT, 'draft' if DRAFT else '', name + '.exr')
        bpy.ops.render.render(write_still=True)
        print(name, f'{time.time() - t:.1f}s', flush=True)


# ── The three moves: the moon comes up, the camera goes in, somebody talks ──

ease = lambda t: t * t * (3 - 2 * t)


def flow(s, turns, drift):
    s.water['phase'].default_value, s.water['drift'].default_value = turns, (drift * 0.01, drift * 0.03, 0)


def rise(s, i, n=30):
    s.moon_at(z=-1.62 + 3.48 * (1 - (1 - i / (n - 1)) ** 1.7))
    s.look((0, -10, 1.0), (0, 0, 0.8), 66)
    flow(s, i * 0.42, i)


def closer(s, i, n=48):
    e = ease(i / (n - 1))
    s.moon_at(z=1.86 - 0.44 * e)
    s.look((1.7 * math.sin(math.pi * e), -10 + 2.9 * e, 1.0 - 0.18 * e), (0, 0, 0.8 + 0.05 * e), 66 + 12 * e)
    flow(s, 29 * 0.42 + i * 0.36, 29 + i)


def talk(s, i, n=40):
    t = i / (n - 1)
    s.moon_at(z=1.98 - 0.1 * t)
    s.look((-2.3 + 2.3 * ease(t), -11 + 2.4 * t, 1.5 - 0.1 * t), (0, 0, 1.18), 62 + 4 * t)
    flow(s, i * 0.62, i)


MOVES = {'rise': ('bottle', rise, 30, (1.25, 0, 0)), 'closer': ('bottle', closer, 48, (1.25, 24, 7)), 'talk': ('mic', talk, 40, (1.25, 24, 7))}


def move(name, frames):
    thing, step, count, lights = MOVES[name]
    s = Set(thing)
    s.lights(*lights)
    for i in frames or range(count):
        step(s, i)
        s.shoot(f'{name}-{i:02d}')


# ── Twenty ads for one bottle. The first is the last frame of `closer` ──

def ad(n):
    s = Set('bottle', 560, 700, 16, **{5: dict(rings=0.5), 2: dict(chop=0.5), 4: dict(chop=0.4), 12: dict(chop=0.4), 15: dict(rings=0.12, chop=0.10), 16: dict(rings=0.7), 19: dict(chop=0.4), 20: dict(rings=0.05, chop=2.4)}.get(n, {}))
    if n == 2: s.moon_at(z=0.1, r=2.1); s.look((0, -9, 0.42), (0, 0, 0.92), 80)
    if n == 3: s.moon_at(0.1, 2.05); s.shade(-0.62, 0.34); s.look((0, -10, 0.9), (0, 0, 0.98), 78)
    if n == 4: s.moon_at(z=3.3, r=0.7); s.look((0, -14, 1.2), (0, 0, 1.75), 60)
    if n == 5: s.moon_at(z=5.2); s.lights(1.25, 60, 10); s.look((0, -9, 1.5), (0, 0, 0.2), 74)
    if n == 6: s.moon_at(z=1.5, r=1.62); s.shade(size=0.894); s.look((0, -9.6, 0.9), (0, 0, 0.86), 86)
    if n == 7: s.moon_at(z=1.15, r=1.3); s.look((0, -5, 0.72), (0, 0, 0.70), 92)
    if n == 8: s.moon_at(0.5, 1.9); s.look((0.5, -4.6, 1.5), (0.06, 0, 1.36), 110)
    if n == 9: s.turn(38); s.moon_at(z=0.9); s.look((0, -9.4, 1.35), (0, 0, 0.82), 86)
    if n == 10: s.turn(90); s.moon_at(z=1.4, r=1.15); s.look((0, -9.4, 0.9), (0, 0, 0.86), 88)
    if n == 11: s.copies([(-1.22, 0), (1.22, 0)]); s.moon_at(z=2.0); s.look((0, -12, 0.9), (0, 0, 0.95), 74)
    if n == 12: s.copies([(-1.0, 1.9), (1.0, 1.9), (-2.0, 3.8), (0, 3.8), (2.0, 3.8)]); s.moon_at(z=2.3, r=1.9); s.look((0, -9, 2.2), (0, 0.9, 0.75), 66)
    if n == 13: s.moon_at(z=4.3, r=2.5); s.look((0, -2.5, 0.14), (0, 0, 0.92), 34)
    if n == 14: s.moon_at(z=1.72, r=0.66); s.look((0, -7, 1.3), (0, 0, 1.12), 84)
    if n == 15: s.moon_at(z=1.6); s.look((0, -8, 1.1), (0, 0, -0.62), 78)
    if n == 16: s.turn(-18, 17, 0.34); s.moon_at(0.2, 1.3); s.look((0, -9.4, 1.1), (0.05, 0, 0.66), 86)
    if n == 17: s.lights(0, 520, 22); s.look((0, -9.4, 0.95), (0, 0, 0.72), 84)
    if n == 18: s.moon_at(1.25, 2.1, r=1.25); s.look((0.42, -10, 0.95), (0.42, 0, 1.0), 74)
    if n == 19: s.moon_at(z=2.6, y=14, r=5.4); s.lights(0.95, 0, 0); s.look((0, -16, 0.8), (0, 0, 1.55), 70)
    if n == 20: s.moon_at(z=1.7); s.look((0, -9.8, 1.25), (0, 0, 0.55), 80)
    s.shoot(f'ad-{n:02d}')


# ── Everything else ──

def glow():
    """The water by itself: a faint light low over the horizon, seen only in the ripples."""
    s = Set(samples=28)
    rise(s, 0)
    s.lights(0, 0, 0)
    strip(26, 1.5, (0, 13, 2.2), (0, 0, 0), 60, 'sky')
    s.shoot('glow')


def edges():
    """The bottle's edges in the dark, with and without the water."""
    for name, floor in (('edges-water', True), ('edges', False)):
        s = Set(samples=24, floor=floor)
        rise(s, 29)
        s.lights(0, 60, 8)
        s.shoot(name)


def keys():
    """The last frame of each move, twice as sharp, for when the film stands still."""
    for name, of in (('hero', 'rise'), ('final', 'closer'), ('voice', 'talk')):
        thing, step, count, _ = MOVES[of]
        s = Set(thing, 2240, 1400, 18, 0.04)
        step(s, count - 1)
        s.lights(1.25, 24, 7)
        s.shoot('key-' + name)


def game(only_this=None):
    """Every picture the sentence in "Change a word" can make."""
    views = {
        'bottle': (((0, -10, 1.0), (0, 0, 0.8), 66), 1.86, ((0, -7.1, 0.82), (0, 0, 0.85), 78), 1.42),
        'kettlebell': (((0, -10, 1.0), (0, 0, 0.8), 66), 1.86, ((0, -7.1, 0.86), (0, 0, 0.80), 82), 1.55),
        'cup': (((0, -10, 1.0), (0, 0, 0.72), 80), 1.3, ((0, -7.1, 0.85), (0, 0, 0.66), 92), 0.6),
    }
    for thing, (far, far_z, near, near_z) in views.items():
        if only_this and thing != only_this:
            continue
        for light in ('full', 'crescent', 'ring', 'low'):
            s = Set(thing)
            s.lights(1.25, 24, 7)
            for name, view, z in (('far', far, far_z), ('near', near, near_z)):
                s.clear()
                s.look(*view)
                if light == 'full': s.moon_at(z=z)
                if light == 'crescent': s.moon_at(0.3, z); s.shade(-0.66, 0.30)
                if light == 'ring': s.moon_at(z=z, r=1.66); s.shade(size=0.968)
                if light == 'low': s.moon_at(z=0.1, r=2.1)
                s.shoot(f'game-{thing}-{light}-{name}')


def clips():
    """The video in each week of posts. The first is the last frame of `talk`."""
    for i, view, moon in ((1, ((0.9, -4.2, 1.9), (0, 0, 1.72), 100), (-1.2, 1.7)), (2, ((-3.2, -8, 1.2), (0, 0, 1.25), 78), (2.4, 2.1)), (3, ((0, -3.0, 0.5), (0, 0, 1.45), 40), (0, 4.6))):
        s = Set('mic', 560, 700, 16, rings=0.5)
        s.lights(1.25, 24, 7)
        s.moon_at(*moon)
        s.look(*view)
        s.shoot(f'clip-{i}')


def close():
    """The last picture: three clients side by side on the same water."""
    s = Set('bottle', 1920, 1080, 16, 0.045)
    s.add('kettlebell', -1.75, 0.35)
    s.add('cup', 1.72, 0.1)
    s.moon_at(z=1.98, r=2.65)
    s.lights(1.15, 30, 8)
    s.water['rings'].default_value = 0.22
    s.look((0, -11, 1.15), (0, 0, 1.3), 58)
    s.shoot('close')


def alone():
    """Nobody here but the moon."""
    s = Set('bottle', 1920, 1080, 16, 0.045)
    for o in s.things:
        o.hide_render = True
    s.moon_at(z=1.7, r=1.9)
    s.lights(1.2, 0, 0)
    s.water['rings'].default_value = 0.30
    s.look((0, -11, 1.15), (0, 0, 1.0), 58)
    s.shoot('alone')


if __name__ == '__main__':
    asked = [a for a in sys.argv[1:] if not a.startswith('-')]
    numbers = [int(a) for a in asked if a.isdigit()]
    for what in (a for a in asked if not a.isdigit()):
        if what in MOVES:
            move(what, numbers)
        elif what == 'ads':
            for n in numbers or range(2, 21):
                ad(n)
        else:
            {f.__name__: f for f in (glow, edges, keys, game, clips, close, alone)}[what]()

"""
Turns the light in film/out into the black and white prints in public/film: a little glow around the brightest parts,
a film curve, a breath of grain so the dark doesn't band, and edges that fade to black. Prints only what's new.

    python film/develop.py              everything
    python film/develop.py ads game     only these
"""
import glob
import json
import os
import sys
import numpy as np
import OpenEXR
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
IN, OUT = os.path.join(HERE, 'out'), os.path.join(HERE, '..', 'public', 'film')
grain = np.random.default_rng(4)


def light(name):
    pixels = next(iter(OpenEXR.File(f'{IN}/{name}.exr').channels().values())).pixels
    return (pixels if pixels.ndim == 2 else pixels[..., 0]).astype(np.float32)


def tone(x):
    bright = np.minimum(x, 6)
    x = x + 0.10 * sum(w * gaussian_filter(bright, x.shape[0] * s) for s, w in ((0.006, 0.5), (0.022, 0.3), (0.07, 0.2)))
    x = np.maximum(x, 0)
    return np.clip(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2)


def fade(x, side=0.09, top=0.03, bottom=0.20):
    h, w = x.shape
    across, down = np.linspace(0, 1, w)[None], np.linspace(0, 1, h)[:, None]
    soft = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    return soft(np.minimum(across, 1 - across) / side) * soft(down / top) * soft((1 - down) / bottom)


def save(x, path, quality, mask=1.0, size=None):
    y = tone(x) * mask * 255
    y += grain.normal(0, 0.55, y.shape) * (y > 1)
    im = Image.fromarray(np.clip(y + 0.5, 0, 255).astype(np.uint8))
    os.makedirs(os.path.dirname(f'{OUT}/{path}'), exist_ok=True)
    (im.resize(size, Image.LANCZOS) if size else im).save(f'{OUT}/{path}', quality=quality, method=6)
    print(path)


def new(name, path):
    a, b = f'{IN}/{name}.exr', f'{OUT}/{path}'
    return os.path.exists(a) and (not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(a))


asked = sys.argv[1:]
wants = lambda kind: not asked or kind in asked

if wants('edges') and new('glow', 'water.webp'):
    dry, wet = light('edges'), light('edges-water')
    save(1.25 * dry, 'edges.webp', 80, fade(dry))
    save(1.25 * wet + 1.7 * light('glow'), 'water.webp', 78, fade(wet))
if wants('rise'):
    # The edges and the water are lit first, then the moon takes over.
    for i in (i for i in range(30) if new(f'rise-{i:02d}', f'rise/{i:02d}.webp')):
        t = 1 - i / 29
        x = light(f'rise-{i:02d}') + (0.42 + 0.83 * t ** 1.5) * light('edges-water') + 1.7 * t ** 1.2 * light('glow')
        save(x, f'rise/{i:02d}.webp', 76, fade(x))
for kind in filter(wants, ('idle', 'wake', 'lift', 'closer', 'talk')):
    for f in sorted(glob.glob(f'{IN}/{kind}-*.exr')):
        name = os.path.basename(f)[:-4]
        if new(name, name.replace('-', '/') + '.webp'):
            x = light(name)
            save(x, name.replace('-', '/') + '.webp', 76, fade(x))
if wants('keys'):
    for name, tile in (('idle', None), ('awake', None), ('lifted', None), ('final', 'ads/01.webp'), ('voice', 'clips/0.webp')):
        if new('key-' + name, name + '.webp'):
            x = light('key-' + name)
            save(x, name + '.webp', 84, fade(x))
            if tile:  # the same picture, cut to a tile, so the big one lands exactly on it
                save(x[:, 560:1680], tile, 80, fade(x)[:, 560:1680], (560, 700))
for kind, shot in (('ads', 'ad'), ('clips', 'clip')):
    for f in sorted(glob.glob(f'{IN}/{shot}-*.exr')) if wants(kind) else ():
        name = os.path.basename(f)[:-4]
        if new(name, f'{kind}/{name.split("-")[1]}.webp'):
            save(light(name), f'{kind}/{name.split("-")[1]}.webp', 78)
if wants('game'):
    for f in sorted(glob.glob(f'{IN}/game-*.exr')):
        name = os.path.basename(f)[:-4]
        if new(name, f'game/{name[5:]}.webp'):
            x = light(name)
            save(x, f'game/{name[5:]}.webp', 80, fade(x))
if wants('wide'):
    for name in ('close', 'alone'):
        if new(name, name + '.webp'):
            x = light(name)
            save(x, name + '.webp', 82, fade(x, 0.07, 0.03, 0.16))
if wants('cursor') and os.path.exists(f'{IN}/cursor.json'):
    # Where the robot's cursor is in every frame. The page draws it itself, so it can blink (src/components/story/film.ts).
    notes = json.load(open(f'{IN}/cursor.json'))
    where = {'idle': notes['idle-00'], **{move: [notes[k] for k in sorted(notes) if k.startswith(move)] for move in ('wake', 'lift')}}
    lines = [f'"idle": {json.dumps(where["idle"])}', *(f'"{move}": [\n    ' + ',\n    '.join(map(json.dumps, where[move])) + '\n  ]' for move in ('wake', 'lift'))]
    with open(os.path.join(HERE, '..', 'src', 'components', 'story', 'cursor.json'), 'w') as f:
        f.write('{\n  ' + ',\n  '.join(lines) + '\n}\n')
    print('cursor.json')

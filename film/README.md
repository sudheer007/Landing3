# The film

Every picture on the site is a small 3D scene: black water, one round light, and something standing in front of it. Nothing is a photo and nothing is downloaded.

```bash
python3.13 -m venv film/.venv && film/.venv/bin/pip install bpy==5.3.1 numpy scipy pillow OpenEXR
film/.venv/bin/python film/shoot.py ads 7 --draft   # try something out, a few seconds
film/.venv/bin/python film/shoot.py ads 7           # the real one, about ten seconds
film/.venv/bin/python film/develop.py               # prints what's new into public/film
```

- `stage.py`: the set. The water, the light, the camera.
- `things.py`: what stands on it. A bottle, a microphone, a kettlebell, a cup.
- `shoot.py`: every shot, by name.
- `develop.py`: from light to a black and white print.

Shots land in `film/out`, which isn't kept in the repo. The words on an ad aren't in the picture: they're in `src/lib/example.ts` and `src/lib/scenes.ts`.

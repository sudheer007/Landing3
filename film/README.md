# The film

Every picture on the site is a small 3D scene: black water, one round light, and something in front of it. Nothing is a photo. The robot and the person beside it are built on [MakeHuman](https://github.com/makehumancommunity/makehuman)'s basic body, which is in the public domain (CC0); it's downloaded into `film/out` the first time.

```bash
python3.13 -m venv film/.venv && film/.venv/bin/pip install bpy==5.3.1 numpy scipy pillow OpenEXR
film/.venv/bin/python film/shoot.py ads 7 --draft   # try something out, a few seconds
film/.venv/bin/python film/shoot.py ads 7           # the real one, about ten seconds
film/.venv/bin/python film/develop.py               # prints what's new into public/film
```

- `stage.py`: the set. The water, the light, the camera.
- `things.py`: what stands on it. A bottle, a microphone, a kettlebell, a cup.
- `figures.py`: who's on it. The robot, which is the visitor's AI, and the visitor.
- `shoot.py`: every shot, by name.
- `develop.py`: from light to a black and white print. It also writes down where the robot's cursor is in every frame (`src/components/story/cursor.json`), because the page draws that itself.

Shots land in `film/out`, which isn't kept in the repo. The words on an ad aren't in the picture: they're in `src/lib/example.ts` and `src/lib/scenes.ts`.

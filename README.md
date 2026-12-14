# The Last Keeper

A first-person lighthouse adventure for portrait phones and desktop. This Stage 3 preview tells the Keeper’s story through captions. Audio is still in production.

[Download Stage 3 for HTML5](https://raw.githubusercontent.com/zheeee06/last-keeper/main/downloads/Keeper-stage-3.zip) · [Browse the 9:16 screenshots](screens/stage-3)

<p>
 <img src="screens/stage-3/title.jpg" width="31%" alt="The tower in the mist">
 <img src="screens/stage-3/study.jpg" width="31%" alt="The keeper’s desk">
 <img src="screens/stage-3/lens.jpg" width="31%" alt="The unlit lamp">
</p>

## Play

Tap **Tap to begin**. Walk from the jetty to the lighthouse and restore its beam before the ship passes. Look for a small golden glow along the path, at the desk and beside the lens.

- **Phone** — Hold the phone upright. Slide your left thumb on the stick, drag on the right to look around and tap a prompt to interact.
- **Desktop** — Use WASD and the mouse. Press E or click to interact. Drag to look if the browser blocks mouse capture.

Hold forward on the spiral stairs. Back up to descend. In the keeper’s room, the door on your right as you enter leads up to the lamp. Turn around at the hatch to go back.

## Run and build

Serve this directory with `python3 -m http.server 3000` and open http://localhost:3000 in a WebGL 2 browser. All assets are local. Once loaded, the current session works offline.

Use `npm ci` and `npm run build` to rebuild app.js. The textures are ready to use. To regenerate them from raw, run `python3 assets.py` with Pillow, NumPy and SciPy installed.

With Chromium at /usr/bin/chromium, run `node check.cjs` to check the bundle or `node tour.cjs` for the accelerated offline walkthrough and portrait captures.

## Publishing

For GitHub Pages use the root of main. For itch.io upload the Stage 3 ZIP as a browser game, set the viewport to 9:16 and enable mobile support. The ZIP includes index.html, portrait.css, app.js, textures, fonts and credits at the root.

Previous builds are available for [Stage 1](downloads/Keeper-stage-1.zip) and [Stage 2](downloads/Keeper-stage-2.zip). See credits.txt and the included license files for third-party assets.

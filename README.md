# The Last Keeper

A first-person lighthouse adventure for portrait phones and desktop. This Stage 4 preview includes coastal ambience, surface-specific footsteps, radio static, interactive sounds and a score that swells when the light returns. The Keeper’s dialogue is subtitled while voice casting is underway.

[Download the Stage 4 audio preview for HTML5](https://raw.githubusercontent.com/zheeee06/last-keeper/main/downloads/Keeper-stage-4-preview.zip) · [Browse the 9:16 screenshots](screens/stage-3.1)

<p>
 <img src="screens/stage-3.1/title.jpg" width="31%" alt="The tower in the mist">
 <img src="screens/stage-3.1/pickedkey.jpg" width="31%" alt="The keeper’s desk">
 <img src="screens/stage-3.1/answer.jpg" width="31%" alt="The beam over the jetty">
</p>

## Play

Tap **Tap to begin**. Walk from the jetty to the lighthouse and restore its beam before the ship passes. Look for a small golden glow along the path, at the desk and beside the lens.

- **Phone** — Hold the phone upright. Slide your left thumb on the stick, drag on the right to look around and tap a prompt to interact.
- **Desktop** — Use WASD and the mouse. Press E or click to interact. Drag to look if the browser blocks mouse capture.

Hold forward on the spiral stairs. Back up to descend. In the keeper’s room, the door on your right as you enter leads up to the lamp. Turn around at the hatch to go back.

## Run and build

Serve this directory with `python3 -m http.server 3000` and open http://localhost:3000 in a WebGL 2 browser. All assets are local. Once loaded, the current session works offline.

Use `npm ci` and `npm run build` to rebuild app.js. The textures are ready to use. To regenerate them from raw, run `python3 assets.py` with Pillow, NumPy and SciPy installed.

With Chromium at /usr/bin/chromium, run `node check.cjs` to check the bundle, `node audio-check.cjs` to verify offline playback and render three repetitions of each loop, `node captions.cjs` to check subtitle wrapping and hint placement, or `node tour.cjs` for the accelerated offline walkthrough and portrait captures.

## Publishing

For GitHub Pages use the root of main. For itch.io upload the Stage 4 preview ZIP as a browser game, set the viewport to 9:16 and enable mobile support. The ZIP includes index.html, portrait.css, app.js, textures, fonts and credits at the root, plus the audio folder.

Previous builds are available for [Stage 1](downloads/Keeper-stage-1.zip), [Stage 2](downloads/Keeper-stage-2.zip), [Stage 3](downloads/Keeper-stage-3.zip) and [Stage 3.1](downloads/Keeper-stage-3.1.zip). See credits.txt and the included license files for third-party assets.

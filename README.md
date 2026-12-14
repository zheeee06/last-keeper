# The Last Keeper

**Stage 2 • Inside the lighthouse**

[Download the Stage 2 game ZIP](downloads/Keeper-stage-2.zip) · [Stage 1 game ZIP](downloads/Keeper-stage-1.zip)

Walk along the jetty and up the hill. Tap or press E at the door. Hold forward to follow the spiral stairs and interact again at the top. Explore the keeper’s desk, then move right from the room entrance to reach the lamp room. The left door leads back down. This preview is silent and ends at the unlit lens.

![The keeper’s desk](screens/study.jpg)

Tap **Tap to begin**. On a phone, hold and slide your left thumb to walk and drag the right side to look. On desktop, use WASD and the mouse. Click and drag if the browser blocks mouse capture.

## Run locally

Serve this directory with `python3 -m http.server 3000` and open http://localhost:3000 in a WebGL 2 browser. All game assets load locally. Once loaded, the current session works offline.

## Development

Run `npm ci` and `npm run build` to rebuild app.js from main.js. The textures are ready to use. To regenerate them from raw, run `python3 assets.py` with Pillow, NumPy and SciPy installed.

With the server running and Chromium installed at /usr/bin/chromium, run `node check.cjs` for screen captures or `node tour.cjs` for an accelerated offline walkthrough.

## Publishing

Serve main from the repository root with GitHub Pages. Tag each stage as stage-N. Package index.html, app.js, WebP textures, WOFF2 fonts and TXT credits and licenses at the root of the itch.io ZIP.

See credits.txt and the included license files for third-party assets.

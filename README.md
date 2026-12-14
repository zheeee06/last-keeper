# The Last Keeper

Stage 1 is a silent walk from the jetty to the lighthouse door at blue hour.

Tap **Tap to begin**. On a phone, hold and slide your left thumb to walk and drag the right side to look. On desktop, use WASD and the mouse. Click and drag if the browser blocks mouse capture.

## Run locally

Serve this directory with `python3 -m http.server 3000` and open http://localhost:3000 in a WebGL 2 browser. All game assets load locally. Once loaded, the current session works offline.

## Development

Run `npm ci` and `npm run build` to rebuild app.js from main.js. The textures are ready to use. To regenerate them from raw, run `python3 assets.py` with Pillow, NumPy and SciPy installed.

With the server running and Chromium installed at /usr/bin/chromium, run `node check.cjs` for screen captures or `node route.cjs` for an accelerated offline walkthrough.

## Publishing

Serve main from the repository root with GitHub Pages. Tag each stage as stage-N. Package index.html, app.js, WebP textures, WOFF2 fonts and TXT credits and licenses at the root of the itch.io ZIP.

See credits.txt and the included license files for third-party assets.

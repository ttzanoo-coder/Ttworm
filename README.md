# TTWorm

TTWorm is a responsive, static Wormate-inspired interface. The arena currently renders a local animated preview only; it is **not connected to Wormate.io or a multiplayer game service**, and the displayed leaderboard, online count, profile statistics, and mission progress are illustrative UI data.

## Run locally

Open `index.html` in a browser, or serve this directory with any static HTTP server. No build step or runtime dependencies are required.

## GitHub Pages

The site is a static website and deploys from the repository root without a build step. The GitHub Actions workflow in `.github/workflows/pages.yml` publishes it to GitHub Pages whenever changes are pushed to `main`, or when the workflow is run manually. In the repository settings, make sure **Pages → Build and deployment → Source** is set to **GitHub Actions**. After a successful deployment, GitHub Pages will show the site URL in the workflow run and Pages settings.

## Replit Static Deployment

The `.replit` file targets Replit's static deployment and publishes this directory. In Replit, import this repository and create a **Static** deployment with the root directory as the public directory. A permanent public URL is issued by Replit after deployment from an account with deployment access; this repository cannot provision that account or publish on the user's behalf.

## Tim Map userscript

The original Tim Map userscript and reference screenshots were not included with the project files. To preserve the supplied script unchanged, place it at `assets/tim-map.user.js` after providing it. The download/install panel can then link to that exact file. Do not substitute an independently created or modified script.

Userscript installation requires a compatible browser extension (such as Tampermonkey or Violentmonkey) on desktop browsers. iOS and iPadOS browser support for userscripts depends on the browser and extension available on the device; Android support also depends on the selected browser. A direct download is provided for devices where the file can be saved, but downloading alone does not install or activate the script.

## Interface features

- Responsive desktop, tablet, and phone layouts with touch-friendly controls.
- Six settings sections, locally persisted preferences, fullscreen, zoom, player name, and background controls.
- Keyboard shortcuts reference and an explicit local-preview / no-multiplayer status.

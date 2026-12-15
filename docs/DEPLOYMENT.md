# Deployment notes

## What MotoVault is now

MotoVault is a Vite + React single-page app. Source lives in `src/`, the pure
logic and dataset live in `js/`, and `npm run build` writes a static site to
`dist/`. There is no server process. The only external request at runtime is the
Google Fonts stylesheet; Chart.js is bundled from npm.

## Build locally

```bash
npm install
npm test          # lib + store suites
npm run build     # writes dist/
npm run preview   # serves dist/ locally
```

`vite.config.js` sets `base: '/MotoVault/'`, so local dev and preview URLs are
`http://127.0.0.1:5173/MotoVault/` and the built asset URLs match the GitHub
repository path.

## GitHub Pages

`.github/workflows/deploy.yml` is a working Pages workflow:

1. On every push to `main`, it installs with `npm ci`, runs `npm test`, builds
   with `npm run build`, and uploads `dist/` as the Pages artifact.
2. A second job deploys that artifact with `actions/deploy-pages`.

One manual step is needed once in the repository settings:

- **Settings → Pages → Build and deployment → Source: GitHub Actions.**

After that, each push to `main` publishes
`https://anakyn03.github.io/MotoVault/`.

The workflow requires `package-lock.json` to be committed (it is).

## Other hosts

Any static host works with the same `dist/` folder: Cloudflare Pages, Netlify,
Vercel, or object storage + CDN. If you host at a domain root instead of
`/MotoVault/`, change `base` in `vite.config.js` to `'/'`.

## Notes

- `dist/` and `node_modules/` are ignored by git.
- The catalogue is compiled into the bundle from `js/data/bikes.js`; editing the
  catalogue is a code change and a new build.
- Auth, garage persistence, and community posts are client-side demos. Garage
  data lives in `localStorage` under `motovault.garage.v1`; nothing is sent to a
  server.

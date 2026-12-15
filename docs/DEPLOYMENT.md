# Deployment notes

## What MotoVault actually is

MotoVault is a static site: `index.html` plus `css/styles.css` plus `js/*.js`. There is no server process, no build step, no backend. The only external request the app makes is Chart.js from the CDN, and only after the surrounding supply-chain work is done (see below). Any static host will run it directly.

## Before you deploy anything

There is a precondition that matters more than the host you pick: **the repository has to be real.**

`motovault/` is currently a nested git repository with no commits, staged as a gitlink inside an outer repository that also has no commits. A GitHub Actions workflow only runs if it lives in a repository that is actually pushed to GitHub. If `motovault/` is not its own repository with real commits, `.github/workflows/deploy.yml` can never run, and "deployable" is an empty word. The first deployment step is therefore not a deploy command — it is `git init`, a real first commit, and pushing `motovault/` as its own repository (or moving the workflow up to whichever repository owns the site).

Do that first. Nothing below is actionable until the repo is real.

## What the app needs from a host

- Serve `index.html` with `text/html`.
- Serve `.js` with `application/javascript` and `.css` with `text/css`.
- Serve the fonts and the Chart.js CDN request from wherever they come from (CDN, not you).
- A real favicon, robots.txt, and sitemap after the SEO pass (currently missing).
- A genuine 404 page (currently the browser's default).
- Reasonable caching headers for the static assets.
- A way to set environment variables / secrets if you ever add a backend (not applicable while client-only).

## Host candidates (equally valid for the static app)

- **GitHub Pages** — simplest if the repo is on GitHub. The existing workflow is written for this, but see the flag below.
- **Cloudflare Pages** — also a good fit for a static site; free tier is generous.
- **Netlify** — drag-and-drop or git-backed; trivial for a static site.
- **S3 + CloudFront** (or any object storage + CDN) — fine if you want full control.

Pick the one that matches where the repo will live. The app does not care.

## The existing deploy workflow — current status

`.github/workflows/deploy.yml` exists inside `motovault/`. Its assumptions were never reconciled with the real repo shape and the real file layout. Until the repo is real and the workflow's git-to-host mapping is verified against the actual files, treat the workflow as **a draft, not an enabled deployment**. Specifically:

- The workflow presumes a Pages publish path that must match the real repository's Pages source settings.
- The workflow presumes the deploy artifact contains exactly the files the app expects at the root (`index.html`, `css/`, `js/`, `docs/` as a static asset, `test/` as non-deployed, etc.). Verify the artifact layout against the real tree before enabling.
- The workflow runs in an empty repository with no locks or environments configured — secrets, environments, and Pages source settings all need to exist before the workflow can succeed.

The right next action is not to flip a switch; it is to make the repo real, enable Pages (or the equivalent) on that repository, and then run the workflow once to see whether its assumptions match reality. If they do not, fix the workflow to match the real tree rather than renaming files to match the workflow.

## Supply-chain items that block a trustworthy deploy

Even as a static site, there are a few things a real deployment should not skip:

- **Favicon, robots.txt, sitemap.xml, manifest.webmanifest, LICENSE** — currently missing. A deploy should not ship without them.
- **Subresource Integrity** on the Chart.js CDN script, and ideally a fallback or a bundled copy, so the site does not depend on that exact CDN response being intact.
- **Content-Security-Policy** appropriate to a static site that loads fonts from Google and a script from the Chart.js CDN. Right now there is no CSP at all.
- **A real 404** and sensible cache headers for static assets.
- **Secrets out of the client.** While the app is client-only there are no secrets, but the moment you add auth or a backend, no API key or session secret belongs in the repo or in the page source.

These are not deployment blockers in the narrow sense (the site will still serve), but they are what separate a toy from something you would point a friend at.

## Client-only status

Right now the app is client-only: auth is a demo, garage data lives in `localStorage`, and there is no server. That is fine for a prototype and it is documented honestly in `README.md` and inside the app. The deployment model for that is just static hosting. The deployment model for the next stage (real auth, real persistence) is different — that is when you add a backend and the static host becomes only the front end. When that happens, the deployment doc gets a backend section. For now, the deploy target is a static host and the precondition is a real repository.

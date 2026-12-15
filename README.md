# MotoVault

A motorcycle ownership portal: explore a curated specification catalogue, compare bikes side-by-side, manage a personal garage, plan routes, and watch a demo telemetry console. Built as a single-page app (vanilla JS, Chart.js, hand-rolled CSS) so it runs directly from disk or any static host.

It is a **prototype**. Some flows are deliberately simulated, and those simulations are labelled as such inside the app and in this document. Treat the catalogue specifications as indicative snapshots, not authoritative quotations.

## What you get

| Feature | State |
|---|---|
| Bike catalogue (Explore) | Curated specs + filters; every row carries a source URL and an observation date |
| Bike details | 11 tabbed spec sections, power/torque/ownership charts |
| Compare | 2–4 bikes, per-spec leader highlighting, radar + bar charts |
| My Garage hub | One unified hub (overview/dashboard/maintenance/expenses/ride history) with sample data |
| Trip Planner | Known-route table + deterministic fallback for unrecognised city pairs; checklist by climate |
| Smart Bike | **Demo mode** with a visible simulated badge and a "what real telemetry needs" panel |
| Community | Static sample posts by category filter |
| Profile | Static sample rider profile |
| Auth | Client-only demo login (no backend yet) — see "Status" below |

## Honest status of the bigger ideas

- **No live backend yet.** Auth, garage persistence, and community posts are in-app demos. Signing in grants access to the garage demo; it does not create an account, contact a server, or store anything outside this browser. When a backend exists, the login flow is the first thing that must change.
- **Catalogue specs are compiled from manufacturer pages, not scraped.** Numeric facts (displacement, power, torque, weight, seat height, tank, range) are recorded with a source URL and an observation date. Prose, photos, and tables were not copied. Prices are stored as dated, located observations in an append-only table because the same variant is frequently listed at slightly different prices on different official pages (for example the same Hero Xtreme variant at ₹91,100 in one city and ₹91,000 in another). A price is an observation, not a fixed attribute.
- **Legal basis is thin but sound for the approach taken.** Factual specification numbers are generally not copyrightable as facts (see the US Copyright Office position on facts and data; India's Copyright Act treats "original literary work" as the protectable item, with originality in a compilation being the live question after *Eastern Book Company v. Union of India*). The EU has a separate *sui generis* database right that can protect substantial investment in obtaining/verifying/arranging data regardless of copyright, for a 15-year term — relevant only if you redistribute a substantial extracted subset of someone else's database. The practical rule for this project: record your own normalised facts with a source URL, use CC0/public-domain sources (Wikidata) for supplementary facts where helpful, and never copy prose, tables, or images. Manufacturer terms of use still apply to the pages you read; this repo does not host those pages, it cites them.
- **Prices change.** Every seeded price is labelled with the city/state and the date it was observed. Do not treat any displayed price as current without checking the source URL.

## Run it

No build step, no dependencies to install.

```bash
# from the motovault/ directory
open index.html        # macOS
# or: start index.html   # Windows
# or: xdg-open index.html # Linux
```

Or serve it (recommended, so file URLs and Chart.js play nicely):

```bash
npx --yes http-server . -p 8080
# then open http://localhost:8080
```

Chart.js is loaded from CDN in `index.html`. The app otherwise has zero runtime dependencies.

## Dataset model

The catalogue lives in `js/data/bikes.js` as a list of `BIKE_ROWS`. Each row is a flat object with a stable `id`, normalised numeric fields where the manufacturer publishes them, and a `provenance` block:

```js
{
  id: 1,
  brand: 'Royal Enfield',
  name: 'Classic 350',
  variant: 'Medallion Bronze',
  category: 'cruiser',
  engine_cc: 349,
  power_bhp: 20.2,
  power_rpm: 6100,
  torque_nm: 27,
  torque_rpm: 4000,
  kerb_kg: 195,
  seat_mm: 805,
  tank_l: 13,
  mileage_claimed: null,        // only when the manufacturer publishes a single figure
  range_km: null,               // for electrics
  power_basis: null,            // 'bhp' | 'PS-converted' | 'kW-converted' | null
  abs: true,
  traction_control: false,
  quick_shifter: false,
  bluetooth: false,
  price: { value: 200633, city_state: 'Chennai, Tamil Nadu', observed: '2026-02-06', source_url: '...' },
  source_urls: ['...']
}
```

Fields the manufacturer did not publish on the page read are set to `null`, never guessed. `price` is always an object, never a number, even when there is only one observation so far.

The catalogue is validated by `js/data/validate.js` at load time: every row must have `brand`, `name`, `category`, `source_urls` (non-empty), and at least one of (`price`) or an explicit note that the price was not published. Rows that fail validation throw during development so a bad import cannot silently ship.

To add a bike, add a row to `BIKE_ROWS` with its source URLs and run the validator (or just reload; the load-time check will throw in dev). Do not edit prose or copy tables from manufacturer pages.

## Architecture

The routing model and design system are documented in `docs/ARCHITECTURE.md`. The short version: there is no URL router; pages are `<section>` elements toggled by a CSS class, and `app.js` is a single module of pure-ish functions plus a thin rendering layer.

## Deployment

The app is static. Any static host works: GitHub Pages, Cloudflare Pages, Netlify, Vercel static, or a simple S3/CloudFront bucket. There is no server process to run.

The existing `.github/workflows/deploy.yml` was written against an assumption that was never reconciled with the repo shape. **Before enabling any deployment, make the repository real** — `motovault/` must be its own repository with real commits, not a nested gitlink inside another empty repository. Until that is true, there is nothing to deploy. See `docs/DEPLOYMENT.md` for the current thinking on GitHub Pages vs Cloudflare Pages vs S3, and the exact gaps that block deployment today.

## Limitations (known, intentional)

- Routing is in-page only; there are no real URLs for sharing a bike or a compare set.
- Compare winner logic is intentionally simple and is labelled as such; it is not a recommendation engine.
- Trip distances for unrecognised city pairs are deterministic estimates, not measured routes, and are labelled as estimates inside the planner output.
- Smart Bike is a demo; the gauges are simulated and the page explains what real telemetry would require.
- Admin is present as a prototype tool and is not a production admin surface.

## Contributing / extending

1. Read `docs/ARCHITECTURE.md` before editing — especially the section on how navigation works and the data model.
2. Add catalogue rows to `js/data/bikes.js` with provenance; do not add a row without source URLs.
3. Keep presentation out of `js/data/` and `js/lib/`; those modules are pure data and pure functions.
4. Prefer CSS classes over inline `style` attributes — the prototype still carries a lot of inline style, and removing it is a standing cleanup task.
5. Any new interactive control must be a real button/input, not a `<div>` with an `onclick`.

## License

MIT, see `LICENSE`. This covers the code and the hand-drawn inline SVG artwork in this repository. It does **not** cover the manufacturer specification pages cited in the catalogue; those remain the property of their publishers, and this project cites rather than re-publishes them.

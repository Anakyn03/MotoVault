# MotoVault

A motorcycle ownership portal: explore a curated specification catalogue, compare bikes side-by-side, manage a personal garage, plan routes, and watch a demo telemetry console. Built as a React single-page app (Vite, Chart.js) over a provenance-tracked dataset and a tested pure-logic layer.

It is a **prototype**. Some flows are deliberately simulated, and those simulations are labelled as such inside the app and in this document. Treat the catalogue specifications as indicative snapshots, not authoritative quotations.

## What you get

| Feature | State |
|---|---|
| Bike catalogue (Explore) | 39 provenance rows, filters + sort via `queryBikes`; every row carries source URLs |
| Bike details | 11 tabs, "not published" for missing fields, 5-year cost-of-ownership estimate, source links |
| Compare | 2–4 bikes, per-spec leaders, bar + radar charts, factor-based winner summary |
| My Garage hub | Overview / Dashboard / Maintenance / Expenses / Ride History backed by `localStorage` |
| Trip Planner | Known-route table + deterministic fallback for unknown city pairs; packing checklist |
| Smart Bike | **Demo mode** with simulated telemetry; pauses for reduced-motion users |
| Community | Sample posts by category; moderated from Admin |
| Profile | Sample rider profile |
| Auth | Client-only demo login (no backend) |
| Admin | Read-only catalogue table + demo user/review/community/service moderation |

## Run it

Node 20.19+ (or 22+) is required.

```bash
cd motovault
npm install
npm run dev        # http://127.0.0.1:5173/MotoVault/
```

Other commands:

```bash
npm test           # 77 lib tests + 100 store tests (plain Node, no browser)
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

## Tech stack

- **React 19 + Vite 8** — components in `src/`, lazy-loaded secondary pages.
- **Chart.js 4** — bundled from npm, registered per chart type in `src/components/ChartCanvas.jsx`.
- **Plain CSS** — design tokens (`:root`) and component classes in `src/styles.css`; no CSS framework.
- **Pure logic layer** — `js/lib/*.js` (format, filters, compare, trip, tco, store) has no DOM or React and is tested by `test/`.
- **Dataset** — `js/data/bikes.js` holds the 39 `BIKE_ROWS`; the UI never copies or invents fields.

## Project layout

```
index.html            Vite entry (title, fonts, favicon, #root)
vite.config.js        React plugin, base '/MotoVault/', publicDir 'static'
src/
  main.jsx            React root
  App.jsx             routing shell, shared state, lazy pages, toast, login guard
  styles.css          tokens + all component styles
  context/            AppContext
  hooks/              useHashRoute, useGarage, useTelemetry, useCountUp
  components/         Nav, Footer, BikeArt, BikeCard, ChartCanvas, Modal, Ambient, Icons
  pages/              Home, Explore, Details, Compare, Login, Garage (+ garage/*), Trip,
                      SmartBike, Community, Profile, About, Admin
  data/demo.js        sample community posts, users, reviews, service centers
  utils/              display.js (labels/colours), charts.js (shared chart options)
js/
  data/bikes.js       catalogue rows with provenance
  lib/                pure modules + public index.js surface
test/                 Node test suites for lib and store
docs/                 architecture, dataset, deployment, roadmap, services
```

Routing uses hash URLs (`#/explore`, `#/details/101`, `#/garage`), so links are shareable and the Back button works. `#/garage` requires the demo login.

## Dataset model

The catalogue lives in `js/data/bikes.js` as a list of `BIKE_ROWS`. Each row is a flat object with a stable `id`, normalised numeric fields where the manufacturer publishes them, and provenance:

```js
{
  id: 101,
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

Fields the manufacturer did not publish on the page read are set to `null`, never guessed. `price` is always an object (or `null` with a `price_note`), never a number. The dataset is self-validating at load time: it logs a loud warning if a row lacks brand, name, category, sources, or price/note.

The dataset does **not** contain ratings, colours, power/torque curves, ownership series, or reviews. The UI shows "not published" or an empty state instead of inventing values.

## Honest status of the bigger ideas

- **No live backend yet.** Auth, community posts, and admin tools are in-app demos. Signing in grants access to the garage demo; it does not create an account or contact a server. Garage data is saved only in this browser (`localStorage`, key `motovault.garage.v1`) and can be exported/imported as JSON.
- **Catalogue specs are compiled from manufacturer pages, not scraped.** Numeric facts are recorded with a source URL and an observation date. Prose, photos, and tables are not copied. Prices are dated, located observations: a price is an observation, not a fixed attribute.
- **Prices change.** Every seeded price shows the city/state and the date it was observed. Do not treat any displayed price as current without checking the source link.
- **Sample content is labelled.** Hero rider/km stats, the seeded garage history, community posts, profile, admin users, and Smart Bike gauges are demo data and say so in the UI.
- **Legal basis for the dataset approach.** Factual specification numbers are generally not copyrightable as facts; this project records normalised facts with a source URL and does not copy prose, tables, or images. Manufacturer terms of use still apply to the pages you read; this repo cites rather than re-publishes them.

## Architecture

See `docs/ARCHITECTURE.md` for the full layer map, state model, design tokens, and accessibility rules. The short version: pure logic and data in `js/`, React UI in `src/`, shared state in `AppContext`, garage writes through `js/lib/store.js`, and lazy-loaded hash-routed pages.

## Deployment

`.github/workflows/deploy.yml` builds `dist/` with Vite, runs the tests, and deploys to GitHub Pages. In the repository settings set **Pages → Source** to **GitHub Actions** once. The Vite `base` is `/MotoVault/`, matching the repo name. See `docs/DEPLOYMENT.md` for details and other static hosts.

## Limitations (known, intentional)

- Auth is a demo boolean; there is no real account system.
- Compare winner logic is a factor-by-factor summary, not a recommendation engine.
- Trip distances for unrecognised city pairs are deterministic estimates, not measured routes, and are labelled in the output.
- Smart Bike is a demo; the page lists what real telemetry would require.
- Admin catalogue is read-only in the UI — edit `js/data/bikes.js` and commit.
- The catalogue's 4 "unverified" rows are placeholders with no published specs; they display "not published".

## Contributing / extending

1. Read `docs/ARCHITECTURE.md` before editing.
2. Add catalogue rows to `js/data/bikes.js` with provenance; do not add a row without source URLs.
3. Keep presentation out of `js/data/` and `js/lib/`; those modules stay pure and tested.
4. Put static styles in `src/styles.css`; keep inline `style` only for data-driven values.
5. Any new interactive control must be a real button/link, not a clickable `<div>`.
6. Run `npm test` and `npm run build` before committing.

## License

MIT, see `LICENSE`. This covers the code and the hand-drawn inline SVG artwork in this repository. It does **not** cover the manufacturer specification pages cited in the catalogue; those remain the property of their publishers, and this project cites rather than re-publishes them.

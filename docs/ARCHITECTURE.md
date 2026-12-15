# MotoVault — Architecture

MotoVault is a React single-page app built with Vite. The UI lives in `src/`.
The catalogue and all business logic stay in pure ES modules under `js/` so they
can be tested with plain Node, without a browser.

## Layers

| Layer | Where | Rule |
|---|---|---|
| Data | `js/data/bikes.js` | 39 provenance rows. Source of truth for the catalogue. Do not invent fields. |
| Logic | `js/lib/*.js` | Pure functions: format, filters, compare, trip, tco, store. No DOM, no React. |
| State | `src/hooks/`, `src/context/` | `useGarage` wraps `store.js`; `useHashRoute` handles routing; `AppContext` shares app state. |
| UI | `src/pages/`, `src/components/` | React components. Presentation only. They import from `js/lib/index.js`. |
| Styles | `src/styles.css` | Design tokens in `:root` plus component classes. No CSS framework. |
| Tests | `test/*.js` | `npm test` runs the lib suite (77 tests) and the store suite (100 tests). |

## Routing

There is no server. The router is a small hook (`src/hooks/useHashRoute.js`) over
`window.location.hash`:

- `#/home`, `#/explore`, `#/compare`, `#/trip`, `#/garage`, `#/community`, `#/about`
- `#/details/<id>` — one catalogue row
- `#/login`, `#/profile`, `#/smart`, `#/admin`

Links are real `<a href="#/...">` elements, so the browser Back button works and
links can be shared. `#/garage` requires the demo login; the guard in `App.jsx`
sends guests to `#/login`.

Secondary pages are loaded with `React.lazy`, so Chart.js and heavy pages are
split out of the first bundle.

## Component map

| Route | File | Notes |
|---|---|---|
| home | `src/pages/Home.jsx` | Hero, count-up stats (real catalogue count), ecosystem cards |
| explore | `src/pages/Explore.jsx` | Filters state → `queryBikes(BIKE_ROWS, opts)` in `useMemo` |
| details | `src/pages/Details.jsx` | 11 tabs, format helpers, `tco()` cost tab, provenance links |
| compare | `src/pages/Compare.jsx` | `compareSpecs()` + `winnerSummary()`, bar + radar charts |
| login | `src/pages/Login.jsx` | Demo login, no backend |
| garage | `src/pages/Garage.jsx` + `src/pages/garage/*` | Overview, Dashboard, Maintenance, Expenses, Ride History |
| trip | `src/pages/Trip.jsx` | `planTrip()` result, checklist, assumptions |
| smart | `src/pages/SmartBike.jsx` | Simulated telemetry via `useTelemetry()` |
| community | `src/pages/Community.jsx` | Sample posts, shared with Admin moderation |
| profile / about | `src/pages/Profile.jsx`, `About.jsx` | Sample/static content |
| admin | `src/pages/Admin.jsx` | Read-only catalogue + demo moderation tabs |

Shared components: `Nav`, `Footer`, `BikeArt`, `BikeCard`, `ChartCanvas`, `Modal`,
`Ambient`, `Icons`.

## State

- **Catalogue**: `BIKE_ROWS` is imported directly. It is never copied into state.
- **Garage**: `src/hooks/useGarage.js` loads the versioned snapshot from
  `localStorage` (`motovault.garage.v1`) through `js/lib/store.js`, re-attaches
  live catalogue rows with `withCatalogue()`, and clones the snapshot after every
  store write so React sees a new reference. On the first visit only, two sample
  bikes and a few logs are seeded so the tabs have content.
- **Compare**: an array of catalogue ids in `App.jsx` (max 4).
- **Demo data**: community posts, users, reviews, service centers live in
  `App.jsx`, seeded from `src/data/demo.js`, so Admin moderation updates the
  Community page.
- **Toast**: one message at a time in `App.jsx` (`role="status"`).

## Design system

Tokens in `:root` inside `src/styles.css`: `--bg`, `--card`, `--accent`,
`--text`, `--muted`, `--success`, `--warning`, `--danger`, `--radius`, spacing
`--sp-1..9`, and font families (`Poppins` headings, `Inter` body, `JetBrains Mono`
for numbers).

Reusable classes: `.card`, `.btn-accent`, `.btn-ghost`, `.pill`, `.glass`,
`.hub-tabs` / `.hub-tab`, `.tab-btn`, `.section-label`, `.crumb`, `.empty-state`,
`.spec-grid` / `.spec-tile`, `.data-table`, `.modal`, `.toast`.

Component JSX has no static inline styles. Inline style is used only for
data-driven values: category tint (`--tint`), health bar width, and chart
colors. Chart colors and options live in `src/utils/charts.js`.

## Honest data rules

- `null` in a catalogue row means "the manufacturer did not publish it". Show
  "not published", never `0` or an invented number.
- Prices are observations `{value, city_state, observed, source_url}`. Use
  `fmtPrice()` / `priceLine()`.
- Rating, colour, power curves, torque curves, ownership series, and reviews are
  not in the dataset. The UI does not invent them.
- The hero bike count comes from `queryBikes(BIKE_ROWS, {}).length`.
- Smart Bike, login, community, profile, and admin data are labelled as demo or
  sample content.

## Accessibility

- Interactive elements are real `<button>` or `<a>` elements.
- Icon-only buttons carry `aria-label`; tab bars use `role="tablist"` /
  `role="tab"` / `aria-selected`; filters use `aria-pressed`.
- The global `:focus-visible` outline and the skip link are kept.
- `prefers-reduced-motion` disables animations and pauses the telemetry interval.
- Modals close on Escape or overlay click; `Modal` sets `role="dialog"` and
  `aria-modal="true"`.

## Checks

```bash
npm test        # 77 lib tests + 100 store tests
npm run build   # Vite production build
```

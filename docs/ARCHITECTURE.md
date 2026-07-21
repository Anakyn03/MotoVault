# MotoVault — Project Documentation

This document describes exactly what was built, how it works, and the conventions used —
so you (or ChatGPT / Gemini / any other model) can keep editing `motovault.html` without
breaking the existing architecture.

**Give the AI you're working with this file + the `motovault.html` file itself before asking
for changes.** Tell it: *"This is a single self-contained HTML file. Follow the conventions in
this doc. Don't introduce a build step, a framework, or split it into multiple files."*

---

## 1. What this actually is

Three files: **`index.html`**, **`css/styles.css`**, **`js/app.js`** (originally built as one
merged `.html` file, then split into a standard static-site layout so it's easy to work with
in VS Code / Antigravity and push to GitHub). No backend, no build step, no npm install
required to run it — open `index.html` in a browser (or use a local dev server, see the root
`README.md`) and it works.

This is a **prototype**, not the production Next.js/Supabase app described in the original
brief — it's meant to be clickable, presentable, and easy to keep editing with an AI in a
single pass.

| | |
|---|---|
| **Type** | Single-page app (SPA) simulated across one HTML shell + one CSS file + one JS file |
| **Pages** | 12 — toggled with CSS/JS, not real URL routing (no `/explore`, no browser back button support) |
| **Backend** | None. All data lives in JS arrays in memory. Refreshing the page resets everything. |
| **Persistence** | None. (See §7 if you want to add it.) |

---

## 2. Technology used

| Layer | Technology | Loaded via |
|---|---|---|
| Structure | Plain HTML5 | `index.html` |
| Styling | Plain CSS (CSS custom properties / variables), no Tailwind, no preprocessor | `css/styles.css`, linked from `index.html` |
| Logic | Vanilla JavaScript (ES6+), no framework (no React/Vue) | `js/app.js`, linked from `index.html` |
| Charts | **Chart.js v4.4.4** | CDN: `cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.4/chart.umd.min.js` |
| Fonts | **Poppins** (headings), **Inter** (body), **JetBrains Mono** (data/odometer/gauges) | Google Fonts CDN |
| Icons | Hand-written inline SVG (no icon library) | inline |
| Bike imagery | Hand-drawn inline SVG line-art (tinted per category color) — deliberately **not** photos, so nothing depends on external image hosting or stock-photo licensing | inline |

Nothing here requires installing anything. It's intentionally dependency-light so any AI tool
can open the one file, understand it fully, and edit it directly.

---

## 3. How navigation works (important — read before editing)

There is **no real router**. Every "page" is a `<section id="page-XXX" class="page">` inside
`<main>`. Only one has `class="page active"` at a time; CSS hides the rest (`.page{display:none}`,
`.page.active{display:block}`).

Switching pages = calling:

```js
go('explore')          // switches to the Explore Bikes page
go('details', 5)       // switches to Bike Details AND passes bike id 5
```

`go()` (around line 618) is the single router function. It:
1. Hides all `.page` sections, shows `#page-{id}`
2. Updates the nav's active/`aria-current` state
3. Calls the right "render" function for that page (e.g. `go('garage')` triggers `openGarage(...)`)
4. Closes the mobile menu
5. **Gates `garage`** behind login — if `isLoggedIn` is false it redirects to `login` instead

**If you ask an AI to add a new page**, tell it to:
- Add a new `<section id="page-yourpage" class="page">…</section>` inside `<main>`
- Add a nav button calling `go('yourpage')`
- Add an `if(id==='yourpage') renderYourPage();` line inside `go()`
- Write a `renderYourPage()` JS function that fills in that section's dynamic content

---

## 4. Page inventory (all 12)

| `id` | What it is | Key render function(s) |
|---|---|---|
| `page-home` | Cinematic hero, ecosystem cards | (static + `animateCounter`, particle field) |
| `page-explore` | Bike catalogue: search, category pills, sliders, checkboxes, sort | `renderBikeGrid()` |
| `page-details` | Single bike deep-dive: gallery, 11 spec tabs, charts | `renderDetails(id)`, `renderDetailTab(tab,b)` |
| `page-compare` | 2–4 bike comparison table + bar chart + radar chart | `renderCompare()` |
| `page-login` | Login/signup toggle (no real auth — just sets `isLoggedIn=true`) | `doLogin()`, `toggleAuthMode()` |
| `page-garage` | **Garage Hub** — one page, 5 internal tabs (see below) | `openGarage(tab)` |
| `page-trip` | Trip planner (route, fuel/charge cost, packing list) | `planTrip()`, `populateTripBikes()` |
| `page-smart` | Live-updating IoT gauge cluster (RPM/speed/temp/fuel) | `startTelemetry()`, `gaugeSVG(...)` |
| `page-community` | Filterable social feed | `renderCommunity()`, `setCommunityFilter()` |
| `page-profile` | Static achievements/stats page | (static) |
| `page-about` | Static mission copy | (static) |
| `page-admin` | **Admin Panel** — staff tool, 7 internal tabs (see below) | `openAdmin(tab)` |

### Garage Hub internal tabs (all inside `page-garage`, one shared tab bar)
`overview` (garage cards) · `dashboard` (analytics/charts) · `maintenance` (service timeline) ·
`expenses` (finance charts) · `history` (ride log)

> These used to be 4 separate top-level pages. They were merged into one hub with a shared
> tab bar so there's always a way back between them — this was a deliberate UX fix, keep it
> this way rather than re-splitting them into standalone pages.

### Admin Panel internal tabs (all inside `page-admin`)
`bikes` (catalogue CRUD) · `users` (suspend/reactivate) · `brands` (auto-counted from bikes) ·
`reviews` (approve/reject queue) · `community` (publish/remove posts) · `service` (partner
service centers) · `analytics` (aggregate counts + chart)

Reached only via a small text link in the site footer ("Admin Panel") — intentionally **not**
in the main rider-facing nav, since it's a staff tool, not a consumer feature.

---

## 5. Data model — where the "database" lives

Everything is a plain JS array/object near the top or middle of the `<script>` block. There is
no fetch/API call anywhere. To seed more data, just add more objects to these arrays using the
same shape:

| Variable | Shape (one item) | Used by |
|---|---|---|
| `bikes[]` | `{id, brand, name, cat, price, mileage, cc, power, torque, weight, seat, tank, abs, tc, qs, bt, rating, color, power_curve[], torque_curve[], ownership[]}` | Explore, Details, Compare, Admin→Bikes |
| `garageBikes[]` | `{id, nick, b (a reference to a `bikes` item), odo, health, fuel, lastService, insurance, reg, alert}` | Garage Hub, Trip Planner (bike dropdown) |
| `communityPosts[]` | `{id, cat, title, body, author, time, likes, status:'published'|'flagged'|'removed'}` | Community, Admin→Community |
| `adminUsers[]` | `{id, name, email, role, joined, status:'active'|'suspended'|'flagged'}` | Admin→Users |
| `serviceCenters[]` | `{id, name, city, services, partnered}` | Admin→Service DB, referenced conceptually by Trip Planner |
| `knownRoutes{}` | `{'city|city': distanceKm}` | Trip Planner — real distances for named routes |
| `cityProfiles{}` | `{city: {climate, temp, terrain, elevation, road}}` | Trip Planner — weather/terrain per destination |

**State is in-memory only.** `bikes.push(...)`, `garageBikes.splice(...)`, etc. all mutate these
arrays directly, then call the matching `render...()` function again to redraw. There is no
localStorage/sessionStorage use (deliberately — those APIs don't work reliably in some sandboxed
preview environments), so a page refresh resets everything to the hardcoded seed data at the
top of the script.

---

## 6. Design system (tokens — use these instead of new hardcoded colors/spacing)

Defined once in `:root{}` at the very top of the `<style>` block.

```css
--bg:#0B0B0B;            /* page background, matte black */
--card:#17181B;          /* card surface */
--card-hi:#1D1F23;       /* hover surface */
--border:rgba(255,255,255,0.08);
--border-hi:rgba(255,255,255,0.16);
--accent:#FF6A00;        /* electric orange — primary brand/CTA color */
--accent-2:#FF8A3D;
--cyan:#00E5FF;          /* reserved for telemetry/data-viz, not decoration */
--text:#F5F5F7;
--muted:#ADB0B8;         /* body copy on dark cards — AA contrast checked */
--muted-2:#7E818A;       /* de-emphasized captions */
--success:#3ECF8E;  --warning:#FFC53D;  --danger:#FF5A5A;
--radius:20px;

/* spacing scale (4px base) — use these instead of random px values */
--sp-1:4px  --sp-2:8px  --sp-3:12px  --sp-4:16px  --sp-5:20px
--sp-6:24px --sp-7:32px --sp-8:48px  --sp-9:64px

/* type scale */
--fs-caption:12px  --fs-body:14px  --fs-body-lg:16px
--fs-h4:17px  --fs-h3:22px  --fs-h2:clamp(1.6rem,3vw,2.2rem)  --fs-h1:clamp(2.2rem,5vw,3.4rem)
```

**Typography roles — don't mix these up:**
- `Poppins` → all headings (`h1–h4`, `.display`) — bold, geometric, "brand" voice
- `Inter` → all body text/UI (default)
- `JetBrains Mono` (`.mono` class) → **only** for data: odometer, prices, gauge numbers, stats

**Reusable component classes** (use these instead of inventing new button/card styles):
`.card` (hover-lift surface), `.btn-accent` (primary CTA), `.btn-ghost` (secondary CTA),
`.pill` (filter chip / small action), `.glass` (frosted nav/modal surface), `.hub-tabs` /
`.hub-tab` (the Garage/Admin internal tab bar pattern), `.crumb` (breadcrumb row),
`.empty-state` (centered "nothing here yet" block), `.skeleton` (loading shimmer placeholder).

---

## 7. Accessibility conventions already in place — please preserve these

- All interactive elements are real `<button>`s (not `<div onclick>`), so keyboard/Tab
  navigation and screen readers work.
- `:focus-visible{outline:2px solid var(--accent);}` — global focus ring. Don't remove it or
  add `outline:none` anywhere.
- `@media (prefers-reduced-motion: reduce)` collapses all animation durations to ~0. Keep any
  new animation inside normal CSS transitions/keyframes (not JS-forced) so this still works.
- Icon-only buttons carry `aria-label` (mobile menu, profile avatar, Smart Bike shortcut, etc.)
  — add one to any new icon-only button.
- Tab groups (`#detailTabs`, `.hub-tabs`) use `role="tablist"` / `role="tab"` / `aria-selected`.
- A skip-link (`.skip-link`) jumps straight to `#mainContent` for keyboard users.
- Color is never the *only* signal — status pills also carry text (e.g. "Overdue", not just red).

---

## 8. Known limitations (be upfront about these if extending)

- **No real backend / auth** — `doLogin()` just flips a boolean. Anyone can "log in" with any
  input.
- **No persistence** — refresh = reset to seed data.
- **Trip Planner** — only has real distance/climate data for a handful of named cities
  (`knownRoutes` / `cityProfiles`). Anything else falls back to a deterministic hash-based
  estimate (same input → same output, but not a real routing engine).
- **Smart Bike telemetry** is simulated (eased random values), not connected to a real device.
- **360° bike view** on Details page is a static label, not an actual rotating viewer.
- **Admin "Delete"** actions mutate the in-memory array only — nothing is sent anywhere.
- Not the real tech stack from the original brief (no Next.js, TypeScript, Supabase, Zustand,
  React Query, Mapbox). This is a single-file HTML/CSS/JS stand-in built specifically to be
  easy for any AI model to open and keep editing in one pass.

---

## 9. How to brief ChatGPT/Gemini to continue this safely

Paste something like this along with the file:

> "Here is the MotoVault repo (`index.html` / `css/styles.css` / `js/app.js` — no framework,
> no build step, Chart.js from CDN for charts). Read `docs/ARCHITECTURE.md` first. Keep the
> same three-file structure. Reuse the existing CSS variables in `:root` (in `styles.css`) and
> the existing component classes (`.card`, `.btn-accent`, `.pill`, `.hub-tabs`, etc.) instead of
> inventing new styles. Reuse the existing `go(id)` router and `render...()` function pattern in
> `app.js` for any new page. Don't add localStorage/sessionStorage, a bundler, or a framework.
> Here's what I want changed: [describe the change]."

This keeps whatever model you use next inside the same conventions instead of rewriting the
architecture from scratch.

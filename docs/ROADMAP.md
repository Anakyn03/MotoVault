# MotoVault — build roadmap

> **Update (React conversion):** the render layer now lives in `src/` as a Vite + React
> app, and `index.html`, `css/styles.css`, and `js/app.js` were replaced. Steps 2–6 and 11
> below refer to the old `js/app.js` prototype and are kept as history. Steps 0–1, 7–10,
> and 12 are still useful checks. See `docs/ARCHITECTURE.md` for the current structure.

This is the step-by-step plan for the remaining work. Each step is small enough to
finish in one sitting. Each step tells you what to build, what you will learn, and how to
prove it worked.

The order matters. Later steps use the code that earlier steps create.

---

## 1. How to use this plan

Work one step at a time.

1. Read the step.
2. Make the smallest change that finishes it.
3. Run the **Check** command.
4. Commit. Message: what changed and why.
5. Write three lines in a learning log: what you tried, what broke, what you learned.

Rules that keep you safe:

- Never start a second step while the check for the current step fails.
- Never commit a red check. A red check is information, not a problem to hide.
- Keep the config in `package.json` at zero dependencies. This project has no build step.
  That is a feature.

---

## 2. Where the project stands today

Measured on the working tree, not from memory:

| Thing | State |
|---|---|
| Git | Real repo, one commit `442c7a3 initial commit`, remote `github.com/Anakyn03/MotoVault` |
| Uncommitted work | `LICENSE`, `docs/DATASET.md`, `docs/DEPLOYMENT.md`, `docs/SERVICES.md`, `js/data/`, `test/`, edited `index.html`, `README.md`, `package.json`, `.github/workflows/deploy.yml` |
| Tests | `node test/lib-test.js` → 77 pass. `node test/store-test.js` → 100 pass |
| `npm test` | Runs **only** `lib-test.js`. It misses 100 tests |
| `js/lib/` | Finished pure modules: `format`, `filters`, `compare`, `trip`, `tco`, `store` |
| Catalogue | `BIKE_ROWS` has **39 rows**, 13 brands, 13 rows with a price, 5 rows with `engine_cc: null` |
| `js/app.js` | 858 lines, old prototype. Own 10-bike array. 184 inline `style=` |
| `index.html` | 469 lines, 12 `<section class="page">`, 203 inline `style=`, loads `js/app.js` as a **classic** script |
| Chart.js | Loads from jsDelivr 4.4.4. Works |
| Deploy | `.github/workflows/deploy.yml` is a documented no-op |

The gap is simple to say and slow to close: the **logic layer is finished and tested, the
render layer still runs on the old prototype array**. Every step below closes part of that gap.

---

## 3. The steps

### Step 0 — Commit the baseline

**Learn:** why you commit before you refactor.

**Do:** stage and commit everything that is already on disk. This is one commit, no code change.

```bash
cd motovault
git add -A
git commit -m "Add lib layer, dataset validator, tests, and docs"
```

**Check:** `git status --short` prints nothing.

**Watch out:** `js/data/` and `test/` are untracked. A future deletion is invisible without
this commit. Commit first.

---

### Step 1 — One test command runs all tests

**Learn:** exit codes. A test command must fail loudly when a test fails.

**Do:** edit `package.json`:

```json
"test": "node test/lib-test.js && node test/store-test.js"
```

**Check:**

```bash
npm test
# expect: "77 passed, 0 failed" then "100 passed, 0 failed", exit code 0
echo $?
```

**Watch out:** `&&` stops at the first failure and returns that exit code. Do not use `;`,
which hides the first result. Do not pipe into `head`; a pipe hides the exit code.

---

### Step 2 — Make `app.js` an ES module without breaking the HTML

**Learn:** ES modules, script order, and global scope.

Today `index.html` line 467 is `<script src="js/app.js"></script>`. That is a classic
script. A classic script cannot `import`. `js/lib/*.js` are ES modules. You cannot use them
until this changes.

**Do:**

1. Change the tag to `<script type="module" src="js/app.js"></script>`.
2. A module has its own scope. The HTML uses inline handlers like `onclick="go('home')"`,
   so those names must exist on `window`. At the end of `app.js`, add an explicit bridge:

```js
/* Bridge: names used by inline handlers in index.html. */
Object.assign(window, {
  go, toggleMobileMenu, renderBikeGrid, setCategory, resetFilters, heroSearchGo,
  setCommunityFilter, toggleAuthMode, doLogin, openGarage, planTrip,
  openAdmin, addGarageBike, alertAction,
});
```

3. Regenerate the exact list at any time instead of guessing. This is the list measured today
   (13 names):

```bash
grep -o 'on[a-z]*="[A-Za-z_]*(' index.html | sed 's/.*"//; s/($//' | sort -u
# addGarageBike alertAction doLogin go heroSearchGo openAdmin openGarage planTrip
# renderBikeGrid resetFilters setCategory setCommunityFilter toggleAuthMode toggleMobileMenu
```

Functions created later by `onclick` inside JS-built HTML (admin tables, garage cards) must
be on `window` too. Grep `app.js` with the same pattern after each step.

**Check:** reload the page. DevTools console shows no `ReferenceError`. Click every nav
item and the mobile menu. Explore still shows 10 cards.

**Watch out:** a module is deferred, so it runs after the HTML is parsed. `renderBikeGrid()`
at the bottom of `app.js` stays safe. A classic script would run too early.

**Watch out:** if you forget one name in the bridge, only that one button dies. Add names as
you find them.

---

### Step 3 — Write an adapter from a catalogue row to a card

**Learn:** adapters. The old UI expects one shape; the new data has another. You do not
rewrite 858 lines. You convert at the boundary.

**Do:** add a pure function near the top of `app.js`:

```js
function cardView(row){ /* map BIKE_ROWS -> the fields bikeCardHTML() reads */ }
```

Mapping. Left is the old prototype field, right is the dataset field:

| Old | New | Note |
|---|---|---|
| `b.id` | `row.id` | numeric, stable |
| `b.brand`, `b.name` | same | |
| `b.cat` | `row.category` | old is `'Adventure'`, new is `'adventure'` |
| `b.price` (lakh number) | `row.price.value` (INR) | use `fmtPrice(row.price)` and show the date |
| `b.mileage` | `row.mileage_claimed`, else `row.range_km` | can be `null` |
| `b.cc` | `row.engine_cc` | 5 rows are `null` |
| `b.power` | `row.power_bhp`, else `row.power_ps` | never print a converted number as published |
| `b.torque` | `row.torque_nm` | |
| `b.weight` | `row.kerb_kg` | |
| `b.seat` | `row.seat_mm` | |
| `b.tank` | `row.tank_l` | |
| `abs` / `tc` / `qs` / `bt` | `abs` / `traction_control` / `quick_shifter` / `bluetooth` | |
| `b.rating`, `b.color` | none | no rating in the dataset. Do not invent one |
| `power_curve`, `torque_curve`, `ownership` | none | see Step 5 |

**Learn the rule:** `null` means "the manufacturer did not publish it". Print
"not published". A missing number is not `0`.

**Check:** add 3 asserts for `cardView` in `test/lib-test.js` — one normal row, one row with
`engine_cc: null`, one row with a price. Run `npm test`. Expect the new count to be higher
than 177 and still 0 failed.

---

### Step 4 — Explore runs on the real catalogue

**Learn:** the difference between state and a query. Delete the source of truth, not just the view.

**Do:**

1. In `renderBikeGrid()`, replace the old filter loop with `queryBikes`:

```js
const list = queryBikes(BIKE_ROWS, {q, category, budget, minMile, minPower,
  mustAbs, mustTc, mustQs, mustBt, sort});
```

2. Build the category pills from `categories(BIKE_ROWS)` instead of the 7 hardcoded ones.
   Today that returns: `all, adventure, commuter, cruiser, electric, scooter, sports,
   touring, unverified`. One row still has `category: 'unverified'`. Look at it and decide:
   fix the row, or leave it visible.
3. Delete the old `bikes[]` array only when nothing else reads it. Some pages still do
   (details, compare, admin). Delete it last, in Step 6.

**Check:** Explore shows **39 results**, and the count text equals
`queryBikes(BIKE_ROWS,{}).length`. Type "royal" → only Royal Enfield rows. Pick a category →
count drops. Compare the hero number with the grid: they must agree (that is Step 10).

**Watch out:** the old grid reads `b.price.toFixed(2)` to draw `₹2.45L`. A new row gives an
object, not a number. `cardView` must do that conversion once, not in five places.

---

### Step 5 — Details page from a row, with provenance

**Learn:** honest UI. Show the source and the date, not just the number.

**Do:**

1. `renderDetails(id)` uses `findById(BIKE_ROWS, id)`.
2. Each of the 11 tabs reads row fields through the `format.js` helpers you already wrote:
   `engineLabel`, `powerLabel`, `torqueLabel`, `mileageLabel`, `weightLabel`, `seatLabel`,
   `featureLabel`, `priceLine`, `provenanceLine`, `categoryLabel`.
3. Price card: `priceLine(row.price)` plus the source link from `row.price.source_url`.
4. Footer of the page: one line per URL in `row.source_urls`.
5. Charts: the dataset has **no** `power_curve`, `torque_curve`, or `ownership` series. Pick
   one honest option:
   - remove the two charts, or
   - draw a single labelled point (`power_bhp` at `power_rpm`) and label the axis
     "single published figure", or
   - keep the chart and label it "illustrative, not published by the manufacturer".

   Do not keep a shape that looks measured when it is not.

**Check:** open a row with `engine_cc: null` (5 exist). The page says "not published". Open a
row with a price. It shows ₹ value, city, and date. Click a source link. It opens the
manufacturer page.

---

### Step 6 — Compare and the admin catalogue use rows too

**Learn:** reuse. You already tested this logic. Do not rewrite it in the UI.

**Do:**

1. `renderCompare()` calls `compareSpecs(rows)` and `winnerSummary(rows)`.
   Keep the existing "simple winner, not a recommendation" label.
2. Admin → Bikes table reads `BIKE_ROWS`. Decide what Add/Edit should do: this is a static
   app, so the honest answer is "read-only, with a note that editing needs the dataset step".
   Do not fake a save.
3. Now delete the old `bikes[]` array. `grep -n "bikes" js/app.js` must show only local
   variables.

**Check:** compare 3 bikes, one with a null spec. No `undefined`, no `NaN`, no `0` where the
data is missing. `grep -c "const bikes = " js/app.js` prints `0`.

---

### Step 7 — Garage that survives a reload

**Learn:** schema versioning and one write path.

`js/lib/store.js` is finished and tested. Use it. Do not write your own `localStorage` code.

**Pattern, once per app load:**

```js
let garage = withCatalogue(load(), BIKE_ROWS);   // row references re-attached
```

Mutate only through the helpers: `addOwnedBike`, `removeOwnedBike`, `updateOwnedBike`,
`logRide`, `addExpense`, `addServiceEntry`, `markServiceDone`. Then call `save(garage)`.

**Do:**

1. Replace the seed `garageBikes[]` with the loaded snapshot. If it is empty, show the
   `.empty-state` block with one clear action ("Add a bike").
2. Garage dashboard reads `summary(garage)` and `attentionList(garage)`.
3. Add Export and Import buttons that call `exportJSON` and `importJSON`. Import must show
   the error text when the JSON is bad.
4. Keep the demo login as the gate. It is labelled as a demo. Do not pretend it is auth.

**Check:** add a bike → reload → the bike is still there. `localStorage.getItem(
'motovault.garage.v1')` returns JSON with a `version` and a `lastSaved`. Log a ride → reload
→ the ride is there. Export → clear storage → import → the garage comes back.

**Watch out:** `load()` returns a snapshot without live `row` references. That is by design.
Forget `withCatalogue` and every garage card shows `undefined` specs.

---

### Step 8 — Trip planner on `planTrip`

**Learn:** how the same function serves a UI and a test.

**Do:** replace the body of the old `planTrip()` with one call:

```js
const plan = planTrip(start, dest, garage.bikes.map(b => b.row || b.rowSnapshot), 0, BIKE_ROWS);
```

Render `plan` into `#tripOutput`. Keep the existing "estimate" label when
`plan.distanceSource !== 'known'`-style fallback is used.

**Check:** Delhi → Manali shows 540 km, fuel, cost, time. An unknown pair shows the estimate
label. No bike in the garage shows the empty state, not a crash.

---

### Step 9 — Cost of ownership

**Learn:** pure calculation with written inputs.

**Do:** call `tco(row, opts)`, `affordability(row, opts)`, and `year1RunningCost(result)`.
Put the result on the Details page in the Ownership/Cost tab, and in Compare as one extra row.
Show the assumptions (fuel price, km/month, loan rate) next to the numbers. If an assumption
is a default, say "default".

**Check:** a petrol bike and an electric bike both produce numbers. A row with no price says
"needs a price" instead of `₹NaN`.

---

### Step 10 — Honesty pass on the numbers

**Learn:** every number on screen must come from data, or be labelled as a demo.

**Do:**

1. Hero: `animateCounter('statBikes', bikes.length*4+2)` draws **42** while the catalogue has
   **39**. Use the real count: `queryBikes(BIKE_ROWS,{}).length`.
2. The copy "Filter 40+ bikes" must match the data (39 today). Change the copy or grow the data.
3. "12,406 riders" and "284,000 km tracked" are invented. Either label them "sample figures",
   or remove them.
4. Fix the stale docs while you are here:
   - `docs/DATASET.md` says 4 placeholders remain. The count is **0**.
   - `docs/DEPLOYMENT.md` says the repo is not real. It is real, with a remote.
   - `docs/DEPLOYMENT.md` says garage data lives in `localStorage`; `ARCHITECTURE.md` says
     there is no persistence. After Step 7 one of them is right.

**Check:** read the home page as a stranger. Every number either comes from `BIKE_ROWS` or
carries a "sample" label.

---

### Step 11 — CSS hardening

**Learn:** why inline styles are a maintenance cost, and how to remove them safely.

Counts today: `index.html` has 203 inline `style=`, `js/app.js` has 184.

**Do, in this order:**

1. Static markup in `index.html` first. Add utility classes to `css/styles.css`
   (`.stack`, `.row`, `.gap-2`, `.pad-4`, `.max-1180`) using the existing `--sp-*` tokens.
2. Generated markup in `app.js` second. Same classes, one page per commit.
3. Never delete an inline style without looking at the page before and after.

**Check:** `grep -c 'style="' index.html` and `grep -c 'style=' js/app.js` go down each
commit. Each of the 12 pages looks the same as before.

**Watch out:** 122 lines of CSS is small because 387 inline styles do much of the layout.
Expect `styles.css` to grow. Move values, do not invent them.

---

### Step 12 — Ship it

**Learn:** supply chain and static hosting.

**Do:**

1. Vendor Chart.js into `js/vendor/chart.umd.min.js` (one file, keeps the offline promise).
   If you keep the CDN, add `integrity` and `crossorigin`.
2. Add `robots.txt`, `sitemap.xml`, and a real `404.html`. `static/favicon.svg` exists —
   link it.
3. Add a Content-Security-Policy `<meta>` that allows your own files, the Chart.js source,
   and Google Fonts.
4. Replace the no-op workflow with a real Pages publish, or delete the file. A permanent
   placeholder teaches nothing.
5. Update `docs/DEPLOYMENT.md` to match what you actually did.

**Check:** the workflow runs green on push, and the live URL serves the app with no console
errors. Test with DevTools set to Offline: the page must still load, because Chart.js is local.

---

## 4. What each step teaches

| Step | Idea you keep |
|---|---|
| 0–1 | Baseline and exit codes. A check you cannot trust is not a check |
| 2 | Module scope and script order. Modern JS needs an explicit boundary |
| 3 | Adapters. Change one edge, not the whole app |
| 4 | Query vs state. Derive the view; do not store a second copy |
| 5 | Provenance. A number without a source and a date is a rumour |
| 6 | Reuse tested logic instead of re-implementing it in the view |
| 7 | Schema version and one write path. Two writers corrupt data |
| 8 | A pure function that both the UI and the tests call |
| 9 | Written assumptions. A cost model is only as honest as its inputs |
| 10 | Data honesty. Fake numbers are a bug, not decoration |
| 11 | Tokens over magic values. Styling is code |
| 12 | Supply chain. A CDN URL is a dependency you do not control |

---

## 5. Order to do it in, if you have little time

Do **0, 1, 2, 4, 10** first. That gives you a real catalogue, one test command, a working
module boundary, and honest numbers. The rest can follow in any order, except that Step 7
must come before Step 8, because the trip planner reads the garage.

---

## 6. Definition of done for the whole plan

- `npm test` runs both suites and prints 0 failed.
- Explore shows every visible catalogue row, and the hero agrees with it.
- Every price shows a city and a date. Every unknown spec says "not published".
- The garage survives a reload and can be exported and imported.
- A stranger can tell which parts are demo and which are real.
- `index.html` and `js/app.js` have no inline `style=` left, and the pages look the same.
- The site loads offline except for fonts, and the deploy workflow is either real or gone.

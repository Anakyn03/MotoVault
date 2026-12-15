# MotoVault dataset model

## What lives here

`js/data/bikes.js` is the curated motorcycle catalogue. It is a plain array of row objects (`BIKE_ROWS`), each carrying:

- stable numeric `id`
- `brand`, `name`, `variant` (optional trim), `category`
- numeric spec fields where the manufacturer published them: `engine_cc`, `power_bhp`, `power_ps`, `power_kw`, `power_rpm`, `torque_nm`, `torque_rpm`, `kerb_kg`, `seat_mm`, `tank_l`, `mileage_claimed`, `range_km`, `range_basis`
- `power_basis` when bhp was converted from PS or kW (`'PS-converted'` or `'kW-converted'`)
- feature booleans: `abs`, `traction_control`, `quick_shifter`, `bluetooth`
- `price`: always an **observation object** (never a bare number):
  - `value` (INR, integer; or null when not published)
  - `city_state` (or null when the source did not tie a price to a city)
  - `observed` (ISO date; or null when no date was available)
  - `source_url`
- `source_urls`: non-empty array of official page URLs the row was read from
- optional `price_note` (string) when price is not a simple observation (conflicting figures, historical launch price, source that was not a product page, etc.)
- optional `source_status` (string) when the source could not be read at all (e.g. a 403)

Fields the publisher did **not** publish on the page read are `null`, never guessed. `null` is a real answer, not a missing field.

## Provenance policy

Every row must cite at least one official manufacturer page in `source_urls`. The catalogue is compiled from those pages, not scraped: numeric facts are recorded with a source URL and an observation date; prose, photos, and tables are not copied. Supplementary facts may come from CC0/public-domain sources (e.g. Wikidata) where helpful, but the primary record for each row is the manufacturer page(s) in `source_urls`.

If a row has `source_status` and no readable page content was obtained, it is marked `category:'unverified'` and excluded from the catalogue by the render layer (`isPlaceholder`). It stays in the file as a documented placeholder pending manual re-source.

## Prices are observations, not attributes

The same variant is frequently listed at slightly different prices on different official pages (e.g. the same Hero Xtreme variant at ₹91,100 in one city and ₹91,000 in another; a manufacturer page warning that prices may change without notice; a price revision effective 1 July 2024). That means **price is a dated, located observation, not a fixed attribute of a bike**. Storing `price` as a column would make the data wrong the moment it is written and you would never know.

So prices are stored as append-only observations: each row has a `price` object with `value`, `city_state`, `observed`, and `source_url`. When a newer observation exists, add it — do not overwrite the old one. The render layer shows the most recent observation and the date it was observed, and the row's `price_note` explains any conflict or caveat.

## Validation

`bikes.js` self-validates at load time. The validator checks:

- each row has a numeric `id`, non-empty `brand`, `name`, `category`
- each row has non-empty `source_urls`, or a `source_status` (for unreadable sources)
- `price` is either `null` (with a `price_note` or `source_status`) or an object with a `source_url`
- `power_basis`, if present, is one of the allowed values

In dev, a failing row writes a loud console warning. In a build with assertions enabled, this would be a hard error. The test runner (`npm test`) invokes the same validator via the module load.

## How to add a row

1. Read the official manufacturer page(s) for the model. Prefer the India site where one exists.
2. Copy only the numeric facts the page publishes. Do not copy prose, tables, or images.
3. Decide the category from the model's character (adventure / sports / cruiser / touring / electric / scooter / commuter).
4. If the page publishes power in PS or kW, record `power_ps`/`power_kw`, set `power_basis`, and leave `power_bhp` null (or fill it if you converted and want to record the conversion).
5. Record price as an observation with `value`, `city_state`, `observed`, and `source_url`. If the page shows conflicting figures, record the one you choose as `value` and explain the conflict in `price_note`; do not hide it.
6. If a field is not published, leave it null and, where it matters, add a short `price_note` or rely on the field being null.
7. Run `npm test` and confirm the row passes validation.

## Coverage today

As of this writing the catalogue holds 39 rows across Royal Enfield, KTM, Kawasaki, Harley-Davidson, Honda, Hero, TVS, Bajaj, Ather, Ola, Vespa (2 unverified placeholders), Suzuki, and BMW (2 unverified placeholders). About half have a current price observation; the rest have a `price_note` explaining what is missing. The roadmap is to fill price observations for the rows that have specs but no price, and to replace the two Vespa + two BMW placeholders with properly sourced rows.

## Honesty rules for the catalogue

- A displayed price is always labelled with its city/state and the date observed.
- A spec the manufacturer did not publish is shown as "not published", never as a guess.
- A row whose only source was a newsroom page rather than a product page is flagged as less reliable.
- A row whose source returned 403 is a placeholder, not a real row.
- Electric range is labelled with its basis (e.g. IDC) when known.
- Power conversions are labelled with their basis; never present a converted number as if the manufacturer published it.

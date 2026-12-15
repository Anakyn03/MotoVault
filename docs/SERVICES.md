# Services research — routing, weather, elevation, telemetry

This doc captures the grounded vendor research for the parts of MotoVault that would need external services in a real deployment. It is included so the implementation choices are traceable and so a future build turn can wire adapters against real providers instead of invented ones.

## Routing / maps

The README previously claimed Mapbox is used. That is not accurate for motorcycle routing: **Mapbox Directions does not offer a motorcycle routing profile.** Its available routing profiles are `driving-traffic`, `driving`, `walking`, `cycling`, `e-biking`. There is no `motorcycle`/`two_wheeler`/`motorcycle` profile. If MotoVault ever uses Mapbox, it would be for a car-style route, which is the wrong vehicle for motorcycle-specific routing (avoids roads motorcyclists avoid, doesn't weight factors like surface quality or hairpin caution appropriately).

What actually supports motorcycle routing of the options researched:

- **TomTom Routing API** — explicitly offers a `motorcycle` routing mode, and publishes a free tier (20,000 transactions per month for the Routing API, per their pricing page; check the current page before wiring it). This is the strongest fit for motorcycle-specific routes.
- **Google Maps Directions API** — has a `two_wheeler` travel mode in some contexts; availability is **not global** and depends on the region and the API surface. It is not a reliable "everywhere" motorcycle profile, so if used it must be gated behind a region check and a fallback.
- **HERE Routing** — researched for a motorcycle profile; the headline takeaway is that motorcycle-specific routing is not as clearly available/prominent as TomTom's. If HERE is considered, verify the exact profile names on the current API docs before wiring it.

Other specialist motorcycle routing services were researched but the strongest practical answer for an indie project is TomTom's motorcycle mode with a clean fallback, not a niche service that may vanish or require an enterprise sales call.

## Elevation

For computing elevation gain along a planned route:

- **Open-Meteo Elevation API** — free, non-commercial-friendly for the open-use tier, returns elevation at coordinates. Suitable for a free-tier indie project for elevation lookups along a route.
- **Open-Elevation** and **OpenTopoData** — alternatives researched; the practical pick is the one that matches the project's rate limits and latency needs.
- **Google Maps Elevation API** and **Mapbox Tilequery** — options if you are already paying for those platforms, but they bring the platform's pricing with them.

The honest position: elevation gain along a *real* route is a function of the route geometry, which you only have once a routing service gives you the path. So elevation is a second-stage call on top of routing, not a standalone input.

## Weather

For multi-day trip planning along a route:

- **Open-Meteo** — strong fit for route-aware forecasting (forecast at coordinates along a path, multi-day). Free tier is **non-commercial only** for the open-use terms — relevant if MotoVault ever becomes a commercial product; for a personal/indie project it is an excellent fit now.
- **OpenWeather (One Call)** — researched; free tier and commercial terms differ from Open-Meteo, and the API surface has changed over time. Verify current terms before wiring.
- **Tomorrow.io** and **Visual Crossing** — researched as alternatives; they sit at different price/depth points. If the project needs commercial weather later, these are the candidates, not the free open tier.

The honest position: free weather for an indie personal project is excellent right now (Open-Meteo). The moment the project is monetized or used commercially, re-check the free tier's commercial terms.

## Telemetry feasibility on motorcycles

The Smart Bike page is a demo; the honesty work includes a "what real telemetry actually needs" panel. The research behind that panel:

- **OBD-II on motorcycles is not the same as on cars.** Cars use the standard 16-pin OBD-II DLC. Motorcycles with mandated on-board diagnostics (Euro 4/5 and India's BS6 for two-wheelers) do exist, but the connector and the data exposure are different.
- **The physical connector is typically a 6-pin ISO 19689 motorcycle diagnostic connector**, not the 16-pin car DLC. Some bikes expose K-Line, some expose a 6-pin, some expose nothing usable to a generic reader. Aftermarket BLE OBD dongles made for cars do **not** generally speak to a motorcycle's diagnostic port.
- **Live data exposure is limited.** Even where a diagnostic connector exists, what you can read live (RPM, fault codes, maybe lean/tilt on a bike that publishes it) depends on the manufacturer's implementation and any cryptographic/access restrictions. Tyre pressure (TPMS) and lean angle generally come from separate sensors (TPMS, IMU), not from a generic OBD read.
- **Lean angle requires an IMU**, not OBD-II. If a page shows a live lean angle, that is either an IMU on the bike or simulated.
- **Real motorcycle telemetry therefore usually means:** a manufacturer app/ecosystem (where one exists), a dedicated motorcycle telematics device, or an IMU + GPS + TPMS sensor suite wired to the bike. None of those are "plug a cheap car OBD dongle into the bike."

The Smart Bike demo is honest about this in two ways: (1) it carries a visible "Demo" / simulated badge, and (2) it includes a panel that explains what real telemetry requires, so a visitor learns something instead of being misled.

## Telemetry adapter — what a real integration would look like

If MotoVault ever moves beyond demo, the adapter would be:

- **A device-side source** — manufacturer app API where one exists, or a dedicated motorcycle telematics device the rider pairs with.
- **A bridge** — the device publishes telemetry (RPM, speed, position, fault codes, tyre pressure, lean/IMU where available) to a place MotoVault can read: a rider's account on a backend, or a device-paired WebSocket.
- **A backend** that records and surfaces that data per user, with ownership by `user.sub` (not client-supplied bike IDs).

There is no generic motorcycle OBD-II REST API you can drop in. The demo is the honest ceiling for now.

## Weather/routing/elevation adapter — what a real integration would look like

When the trip planner moves from the known-route table + deterministic estimate to real routing:

1. **Routing** — ask a routing service for a motorcycle profile (TomTom motorcycle mode is the best fit researched). Cache the result. If the request fails or has no key, fall back to the known-route table, then to the deterministic estimate, and label the output honestly at each step.
2. **Elevation** — once you have a real polyline, sample elevation along it with an elevation API (Open-Meteo as the free starting point) and compute gain.
3. **Weather** — query a forecast along the route for the trip dates; present the forecast for the destination and the high-point where relevant.

Each adapter must degrade gracefully with no API key available, and must never present an estimate as if it were a measured value.

## Provider notes and caveats

- TomTom free tier: 20,000 Routing API transactions/month (verify current page before wiring).
- Mapbox: no motorcycle profile — not suitable for motorcycle-specific routing even if used for car routes.
- Google Maps Directions: `two_wheeler` exists in some regions, not globally — gate and fall back.
- Open-Meteo: excellent free fit for an indie/personal project, non-commercial-only on the open-use tier.
- Motorcycle diagnostics: 6-pin ISO 19689, K-Line, manufacturer-specific access; car-style BLE OBD dongles are not a generic motorcycle solution.
- Legal/data: the same provenance rules from `DATASET.md` apply to any new external data — record facts with a source, do not copy prose/tables/images, and re-check the source's terms before redistributing.

## Where this leaves the implementation

The trip planner's known-route table and deterministic estimate stay as the free, no-key baseline. The adapter layer (`src/services/` or equivalent) is a shell that can be wired to TomTom routing + Open-Meteo elevation/weather when keys exist, with a clear fallback chain and honest labelling at every step. Smart Bike stays a labelled demo with its explanatory panel; no pretend-Live claim; no fake connected badge presented as real.

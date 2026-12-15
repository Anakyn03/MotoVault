/* ============================================================
   MotoVault — localStorage persistence for the garage module.
   No UI, no app state, no side effects beyond read/write of a
   versioned localStorage bucket. The render layer calls these;
   they never touch the DOM.

   Design notes:
   - The stored snapshot is a PLAIN data object. It does NOT carry a
     live `row` reference; that would not survive JSON round-trips.
   - Each bike stores a `rowSnapshot` (plain serialized copy of the
     catalogue row at ownership time) plus a `catalogueId` so the
     render layer can re-query the live catalogue for current price /
     specs / source_urls when it wants them.
   - `row` (the live catalogue reference) is rehydrated by the helper
     `withCatalogue(snapshot, catalogue)`, which callers use right
     after load() when they have the catalogue in scope. This makes
     the rehydration contract explicit and testable rather than hidden
     in a magical `_catalogue` property on the snapshot.
   ============================================================ */

const STORE_KEY = 'motovault.garage.v1';
const SCHEMA_VERSION = 1;

/** Default(empty) garage snapshot. */
const empty = () => ({
  version: SCHEMA_VERSION,
  bikes: [],
  rides: [],
  expenses: [],
  services: [],
  lastSaved: null,
});

/** Read the garage snapshot from localStorage, or return an empty one.
 *
 *  `lastSaved` is restored from the stored JSON when present, so the
 *  reloaded snapshot reflects the time the store was last written.
 */
export function load(){
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty();
    if (!Array.isArray(parsed.bikes)) parsed.bikes = [];
    if (!Array.isArray(parsed.rides)) parsed.rides = [];
    if (!Array.isArray(parsed.expenses)) parsed.expenses = [];
    if (!Array.isArray(parsed.services)) parsed.services = [];
    // Restore lastSaved from the stored JSON when present (it is
    // persisted by save()). Fall back to null when absent.
    parsed.lastSaved = (parsed.lastSaved != null && typeof parsed.lastSaved === 'string')
      ? parsed.lastSaved : null;
    return parsed;
  } catch (e) {
    return empty();
  }
}

/**
 * Rehydrate `bike.row` on every bike in the snapshot by matching
 * `bike.catalogueId` against the supplied catalogue array.
 *
 * Call this right after load() when the caller has the catalogue in
 * scope and wants the render layer to be able to read live catalogue
 * fields (current price, specs, source_urls) via `bike.row`.
 *
 * Returns the same snapshot (now with `bike.row` attached where a
 * matching catalogue row was found).
 */
export function withCatalogue(snapshot, catalogue){
  if (!snapshot || !Array.isArray(snapshot.bikes)) return snapshot;
  if (!Array.isArray(catalogue)) return snapshot;
  snapshot.bikes.forEach(b => {
    if (!b || b.catalogueId == null) return;
    const row = catalogue.find(r => r.id === b.catalogueId);
    if (row) b.row = row;
  });
  return snapshot;
}

/** Write the garage snapshot to localStorage.
 *
 *  The live `row` reference on each bike is intentionally NOT
 *  serialized; only the plain `rowSnapshot` copy is persisted.
 *  `lastSaved` IS persisted so reloads can report the save time.
 */
export function save(snapshot){
  if (!snapshot || typeof snapshot !== 'object') return false;
  try {
    snapshot.lastSaved = new Date().toISOString();
    const toStore = {
      version: snapshot.version,
      lastSaved: snapshot.lastSaved,
      bikes: (snapshot.bikes || []).map(b => bikeToStore(b)),
      rides: (snapshot.rides || []).slice(),
      expenses: (snapshot.expenses || []).slice(),
      services: (snapshot.services || []).slice(),
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(toStore));
    return true;
  } catch (e) {
    return false;
  }
}

function bikeToStore(b){
  if (!b) return null;
  return {
    id: b.id,
    catalogueId: b.catalogueId,
    nick: b.nick,
    rowSnapshot: b.rowSnapshot ? { ...b.rowSnapshot } : null,
    odo: b.odo,
    health: b.health,
    fuel: b.fuel,
    lastService: b.lastService,
    insurance: b.insurance,
    reg: b.reg,
    alert: b.alert,
    addedAt: b.addedAt,
  };
}

/** Export the whole garage snapshot as a JSON string.
 *
 *  Serializes a sanitized copy (same shape as save()) so the exported
 *  JSON never carries live `row` references. The exported snapshot can
 *  be re-imported with importJSON and then rehydrated with
 *  withCatalogue() when the caller has the catalogue.
 */
export function exportJSON(snapshot){
  if (!snapshot) snapshot = load();
  const toExport = {
    version: snapshot.version,
    lastSaved: snapshot.lastSaved,
    bikes: (snapshot.bikes || []).map(b => bikeToStore(b)),
    rides: (snapshot.rides || []).slice(),
    expenses: (snapshot.expenses || []).slice(),
    services: (snapshot.services || []).slice(),
  };
  return JSON.stringify(toExport, null, 2);
}

/** Import a garage snapshot from a JSON string. Returns the parsed
 *  snapshot on success, or null on invalid input.
 *
 *  The imported snapshot has plain `rowSnapshot` copies but no live
 *  `row` references — rehydrate with withCatalogue() when the caller
 *  has the catalogue.
 */
export function importJSON(json){
  if (typeof json !== 'string') return null;
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.bikes)) return null;
    if (typeof parsed.version !== 'number') return null;
    // Ensure no stray `row` field leaked in from a previous export
    // shape (exportJSON now sanitizes, but importJSON is defensive).
    parsed.bikes = parsed.bikes.map(b => {
      if (!b || typeof b !== 'object') return b;
      const { row, ...rest } = b;
      return rest;
    });
    return parsed;
  } catch (e) {
    return null;
  }
}

/** Add a bike the user owns. Returns the new bike object, or null if
 *  the catalogue row is not found.
 *
 *  The returned bike carries a live `row` reference (to the catalogue
 *  row) so the render layer can read current catalogue fields
 *  immediately. `row` is a live reference and is NOT serialized into
 *  the store; on reload it must be reattached via withCatalogue().
 */
export function addOwnedBike(snapshot, catalogueId, nick, catalogue){
  if (!snapshot) snapshot = load();
  if (!catalogue) return null;
  const row = catalogue.find(b => b.id === catalogueId);
  if (!row) return null;
  const id = snapshot.bikes.length ? Math.max(...snapshot.bikes.map(b => b.id)) + 1 : 1;
  const now = new Date().toISOString();
  const bike = {
    id,
    nick: nick || row.name,
    row,
    rowSnapshot: {
      brand: row.brand,
      name: row.name,
      category: row.category,
      variant: row.variant,
      price: row.price ? { ...row.price } : null,
      source_urls: Array.isArray(row.source_urls) ? row.source_urls.slice() : [],
    },
    catalogueId: row.id,
    odo: 0,
    health: 100,
    fuel: 100,
    lastService: 'Never',
    insurance: 'Not added',
    reg: 'Not added',
    alert: null,
    addedAt: now,
  };
  snapshot.bikes.push(bike);
  save(snapshot);
  return bike;
}

/** Remove an owned bike from the snapshot. Returns true if removed. */
export function removeOwnedBike(snapshot, bikeId){
  if (!snapshot) snapshot = load();
  const idx = snapshot.bikes.findIndex(b => b.id === bikeId);
  if (idx < 0) return false;
  snapshot.bikes.splice(idx, 1);
  return save(snapshot);
}

/** Update a single owned-bike field. Returns the updated bike or null. */
export function updateOwnedBike(snapshot, bikeId, patch){
  if (!snapshot) snapshot = load();
  if (!patch || typeof patch !== 'object') return null;
  const bike = snapshot.bikes.find(b => b.id === bikeId);
  if (!bike) return null;
  Object.assign(bike, patch);
  return save(snapshot) ? bike : null;
}

/** Log a ride. Returns the new ride entry. */
export function logRide(snapshot, bikeId, distanceKm, avgSpeedKmh, fuelCostINR, note){
  if (!snapshot) snapshot = load();
  const bike = snapshot.bikes.find(b => b.id === bikeId);
  if (!bike) return null;
  const ride = {
    id: snapshot.rides.length ? Math.max(...snapshot.rides.map(r => r.id)) + 1 : 1,
    bikeId,
    nick: bike.nick,
    brand: bike.rowSnapshot.brand,
    name: bike.rowSnapshot.name,
    distanceKm: Math.max(0, Number(distanceKm) || 0),
    avgSpeedKmh: Math.max(0, Number(avgSpeedKmh) || 0),
    fuelCostINR: Math.max(0, Number(fuelCostINR) || 0),
    note: (note || '').trim(),
    loggedAt: new Date().toISOString(),
  };
  snapshot.rides.push(ride);
  bike.odo = (bike.odo || 0) + ride.distanceKm;
  return save(snapshot) ? ride : null;
}

/** Add an expense. Returns the new expense entry. */
export function addExpense(snapshot, bikeId, category, amountINR, note, date){
  if (!snapshot) snapshot = load();
  const bike = bikeId != null ? snapshot.bikes.find(b => b.id === bikeId) : null;
  const expense = {
    id: snapshot.expenses.length ? Math.max(...snapshot.expenses.map(e => e.id)) + 1 : 1,
    bikeId: bikeId != null ? bikeId : null,
    nick: bike ? bike.nick : null,
    brand: bike ? bike.rowSnapshot.brand : null,
    name: bike ? bike.rowSnapshot.name : null,
    category: (category || 'General').trim() || 'General',
    amountINR: Math.max(0, Number(amountINR) || 0),
    note: (note || '').trim(),
    date: date ? new Date(date).toISOString() : new Date().toISOString(),
  };
  snapshot.expenses.push(expense);
  return save(snapshot) ? expense : null;
}

/** Add a service/maintenance log entry. Returns the new entry. */
export function addServiceEntry(snapshot, bikeId, title, status, note, dueAt){
  if (!snapshot) snapshot = load();
  const bike = bikeId != null ? snapshot.bikes.find(b => b.id === bikeId) : null;
  const entry = {
    id: snapshot.services.length ? Math.max(...snapshot.services.map(s => s.id)) + 1 : 1,
    bikeId: bikeId != null ? bikeId : null,
    nick: bike ? bike.nick : null,
    brand: bike ? bike.rowSnapshot.brand : null,
    name: bike ? bike.rowSnapshot.name : null,
    title: (title || 'Service').trim() || 'Service',
    status: (status || 'Scheduled').trim() || 'Scheduled',
    note: (note || '').trim(),
    dueAt: dueAt ? new Date(dueAt).toISOString() : null,
    doneAt: null,
  };
  snapshot.services.push(entry);
  return save(snapshot) ? entry : null;
}

/** Mark a service entry done. Returns the updated entry or null. */
export function markServiceDone(snapshot, serviceId){
  if (!snapshot) snapshot = load();
  const entry = snapshot.services.find(s => s.id === serviceId);
  if (!entry) return null;
  entry.status = 'Completed';
  entry.doneAt = new Date().toISOString();
  return save(snapshot) ? entry : null;
}

/** Garage summary stats for a snapshot. */
export function summary(snapshot){
  if (!snapshot) snapshot = load();
  const bikes = snapshot.bikes || [];
  const rides = snapshot.rides || [];
  const expenses = snapshot.expenses || [];
  const totalKm = rides.reduce((a, r) => a + (r.distanceKm || 0), 0);
  const totalSpent = expenses.reduce((a, e) => a + (e.amountINR || 0), 0);
  const kmPerRide = rides.length ? totalKm / rides.length : 0;
  return {
    bikeCount: bikes.length,
    rideCount: rides.length,
    expenseCount: expenses.length,
    totalKm,
    totalSpent,
    kmPerRide: kmPerRide ? kmPerRide.toFixed(1) : '0.0',
    lastSaved: snapshot.lastSaved,
  };
}

/** Status-based garage view: which bikes need attention this week?
 *  Returns bikes with health <= 60, or fuel <= 20.
 *  (Service-due-within-7-days is handled by the service entries, not
 *   by a lastServiceDueAt field on the bike — see addServiceEntry.) */
export function attentionList(snapshot){
  if (!snapshot) snapshot = load();
  return (snapshot.bikes || []).filter(b => {
    if (b.health != null && b.health <= 60) return true;
    if (b.fuel != null && b.fuel <= 20) return true;
    return false;
  });
}

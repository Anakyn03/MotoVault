/* ============================================================
   MotoVault — store module tests.
   Run with: node test/store-test.js
   These test the store module in memory (we inject a fake localStorage
   so nothing touches the real browser store). They cover the persistence
   contract the garage render layer will rely on.
   ============================================================ */

import {addOwnedBike, removeOwnedBike, updateOwnedBike, logRide, addExpense,
        addServiceEntry, markServiceDone, summary, attentionList,
        exportJSON, importJSON, load, save, withCatalogue} from '../js/lib/store.js';

// ---- fake localStorage so tests are hermetic ----
// Keep ONE fake-store object per test body so save()/load() and the
// assertions all see the same storage. Each withFakeStore() call
// installs a fresh fake and restores the real one on exit.
let _fakeForTest;
function installFakeStore(){
  _fakeForTest = {};
  globalThis.localStorage = {
    getItem: (k) => _fakeForTest[k] || null,
    setItem: (k, v) => { _fakeForTest[k] = String(v); },
    removeItem: (k) => { delete _fakeForTest[k]; },
  };
}
function clearFakeStore(){ globalThis.localStorage = undefined; _fakeForTest = null; }

// Helpers that operate on the currently-active fake store. Tests must
// use these (not a stale local reference) so they always hit the same
// storage the module's save/load are talking to.
function fakeGetItem(k){ return (_fakeForTest && _fakeForTest[k]) || null; }
function fakeHasItem(k){ return !!(_fakeForTest && _fakeForTest[k]); }

let passed = 0, failed = 0;
const FAIL = (msg) => { failed++; console.error('FAIL: ' + msg); };
const OK = (msg) => { passed++; };
const assert = (cond, msg) => { if (cond) OK(msg); else FAIL(msg); };

const catalog = [
  {id:101, brand:'Royal Enfield', name:'Classic 350', category:'cruiser',
    price:{value:200633, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06', source_url:'x'},
    source_urls:['https://x.in']},
  {id:202, brand:'KTM', name:'390 Adventure', category:'adventure',
    price:{value:287802, city_state:'Delhi, Delhi', observed:'2026-02-06', source_url:'x'},
    source_urls:['https://x.in']},
];

function withFakeStore(fn){
  installFakeStore();
  try { fn(); }
  finally { clearFakeStore(); }
}

// ---- load / save ----
withFakeStore(() => {
  const s = load();
  assert(s.version === 1, 'load empty store has schema version');
  assert(Array.isArray(s.bikes) && s.bikes.length === 0, 'load empty store has empty bikes');
  const saved = save(s);
  assert(saved === true, 'save returns true on success');
  assert(fakeHasItem('motovault.garage.v1'), 'save writes to localStorage');
});

// ---- add owned bike ----
withFakeStore(() => {
  const s = load();
  const bike = addOwnedBike(s, 101, 'My Classic', catalog);
  assert(bike != null, 'addOwnedBike returns a bike');
  assert(bike.nick === 'My Classic', 'addOwnedBike sets nick');
  assert(bike.catalogueId === 101, 'addOwnedBike remembers catalogue id');
  assert(bike.rowSnapshot.brand === 'Royal Enfield', 'addOwnedBike snapshots row fields');
  assert(bike.odo === 0, 'addOwnedBike starts odometer at 0');
  assert(bike.health === 100, 'addOwnedBike starts health at 100');
  assert(s.bikes.length === 1, 'addOwnedBike mutates snapshot');
  const sv = save(s);
  assert(sv === true, 'save returns true');
  assert(fakeHasItem('motovault.garage.v1'), 'save persists to localStorage');
  const s2 = load();
  assert(s2.bikes.length === 1, 'saved bike survives reload');
  assert(s2.bikes[0].nick === 'My Classic', 'saved bike nick survives reload');
  assert(s2.bikes[0].catalogueId === 101, 'saved bike catalogueId survives reload');
});

// ---- add owned bike without nick ----
withFakeStore(() => {
  const s = load();
  const bike = addOwnedBike(s, 101, null, catalog);
  assert(bike != null, 'addOwnedBike without nick still returns a bike');
  assert(bike.nick === 'Classic 350', 'addOwnedBike falls back to row name');
  assert(bike.id === 1, 'addOwnedBike assigns id');
  assert(bike.catalogueId === 101, 'addOwnedBike sets catalogueId');
  assert(withCatalogue(load(), catalog).bikes[0].row != null,
    'withCatalogue rehydrates row for a just-added bike after reload');
});

// ---- add owned bike with unknown catalogue id ----
withFakeStore(() => {
  const s = load();
  const bike = addOwnedBike(s, 99999, 'Ghost', catalog);
  assert(bike === null, 'addOwnedBike returns null for unknown catalogue id');
  assert(s.bikes.length === 0, 'addOwnedBike does not mutate snapshot for unknown id');
});

// ---- remove owned bike ----
withFakeStore(() => {
  const s = load();
  const addedA = addOwnedBike(s, 101, 'A', catalog);
  assert(addedA != null, 'addOwnedBike A returns a bike');
  const idA = addedA.id;
  const addedB = addOwnedBike(s, 202, 'B', catalog);
  assert(addedB != null, 'addOwnedBike B returns a bike');
  assert(s.bikes.length === 2, 'setup: two bikes');
  // reload to prove remove works via persisted id, not live ref
  const sReloaded = withCatalogue(load(), catalog);
  assert(sReloaded.bikes.length === 2, 'reloaded snapshot has two bikes');
  const removed = removeOwnedBike(sReloaded, idA);
  assert(removed === true, 'removeOwnedBike returns true');
  assert(sReloaded.bikes.length === 1, 'removeOwnedBike mutates snapshot');
  assert(sReloaded.bikes[0].nick === 'B', 'remaining bike is the other one');
  assert(sReloaded.bikes[0].catalogueId === 202, 'remaining bike has its own catalogueId');
  assert(removeOwnedBike(sReloaded, 99999) === false, 'removeOwnedBike returns false for missing id');
});

// ---- update owned bike ----
withFakeStore(() => {
  const s = load();
  const added = addOwnedBike(s, 101, 'A', catalog);
  assert(added != null, 'addOwnedBike returns a bike');
  const idA = added.id;
  // save + reload + rehydrate to prove update works via persisted id
  save(s);
  const sReloaded = withCatalogue(load(), catalog);
  const updated = updateOwnedBike(sReloaded, idA, {health: 65, fuel: 30, reg:'DL 11 AA 1111'});
  assert(updated != null, 'updateOwnedBike returns updated bike');
  assert(updated.health === 65, 'updateOwnedBike applies health');
  assert(updated.fuel === 30, 'updateOwnedBike applies fuel');
  assert(updated.reg === 'DL 11 AA 1111', 'updateOwnedBike applies reg');
  assert(updated.catalogueId === 101, 'updateOwnedBike preserves catalogueId');
  assert(updateOwnedBike(sReloaded, 99999, {health: 50}) === null, 'updateOwnedBike returns null for missing id');
});// ---- log ride ----
withFakeStore(() => {
  const s = load();
  const added = addOwnedBike(s, 101, 'A', catalog);
  assert(added != null, 'addOwnedBike returns a bike');
  const idA = added.id;
  const ride = logRide(s, idA, 120, 55, 680, 'weekend run');
  assert(ride != null, 'logRide returns a ride');
  assert(ride.distanceKm === 120, 'logRide records distance');
  assert(ride.avgSpeedKmh === 55, 'logRide records speed');
  assert(ride.fuelCostINR === 680, 'logRide records fuel cost');
  assert(ride.note === 'weekend run', 'logRide records note');
  assert(typeof ride.loggedAt === 'string', 'logRide records timestamp');
  const sAfterFirst = withCatalogue(load(), catalog);
  assert(sAfterFirst.bikes[0].odo === 120, 'logRide bumps odometer on reload');
  assert(sAfterFirst.rides.length === 1, 'logRide persists ride on reload');

  const ride2 = logRide(sAfterFirst, idA, 80, 0, 0, '');
  assert(ride2 != null, 'second logRide returns a ride');
  assert(ride2.distanceKm === 80, 'logRide allows zero speed/fuel');
  const sAfterSecond = withCatalogue(load(), catalog);
  assert(sAfterSecond.rides.length === 2, 'second ride persists on reload');
  assert(sAfterSecond.bikes[0].odo === 200, 'odometer accumulates on reload');
});

// ---- add expense ----
withFakeStore(() => {
  const s = load();
  const added = addOwnedBike(s, 101, 'A', catalog);
  assert(added != null, 'addOwnedBike returns a bike');
  const idA = added.id;
  const e = addExpense(s, idA, 'Fuel', 680, 'petrol', '2026-02-10');
  assert(e != null, 'addExpense returns an expense');
  assert(e.category === 'Fuel', 'addExpense records category');
  assert(e.amountINR === 680, 'addExpense records amount');
  assert(e.nick === 'A', 'addExpense links to bike nick');
  const sAfter = withCatalogue(load(), catalog);
  assert(sAfter.expenses.length === 1, 'addExpense persists on reload');
  const e2 = addExpense(sAfter, null, 'Gear', 12000, 'helmet', undefined);
  assert(e2.bikeId === null, 'addExpense without bikeId has null bikeId');
  assert(e2.nick === null, 'addExpense without bikeId has null nick');
});

// ---- add service entry + mark done ----
withFakeStore(() => {
  const s = load();
  const added = addOwnedBike(s, 101, 'A', catalog);
  assert(added != null, 'addOwnedBike returns a bike');
  const idA = added.id;
  const svc = addServiceEntry(s, idA, 'Oil change', 'Scheduled', '6000 km due', '2026-03-01');
  assert(svc != null, 'addServiceEntry returns an entry');
  assert(svc.title === 'Oil change', 'addServiceEntry records title');
  assert(svc.status === 'Scheduled', 'addServiceEntry defaults to Scheduled');
  assert(typeof svc.dueAt === 'string', 'addServiceEntry records dueAt');
  const sAfter = withCatalogue(load(), catalog);
  assert(sAfter.services.length === 1, 'addServiceEntry persists on reload');
  const done = markServiceDone(sAfter, svc.id);
  assert(done != null, 'markServiceDone returns entry');
  assert(done.status === 'Completed', 'markServiceDone sets status');
  assert(typeof done.doneAt === 'string', 'markServiceDone sets doneAt');
  assert(markServiceDone(sAfter, 99999) === null, 'markServiceDone returns null for missing id');
});

// ---- summary ----
withFakeStore(() => {
  const s = load();
  const added = addOwnedBike(s, 101, 'A', catalog);
  assert(added != null, 'addOwnedBike returns a bike');
  const idA = added.id;
  logRide(s, idA, 120, 55, 680, '');
  logRide(s, idA, 80, 0, 0, '');
  addExpense(s, idA, 'Fuel', 680, '');
  addExpense(s, null, 'Gear', 12000, '');
  save(s);
  save(s);
  const sReloaded = withCatalogue(load(), catalog);
  const sm = summary(sReloaded);
  assert(sm.bikeCount === 1, 'summary bikeCount');
  assert(sm.rideCount === 2, 'summary rideCount');
  assert(sm.expenseCount === 2, 'summary expenseCount');
  assert(sm.totalKm === 200, 'summary totalKm');
  assert(sm.totalSpent === 12680, 'summary totalSpent');
  assert(sm.kmPerRide === '100.0', 'summary kmPerRide');
  assert(sm.lastSaved != null && typeof sm.lastSaved === 'string' && sm.lastSaved.length > 0,
    'summary lastSaved is a non-empty string, got: ' + JSON.stringify(sm.lastSaved));
});

// ---- attention list ----
withFakeStore(() => {
  const s = load();
  const addedA = addOwnedBike(s, 101, 'A', catalog);
  assert(addedA != null, 'addOwnedBike A returns a bike');
  const idA = addedA.id;
  const addedB = addOwnedBike(s, 202, 'B', catalog);
  assert(addedB != null, 'addOwnedBike B returns a bike');
  const idB = addedB.id;
  updateOwnedBike(s, idA, {health: 55});
  let sReloaded = withCatalogue(load(), catalog);
  let att = attentionList(sReloaded);
  assert(att.length === 1, 'attention list includes low-health bike');
  assert(att[0].nick === 'A', 'attention list picks the right bike');
  updateOwnedBike(sReloaded, idB, {fuel: 15});
  sReloaded = withCatalogue(load(), catalog);
  att = attentionList(sReloaded);
  assert(att.length === 2, 'attention list includes low-fuel bike');
  updateOwnedBike(sReloaded, idA, {health: 85});
  sReloaded = withCatalogue(load(), catalog);
  att = attentionList(sReloaded);
  assert(att.length === 1, 'attention list excludes recovered bike');
  assert(att[0].nick === 'B', 'remaining attention item is B');
  assert(att[0].catalogueId === 202, 'attention item carries catalogueId');
});

// ---- export / import round trip ----
withFakeStore(() => {
  const s = load();
  const added = addOwnedBike(s, 101, 'A', catalog);
  assert(added != null, 'addOwnedBike returns a bike');
  logRide(s, added.id, 120, 55, 680, 'run');
  save(s);
  const json = exportJSON(s);
  assert(typeof json === 'string' && json.length > 0, 'exportJSON returns a string');
  const imported = importJSON(json);
  assert(imported != null, 'importJSON parses valid json');
  assert(imported.bikes.length === 1, 'imported snapshot has the bike');
  assert(imported.rides.length === 1, 'imported snapshot has the ride');
  // importJSON returns a plain parsed object; it does not attach live
  // row references (that is what withCatalogue is for).
  assert(imported.bikes[0].row === undefined, 'imported snapshot row is undefined (not rehydrated)');
  assert(imported.bikes[0].rowSnapshot.brand === 'Royal Enfield', 'imported snapshot keeps rowSnapshot');
  assert(imported.lastSaved != null && typeof imported.lastSaved === 'string',
    'imported snapshot preserves lastSaved, got: ' + JSON.stringify(imported.lastSaved));
  assert(imported.bikes[0].rowSnapshot.brand === 'Royal Enfield', 'imported snapshot keeps rowSnapshot');
  // invalid input
  assert(importJSON('not json {{{') === null, 'importJSON returns null for invalid json');
  assert(importJSON(null) === null, 'importJSON returns null for null');
  assert(importJSON(undefined) === null, 'importJSON returns null for undefined');
  assert(importJSON('{}') === null, 'importJSON returns null for object without bikes array');
});

// ---- corrupt store recovery ----
withFakeStore(() => {
  _fakeForTest['motovault.garage.v1'] = 'not-json';
  const s = load();
  assert(Array.isArray(s.bikes) && s.bikes.length === 0, 'load recovers from corrupt store');
});

// ---- summary ----
console.log('');
console.log('MotoVault store tests — ' + passed + ' passed, ' + failed + ' failed, out of ' + (passed + failed) + '.');
if (failed) process.exit(1);

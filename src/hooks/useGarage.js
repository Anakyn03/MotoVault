import { useCallback, useMemo, useState } from 'react';
import {
  BIKE_ROWS,
  load,
  withCatalogue,
  save,
  addOwnedBike,
  removeOwnedBike,
  updateOwnedBike,
  logRide as storeLogRide,
  addExpense as storeAddExpense,
  addServiceEntry,
  markServiceDone,
  exportJSON,
  importJSON,
} from '../../js/lib/index.js';

const SEEDED_KEY = 'motovault.demo-seeded.v1';

function cloneSnapshot(s) {
  return {
    ...s,
    bikes: s.bikes.map((b) => ({ ...b })),
    rides: s.rides.slice(),
    expenses: s.expenses.slice(),
    services: s.services.slice(),
  };
}

function daysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 86400000).toISOString();
}

/** First visit only: add two sample bikes and a few logs so every tab has content. */
function seedDemoSnapshot(snapshot) {
  if (snapshot.bikes.length > 0 || localStorage.getItem(SEEDED_KEY)) return snapshot;
  try {
    localStorage.setItem(SEEDED_KEY, '1');
  } catch {
    /* private mode: seeding still works for this session */
  }

  const seeds = [
    {
      match: (r) => r.name === '390 Adventure',
      nick: 'Storm',
      patch: { odo: 8420, health: 92, fuel: 78, lastService: '12 days ago', insurance: 'Valid till Mar 2027', reg: 'DL 4C AB 1234' },
    },
    {
      match: (r) => r.name === 'X440',
      nick: 'Thunderbird',
      patch: { odo: 15230, health: 76, fuel: 40, lastService: '2 months ago', insurance: 'Valid till Jan 2027', reg: 'DL 8S CD 8890' },
    },
  ];

  const added = [];
  seeds.forEach(({ match, nick, patch }) => {
    const row = BIKE_ROWS.find(match);
    if (!row) return;
    const bike = addOwnedBike(snapshot, row.id, nick, BIKE_ROWS);
    if (bike) added.push({ bike, patch });
  });

  if (added.length) {
    const bikeId = added[0].bike.id;

    [
      [240, 58, 680, 'Delhi → Rishikesh', 12],
      [590, 52, 1540, 'Mumbai → Goa Coastal', 40],
      [38, 34, 95, 'City Commute Loop', 65],
      [540, 46, 1320, 'Delhi → Manali', 95],
    ].forEach(([km, speed, cost, note, ago]) => storeLogRide(snapshot, bikeId, km, speed, cost, note));

    [
      ['Fuel', 3200, 'Fuel top-up', 8],
      ['Service', 2400, 'Oil and filter change', 25],
      ['Insurance', 1800, 'Annual policy instalment', 55],
      ['Accessories', 900, 'Phone mount', 70],
      ['Fuel', 2800, 'Highway fuel stop', 100],
      ['Trips', 1500, 'Hotel booking — Manali', 130],
    ].forEach(([category, amount, note, ago]) => storeAddExpense(snapshot, bikeId, category, amount, note, daysAgo(ago)));

    [
      ['Oil change', 'Completed', '2 weeks ago', -14],
      ['Chain cleaning & lube', 'Completed', '5 days ago', -5],
      ['Brake pads inspection', 'Due soon', 'in 6 days', 6],
      ['Battery health check', 'Scheduled', 'in 18 days', 18],
    ].forEach(([title, status, note, offset]) => {
      const entry = addServiceEntry(snapshot, bikeId, title, status, note, offset >= 0 ? daysFromNow(offset) : daysAgo(-offset));
      if (entry && status === 'Completed') markServiceDone(snapshot, entry.id);
    });

    added.forEach(({ bike, patch }) => updateOwnedBike(snapshot, bike.id, patch));
  }

  save(snapshot);
  return snapshot;
}

/**
 * Garage state backed by js/lib/store.js (one versioned localStorage bucket).
 * Every write goes through the tested store helpers, then the snapshot is
 * cloned so React sees a new reference.
 */
export default function useGarage() {
  const [snapshot, setSnapshot] = useState(() => {
    const loaded = withCatalogue(load(), BIKE_ROWS);
    return seedDemoSnapshot(loaded);
  });

  const commit = useCallback(() => {
    setSnapshot((prev) => cloneSnapshot(prev));
  }, []);

  const addBike = useCallback((catalogueId, nick) => {
    const bike = addOwnedBike(snapshot, catalogueId, nick, BIKE_ROWS);
    if (bike) commit();
    return bike;
  }, [snapshot, commit]);

  const renameBike = useCallback((bikeId, nick) => {
    if (!nick || !nick.trim()) return null;
    const bike = updateOwnedBike(snapshot, bikeId, { nick: nick.trim() });
    if (bike) commit();
    return bike;
  }, [snapshot, commit]);

  const setFuel = useCallback((bikeId, fuel) => {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(fuel) || 0)));
    const bike = updateOwnedBike(snapshot, bikeId, { fuel: clamped });
    if (bike) commit();
    return bike;
  }, [snapshot, commit]);

  const removeBike = useCallback((bikeId) => {
    const ok = removeOwnedBike(snapshot, bikeId);
    if (ok) commit();
    return ok;
  }, [snapshot, commit]);

  const logRide = useCallback((bikeId, distanceKm, avgSpeedKmh, fuelCostINR, note) => {
    const ride = storeLogRide(snapshot, bikeId, distanceKm, avgSpeedKmh, fuelCostINR, note);
    if (ride) commit();
    return ride;
  }, [snapshot, commit]);

  const addExpense = useCallback((bikeId, category, amountINR, note) => {
    const expense = storeAddExpense(snapshot, bikeId, category, amountINR, note);
    if (expense) commit();
    return expense;
  }, [snapshot, commit]);

  const addService = useCallback((bikeId, title, dueAt) => {
    const entry = addServiceEntry(snapshot, bikeId, title, 'Scheduled', '', dueAt || null);
    if (entry) commit();
    return entry;
  }, [snapshot, commit]);

  const completeService = useCallback((serviceId) => {
    const entry = markServiceDone(snapshot, serviceId);
    if (entry) commit();
    return entry;
  }, [snapshot, commit]);

  const exportGarage = useCallback(() => exportJSON(snapshot), [snapshot]);

  const importGarage = useCallback((json) => {
    const parsed = importJSON(json);
    if (!parsed) return false;
    const rehydrated = withCatalogue(parsed, BIKE_ROWS);
    save(rehydrated);
    setSnapshot(cloneSnapshot(rehydrated));
    return true;
  }, []);

  return useMemo(() => ({
    snapshot,
    addBike,
    renameBike,
    setFuel,
    removeBike,
    logRide,
    addExpense,
    addService,
    completeService,
    exportGarage,
    importGarage,
  }), [snapshot, addBike, renameBike, setFuel, removeBike, logRide, addExpense, addService, completeService, exportGarage, importGarage]);
}

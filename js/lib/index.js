/* ============================================================
   MotoVault — public lib surface.
   Import from here so the render layer and test runner don't need
   to know the internal file layout. All modules remain pure
   (no DOM, no app state, no side effects).
   ============================================================ */

export {BIKE_ROWS} from '../data/bikes.js';
export * from './format.js';
export * from './filters.js';
export * from './compare.js';
export * from './trip.js';
export * from './tco.js';
export * from './store.js';

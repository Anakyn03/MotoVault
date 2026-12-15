/* ============================================================
   MotoVault — pure catalogue query helpers.
   Operates on BIKE_ROWS (the provenance model). No DOM, no state.
   Used by the render layer and by the test runner.
   ============================================================ */

import {isPlaceholder} from './format.js';

/**
 * Filter + sort a catalogue snapshot.
 * Returns a new array; does not mutate the input.
 */
export function queryBikes(catalogue, opts){
  opts = opts || {};
  const q = (opts.q || '').toLowerCase().trim();
  const cat = (opts.category || 'all').toLowerCase();
  const budget = (opts.budget != null) ? Number(opts.budget) : null;
  const minMile = (opts.minMile != null) ? Number(opts.minMile) : null;
  const minPower = (opts.minPower != null) ? Number(opts.minPower) : null;
  const mustAbs = !!opts.mustAbs;
  const mustTc = !!opts.mustTc;
  const mustQs = !!opts.mustQs;
  const mustBt = !!opts.mustBt;
  const sort = (opts.sort || 'popular').toLowerCase();

  let list = catalogue.filter(b => {
    if (isPlaceholder(b)) return false;
    if (cat !== 'all' && b.category !== cat) return false;
    if (q) {
      const hay = (b.brand + ' ' + b.name + ' ' + (b.variant || '') + ' ' + (b.engine_cc || '')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (budget != null && b.price && b.price.value != null && b.price.value > budget) return false;
    if (minMile != null) {
      const m = b.mileage_claimed != null ? b.mileage_claimed
              : b.range_km != null ? b.range_km : null;
      if (m == null || m < minMile) return false;
    }
    const power = b.power_bhp != null ? b.power_bhp
                : b.power_ps != null ? b.power_ps
                : b.power_kw != null ? b.power_kw * 1.341 : null;
    if (minPower != null && (power == null || power < minPower)) return false;
    if (mustAbs && b.abs !== true) return false;
    if (mustTc && b.traction_control !== true) return false;
    if (mustQs && b.quick_shifter !== true) return false;
    if (mustBt && b.bluetooth !== true) return false;
    return true;
  });

  switch (sort) {
    case 'priceLow':
      list = list.slice().sort((a, b) => (a.price && a.price.value != null ? a.price.value : Infinity) -
                                          (b.price && b.price.value != null ? b.price.value : Infinity));
      break;
    case 'priceHigh':
      list = list.slice().sort((a, b) => (b.price && b.price.value != null ? b.price.value : -Infinity) -
                                          (a.price && a.price.value != null ? a.price.value : -Infinity));
      break;
    case 'mileage':
      list = list.slice().sort((a, b) => {
        const ma = a.mileage_claimed != null ? a.mileage_claimed : a.range_km != null ? a.range_km : -1;
        const mb = b.mileage_claimed != null ? b.mileage_claimed : b.range_km != null ? b.range_km : -1;
        return mb - ma;
      });
      break;
    case 'power':
      list = list.slice().sort((a, b) => {
        const pa = a.power_bhp != null ? a.power_bhp : a.power_ps != null ? a.power_ps : a.power_kw != null ? a.power_kw * 1.341 : 0;
        const pb = b.power_bhp != null ? b.power_bhp : b.power_ps != null ? b.power_ps : b.power_kw != null ? b.power_kw * 1.341 : 0;
        return pb - pa;
      });
      break;
    default:
      // 'popular' — keep catalogue order (source order) for now
      break;
  }
  return list;
}

/** Distinct category list from a catalogue, include 'all'. */
export function categories(catalogue){
  const out = new Set(['all']);
  catalogue.forEach(b => { if (b.category) out.add(b.category); });
  return Array.from(out).sort();
}

/** Distinct brands from a catalogue. */
export function brands(catalogue){
  const out = new Set();
  catalogue.forEach(b => { if (b.brand) out.add(b.brand); });
  return Array.from(out).sort();
}

/** Finds a row by id, or undefined. */
export function findById(catalogue, id){
  return catalogue.find(b => b.id === id);
}

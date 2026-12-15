/* ============================================================
   MotoVault — pure formatting helpers.
   No DOM, no app state, no side effects. Imported by the render
   layer and by the test runner.
   ============================================================ */

/**
 * Format a catalogue price for display.
 * The catalogue stores price as an observation object, never a bare
 * number, so this helper is explicit about what it is showing.
 */
export function fmtPrice(obs){
  if (!obs) return 'Price not published';
  if (!obs.value) return 'Price not published';
  const v = obs.value;
  if (v < 1000) return '₹' + Math.round(v).toLocaleString('en-IN');
  if (v < 100000) return '₹' + (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + 'K';
  return '₹' + (v / 100000).toFixed(v % 100000 === 0 ? 0 : 2) + 'L';
}

/**
 * Full price line including observation metadata, for the details
 * panel where honesty matters most.
 */
export function priceLine(obs){
  if (!obs || !obs.value) return 'Ex-showroom price not published for this model on the pages read.';
  const parts = ['Ex-showroom · ' + fmtPrice(obs)];
  if (obs.city_state) parts.push(obs.city_state);
  if (obs.observed) parts.push('observed ' + obs.observed);
  if (obs.source_url) parts.push('source: ' + obs.source_url);
  return parts.join(' · ');
}

/** Human-readable "20.2 bhp" or "41.5 PS (converted to bhp)". */
export function powerLabel(row){
  if (row.power_bhp != null) return row.power_bhp + ' bhp';
  if (row.power_ps != null && row.power_basis === 'PS-converted') return row.power_ps + ' PS · ' + (row.power_bhp != null ? row.power_bhp + ' bhp' : 'converted');
  if (row.power_kw != null && row.power_basis === 'kW-converted') return row.power_kw + ' kW · ' + (row.power_bhp != null ? row.power_bhp + ' bhp' : 'converted');
  return 'Power not published';
}

/** "349 cc" or "Electric" or "Displacement not published". */
export function engineLabel(row){
  if (row.category === 'electric' || row.engine_cc == null) {
    return row.engine_cc === 0 ? 'Electric' : 'Displacement not published';
  }
  return row.engine_cc + ' cc';
}

/** "27 Nm @ 4000 rpm" or "Torque not published". */
export function torqueLabel(row){
  if (row.torque_nm == null) return 'Torque not published';
  if (row.torque_rpm != null) return row.torque_nm + ' Nm @ ' + row.torque_rpm + ' rpm';
  return row.torque_nm + ' Nm';
}

/** "70 km/l (claimed)" / "153 km/charge (IDC)" / "Mileage not published". */
export function mileageLabel(row){
  if (row.category === 'electric') {
    if (row.range_km != null) return row.range_km + ' km/charge' + (row.range_basis ? ' (' + row.range_basis + ')' : '');
    return 'Range not published';
  }
  if (row.mileage_claimed != null) return row.mileage_claimed + ' km/l (claimed)';
  return 'Mileage not published';
}

/** "195 kg" or "Weight not published". */
export function weightLabel(row){
  return row.kerb_kg != null ? row.kerb_kg + ' kg' : 'Weight not published';
}

/** "805 mm" or "Seat height not published". */
export function seatLabel(row){
  return row.seat_mm != null ? row.seat_mm + ' mm' : 'Seat height not published';
}

/** "Torque: 27 Nm @ 4000 rpm" for spec tables. */
export function specRow(label, value){
  return {label: label, value: value};
}

/** Feature pill label: "ABS", "Traction Control", with a yes/no/na tone. */
export function featureLabel(row, key){
  const yes = row[key] === true;
  const no = row[key] === false;
  if (yes) return 'Yes';
  if (no) return 'No';
  return 'Not published';
}

/** Short provenance line for the details panel. */
export function provenanceLine(row){
  const lines = [];
  if (row.source_urls && row.source_urls.length) {
    lines.push('Source page' + (row.source_urls.length > 1 ? 's' : '') + ':');
    row.source_urls.forEach(u => lines.push('  ' + u));
  }
  if (row.price_note) lines.push('Note: ' + row.price_note);
  if (row.source_status) lines.push('Source status: ' + row.source_status);
  return lines.join('\n');
}

/** Category token to a display label. */
export const CATEGORY_LABELS = {
  all: 'All',
  adventure: 'Adventure',
  sports: 'Sports',
  cruiser: 'Cruiser',
  touring: 'Touring',
  electric: 'Electric',
  scooter: 'Scooter',
  commuter: 'Commuter',
};

/** Returns a stable, human category label for a row. */
export function categoryLabel(row){
  return CATEGORY_LABELS[row.category] || row.category || 'Unclassified';
}

/** Returns true when this row is safe to render as a normal card. */
export function isPlaceholder(row){
  return !!(row.source_status && row.source_urls.length === 0) ||
         (!row.brand || !row.name || !row.category);
}

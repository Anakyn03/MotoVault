/* ============================================================
   MotoVault — pure compare logic.
   No DOM, no state. Computes the spec table rows, bool rows,
   and a multi-factor winner summary over a list of catalogue rows.
   ============================================================ */

/**
 * A spec comparison row: label, fmt function, and whether higher
 * or lower is better. Numeric specs only.
 */
export const NUMERIC_SPECS = [
  {label:'Price (ex-showroom)', key:row=>row.price && row.price.value != null ? row.price.value : null,
    fmt:v=> v == null ? '—' : (v < 1000 ? '₹' + Math.round(v) : v < 100000 ? '₹' + (v/1000).toFixed(v%1000===0?0:1)+'K' : '₹' + (v/100000).toFixed(v%100000===0?0:2)+'L'),
    better:'min'},
  {label:'Mileage / range', key:row=> row.category==='electric' ? row.range_km
                                     : row.mileage_claimed,
    fmt:v=> v == null ? '—' : (row=> row.category==='electric' ? v+' km/charge' : v+' km/l')({category:null}),
    better:'max'},
  {label:'Power', key:row=> row.power_bhp != null ? row.power_bhp
                            : row.power_ps != null ? row.power_ps
                            : row.power_kw != null ? row.power_kw * 1.341 : null,
    fmt:v=> v == null ? '—' : (v % 1 === 0 ? v : v.toFixed(1)) + (row=> row.power_bhp!=null?' bhp':row.power_ps!=null?' PS':row.power_kw!=null?' kW':'')({power_bhp:null,power_ps:null,power_kw:null}),
    better:'max'},
  {label:'Torque', key:row=> row.torque_nm,
    fmt:v=> v == null ? '—' : v + ' Nm',
    better:'max'},
  {label:'Kerb weight', key:row=> row.kerb_kg,
    fmt:v=> v == null ? '—' : v + ' kg',
    better:'min'},
  {label:'Seat height', key:row=> row.seat_mm,
    fmt:v=> v == null ? '—' : v + ' mm',
    better:'min'},
];

export const BOOL_SPECS = [
  {label:'ABS', key:'abs'},
  {label:'Traction control', key:'traction_control'},
  {label:'Quick shifter', key:'quick_shifter'},
  {label:'Bluetooth', key:'bluetooth'},
];

/**
 * For a list of rows, returns the index of the winner on a numeric
 * spec by the better direction.
 */
function bestIndex(rows, key, better){
  let best = -1, bestVal = better === 'max' ? -Infinity : Infinity;
  rows.forEach((r, i) => {
    const v = key(r);
    if (v == null) return;
    if (better === 'max' ? v > bestVal : v < bestVal) { bestVal = v; best = i; }
  });
  return best;
}

/**
 * Computes per-spec leader marks for rendering the comparison table.
 * Returns an array of spec rows, each with a `leaders` set of row
 * indices that are best on that spec.
 */
export function compareSpecs(rows){
  const numeric = NUMERIC_SPECS.map(spec => {
    const vals = rows.map(r => spec.key(r));
    const leaderIdx = bestIndex(rows, spec.key, spec.better);
    const leaders = new Set();
    if (leaderIdx >= 0) {
      // tie: anyone with the same value as the best
      const bv = vals[leaderIdx];
      rows.forEach((r, i) => { if (spec.key(r) != null && spec.key(r) === bv) leaders.add(i); });
    }
    return {
      ...spec,
      vals,
      leaders,
      leaderCount: leaders.size,
    };
  });

  const bools = BOOL_SPECS.map(spec => {
    const vals = rows.map(r => r[spec.key]);
    const leaderIdx = bestIndex(rows, r=> r[spec.key] === true ? 1 : 0, 'max');
    return {...spec, vals, leaderIdx};
  });

  return {numeric, bools, rows};
}

/**
 * Multi-factor winner summary.
 *
 * The old prototype used a single formula (power/price) which always
 * crowned the cheapest bike. This is more honest: each factor votes,
 * and the summary says who wins on what, with an explicit note that
 * this is not a recommendation engine.
 */
export function winnerSummary(rows){
  if (rows.length < 2) return null;

  const factors = [
    {label:'lowest ex-showroom price', test:r=> r.price && r.price.value != null, pick:(a,b)=> (a.price.value - b.price.value)},
    {label:'best claimed mileage / range', test:r=> r.mileage_claimed != null || r.range_km != null,
      pick:(a,b)=> {
        const ma = a.mileage_claimed != null ? a.mileage_claimed : a.range_km != null ? a.range_km : -1;
        const mb = b.mileage_claimed != null ? b.mileage_claimed : b.range_km != null ? b.range_km : -1;
        return mb - ma;
      }},
    {label:'highest power', test:r=> r.power_bhp != null || r.power_ps != null || r.power_kw != null,
      pick:(a,b)=> {
        const pa = a.power_bhp != null ? a.power_bhp : a.power_ps != null ? a.power_ps : a.power_kw != null ? a.power_kw*1.341 : 0;
        const pb = b.power_bhp != null ? b.power_bhp : b.power_ps != null ? b.power_ps : b.power_kw != null ? b.power_kw*1.341 : 0;
        return pb - pa;
      }},
    {label:'highest torque', test:r=> r.torque_nm != null,
      pick:(a,b)=> (b.torque_nm - a.torque_nm)},
    {label:'lowest kerb weight', test:r=> r.kerb_kg != null,
      pick:(a,b)=> (a.kerb_kg - b.kerb_kg)},
    {label:'lowest seat height', test:r=> r.seat_mm != null,
      pick:(a,b)=> (a.seat_mm - b.seat_mm)},
    {label:'best feature set (ABS + TC + QS + BT)', test:r=> true,
      pick:(a,b)=> {
        const fa = (a.abs?1:0)+(a.traction_control?1:0)+(a.quick_shifter?1:0)+(a.bluetooth?1:0);
        const fb = (b.abs?1:0)+(b.traction_control?1:0)+(b.quick_shifter?1:0)+(b.bluetooth?1:0);
        return fb - fa;
      }},
  ];

  const votes = rows.map(() => 0);
  factors.forEach(f => {
    let best = 0;
    rows.forEach((r, i) => { if (i === 0 || f.pick(rows[best], r) < 0) best = i; });
    votes[best] += 1;
  });

  const maxVotes = Math.max(...votes);
  const winners = rows.map((r, i) => ({row: r, votes: votes[i]})).filter(w => w.votes === maxVotes);

  // report per-factor leaders too, for the UI to list them
  const perFactor = factors.map(f => {
    let best = 0;
    rows.forEach((r, i) => { if (i === 0 || f.pick(rows[best], r) < 0) best = i; });
    return {label: f.label, winner: rows[best]};
  });

  return {
    winners,
    perFactor,
    tie: winners.length > 1,
    note: 'This is a factor-by-factor comparison, not a recommendation. The bike that leads on the most factors is highlighted; which factor matters most is up to you.',
  };
}

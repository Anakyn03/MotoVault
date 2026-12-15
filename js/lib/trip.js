/* ============================================================
   MotoVault — pure trip planner logic.
   No DOM, no prompt, no alert. Operates on city names and a
   garage snapshot (list of owned bikes). Returns a plain result
   object the render layer can paint however it likes.
   ============================================================ */

/** Known route distances (km) for common Indian city pairs.
 *  These are indicative round-figure distances, not measured
 *  routing outputs. When a real routing API is wired in, this
 *  table becomes the cache in front of it. */
const KNOWN_ROUTES = {
  'delhi|manali':540, 'delhi|leh':1010, 'delhi|rishikesh':240, 'delhi|spiti':540,
  'mumbai|goa':590, 'mumbai|pune':150, 'pune|goa':460,
  'bengaluru|goa':560, 'bengaluru|ooty':270, 'chennai|pondicherry':170,
  'delhi|jaipur':280, 'delhi|agra':230, 'bengaluru|chikkamagaluru':240,
  'mumbai|ratnagiri':330, 'kolkata|darsena':null,
};

/** City profiles for the known destinations. For anything else we
 *  synthesise an honest placeholder and say so. */
const CITY_PROFILES = {
  manali:{climate:'cold', temp:'8°C', terrain:'Mountain — winding', elevation:2650, road:'Fair (landslide-prone in monsoon)'},
  leh:{climate:'cold', temp:'2°C', terrain:'High-altitude passes', elevation:5200, road:'Fair (snow-dependent)'},
  spiti:{climate:'cold', temp:'6°C', terrain:'Mountain — remote', elevation:3800, road:'Rough, limited fuel stops'},
  rishikesh:{climate:'mild', temp:'24°C', terrain:'Foothills', elevation:640, road:'Good'},
  goa:{climate:'coastal', temp:'29°C', terrain:'Coastal highway', elevation:60, road:'Good'},
  ooty:{climate:'mild', temp:'17°C', terrain:'Hill station — hairpins', elevation:2240, road:'Good'},
  pondicherry:{climate:'coastal', temp:'30°C', terrain:'Coastal', elevation:20, road:'Good'},
  pune:{climate:'mild', temp:'26°C', terrain:'Highway', elevation:560, road:'Good'},
  jaipur:{climate:'hot', temp:'34°C', terrain:'Highway', elevation:430, road:'Good'},
  agra:{climate:'hot', temp:'35°C', terrain:'Highway', elevation:170, road:'Good'},
  chikkamagaluru:{climate:'mild', temp:'22°C', terrain:'Hill country', elevation:1000, road:'Good'},
  ratnagiri:{climate:'coastal', temp:'29°C', terrain:'Coastal / ghats', elevation:20, road:'Good'},
};

/** Deterministic distance estimate for unrecognised city pairs.
 *  Same inputs always give the same output; it is an estimate, and
 *  the result object says so explicitly. */
function estimateDistance(a, b){
  const s = (a + b).toLowerCase();
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return 180 + (h % 700); // 180–880 km indicative range
}

/** Resolve a distance for a start→dest pair. Returns the distance
 *  and a flag saying whether it was a known route, an estimate, or
 *  unknown (which should not happen — estimate always returns). */
export function resolveDistance(start, dest){
  const key1 = (start + '|' + dest).toLowerCase();
  const key2 = (dest + '|' + start).toLowerCase();
  const known = KNOWN_ROUTES[key1] != null ? KNOWN_ROUTES[key1]
              : KNOWN_ROUTES[key2] != null ? KNOWN_ROUTES[key2] : null;
  if (known != null) return {distance: known, source: 'known route table'};
  const est = estimateDistance(start, dest);
  return {distance: est, source: 'indicative estimate for an unrecognised city pair'};
}

/** Resolve a city profile. For unknown cities we synthesise an
 *  honest placeholder and flag it. */
export function resolveProfile(dest, distance){
  const key = dest.toLowerCase();
  if (CITY_PROFILES[key]) return {...CITY_PROFILES[key], estimated: false};
  return {
    climate:'mild',
    temp:'24°C',
    terrain:'Highway',
    elevation: Math.round(distance * 0.6),
    road:'Good',
    estimated: true,
    note:' destination not in the known city table; profile is a placeholder',
  };
}

/** Pick a bike from the garage snapshot by index, falling back to
 *  the first bike owned, and if nothing is owned, the first
 *  catalogue row the caller supplies. */
export function chosenBike(garage, idx, catalogue){
  if (garage && garage.length && idx != null) {
    const g = garage[idx];
    if (g) return {row: g.row || g.b, source:'garage', nick: g.nick};
  }
  if (catalogue && catalogue.length) return {row: catalogue[0], source:'catalogue default'};
  return null;
}

/** Fuel needed (litres) given distance and bike mileage/range.
 *  For electrics this returns the number of full charges as a
 *  float (range_km based). */
export function fuelNeeded(row, distance){
  if (row.category === 'electric') {
    if (row.range_km == null || row.range_km <= 0) return null;
    return distance / row.range_km; // number of full charges
  }
  if (row.mileage_claimed == null || row.mileage_claimed <= 0) return null;
  return distance / row.mileage_claimed;
}

/** Cost estimate. For petrol, fuel litres × pricePerLitre.
 *  For electric, number-of-charges × chargeCost.
 *  Both are estimates; the result object says what was assumed. */
export function tripCost(row, distance, opts){
  opts = opts || {};
  const fuel = fuelNeeded(row, distance);
  if (fuel == null) return {cost: null, basis: 'no mileage/range published for this bike'};
  if (row.category === 'electric') {
    const perCharge = (opts.evChargeCost != null) ? opts.evChargeCost : 80; // indicative home/public charging
    return {cost: Math.round(fuel * perCharge), basis: 'estimated charging cost (₹' + perCharge + ' per full charge)'};
  }
  const perLitre = (opts.fuelPrice != null) ? opts.fuelPrice : 105; // indicative petrol
  return {cost: Math.round(fuel * perLitre), basis: 'estimated fuel cost (₹' + perLitre + '/litre × ' + fuel.toFixed(1) + ' L)'};
}

/** Climate-based packing checklist. */
export function packingChecklist(profile){
  if (profile.climate === 'cold') {
    return ['Thermal riding jacket','Insulated gloves','First-aid kit','Tool kit','Extra fuel bottle (limited pumps)'];
  }
  if (profile.climate === 'coastal') {
    return ['Riding jacket','Rain cover','Waterproof boots','First-aid kit','Sunscreen'];
  }
  return ['Riding jacket','First-aid kit','Rain cover','Tool kit','Phone mount'];
}

/** Plan a trip. Returns a plain object; the render layer paints it.
 *  If start or dest are the placeholder hint text, returns an
 *  "enter cities" prompt object instead of inventing numbers. */
export function planTrip(start, dest, garage, idx, catalogue, opts){
  opts = opts || {};
  const startClean = (start || '').trim();
  const destClean = (dest || '').trim();
  if (!startClean || startClean === 'Start' || !destClean || destClean === 'Destination') {
    return {kind:'prompt', message:'Enter a start city and a destination to plan.'};
  }

  const dist = resolveDistance(startClean, destClean);
  const profile = resolveProfile(destClean, dist.distance);
  const bike = chosenBike(garage, idx, catalogue);
  const fuel = bike ? fuelNeeded(bike.row, dist.distance) : null;
  const cost = bike && fuel != null ? tripCost(bike.row, dist.distance, opts) : null;
  const checklist = packingChecklist(profile);

  return {
    kind:'result',
    start: startClean,
    dest: destClean,
    distance: dist.distance,
    distanceSource: dist.source,
    profile,
    bike: bike ? {nick: bike.nick, brand: bike.row.brand, name: bike.row.name, category: bike.row.category} : null,
    fuelNeeded: fuel,
    fuelUnit: bike && bike.row.category === 'electric' ? 'full charge(s)' : 'litre(s)',
    cost,
    checklist,
    assumptions: ['Distances for unrecognised city pairs are indicative estimates, not measured routes.',
                   'Fuel cost assumes ₹' + (opts.fuelPrice != null ? opts.fuelPrice : 105) + '/litre petrol; charging cost assumes ₹' + (opts.evChargeCost != null ? opts.evChargeCost : 80) + '/full charge.'],
  };
}

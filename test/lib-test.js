/* ============================================================
   MotoVault — lightweight pure-function tests.
   Run with: node test/lib-test.js
   These test the lib modules directly (no DOM, no app state).
   They are not a substitute for browser smoke tests, but they
   catch regressions in the honest-data and honesty paths.
   ============================================================ */

async function main(){
  let passed = 0, failed = 0;
  const FAIL = (msg) => { failed++; console.error('FAIL: ' + msg); };
  const OK = (msg) => { passed++; };
  const assert = (cond, msg) => { if (cond) OK(msg); else FAIL(msg); };
  const T = (v, msg) => { if (v === undefined || v === null) FAIL('unexpectedly null/undefined: ' + msg + ' -> ' + v); return v; };

  let bikesMod, fmt, filters, compare, trip, tcoMod;
  try {
    bikesMod = await import('../js/data/bikes.js');
  } catch (err) {
    console.error(' Could not load bikes module:', err && err.message);
  }
  try { fmt = await import('../js/lib/format.js'); } catch (err) { console.error(' Could not load format module:', err && err.message); }
  try { filters = await import('../js/lib/filters.js'); } catch (err) { console.error(' Could not load filters module:', err && err.message); }
  try { compare = await import('../js/lib/compare.js'); } catch (err) { console.error(' Could not load compare module:', err && err.message); }
  try { trip = await import('../js/lib/trip.js'); } catch (err) { console.error(' Could not load trip module:', err && err.message); }
  try { tcoMod = await import('../js/lib/tco.js'); } catch (err) { console.error(' Could not load tco module:', err && err.message); }

  const BIKE_ROWS = (bikesMod && bikesMod.BIKE_ROWS) || [];
  const {fmtPrice, priceLine, engineLabel, torqueLabel, mileageLabel, weightLabel, seatLabel, featureLabel, categoryLabel, isPlaceholder} = (fmt || {});
  const {queryBikes, categories, brands, findById} = (filters || {});
  const {compareSpecs, winnerSummary} = (compare || {});
  const {planTrip} = (trip || {});
  const {tco, affordability, year1RunningCost} = (tcoMod || {});

  if (!fmt || !filters || !compare || !trip || !tcoMod){
    console.log('');
    console.log('MotoVault lib tests — 0 passed, ' + (1 + (BIKE_ROWS.length ? 0 : 0)) + ' failed (module load).');
    process.exit(1);
  }

  // ============================================================
  // Formatting
  // ============================================================
  assert(fmtPrice({value:200633, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06'}) === '₹2.01L',
    'fmtPrice lakh rounding: 200633 -> ₹2.01L');
  assert(fmtPrice({value:137640}) === '₹1.38L', 'fmtPrice: 137640 -> ₹1.38L');
  assert(fmtPrice({value:121000}) === '₹1.21L', 'fmtPrice: 121000 -> ₹1.21L');
  assert(fmtPrice({value:9500}) === '₹9.5K', 'fmtPrice: 9500 -> ₹9.5K');
  assert(fmtPrice({value:3200}) === '₹3.2K', 'fmtPrice: 3200 -> ₹3.2K');
  assert(fmtPrice(null) === 'Price not published', 'fmtPrice null -> not published');
  assert(fmtPrice({}) === 'Price not published', 'fmtPrice empty obs -> not published');

  assert(priceLine({value:200633, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06',
    source_url:'https://x.in'}).includes('₹2.01L') &&
         priceLine({value:200633, city_state:'Chennai, Tamil Nadu', observed:'2026-02-06'}).includes('Chennai'),
    'priceLine carries value + city + observed');

  assert(engineLabel({category:'cruiser', engine_cc:349}) === '349 cc', 'engineLabel cc');
  assert(engineLabel({category:'electric', engine_cc:0}) === 'Electric', 'engineLabel electric');
  assert(engineLabel({category:'cruiser', engine_cc:null}) === 'Displacement not published', 'engineLabel null cc');

  assert(torqueLabel({torque_nm:27, torque_rpm:4000}) === '27 Nm @ 4000 rpm', 'torqueLabel with rpm');
  assert(torqueLabel({torque_nm:27}) === '27 Nm', 'torqueLabel without rpm');
  assert(torqueLabel({torque_nm:null}) === 'Torque not published', 'torqueLabel null');

  assert(mileageLabel({category:'cruiser', mileage_claimed:70}) === '70 km/l (claimed)', 'mileageLabel claimed');
  assert(mileageLabel({category:'electric', range_km:153}) === '153 km/charge', 'mileageLabel electric range');
  assert(mileageLabel({category:'cruiser', mileage_claimed:null}) === 'Mileage not published', 'mileageLabel null');

  assert(weightLabel({kerb_kg:195}) === '195 kg', 'weightLabel');
  assert(weightLabel({kerb_kg:null}) === 'Weight not published', 'weightLabel null');
  assert(seatLabel({seat_mm:805}) === '805 mm', 'seatLabel');
  assert(seatLabel({seat_mm:null}) === 'Seat height not published', 'seatLabel null');

  assert(featureLabel({abs:true}, 'abs') === 'Yes', 'featureLabel yes');
  assert(featureLabel({abs:false}, 'abs') === 'No', 'featureLabel no');
  assert(featureLabel({abs:null}, 'abs') === 'Not published', 'featureLabel not published');

  assert(categoryLabel({category:'cruiser'}) === 'Cruiser', 'categoryLabel');
  assert(categoryLabel({category:'electric'}) === 'Electric', 'categoryLabel electric');
  assert(categoryLabel({category:'commuter'}) === 'Commuter', 'categoryLabel commuter');

  assert(isPlaceholder({source_status:'403', source_urls:[]}) === true, 'isPlaceholder 403 row');
  assert(isPlaceholder({brand:'KTM', name:'390 Duke', category:'sports'}) === false, 'isPlaceholder real row');
  assert(isPlaceholder({brand:null, name:'x', category:'sports'}) === true, 'isPlaceholder missing brand');

  // ============================================================
  // Filtering / query
  // ============================================================
  const sportsCat = queryBikes(BIKE_ROWS, {category:'sports'});
  assert(sportsCat.length >= 1, 'queryBikes sports returns some rows');
  assert(sportsCat.every(b => b.category === 'sports'), 'queryBikes sports all sports');

  const allCats = categories(BIKE_ROWS);
  assert(allCats.includes('all'), 'categories includes all');
  assert(allCats.includes('sports'), 'categories includes sports');
  assert(allCats.includes('cruiser'), 'categories includes cruiser');

  const byBrand = brands(BIKE_ROWS);
  assert(byBrand.includes('KTM'), 'brands includes KTM');
  assert(byBrand.includes('Royal Enfield'), 'brands includes Royal Enfield');

  const found = findById(BIKE_ROWS, 201);
  assert(found && found.name === '390 Duke', 'findById 201 -> 390 Duke');
  assert(findById(BIKE_ROWS, 99999) === undefined, 'findById missing -> undefined');

  const budgetTest = queryBikes(BIKE_ROWS, {budget:150000});
  assert(budgetTest.every(b => !b.price || b.price.value == null || b.price.value <= 150000),
    'budget filter excludes bikes above budget');

  const absTest = queryBikes(BIKE_ROWS, {mustAbs:true});
  assert(absTest.every(b => b.abs === true), 'mustAbs filter');

  const minPowerTest = queryBikes(BIKE_ROWS, {minPower:40});
  assert(minPowerTest.length >= 0, 'minPower filter runs');

  const searchTest = queryBikes(BIKE_ROWS, {q:'himalayan'});
  assert(searchTest.some(b => b.name.toLowerCase().includes('himalayan')),
    'search finds Himalayan');

  // ============================================================
  // Compare
  // ============================================================
  const sample = BIKE_ROWS.filter(b => b.id === 201 || b.id === 102 || b.id === 103);
  assert(sample.length === 3, 'compare sample has 3 bikes');
  const specs = compareSpecs(sample);
  assert(specs.numeric.length === 6, 'compareSpecs 6 numeric specs');
  assert(specs.bools.length === 4, 'compareSpecs 4 bool specs');

  const w = T(winnerSummary(sample), 'winnerSummary(sample)');
  assert(w.perFactor && w.perFactor.length === 7, 'winnerSummary 7 factors');
  assert(typeof w.note === 'string' && w.note.includes('factor-by-factor'), 'winnerSummary note is honest');

  const twoBikes = BIKE_ROWS.filter(b => b.id === 101 || b.id === 103);
  const w2 = T(winnerSummary(twoBikes), 'winnerSummary(twoBikes)');
  assert(w2.perFactor.length === 7, 'winnerSummary still runs for 2 bikes');

  // ============================================================
  // Trip planner
  // ============================================================
  const garage = [{nick:'Storm', row: BIKE_ROWS.find(b=>b.id===202), b:null}];
  const tripResult = planTrip('Delhi', 'Manali', garage, 0, BIKE_ROWS, {});
  assert(tripResult.kind === 'result', 'trip result kind');
  assert(tripResult.distance === 540, 'Delhi->Manali known distance 540');
  assert(tripResult.distanceSource.includes('known'), 'known route source flag');
  assert(tripResult.profile.terrain.includes('Mountain'), 'Manali profile terrain');
  assert(Array.isArray(tripResult.checklist) && tripResult.checklist.length >= 3, 'checklist generated');

  const estimated = planTrip('Xyzville', 'Nowhere', garage, 0, BIKE_ROWS, {});
  assert(estimated.distance >= 180 && estimated.distance <= 880, 'estimated distance in range');
  assert(estimated.distanceSource.includes('estimate'), 'estimated source flag');
  assert(estimated.profile.estimated === true, 'estimated profile flag');

  const promptTrip = planTrip('', '', garage, 0, BIKE_ROWS, {});
  assert(promptTrip.kind === 'prompt', 'empty trip is prompt');

  const electricTrip = planTrip('Delhi', 'Manali',
    [{nick:'EV', row: BIKE_ROWS.find(b=>b.id===901)}], 0, BIKE_ROWS, {});
  assert(electricTrip.fuelNeeded != null && electricTrip.fuelUnit === 'full charge(s)',
    'electric trip fuelNeeded in charges');

  // ============================================================
  // TCO / affordability
  // ============================================================
  const petrol = BIKE_ROWS.find(b => b.id === 102); // Hunter 350
  assert(petrol != null, 'Hunter 350 present');
  const tcoP = tco(petrol, {years:5, kmPerYear:12000});
  assert(tcoP.kind === 'result', 'tco petrol result kind');
  assert(tcoP.yearly.length === 5, 'tco petrol 5 yearly rows');
  assert(tcoP.totals.total > 0, 'tco petrol totals positive');
  assert(Array.isArray(tcoP.assumptions) && tcoP.assumptions.length >= 4, 'tco petrol caveats present');
  assert(tcoP.resaleAfterYears < tcoP.onRoad, 'tco petrol resale < onRoad');

  const electric = BIKE_ROWS.find(b => b.id === 901); // Ather 450X, no price
  assert(electric != null, 'Ather 450X present');
  const tcoE = tco(electric, {years:5});
  assert(tcoE.kind === 'unavailable', 'tco electric with no price -> unavailable');
  assert(tcoE.reason && tcoE.reason.includes('price'), 'tco electric reason mentions price');

  const electricWithPrice = Object.assign({}, electric, {
    price:{value:150000, city_state:'test', observed:'2026-01-01', source_url:'x'}});
  const tcoE2 = tco(electricWithPrice, {years:5, kmPerYear:12000});
  assert(tcoE2.kind === 'result', 'tco electric with price -> result');
  assert(tcoE2.yearly.length === 5, 'tco electric 5 yearly rows');
  assert(tcoE2.totals.charging > 0, 'tco electric has charging cost');

  const aff = affordability(petrol, {
    availableCash:100000, monthlyIncome:40000, loanMonths:5, loanRate:10.5});
  assert(aff.kind === 'result', 'affordability result kind');
  assert(aff.emi > 0, 'affordability emi positive');
  assert(aff.checks.length >= 4, 'affordability checks present');
  assert(aff.checks[0].label.includes('Down payment'), 'affordability down payment check');
  assert(aff.checks[1].label.includes('EMI'), 'affordability EMI check');

  const y1 = year1RunningCost(tcoP);
  assert(y1 != null && y1 > 0, 'year1RunningCost positive');

  // ============================================================
  // Summary
  // ============================================================
  console.log('');
  console.log('MotoVault lib tests — ' + passed + ' passed, ' +
              failed + ' failed, out of ' + (passed + failed) + '.');
  if (failed) process.exit(1);
}

main().catch(err => {
  console.error('lib-test setup failed:', err && err.message);
  process.exit(2);
});

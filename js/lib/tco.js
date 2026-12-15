/* ============================================================
   MotoVault — pure cost-of-ownership + affordability math.
   No DOM, no prompts. Operates on a catalogue row plus optional
   financing assumptions. Returns plain objects the render layer
   can paint and caveat.
   ============================================================ */

/** Indicative cost inputs. These are defaults a real deployment
 *  would replace with user-entered or location-specific values. */
const DEFAULTS = {
  fuelPrice: 105,        // indicative petrol, ₹/litre
  insurancePct: 2.2,     // ~% of on-road price, first year (indicative)
  insurancePctSubsequent: 1.4,
  servicePct: 1.6,       // ~% of ex-showroom, per year, indicative for mid-size bikes
  depPctPerYear: 11,     // indicative straight-line depreciation per year for petrol bikes
  depPctPerYearElectric: 13,
  loanDownPct: 20,       // down payment as % of on-road
  loanRate: 10.5,        // indicative reducing-balance motor loan rate
  evChargeCost: 80,      // indicative home charging, ₹/full charge
  kmPerYear: 12000,      // indicative annual km
  mileageKmPerLitre: null, // overridden per bike
};

/** Estimate a realistic on-road price from an ex-showroom observation.
 *  India's on-road add-ons vary wildly by state and model; this uses a
 *  flat indicative multiplier so the calculator is explicitly an estimate
 *  and the result object says so. */
function onRoadFromExShowroom(exShowroom, opts){
  opts = opts || {};
  // indicative: RTO + insurance + handling roughly 10–18% depending on state/model
  const markup = opts.onRoadMarkupPct || 13;
  return Math.round(exShowroom * (1 + markup / 100));
}

/** EMI on a reducing-balance loan. */
function emiCalc(principal, annualRate, months){
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return Math.round(principal * r * factor / (factor - 1));
}

/** Which depreciation rate to use. */
function depRate(row){
  if (row.category === 'electric') return DEFAULTS.depPctPerYearElectric;
  return DEFAULTS.depPctPerYear;
}

/** Effective mileage for cost math: claimed for petrol, range-based
 *  consumption for electrics expressed as km/litre-equivalent is not
 *  meaningful, so we model electric cost via charging. */
function effectiveMileage(row, opts){
  if (row.category === 'electric') return null; // handled separately
  if (row.mileage_claimed != null) return row.mileage_claimed;
  return opts.fallbackMileage || 30;
}

/** Total cost of ownership over `years` years, for a petrol bike.
 *  Returns a breakdown + yearly summary + caveats. */
export function tcoPetrol(row, opts){
  opts = Object.assign({}, DEFAULTS, opts || {});
  if (!row || row.engine_cc == null && row.engine_cc !== 0) {
    return {kind:'unavailable', reason:'No spec data for this bike yet.'};
  }
  const exShowroom = (row.price && row.price.value != null) ? row.price.value : null;
  if (exShowroom == null) {
    return {kind:'unavailable', reason:'No ex-showroom price published for this model on the pages read.'};
  }
  const onRoad = onRoadFromExShowroom(exShowroom, opts);
  const mileage = effectiveMileage(row, opts);
  const fuelPerYear = opts.kmPerYear / mileage;
  const years = Math.max(1, Math.floor(opts.years || 5));
  const depRatePerYear = depRate(row);

  const yearly = [];
  let value = onRoad;
  for (let y = 1; y <= years; y++) {
    const insurance = y === 1 ? Math.round(onRoad * (opts.insurancePct / 100))
                    : Math.round(onRoad * (opts.insurancePctSubsequent / 100) * Math.max(0.4, 1 - (y-2)*0.05));
    const service = Math.round(exShowroom * (opts.servicePct / 100) * (1 + (y-1)*0.05)); // servicing creeps with age
    const fuel = Math.round(fuelPerYear * opts.fuelPrice);
    const depreciation = Math.round(value * depRatePerYear / 100);
    const total = insurance + service + fuel + depreciation;
    yearly.push({year: y, insurance, service, fuel, depreciation, total});
    value = value - depreciation;
  }

  const totals = yearly.reduce((acc, y) => {
    acc.insurance += y.insurance; acc.service += y.service; acc.fuel += y.fuel;
    acc.depreciation += y.depreciation; acc.total += y.total;
    return acc;
  }, {insurance:0, service:0, fuel:0, depreciation:0, total:0});

  return {
    kind:'result',
    bike: {brand: row.brand, name: row.name, category: row.category, variant: row.variant},
    exShowroom,
    onRoad,
    mileage,
    fuelUnit: 'km/l',
    years,
    yearly,
    totals,
    kmPerYear: opts.kmPerYear,
    assumptions: [
      'On-road price estimated at ' + (opts.onRoadMarkupPct || 13) + '% over ex-showroom; actual on-road varies by state, model and date.',
      'Insurance estimated at ' + opts.insurancePct + '% (year 1) and ' + opts.insurancePctSubsequent + '% (later years) of on-road; get a real quote.',
      'Servicing estimated at ' + opts.servicePct + '% of ex-showroom rising with age; actual depends on model and service history.',
      'Depreciation is an indicative straight-line ' + depRatePerYear + '%/year; real resale value depends on condition, brand and market.',
      'Fuel cost assumes ₹' + opts.fuelPrice + '/litre and ' + opts.kmPerYear + ' km/year at ' + mileage + ' km/l.',
      'Resale value modelled as on-road minus cumulative depreciation; does not include any salvage or scrap.',
    ],
    resaleAfterYears: Math.round(onRoad - totals.depreciation),
  };
}

/** TCO for an electric bike: up-front, charging, insurance, servicing,
 *  and battery-degradation-aware depreciation, over `years` years. */
export function tcoElectric(row, opts){
  opts = Object.assign({}, DEFAULTS, opts || {});
  if (!row || row.engine_cc === null && row.engine_cc !== 0) {
    return {kind:'unavailable', reason:'No spec data for this bike yet.'};
  }
  if (row.range_km == null || row.range_km <= 0) {
    return {kind:'unavailable', reason:'No usable range published for this electric model on the pages read.'};
  }
  const exShowroom = (row.price && row.price.value != null) ? row.price.value : null;
  if (exShowroom == null) {
    return {kind:'unavailable', reason:'No ex-showroom price published for this model on the pages read.'};
  }
  const onRoad = onRoadFromExShowroom(exShowroom, opts);
  const range = row.range_km;
  const chargePerKm = opts.evChargeCost / range;            // ₹ per km of range
  const kmPerYear = opts.kmPerYear;
  const years = Math.max(1, Math.floor(opts.years || 5));
  const depRatePerYear = depRate(row);

  const yearly = [];
  let value = onRoad;
  for (let y = 1; y <= years; y++) {
    const insurance = y === 1 ? Math.round(onRoad * (opts.insurancePct / 100))
                    : Math.round(onRoad * (opts.insurancePctSubsequent / 100) * Math.max(0.4, 1 - (y-2)*0.05));
    const service = Math.round(exShowroom * (opts.servicePct / 100) * 0.6 * (1 + (y-1)*0.03)); // EVs generally service less
    const charging = Math.round(kmPerYear * chargePerKm);
    const depreciation = Math.round(value * depRatePerYear / 100);
    const total = insurance + service + charging + depreciation;
    yearly.push({year: y, insurance, service, charging, depreciation, total});
    value = value - depreciation;
  }

  const totals = yearly.reduce((acc, y) => {
    acc.insurance += y.insurance; acc.service += y.service; acc.charging += y.charging;
    acc.depreciation += y.depreciation; acc.total += y.total;
    return acc;
  }, {insurance:0, service:0, charging:0, depreciation:0, total:0});

  return {
    kind:'result',
    bike: {brand: row.brand, name: row.name, category: row.category, variant: row.variant},
    exShowroom,
    onRoad,
    range,
    years,
    yearly,
    totals,
    kmPerYear,
    assumptions: [
      'On-road price estimated at ' + (opts.onRoadMarkupPct || 13) + '% over ex-showroom; actual on-road varies by state, model and date.',
      'Charging cost assumes ₹' + opts.evChargeCost + ' per full charge and ' + kmPerYear + ' km/year at ' + range + ' km/charge (home charging indicative).',
      'Service cost estimated lower than a comparable petrol bike; actual depends on model and warranty terms.',
      'Depreciation is an indicative straight-line ' + depRatePerYear + '%/year; EV resale is volatile and battery health-dependent.',
      'Battery replacement not modelled; if a battery replacement is needed within the horizon it would add materially to cost.',
      'Does not include any purchase subsidy or incentive, which varies by state and time.',
    ],
    resaleAfterYears: Math.round(onRoad - totals.depreciation),
  };
}

/** Dispatches to the right TCO model by bike category. */
export function tco(row, opts){
  if (!row) return {kind:'unavailable', reason:'No bike selected.'};
  if (row.category === 'electric' || row.engine_cc === 0) return tcoElectric(row, opts);
  return tcoPetrol(row, opts);
}

/** Affordability reality check for a purchase.
 *  Returns a plain object with loan maths and a set of explicit
 *  "can you actually afford this" checks, each with a pass/fail
 *  and a reason. These are indicative guardrails, not financial
 *  advice. */
export function affordability(row, opts){
  opts = Object.assign({}, DEFAULTS, opts || {});
  const exShowroom = (row.price && row.price.value != null) ? row.price.value : null;
  if (exShowroom == null) {
    return {kind:'unavailable', reason:'No ex-showroom price published for this model on the pages read.'};
  }
  const onRoad = onRoadFromExShowroom(exShowroom, opts);
  const downPayment = Math.round(onRoad * (opts.loanDownPct / 100));
  const loanAmount = onRoad - downPayment;
  const months = (opts.loanMonths || 5) * 12;    const emi = emiCalc(loanAmount, opts.loanRate, months);
  const totalPaid = downPayment + emi * months;

  const checks = [
    {
      label:'Down payment',
      value: '₹' + downPayment.toLocaleString('en-IN'),
      pass: opts.availableCash != null && opts.availableCash >= downPayment,
      note: opts.availableCash != null
        ? (opts.availableCash >= downPayment ? 'You have enough cash for the indicative ' + opts.loanDownPct + '% down payment.' : 'You may need ₹' + (downPayment - (opts.availableCash||0)).toLocaleString('en-IN') + ' more for the indicative ' + opts.loanDownPct + '% down payment.')
        : 'Enter an available-cash amount to check the down payment.',
    },
    {
      label:'Monthly EMI (' + months + ' months @ ' + opts.loanRate + '%)',
      value: '₹' + emi.toLocaleString('en-IN'),
      pass: opts.monthlyIncome != null && emi <= opts.monthlyIncome * 0.3,
      note: opts.monthlyIncome != null
        ? (emi <= opts.monthlyIncome * 0.3 ? 'EMI is under 30% of your monthly income on this indicative plan.' : 'EMI exceeds 30% of your monthly income on this indicative plan — lenders may decline or you may be overstretched.')
        : 'Enter a monthly income to check EMI vs income.',
    },
    {
      label:'Total paid over loan term',
      value: '₹' + totalPaid.toLocaleString('en-IN'),
      pass: true,
      note: 'Includes ₹' + downPayment.toLocaleString('en-IN') + ' down payment + ' + months + ' × ₹' + emi.toLocaleString('en-IN') + ' EMI. Interest is indicative; actual depends on credit profile and lender.',
    },
    {
      label:'Year-1 running cost (fuel/charging + insurance + servicing)',
      value: null,
      pass: true,
      note: null, // filled by caller with the TCO year-1 total
    },
  ];

  return {
    kind:'result',
    bike: {brand: row.brand, name: row.name, category: row.category, variant: row.variant},
    exShowroom,
    onRoad,
    downPayment,
    loanAmount,
    emi,
    months,
    totalPaid,
    checks,
    assumptions: [
      'Loan maths on a reducing-balance basis at the indicative rate you supply; actual rate and approval depend on your credit profile and lender.',
      'Down payment is ' + opts.loanDownPct + '% of the indicative on-road price; many lenders require more for newer or more expensive bikes.',
      'Affordability is not just EMI — factor in fuel/charging, insurance, servicing, gear, and the lumpiness of repairs.',
    ],
  };
}

/** Year-1 running cost from a TCO result. */
export function year1RunningCost(tcoResult){
  if (!tcoResult || tcoResult.kind !== 'result' || !tcoResult.yearly.length) return null;
  const y = tcoResult.yearly[0];
  return (tcoResult.bike.category === 'electric' ? y.charging : y.fuel) + y.insurance + y.service;
}

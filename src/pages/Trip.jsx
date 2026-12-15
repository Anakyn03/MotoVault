import { useState } from 'react';
import { BIKE_ROWS, planTrip } from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import { formatINR } from '../utils/display.js';

export default function Trip() {
  const { garage, toast } = useApp();
  const bikes = garage.snapshot.bikes;

  const [start, setStart] = useState('Delhi');
  const [dest, setDest] = useState('Manali');
  const [bikeSel, setBikeSel] = useState('');
  const [plan, setPlan] = useState(null);
  const [checks, setChecks] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const idx = bikeSel === '' ? null : Number(bikeSel);
    const result = planTrip(start, dest, bikes, idx, BIKE_ROWS);
    setPlan(result);
    setChecks({});
    if (result.kind === 'result') toast('Route planned: ' + result.start + ' → ' + result.dest);
  };

  const toggleCheck = (item) => setChecks((prev) => ({ ...prev, [item]: !prev[item] }));

  return (
    <section id="page-trip" className="page active">
      <div className="container">
        <div className="section-label">Route Intelligence</div>
        <h1 className="display page-title">Trip Planner</h1>

        <div className="trip-layout">
          <form className="card trip-form-card form-stack" onSubmit={submit}>
            <label className="field">
              Start
              <input className="input" value={start} onChange={(e) => setStart(e.target.value)} id="tripStart" />
            </label>
            <label className="field">
              Destination
              <input className="input" value={dest} onChange={(e) => setDest(e.target.value)} id="tripEnd" />
            </label>
            <label className="field">
              Bike
              <select className="input" value={bikeSel} onChange={(e) => setBikeSel(e.target.value)} id="tripBike">
                <option value="">Catalogue default</option>
                {bikes.map((b, i) => (
                  <option key={b.id} value={i}>
                    {b.nick} — {(b.row || b.rowSnapshot || {}).name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-accent trip-submit">
              Plan Route
            </button>
          </form>

          <div>
            <div className="card map-card" aria-hidden="true">
              <svg viewBox="0 0 600 280" preserveAspectRatio="none">
                <defs>
                  <pattern id="tripGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M30 0H0V30" fill="none" stroke="rgba(255,255,255,0.05)" />
                  </pattern>
                </defs>
                <rect width="600" height="280" fill="url(#tripGrid)" />
                <path d="M60 220 Q 200 60 340 140 T 540 60" stroke="var(--accent)" strokeWidth="3" fill="none" strokeDasharray="6 6" />
                <circle cx="60" cy="220" r="7" fill="#3ECF8E" />
                <circle cx="540" cy="60" r="7" fill="var(--accent)" />
              </svg>
              <div className="map-caption mono">Map preview · route rendered on plan</div>
            </div>

            {!plan && (
              <div className="card empty-state">
                <h3>Plan a route</h3>
                <p>Enter a start city and a destination, then pick a bike.</p>
              </div>
            )}

            {plan && plan.kind === 'prompt' && (
              <div className="card empty-state">
                <h3>{plan.message}</h3>
              </div>
            )}

            {plan && plan.kind === 'result' && <TripResult plan={plan} checks={checks} onToggleCheck={toggleCheck} onSave={() => toast('Trip saved: ' + plan.start + ' → ' + plan.dest)} />}
          </div>
        </div>
      </div>
    </section>
  );
}

function TripResult({ plan, checks, onToggleCheck, onSave }) {
  const dist = plan.distance;
  const cold = plan.profile.climate === 'cold';
  const hours = (dist / (cold ? 38 : 55)).toFixed(1);
  const estimated = plan.distanceSource !== 'known route table';
  const fuelLabel = plan.fuelNeeded != null ? plan.fuelNeeded.toFixed(1) + ' ' + plan.fuelUnit : 'Not published';
  const costLabel = plan.cost && plan.cost.cost != null ? formatINR(plan.cost.cost) : '—';
  const electric = plan.fuelUnit.includes('charge');
  const bikeLabel = plan.bike
    ? (plan.bike.nick ? plan.bike.nick + ' — ' : '') + plan.bike.brand + ' ' + plan.bike.name
    : 'Catalogue default';

  return (
    <>
      <div className="trip-stats">
        <div className="card trip-stat">
          <div className="trip-stat-label">
            Distance {estimated && <span className="sample-tag">Estimate</span>}
          </div>
          <div className="mono trip-stat-value">{dist} km</div>
        </div>
        <div className="card trip-stat">
          <div className="trip-stat-label">{electric ? 'Charges needed' : 'Fuel needed'}</div>
          <div className="mono trip-stat-value">{fuelLabel}</div>
        </div>
        <div className="card trip-stat">
          <div className="trip-stat-label">
            {electric ? 'Charging cost' : 'Fuel cost'} {plan.cost && plan.cost.cost != null && <span className="sample-tag">Estimate</span>}
          </div>
          <div className="mono trip-stat-value">{costLabel}</div>
        </div>
        <div className="card trip-stat">
          <div className="trip-stat-label">Trip time (indicative)</div>
          <div className="mono trip-stat-value">{hours} hrs</div>
        </div>
        <div className="card trip-stat">
          <div className="trip-stat-label">Weather at {plan.dest}</div>
          <div className="mono trip-stat-value">{plan.profile.temp}</div>
        </div>
        <div className="card trip-stat">
          <div className="trip-stat-label">Road quality</div>
          <div className={'mono trip-stat-value ' + (plan.profile.road === 'Good' ? 'text-success' : 'text-warning')}>
            {plan.profile.road}
          </div>
        </div>
      </div>

      <p className="trip-bike-note">
        Bike: <b>{bikeLabel}</b>
        {plan.cost && plan.cost.basis ? ' · ' + plan.cost.basis : ''}
        {estimated ? ' · Distance is ' + plan.distanceSource + '.' : ' · Distance from the known route table.'}
        {plan.profile.estimated ? ' · Destination is not in the known city table; weather and terrain are placeholders.' : ''}
      </p>

      <div className="split-2">
        <div className="card panel-card">
          <h4>
            Along the Route — {plan.start} → {plan.dest} <span className="sample-tag">Indicative</span>
          </h4>
          <div className="kv-list muted">
            <div>⛽ {Math.max(2, Math.round(dist / 90))} petrol pumps identified</div>
            <div>🏨 {Math.max(1, Math.round(dist / 150))} hotels near {plan.dest}</div>
            <div>🔧 {Math.max(1, Math.round(dist / 250))} repair shop(s) on route</div>
            <div>
              ⛰️ Elevation gain: {plan.profile.elevation.toLocaleString('en-IN')} m · {plan.profile.terrain}
            </div>
          </div>
        </div>
        <div className="card panel-card">
          <h4>
            Packing Checklist{' '}
            {cold ? <span className="sample-tag">cold-weather route</span> : plan.profile.climate === 'coastal' ? <span className="sample-tag">coastal route</span> : null}
          </h4>
          <div className="kv-list muted">
            {plan.checklist.map((item) => (
              <label key={item} className="check-row">
                <input
                  type="checkbox"
                  checked={!!checks[item]}
                  onChange={() => onToggleCheck(item)}
                />
                {item}
              </label>
            ))}
          </div>
        </div>
      </div>

      <ul className="assumptions">
        {plan.assumptions.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>

      <button type="button" className="btn-accent trip-save" onClick={onSave}>
        Save Trip
      </button>
    </>
  );
}

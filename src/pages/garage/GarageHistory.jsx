import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { formatDate, formatINR } from '../../utils/display.js';

export default function GarageHistory() {
  const { garage, toast } = useApp();
  const { snapshot, logRide } = garage;
  const bikes = snapshot.bikes;

  const [bikeId, setBikeId] = useState('');
  const [distance, setDistance] = useState('');
  const [speed, setSpeed] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [note, setNote] = useState('');

  const rides = useMemo(
    () => [...snapshot.rides].sort((a, b) => new Date(b.loggedAt) - new Date(a.loggedAt)),
    [snapshot.rides]
  );

  const selectedBikeId = bikeId !== '' ? Number(bikeId) : bikes[0] ? bikes[0].id : null;

  const submit = (e) => {
    e.preventDefault();
    if (selectedBikeId == null) {
      toast('Add a bike before logging a ride');
      return;
    }
    const km = Number(distance);
    if (!km || km <= 0) {
      toast('Enter a distance greater than 0');
      return;
    }
    if (logRide(selectedBikeId, km, Number(speed) || 0, Number(fuelCost) || 0, note)) {
      toast('Ride logged');
      setDistance('');
      setSpeed('');
      setFuelCost('');
      setNote('');
    }
  };

  return (
    <>
      <form className="card inline-form inline-form-card" onSubmit={submit}>
        <label className="field">
          Bike
          <select
            className="input"
            value={selectedBikeId != null ? String(selectedBikeId) : ''}
            onChange={(e) => setBikeId(e.target.value)}
            disabled={bikes.length === 0}
          >
            {bikes.length === 0 && <option value="">No bikes</option>}
            {bikes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nick} — {(b.row || b.rowSnapshot || {}).name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Distance (km)
          <input
            className="input"
            type="number"
            min="1"
            step="1"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            placeholder="120"
          />
        </label>
        <label className="field">
          Avg speed (km/h)
          <input
            className="input"
            type="number"
            min="0"
            step="1"
            value={speed}
            onChange={(e) => setSpeed(e.target.value)}
            placeholder="45"
          />
        </label>
        <label className="field">
          Fuel cost (₹)
          <input
            className="input"
            type="number"
            min="0"
            step="1"
            value={fuelCost}
            onChange={(e) => setFuelCost(e.target.value)}
            placeholder="350"
          />
        </label>
        <label className="field grow">
          Route / note
          <input
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Delhi → Jaipur"
          />
        </label>
        <button type="submit" className="btn-accent btn-sm" disabled={bikes.length === 0}>
          Log Ride
        </button>
      </form>

      {rides.length === 0 ? (
        <div className="card empty-state">
          <h3>No rides logged yet</h3>
          <p>Use the form above to log your first ride.</p>
        </div>
      ) : (
        <div className="ride-list">
          {rides.map((ride) => (
            <article key={ride.id} className="card list-card">
              <div className="ride-icon" aria-hidden="true">
                🛣️
              </div>
              <div className="ride-body">
                <div className="ride-head">
                  <h4 className="ride-title">{ride.note || 'Ride'}</h4>
                  <span className="mono ride-meta">
                    {(ride.avgSpeedKmh || 0) + ' km/h avg'} · {(ride.distanceKm || 0).toLocaleString('en-IN') + ' km'} ·{' '}
                    {formatINR(ride.fuelCostINR)} fuel
                  </span>
                </div>
                <p className="ride-sub">
                  {ride.nick || 'Bike'} · {formatDate(ride.loggedAt)}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

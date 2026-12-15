import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { categoryColor } from '../../utils/display.js';
import BikeArt from '../../components/BikeArt.jsx';
import Modal from '../../components/Modal.jsx';

function GarageBikeCard({ bike, onRename, onFuel, onRemove, onTab }) {
  const row = bike.row || bike.rowSnapshot || {};
  const tint = categoryColor(row.category);
  const health = bike.health != null ? bike.health : 100;
  const fuel = bike.fuel != null ? bike.fuel : 0;
  const alert =
    fuel <= 20 ? 'Fuel low' : health <= 60 ? 'Needs attention' : null;
  const healthColor = health > 80 ? '#3ECF8E' : health > 60 ? '#FFC53D' : '#FF5A5A';
  const healthText = health <= 60 ? ' (needs attention)' : health <= 80 ? ' (fair)' : ' (good)';

  return (
    <article className="card garage-card">
      <div className="garage-art" style={{ '--tint': tint }}>
        <BikeArt color={tint} />
        {alert && <div className="garage-alert">⚠ {alert}</div>}
      </div>
      <div className="garage-body">
        <div className="garage-title-row">
          <div>
            <div className="garage-bike-name">
              {row.brand} {row.name}
            </div>
            <h3 className="garage-nick">
              &ldquo;{bike.nick}&rdquo;{' '}
              <button
                type="button"
                className="edit-btn"
                aria-label={'Rename ' + bike.nick}
                onClick={() => onRename(bike)}
              >
                ✎
              </button>
            </h3>
          </div>
          <div className="garage-odo">
            <div className="mono garage-odo-num">{(bike.odo || 0).toLocaleString('en-IN')} km</div>
            <div className="garage-odo-label">odometer</div>
          </div>
        </div>
        <div className="health-row">
          <div className="health-bar">
            <div className="health-fill" style={{ width: health + '%', background: healthColor }} />
          </div>
          <span className="mono health-pct" aria-hidden="true">
            {health}%
          </span>
        </div>
        <div className="health-note">
          Health Score — {health}%{healthText}
        </div>
        <div className="garage-meta">
          <div>
            ⛽ Fuel: <b>{fuel}%</b>
          </div>
          <div>
            🛠 Last service: <b>{bike.lastService || '—'}</b>
          </div>
          <div>
            📄 Insurance: <b>{bike.insurance || '—'}</b>
          </div>
          <div>
            🔖 Reg: <b>{bike.reg || '—'}</b>
          </div>
        </div>
        <div className="garage-actions">
          <button type="button" className="pill" onClick={() => onFuel(bike)}>
            Log Fuel
          </button>
          <button type="button" className="pill" onClick={() => onTab('history')}>
            Log Ride
          </button>
          <button type="button" className="pill" onClick={() => onTab('expenses')}>
            Add Expense
          </button>
          <button type="button" className="pill" onClick={() => onTab('maintenance')}>
            Maintenance
          </button>
          <button type="button" className="pill" onClick={() => onTab('history')}>
            Trip History
          </button>
          <button type="button" className="pill" onClick={() => onTab('dashboard')}>
            Analytics
          </button>
        </div>
        <button type="button" className="pill pill-danger garage-remove" onClick={() => onRemove(bike)}>
          Remove from Garage
        </button>
      </div>
    </article>
  );
}

export default function GarageOverview({ onAdd, onTab }) {
  const { garage, toast } = useApp();
  const { snapshot, renameBike, setFuel, removeBike, exportGarage, importGarage } = garage;
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [fuelTarget, setFuelTarget] = useState(null);
  const [fuelValue, setFuelValue] = useState('50');

  const bikes = snapshot.bikes;

  const submitRename = (e) => {
    e.preventDefault();
    if (!renameTarget) return;
    const bike = renameBike(renameTarget.id, renameValue);
    if (bike) toast('Renamed to ' + bike.nick);
    setRenameTarget(null);
  };

  const submitFuel = (e) => {
    e.preventDefault();
    if (!fuelTarget) return;
    const bike = setFuel(fuelTarget.id, fuelValue);
    if (bike) toast('Fuel logged: ' + bike.fuel + '%');
    setFuelTarget(null);
  };

  const handleRemove = (bike) => {
    if (!window.confirm('Remove "' + bike.nick + '" from your garage?')) return;
    if (removeBike(bike.id)) toast(bike.nick + ' removed from garage');
  };

  const handleExport = () => {
    const blob = new Blob([exportGarage()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'motovault-garage.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Garage exported as JSON');
  };

  const handleImport = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const ok = importGarage(text);
    toast(ok ? 'Garage imported' : 'Import failed — invalid garage JSON');
    e.target.value = '';
  };

  if (bikes.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-emoji" aria-hidden="true">
          🏍️
        </div>
        <h3>Your garage is empty</h3>
        <p>Add a bike you own to track its odometer, health score, and service history.</p>
        <button type="button" className="btn-accent" onClick={onAdd}>
          + Add your first bike
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="garage-toolbar">
        <span className="garage-hint">Garage data is saved in this browser (localStorage).</span>
        <div className="toolbar-actions">
          <button type="button" className="btn-ghost btn-sm" onClick={handleExport}>
            Export
          </button>
          <label className="btn-ghost btn-sm file-btn">
            Import
            <input type="file" accept="application/json,.json" onChange={handleImport} hidden />
          </label>
        </div>
      </div>

      <div className="garage-grid">
        {bikes.map((bike) => (
          <GarageBikeCard
            key={bike.id}
            bike={bike}
            onTab={onTab}
            onRemove={handleRemove}
            onRename={(target) => {
              setRenameTarget(target);
              setRenameValue(target.nick);
            }}
            onFuel={(target) => {
              setFuelTarget(target);
              setFuelValue(String(target.fuel != null ? target.fuel : 50));
            }}
          />
        ))}
      </div>

      {renameTarget && (
        <Modal title="Rename bike" onClose={() => setRenameTarget(null)}>
          <form className="form-stack" onSubmit={submitRename}>
            <label className="field">
              Nickname
              <input
                className="input"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                autoFocus
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn-ghost btn-sm" onClick={() => setRenameTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-accent btn-sm">
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}

      {fuelTarget && (
        <Modal title={'Log fuel for "' + fuelTarget.nick + '"'} onClose={() => setFuelTarget(null)}>
          <form className="form-stack" onSubmit={submitFuel}>
            <label className="field">
              Fuel level (0–100%)
              <input
                className="input"
                type="number"
                min="0"
                max="100"
                value={fuelValue}
                onChange={(e) => setFuelValue(e.target.value)}
                autoFocus
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn-ghost btn-sm" onClick={() => setFuelTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn-accent btn-sm">
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

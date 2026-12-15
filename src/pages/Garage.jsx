import { useMemo, useState } from 'react';
import { BIKE_ROWS, queryBikes, findById } from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import Modal from '../components/Modal.jsx';
import GarageOverview from './garage/GarageOverview.jsx';
import GarageDashboard from './garage/GarageDashboard.jsx';
import GarageMaintenance from './garage/GarageMaintenance.jsx';
import GarageExpenses from './garage/GarageExpenses.jsx';
import GarageHistory from './garage/GarageHistory.jsx';

const TABS = [
  ['overview', 'Overview'],
  ['dashboard', 'Dashboard'],
  ['maintenance', 'Maintenance'],
  ['expenses', 'Expenses'],
  ['history', 'Ride History'],
];

export default function Garage() {
  const { garage, toast } = useApp();
  const [tab, setTab] = useState('overview');
  const [addOpen, setAddOpen] = useState(false);
  const [newBikeId, setNewBikeId] = useState('');
  const [newNick, setNewNick] = useState('');

  const catalogue = useMemo(
    () =>
      [...queryBikes(BIKE_ROWS, {})].sort((a, b) =>
        (a.brand + ' ' + a.name).localeCompare(b.brand + ' ' + b.name)
      ),
    []
  );

  const openAdd = () => {
    setNewBikeId(String(catalogue[0] ? catalogue[0].id : ''));
    setNewNick('');
    setAddOpen(true);
  };

  const closeAdd = () => setAddOpen(false);

  const submitAdd = (e) => {
    e.preventDefault();
    const row = findById(BIKE_ROWS, Number(newBikeId));
    if (!row) return;
    const bike = garage.addBike(row.id, newNick.trim() || row.name);
    if (bike) {
      toast(bike.nick + ' added to your garage');
      setAddOpen(false);
    }
  };

  return (
    <section id="page-garage" className="page active">
      <div className="container">
        <div className="garage-head">
          <div>
            <div className="section-label">Personal Dashboard</div>
            <h1 className="display page-title">My Garage</h1>
          </div>
          <button type="button" className="btn-accent garage-add-btn" onClick={openAdd}>
            + Add Bike
          </button>
        </div>

        <div className="hub-tabs" role="tablist" aria-label="Garage sections">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={'hub-tab' + (tab === id ? ' active' : '')}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div role="tabpanel">
          {tab === 'overview' && <GarageOverview onAdd={openAdd} onTab={setTab} />}
          {tab === 'dashboard' && <GarageDashboard onTab={setTab} />}
          {tab === 'maintenance' && <GarageMaintenance />}
          {tab === 'expenses' && <GarageExpenses />}
          {tab === 'history' && <GarageHistory />}
        </div>
      </div>

      {addOpen && (
        <Modal title="Add a bike" onClose={closeAdd}>
          <form className="form-stack" onSubmit={submitAdd}>
            <label className="field">
              Bike
              <select className="input" value={newBikeId} onChange={(e) => setNewBikeId(e.target.value)}>
                {catalogue.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.brand} {row.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Nickname (optional)
              <input
                className="input"
                value={newNick}
                onChange={(e) => setNewNick(e.target.value)}
                placeholder="e.g. Storm"
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn-ghost btn-sm" onClick={closeAdd}>
                Cancel
              </button>
              <button type="submit" className="btn-accent btn-sm">
                Add Bike
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}

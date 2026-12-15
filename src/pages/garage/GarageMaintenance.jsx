import { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { formatDate } from '../../utils/display.js';

function toneFor(status) {
  if (status === 'Completed') return 'ok';
  if (status === 'Overdue') return 'bad';
  if (status === 'Due soon' || status === 'Scheduled') return 'warn';
  return 'muted';
}

export default function GarageMaintenance() {
  const { garage, toast } = useApp();
  const { snapshot, completeService, addService } = garage;
  const [title, setTitle] = useState('');
  const [bikeId, setBikeId] = useState('');

  const services = snapshot.services;

  const submitAdd = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      toast('Enter a service title');
      return;
    }
    const id = bikeId === '' ? null : Number(bikeId);
    if (addService(id, clean)) {
      toast('Service entry added: ' + clean);
      setTitle('');
    }
  };

  const handleDone = (entry) => {
    if (completeService(entry.id)) toast(entry.title + ' marked done');
  };

  return (
    <>
      <form className="inline-form" onSubmit={submitAdd}>
        <label className="field grow">
          New service entry
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Coolant top-up"
          />
        </label>
        <label className="field">
          Bike
          <select className="input" value={bikeId} onChange={(e) => setBikeId(e.target.value)}>
            <option value="">No specific bike</option>
            {snapshot.bikes.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nick}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-accent btn-sm">
          Add entry
        </button>
      </form>

      {services.length === 0 ? (
        <div className="card empty-state">
          <h3>No service entries yet</h3>
          <p>Add the first service item above.</p>
        </div>
      ) : (
        <div className="timeline">
          <div className="timeline-line" aria-hidden="true" />
          {services.map((entry) => {
            const tone = toneFor(entry.status);
            const when =
              entry.status === 'Completed' && entry.doneAt
                ? 'Completed ' + formatDate(entry.doneAt)
                : entry.dueAt
                  ? 'Due ' + formatDate(entry.dueAt)
                  : entry.note || 'No date set';
            return (
              <div key={entry.id} className="timeline-item">
                <span className={'timeline-dot tone-' + tone} aria-hidden="true" />
                <div className="card timeline-card">
                  <div>
                    <div className="timeline-title">
                      {entry.title}
                      {entry.nick ? ' · ' + entry.nick : ''}
                    </div>
                    <div className="timeline-when">{when}</div>
                  </div>
                  <div className="timeline-actions">
                    <span className={'status-pill-sm tone-' + tone}>{entry.status}</span>
                    {entry.status !== 'Completed' && (
                      <button type="button" className="pill" onClick={() => handleDone(entry)}>
                        Mark Done
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

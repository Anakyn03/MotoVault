import { useMemo } from 'react';
import { summary, attentionList } from '../../../js/lib/index.js';
import { useApp } from '../../context/AppContext.jsx';
import { formatINR, formatDate, monthLabel } from '../../utils/display.js';
import { baseChartOptions, legendBottomOptions } from '../../utils/charts.js';
import ChartCanvas from '../../components/ChartCanvas.jsx';

function Ring({ value, color, label }) {
  const circumference = 188;
  const offset = circumference * (1 - value / 100);
  return (
    <div className="ring-item">
      <svg width="70" height="70" viewBox="0 0 70 70" aria-hidden="true">
        <circle cx="35" cy="35" r="30" fill="none" stroke="#232427" strokeWidth="7" />
        <circle
          className="progress-ring"
          cx="35"
          cy="35"
          r="30"
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 35 35)"
        />
      </svg>
      <div className="ring-label">
        {label} {value}%
      </div>
    </div>
  );
}

export default function GarageDashboard({ onTab }) {
  const { garage } = useApp();
  const { snapshot } = garage;

  const stats = useMemo(() => summary(snapshot), [snapshot]);
  const attention = useMemo(() => attentionList(snapshot), [snapshot]);

  const rideChart = useMemo(() => {
    const rides = [...snapshot.rides].sort((a, b) => new Date(a.loggedAt) - new Date(b.loggedAt));
    if (!rides.length) return null;
    const byMonth = new Map();
    rides.forEach((ride) => {
      const key = monthLabel(ride.loggedAt);
      byMonth.set(key, (byMonth.get(key) || 0) + (ride.distanceKm || 0));
    });
    return {
      labels: [...byMonth.keys()],
      datasets: [
        {
          label: 'Km ridden',
          data: [...byMonth.values()],
          borderColor: '#FF6A00',
          backgroundColor: 'rgba(255,106,0,0.15)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
        },
      ],
    };
  }, [snapshot.rides]);

  const expenseChart = useMemo(() => {
    if (!snapshot.expenses.length) return null;
    const byCategory = new Map();
    snapshot.expenses.forEach((exp) => {
      const key = exp.category || 'General';
      byCategory.set(key, (byCategory.get(key) || 0) + (exp.amountINR || 0));
    });
    const palette = ['#FF6A00', '#00E5FF', '#3ECF8E', '#FFC53D', '#FF5A5A', '#ADB0B8', '#7E818A'];
    return {
      labels: [...byCategory.keys()],
      datasets: [
        {
          data: [...byCategory.values()],
          backgroundColor: [...byCategory.keys()].map((_, i) => palette[i % palette.length]),
          borderWidth: 0,
        },
      ],
    };
  }, [snapshot.expenses]);

  const pendingServices = snapshot.services.filter((s) => s.status !== 'Completed');

  return (
    <>
      <div className="stat-cards">
        <div className="card stat-card">
          <div className="stat-card-label">Total distance logged</div>
          <div className="mono display stat-card-value">{stats.totalKm.toLocaleString('en-IN')} km</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Rides logged</div>
          <div className="mono display stat-card-value">{stats.rideCount}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Total spent</div>
          <div className="mono display stat-card-value">{formatINR(stats.totalSpent)}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-label">Bikes owned</div>
          <div className="mono display stat-card-value">{stats.bikeCount}</div>
        </div>
      </div>

      {attention.length > 0 && (
        <div className="card attention-banner">
          <span aria-hidden="true">⚠</span> Needs attention this week:{' '}
          <b>{attention.map((b) => b.nick + ' (' + (b.fuel <= 20 ? 'fuel ' + b.fuel + '%' : 'health ' + b.health + '%') + ')').join(', ')}</b>
        </div>
      )}

      <div className="split-2 split-2-wide">
        <div className="card panel-card">
          <h4>Ride distance by month</h4>
          {rideChart ? (
            <div className="chart-box">
              <ChartCanvas type="line" data={rideChart} options={baseChartOptions} ariaLabel="Line chart of ride distance by month" />
            </div>
          ) : (
            <p className="note">
              No rides logged yet.{' '}
              <button type="button" className="link-accent" onClick={() => onTab('history')}>
                Log a ride
              </button>
            </p>
          )}
        </div>
        <div className="card panel-card">
          <h4>Expense split</h4>
          {expenseChart ? (
            <div className="chart-box">
              <ChartCanvas type="doughnut" data={expenseChart} options={legendBottomOptions} ariaLabel="Doughnut chart of expenses by category" />
            </div>
          ) : (
            <p className="note">
              No expenses yet.{' '}
              <button type="button" className="link-accent" onClick={() => onTab('expenses')}>
                Add an expense
              </button>
            </p>
          )}
        </div>
      </div>

      <div className="garage-three">
        <div className="card panel-card">
          <h4>Sensor status <span className="sample-tag">Sample values</span></h4>
          <div className="progress-ring-row">
            <Ring value={84} color="#3ECF8E" label="Front tyre" />
            <Ring value={60} color="#FFC53D" label="Rear tyre" />
            <Ring value={92} color="#00E5FF" label="Battery" />
          </div>
        </div>
        <div className="card panel-card">
          <h4>Upcoming service</h4>
          {pendingServices.length ? (
            <div className="kv-list">
              {pendingServices.slice(0, 4).map((s) => (
                <div key={s.id} className="kv-row">
                  <span>{s.title}</span>
                  <span className="mono muted">{s.dueAt ? formatDate(s.dueAt) : s.note || s.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="note">No service scheduled. Add entries in the Maintenance tab.</p>
          )}
        </div>
        <div className="card panel-card">
          <h4>Notifications</h4>
          <div className="kv-list muted">
            {stats.bikeCount === 0 && <div>No bikes in the garage yet.</div>}
            {attention.map((b) => (
              <div key={b.id}>
                🔧 {b.nick} may need attention — check fuel and health.
              </div>
            ))}
            {stats.rideCount > 0 && <div>🛣️ {stats.rideCount} rides logged, {stats.totalKm.toLocaleString('en-IN')} km total.</div>}
            {stats.expenseCount > 0 && <div>💸 {stats.expenseCount} expenses recorded.</div>}
            {stats.bikeCount > 0 && attention.length === 0 && <div>✅ All bikes look healthy this week.</div>}
          </div>
        </div>
      </div>
    </>
  );
}

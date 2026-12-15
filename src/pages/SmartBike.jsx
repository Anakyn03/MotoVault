import { useApp } from '../context/AppContext.jsx';
import useTelemetry from '../hooks/useTelemetry.js';

function Gauge({ label, value, max, unit, color }) {
  const pct = Math.min(value / max, 1);
  const angle = -120 + pct * 240;
  const dash = pct * 220;

  return (
    <div className="card gauge-card">
      <svg width="120" height="90" viewBox="0 0 120 90" aria-hidden="true">
        <path d="M15 80 A50 50 0 1 1 105 80" fill="none" stroke="#232427" strokeWidth="8" strokeLinecap="round" />
        <path d="M15 80 A50 50 0 1 1 105 80" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={dash + ' 220'} />
        <line
          className="gauge-needle"
          x1="60"
          y1="80"
          x2="60"
          y2="35"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          transform={'rotate(' + angle + ' 60 80)'}
        />
        <circle cx="60" cy="80" r="5" fill={color} />
      </svg>
      <div className="mono gauge-value">
        {value}
        <span className="gauge-unit"> {unit}</span>
      </div>
      <div className="gauge-label">{label}</div>
    </div>
  );
}

export default function SmartBike() {
  const { toast } = useApp();
  const t = useTelemetry();
  const tempColor = t.temp > 100 ? '#FF5A5A' : '#3ECF8E';

  return (
    <section id="page-smart" className="page active">
      <div className="container">
        <div className="smart-head">
          <div>
            <div className="section-label">IoT Console</div>
            <h1 className="display page-title">Smart Bike</h1>
          </div>
          <div className="glass status-pill">
            <span className="badge-dot status-dot" />
            <span className="mono">Demo · simulated telemetry</span>
          </div>
        </div>
        <p className="page-lead">
          Simulated gauges only. This page shows what the telemetry console will look like once a real
          device is connected.
        </p>

        <div className="gauge-grid">
          <Gauge label="Engine RPM" value={t.rpm} max={9000} unit="rpm" color="#FF6A00" />
          <Gauge label="Speed" value={t.speed} max={180} unit="km/h" color="#00E5FF" />
          <Gauge label="Engine Temp" value={t.temp} max={120} unit="°C" color={tempColor} />
          <Gauge label="Fuel Level" value={t.fuel} max={100} unit="%" color="#FFC53D" />
        </div>

        <div className="telemetry-grid">
          <div className="card telemetry-tile">
            <div className="spec-tile-label">Battery Voltage</div>
            <div className="mono telemetry-value">{t.battery} V</div>
          </div>
          <div className="card telemetry-tile">
            <div className="spec-tile-label">Tyre Pressure F/R</div>
            <div className="mono telemetry-value">
              {t.tyreF} / {t.tyreR} psi
            </div>
          </div>
          <div className="card telemetry-tile">
            <div className="spec-tile-label">Lean Angle</div>
            <div className="mono telemetry-value">{t.lean}°</div>
          </div>
          <div className="card telemetry-tile">
            <div className="spec-tile-label">Engine Health</div>
            <div className="mono telemetry-value text-success">Good</div>
          </div>
        </div>

        <div className="split-2 telemetry-panels">
          <div className="card panel-card">
            <h4>GPS Position</h4>
            <div className="gps-box">
              <span className="badge-dot gps-dot" />
              <span className="mono gps-coords">28.6139° N, 77.2090° E</span>
            </div>
          </div>
          <div className="card panel-card">
            <h4>Diagnostics &amp; Alerts</h4>
            <div className="kv-list">
              <div className="diag-row diag-ok">✓ No fault codes detected</div>
              <div className="diag-row diag-info">ⓘ Next diagnostic scan in 3 days</div>
              <div className="diag-row diag-warn">⚠ Rear tyre pressure trending low</div>
            </div>
          </div>
        </div>

        <div className="card panel-card telemetry-needs">
          <h4>What real telemetry needs</h4>
          <ul className="assumptions">
            <li>An onboard telemetry unit (CAN/OBD adapter or a manufacturer API) that reads RPM, speed, temperature, and fuel.</li>
            <li>A backend that receives and stores time-series readings.</li>
            <li>A GPS or SIM module for position and connectivity.</li>
            <li>User accounts that bind a device to a rider.</li>
          </ul>
          <button type="button" className="btn-ghost btn-sm" onClick={() => toast('Telemetry is simulated in this demo')}>
            Why is this simulated?
          </button>
        </div>
      </div>
    </section>
  );
}

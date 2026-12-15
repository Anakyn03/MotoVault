import { useMemo } from 'react';
import {
  BIKE_ROWS,
  findById,
  compareSpecs,
  winnerSummary,
  fmtPrice,
  powerLabel,
  torqueLabel,
  weightLabel,
  seatLabel,
  featureLabel,
} from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import { categoryColor, powerValue, mileageValue } from '../utils/display.js';
import BikeArt from '../components/BikeArt.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { barWithLegendOptions, radarOptions } from '../utils/charts.js';

const SERIES_COLORS = ['#FF6A00', '#00E5FF', '#3ECF8E', '#FFC53D'];

function specText(spec, row) {
  switch (spec.label) {
    case 'Price (ex-showroom)':
      return row.price && row.price.value != null ? fmtPrice(row.price) : '—';
    case 'Mileage / range':
      if (row.category === 'electric') return row.range_km != null ? row.range_km + ' km/charge' : '—';
      return row.mileage_claimed != null ? row.mileage_claimed + ' km/l' : '—';
    case 'Power':
      return powerLabel(row);
    case 'Torque':
      return torqueLabel(row);
    case 'Kerb weight':
      return weightLabel(row);
    case 'Seat height':
      return seatLabel(row);
    default:
      return spec.fmt ? spec.fmt(spec.key(row)) : '—';
  }
}

export default function Compare() {
  const { compareIds, toggleCompare, navigate, toast } = useApp();

  const rows = useMemo(
    () => compareIds.map((id) => findById(BIKE_ROWS, id)).filter(Boolean),
    [compareIds]
  );
  const specData = useMemo(() => (rows.length >= 2 ? compareSpecs(rows) : null), [rows]);
  const winner = useMemo(() => (rows.length >= 2 ? winnerSummary(rows) : null), [rows]);

  const barData = useMemo(() => ({
    labels: rows.map((r) => r.name),
    datasets: [
      {
        label: 'Power (bhp / PS / kW)',
        data: rows.map(powerValue),
        backgroundColor: '#FF6A00',
        borderRadius: 6,
      },
      {
        label: 'Mileage / range',
        data: rows.map(mileageValue),
        backgroundColor: '#00E5FF',
        borderRadius: 6,
      },
    ],
  }), [rows]);

  const radarData = useMemo(() => {
    const maxOf = (vals) => {
      const nums = vals.filter((v) => v != null);
      return nums.length ? Math.max(...nums) : 1;
    };
    const norm = (value, max, invert) => {
      if (value == null || !max) return 0;
      const pct = (value / max) * 100;
      return Math.round(invert ? Math.max(0, 100 - pct) : pct);
    };
    const maxPower = maxOf(rows.map(powerValue));
    const maxMileage = maxOf(rows.map(mileageValue));
    const maxTorque = maxOf(rows.map((r) => r.torque_nm));
    const maxWeight = maxOf(rows.map((r) => r.kerb_kg));
    const maxSeat = maxOf(rows.map((r) => r.seat_mm));

    return {
      labels: ['Power', 'Mileage / range', 'Torque', 'Lighter weight', 'Lower seat'],
      datasets: rows.map((row, i) => ({
        label: row.name,
        data: [
          norm(powerValue(row), maxPower),
          norm(mileageValue(row), maxMileage),
          norm(row.torque_nm, maxTorque),
          norm(row.kerb_kg, maxWeight, true),
          norm(row.seat_mm, maxSeat, true),
        ],
        borderColor: SERIES_COLORS[i % SERIES_COLORS.length],
        backgroundColor: SERIES_COLORS[i % SERIES_COLORS.length] + '22',
        pointBackgroundColor: SERIES_COLORS[i % SERIES_COLORS.length],
      })),
    };
  }, [rows]);

  const pickBike = () => {
    navigate('explore');
    toast('Tap "+ Compare" on any bike');
  };

  return (
    <section id="page-compare" className="page active">
      <div className="container">
        <div className="section-label">Side by side</div>
        <h1 className="display page-title">Compare Motorcycles</h1>
        <p className="page-lead">Pick 2–4 bikes. We&apos;ll highlight who wins each spec.</p>

        <div className="compare-slots">
          {[0, 1, 2, 3].map((i) => {
            const row = compareIds[i] ? findById(BIKE_ROWS, compareIds[i]) : null;
            if (!row) {
              return (
                <button key={'slot-' + i} type="button" className="compare-slot-empty" onClick={pickBike}>
                  <span className="compare-plus">+</span>
                  <span className="compare-add">Add bike</span>
                </button>
              );
            }
            const tint = categoryColor(row.category);
            return (
              <div key={row.id} className="card compare-slot">
                <button
                  type="button"
                  className="compare-slot-remove"
                  aria-label={'Remove ' + row.name + ' from compare'}
                  onClick={() => toggleCompare(row.id)}
                >
                  ×
                </button>
                <div className="compare-slot-art">
                  <BikeArt color={tint} strokeWidth={5} />
                </div>
                <div className="compare-slot-name">{row.name}</div>
                <div className="mono compare-slot-price">
                  {row.price && row.price.value != null ? fmtPrice(row.price) : 'Price not published'}
                </div>
              </div>
            );
          })}
        </div>

        {rows.length < 2 ? (
          <div className="card empty-state">
            <h3>Add at least 2 bikes to see the comparison.</h3>
            <button type="button" className="btn-accent" onClick={pickBike}>
              Browse bikes
            </button>
          </div>
        ) : (
          <>
            <div className="card table-card">
              <table className="data-table compare-table">
                <thead>
                  <tr>
                    <th />
                    {rows.map((row) => (
                      <th key={row.id}>{row.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {specData.numeric.map((spec) => (
                    <tr key={spec.label}>
                      <td className="row-label">{spec.label}</td>
                      {rows.map((row, i) => {
                        const leader = spec.leaders.has(i);
                        return (
                          <td key={row.id} className={'num' + (leader ? ' leader' : '')}>
                            {specText(spec, row)}
                            {leader ? ' ★' : ''}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {specData.bools.map((spec) => (
                    <tr key={spec.label}>
                      <td className="row-label">{spec.label}</td>
                      {rows.map((row) => (
                        <td key={row.id} className={row[spec.key] === true ? 'bool-yes' : 'bool-no'}>
                          {featureLabel(row, spec.key)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="charts-2">
              <div className="card chart-card">
                <h4>Power vs Mileage / range</h4>
                <div className="chart-box">
                  <ChartCanvas type="bar" data={barData} options={barWithLegendOptions} ariaLabel="Bar chart comparing power and mileage" />
                </div>
              </div>
              <div className="card chart-card">
                <h4>Radar Overview (normalized across these bikes)</h4>
                <div className="chart-box">
                  <ChartCanvas type="radar" data={radarData} options={radarOptions} ariaLabel="Radar chart comparing the selected bikes" />
                </div>
              </div>
            </div>

            {winner && (
              <div className="card winner-card">
                <div className="section-label">Winner Summary</div>
                <div className="display winner-title">
                  {winner.tie
                    ? 'Tie between ' + winner.winners.map((w) => w.row.name).join(' and ')
                    : winner.winners[0].row.name + ' leads on the most factors'}
                </div>
                <div className="factor-list">
                  {winner.perFactor.map((f) => (
                    <span key={f.label}>
                      {f.label}: <b>{f.winner.name}</b>
                    </span>
                  ))}
                </div>
                <p className="winner-note">{winner.note}</p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  BIKE_ROWS,
  queryBikes,
  findById,
  fmtPrice,
  priceLine,
  powerLabel,
  engineLabel,
  torqueLabel,
  mileageLabel,
  weightLabel,
  seatLabel,
  featureLabel,
  tco,
} from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import { categoryColor, categoryName, formatINR } from '../utils/display.js';
import BikeArt from '../components/BikeArt.jsx';

const TABS = [
  ['overview', 'Overview'],
  ['engine', 'Engine'],
  ['dimensions', 'Dimensions'],
  ['performance', 'Performance'],
  ['electronics', 'Electronics'],
  ['comfort', 'Comfort'],
  ['service', 'Service'],
  ['issues', 'Issues'],
  ['cost', 'Cost'],
  ['accessories', 'Accessories'],
  ['reviews', 'Reviews'],
];

function SpecRow({ label, value }) {
  return (
    <div className="spec-row">
      <span className="label">{label}</span>
      <span className="value mono">{value}</span>
    </div>
  );
}

function SpecList({ rows }) {
  return (
    <div className="spec-list">
      {rows.map(([label, value]) => (
        <SpecRow key={label} label={label} value={value} />
      ))}
    </div>
  );
}

const tankText = (row) => (row.tank_l != null ? row.tank_l + ' L' : 'Not published');

export default function Details() {
  const { param, navigate, compareIds, toggleCompare, toast, garage, addBike } = useApp();
  const row = useMemo(() => {
    const found = findById(BIKE_ROWS, Number(param));
    return found || queryBikes(BIKE_ROWS, {})[0];
  }, [param]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    setTab('overview');
  }, [row.id]);

  const owned = garage.snapshot.bikes.some((b) => b.catalogueId === row.id);
  const inCompare = compareIds.includes(row.id);
  const tint = categoryColor(row.category);
  const tcoResult = useMemo(() => tco(row, { years: 5 }), [row]);

  const handleAdd = () => {
    if (owned) return;
    const bike = addBike(row.id, row.name);
    toast(bike ? row.name + ' added to your garage' : 'Could not add this bike');
  };

  const renderTab = () => {
    switch (tab) {
      case 'overview':
        return (
          <>
            <p className="prose">
              The {row.brand} {row.name}
              {row.variant ? ' (' + row.variant + ')' : ''} is listed in the{' '}
              {categoryName(row.category).toLowerCase()} category with {engineLabel(row)},{' '}
              {powerLabel(row)} and {torqueLabel(row)}. Values come from the manufacturer pages
              linked below. Fields the manufacturer did not publish are shown as &quot;not
              published&quot;.
            </p>
            <SpecList
              rows={[
                ['Category', categoryName(row.category)],
                ['Variant', row.variant || 'Not published'],
                ['Seat height', seatLabel(row)],
                ['Fuel tank', tankText(row)],
                ['ABS', featureLabel(row, 'abs')],
                ['Traction control', featureLabel(row, 'traction_control')],
                ['Quick shifter', featureLabel(row, 'quick_shifter')],
                ['Bluetooth', featureLabel(row, 'bluetooth')],
              ]}
            />
          </>
        );
      case 'engine':
        return (
          <SpecList
            rows={[
              ['Displacement', engineLabel(row)],
              ['Power', powerLabel(row)],
              ['Power rpm', row.power_rpm != null ? row.power_rpm + ' rpm' : 'Not published'],
              ['Torque', torqueLabel(row)],
              ['Torque rpm', row.torque_rpm != null ? row.torque_rpm + ' rpm' : 'Not published'],
              ['Power basis', row.power_basis || (row.power_bhp != null ? 'Published as bhp' : 'Not published')],
            ]}
          />
        );
      case 'dimensions':
        return (
          <SpecList
            rows={[
              ['Kerb weight', weightLabel(row)],
              ['Seat height', seatLabel(row)],
              ['Fuel tank capacity', tankText(row)],
              ['Ground clearance', 'Not published'],
              ['Wheelbase', 'Not published'],
            ]}
          />
        );
      case 'performance':
        return (
          <>
            <div className="spec-grid">
              <div className="card spec-tile">
                <div className="spec-tile-label">Power</div>
                <div className="spec-tile-value mono">{powerLabel(row)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Torque</div>
                <div className="spec-tile-value mono">{torqueLabel(row)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Mileage / range</div>
                <div className="spec-tile-value mono">{mileageLabel(row)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Top speed / 0–100</div>
                <div className="spec-tile-value mono">Not published</div>
              </div>
            </div>
            <p className="note">
              The dataset holds single published figures only. It has no power or torque curve
              series, so this page does not draw curves.
            </p>
          </>
        );
      case 'electronics':
        return (
          <SpecList
            rows={[
              ['ABS', featureLabel(row, 'abs')],
              ['Traction control', featureLabel(row, 'traction_control')],
              ['Quick shifter', featureLabel(row, 'quick_shifter')],
              ['Bluetooth connectivity', featureLabel(row, 'bluetooth')],
              ['Ride modes', 'Not published'],
            ]}
          />
        );
      case 'comfort':
        return (
          <>
            <SpecList
              rows={[
                ['Seat height', seatLabel(row)],
                ['Fuel tank', tankText(row)],
                ['Windscreen', 'Not published'],
              ]}
            />
            <p className="note">Rider comfort notes are not collected for this dataset yet.</p>
          </>
        );
      case 'service':
        return (
          <>
            <p className="prose">
              Recommended service interval: every 6,000 km or 6 months. First free service at 500 km.
              Extended warranty available up to 5 years / 70,000 km. Roadside assistance included
              for the first year.
            </p>
            <p className="note">General guidance only — not model-specific. Check the owner&apos;s manual and your dealer.</p>
          </>
        );
      case 'issues':
        return (
          <div className="empty-state card">
            <h3>No owner-reported issue data yet</h3>
            <p>This dataset does not collect issue reports. Nothing is shown rather than invented.</p>
          </div>
        );
      case 'cost': {
        if (tcoResult.kind !== 'result') {
          return <p className="note">{tcoResult.reason}</p>;
        }
        const isElectric = row.category === 'electric';
        return (
          <>
            <div className="spec-grid">
              <div className="card spec-tile">
                <div className="spec-tile-label">Ex-showroom (observed)</div>
                <div className="spec-tile-value mono">{formatINR(tcoResult.exShowroom)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Estimated on-road</div>
                <div className="spec-tile-value mono">{formatINR(tcoResult.onRoad)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">{tcoResult.years}-year running cost</div>
                <div className="spec-tile-value mono">{formatINR(tcoResult.totals.total)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Estimated resale after {tcoResult.years} years</div>
                <div className="spec-tile-value mono">{formatINR(tcoResult.resaleAfterYears)}</div>
              </div>
            </div>
            <div className="card table-card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Insurance</th>
                    <th>Service</th>
                    <th>{isElectric ? 'Charging' : 'Fuel'}</th>
                    <th>Depreciation</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {tcoResult.yearly.map((y) => (
                    <tr key={y.year}>
                      <td>{y.year}</td>
                      <td className="num">{formatINR(y.insurance)}</td>
                      <td className="num">{formatINR(y.service)}</td>
                      <td className="num">{formatINR(isElectric ? y.charging : y.fuel)}</td>
                      <td className="num">{formatINR(y.depreciation)}</td>
                      <td className="num">{formatINR(y.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h4 className="panel-subtitle">Assumptions</h4>
            <ul className="assumptions">
              {tcoResult.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </>
        );
      }
      case 'accessories':
        return (
          <>
            <div className="accessory-grid">
              {['Saddle bags', 'Crash guards', 'Touring windscreen', 'Alloy skid plate', 'Phone mount', 'Auxiliary lights'].map((item) => (
                <div key={item} className="card accessory-card">
                  {item}
                </div>
              ))}
            </div>
            <p className="note">Common add-ons — not model-specific.</p>
          </>
        );
      case 'reviews':
        return (
          <div className="empty-state card">
            <h3>No owner reviews collected yet</h3>
            <p>The catalogue has no rating field, so this page does not show invented reviews.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section id="page-details" className="page active">
      <div className="container">
        <div className="crumb">
          <button type="button" onClick={() => navigate('explore')}>
            Explore Bikes
          </button>{' '}
          / <span>{row.name}</span>
        </div>

        <div className="details-top">
          <div>
            <div className="card details-art" style={{ '--tint': tint }}>
              <BikeArt color={tint} strokeWidth={3.5} />
            </div>
          </div>
          <div>
            <div className="details-brand">{row.brand}</div>
            <h1 className="display details-name">{row.name}</h1>
            {row.variant && <div className="details-variant">{row.variant}</div>}

            <div className="display mono details-price">
              {row.price && row.price.value != null ? fmtPrice(row.price) : 'Price not published'}
              {row.price && row.price.value != null && <span className="details-price-note"> ex-showroom</span>}
            </div>
            {row.price && row.price.value != null ? (
              <p className="price-meta">
                {priceLine(row.price)}
                {row.price.source_url && (
                  <>
                    {' '}
                    <a href={row.price.source_url} target="_blank" rel="noreferrer">
                      Open price source
                    </a>
                  </>
                )}
              </p>
            ) : (
              <p className="price-meta">
                {row.price_note ||
                  'Ex-showroom price not published for this model on the pages read.'}
              </p>
            )}

            <div className="spec-grid">
              <div className="card spec-tile">
                <div className="spec-tile-label">Mileage / range</div>
                <div className="spec-tile-value mono">{mileageLabel(row)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Engine</div>
                <div className="spec-tile-value mono">{engineLabel(row)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Power</div>
                <div className="spec-tile-value mono">{powerLabel(row)}</div>
              </div>
              <div className="card spec-tile">
                <div className="spec-tile-label">Weight</div>
                <div className="spec-tile-value mono">{weightLabel(row)}</div>
              </div>
            </div>

            <div className="details-actions">
              <button type="button" className="btn-accent" onClick={handleAdd} disabled={owned}>
                {owned ? 'In Garage' : 'Add to Garage'}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => toggleCompare(row.id)}
                aria-pressed={inCompare}
              >
                {inCompare ? '✓ In compare' : '+ Compare'}
              </button>
            </div>
          </div>
        </div>

        <div className="scrollx tabs-row" role="tablist" aria-label="Bike specification sections">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={'tab-btn' + (tab === id ? ' active' : '')}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="detail-panel" role="tabpanel">
          {renderTab()}
        </div>

        <div className="card provenance">
          <div className="provenance-title">Sources &amp; provenance</div>
          {(row.source_urls || []).map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              {url}
            </a>
          ))}
          {row.price_note && <p>{row.price_note}</p>}
          {row.source_status && <p>{row.source_status}</p>}
        </div>
      </div>
    </section>
  );
}

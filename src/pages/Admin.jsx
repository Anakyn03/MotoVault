import { useMemo, useState } from 'react';
import { BIKE_ROWS, fmtPrice, powerLabel } from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import { categoryName } from '../utils/display.js';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { baseChartOptions } from '../utils/charts.js';

const TABS = [
  ['bikes', 'Bikes'],
  ['users', 'Users'],
  ['brands', 'Brands'],
  ['reviews', 'Reviews'],
  ['community', 'Community'],
  ['service', 'Service DB'],
  ['analytics', 'Analytics'],
];

export default function Admin() {
  const {
    navigate,
    users,
    reviews,
    posts,
    serviceCenters,
    toggleUser,
    moderatePost,
    resolveReview,
    addServiceCenter,
    removeServiceCenter,
    toast,
  } = useApp();
  const [tab, setTab] = useState('bikes');
  const [centerName, setCenterName] = useState('');
  const [centerCity, setCenterCity] = useState('New Delhi');

  const brands = useMemo(() => {
    const counts = {};
    BIKE_ROWS.forEach((row) => {
      counts[row.brand] = (counts[row.brand] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  const categoryChart = useMemo(() => {
    const counts = {};
    BIKE_ROWS.forEach((row) => {
      const label = categoryName(row.category);
      counts[label] = (counts[label] || 0) + 1;
    });
    const labels = Object.keys(counts);
    return {
      labels,
      datasets: [
        {
          label: 'Bikes',
          data: labels.map((label) => counts[label]),
          backgroundColor: '#FF6A00',
          borderRadius: 6,
        },
      ],
    };
  }, []);

  const submitCenter = (e) => {
    e.preventDefault();
    const clean = centerName.trim();
    if (!clean) {
      toast('Enter a service center name');
      return;
    }
    addServiceCenter(clean, centerCity.trim() || 'New Delhi');
    setCenterName('');
  };

  return (
    <section id="page-admin" className="page active">
      <div className="container">
        <div className="crumb">
          <button type="button" onClick={() => navigate('home')}>
            Home
          </button>{' '}
          / <span>Admin</span>
        </div>
        <div className="garage-head">
          <div>
            <div className="section-label">Staff Only</div>
            <h1 className="display page-title">Admin Panel</h1>
          </div>
          <div className="glass status-pill">
            <span className="badge-dot status-dot" />
            <span className="mono">Signed in as Admin · Rohan Sharma</span>
          </div>
        </div>

        <div className="hub-tabs" role="tablist" aria-label="Admin sections">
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
          {tab === 'bikes' && (
            <>
              <div className="admin-toolbar">
                <div className="admin-note">
                  {BIKE_ROWS.length} bikes in the catalogue. The catalogue is read-only here — edit{' '}
                  <code>js/data/bikes.js</code> and commit to change it.
                </div>
              </div>
              <div className="card data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Brand</th>
                      <th>Model</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Power</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BIKE_ROWS.map((row) => {
                      const source = (row.price && row.price.source_url) || (row.source_urls && row.source_urls[0]);
                      return (
                        <tr key={row.id}>
                          <td>{row.brand}</td>
                          <td>
                            <b>{row.name}</b>
                          </td>
                          <td>{categoryName(row.category)}</td>
                          <td className="num">{row.price && row.price.value != null ? fmtPrice(row.price) : '—'}</td>
                          <td className="num">{powerLabel(row)}</td>
                          <td>
                            {source ? (
                              <a href={source} target="_blank" rel="noreferrer" className="link-accent">
                                Source
                              </a>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'users' && (
            <div className="card data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td className="num">{u.email}</td>
                      <td>{u.role}</td>
                      <td>{u.joined}</td>
                      <td>
                        <span className={'status-pill-sm ' + (u.status === 'active' ? 'status-ok' : 'status-bad')}>
                          {u.status}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="pill" onClick={() => toggleUser(u.id)}>
                          {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'brands' && (
            <div className="brand-grid">
              {brands.map(([brand, count]) => (
                <div key={brand} className="card brand-card">
                  <h4>{brand}</h4>
                  <div className="admin-note">
                    {count} model{count > 1 ? 's' : ''} listed
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="card data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Bike</th>
                    <th>Author</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {reviews.length === 0 && (
                    <tr>
                      <td colSpan={5}>No reviews in the queue.</td>
                    </tr>
                  )}
                  {reviews.map((r) => (
                    <tr key={r.id}>
                      <td>{r.bike}</td>
                      <td>{r.author}</td>
                      <td className="text-warning">{'★'.repeat(r.rating)}</td>
                      <td>
                        <span className={'status-pill-sm ' + (r.status === 'published' ? 'status-ok' : 'status-warn')}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        {r.status === 'pending' ? (
                          <div className="toolbar-actions">
                            <button type="button" className="pill" onClick={() => resolveReview(r.id, 'approved')}>
                              Approve
                            </button>
                            <button type="button" className="pill pill-danger" onClick={() => resolveReview(r.id, 'rejected')}>
                              Reject
                            </button>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'community' && (
            <div className="card data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {posts.map((p) => (
                    <tr key={p.id}>
                      <td>{p.title}</td>
                      <td>{p.author}</td>
                      <td>{p.cat}</td>
                      <td>
                        <span className={'status-pill-sm ' + (p.status === 'published' ? 'status-ok' : 'status-bad')}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        <div className="toolbar-actions">
                          <button type="button" className="pill" onClick={() => moderatePost(p.id, 'published')}>
                            Publish
                          </button>
                          <button type="button" className="pill pill-danger" onClick={() => moderatePost(p.id, 'removed')}>
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'service' && (
            <>
              <form className="inline-form" onSubmit={submitCenter}>
                <label className="field grow">
                  Service center name
                  <input
                    className="input"
                    value={centerName}
                    onChange={(e) => setCenterName(e.target.value)}
                    placeholder="e.g. City Motor Works"
                  />
                </label>
                <label className="field">
                  City
                  <input className="input" value={centerCity} onChange={(e) => setCenterCity(e.target.value)} />
                </label>
                <button type="submit" className="btn-accent btn-sm">
                  + Add Center
                </button>
              </form>
              <div className="card data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>City</th>
                      <th>Services</th>
                      <th>Partnered</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {serviceCenters.map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{s.city}</td>
                        <td>{s.services}</td>
                        <td>{s.partnered ? '✓' : '—'}</td>
                        <td>
                          <button type="button" className="pill pill-danger" onClick={() => removeServiceCenter(s.id)}>
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'analytics' && (
            <>
              <div className="stat-cards">
                <div className="card stat-card">
                  <div className="stat-card-label">Total bikes</div>
                  <div className="mono display stat-card-value">{BIKE_ROWS.length}</div>
                </div>
                <div className="card stat-card">
                  <div className="stat-card-label">Registered users</div>
                  <div className="mono display stat-card-value">{users.length}</div>
                </div>
                <div className="card stat-card">
                  <div className="stat-card-label">Community posts</div>
                  <div className="mono display stat-card-value">{posts.length}</div>
                </div>
                <div className="card stat-card">
                  <div className="stat-card-label">Service centers</div>
                  <div className="mono display stat-card-value">{serviceCenters.length}</div>
                </div>
              </div>
              <div className="card panel-card">
                <h4>Bikes by category</h4>
                <div className="chart-box">
                  <ChartCanvas type="bar" data={categoryChart} options={baseChartOptions} ariaLabel="Bar chart of bikes by category" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

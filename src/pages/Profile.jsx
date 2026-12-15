import { useApp } from '../context/AppContext.jsx';

export default function Profile() {
  const { toast } = useApp();

  return (
    <section id="page-profile" className="page active">
      <div className="container-profile">
        <div className="card glass profile-head">
          <div className="profile-avatar" aria-hidden="true">
            RS
          </div>
          <div className="profile-info">
            <h2 className="display">Rohan Sharma</h2>
            <div className="profile-sub">Touring enthusiast · Member since 2022 · Delhi, India</div>
          </div>
          <button type="button" className="btn-ghost btn-sm" onClick={() => toast('Settings — action simulated')}>
            Settings
          </button>
        </div>

        <div className="profile-stats">
          {[
            ['14,820', 'Total km'],
            ['7', 'Countries visited'],
            ['23', 'Trips logged'],
            ['12', 'Badges earned'],
          ].map(([value, label]) => (
            <div key={label} className="card profile-stat">
              <div className="mono display profile-stat-value">{value}</div>
              <div className="profile-stat-label">{label}</div>
            </div>
          ))}
        </div>

        <h4 className="panel-subtitle">Achievements</h4>
        <div className="badge-row">
          {[
            ['🏔️', 'Himalayan Rider'],
            ['🔥', '5,000km Club'],
            ['🌙', 'Night Owl'],
            ['🗺️', 'Explorer'],
          ].map(([emoji, label]) => (
            <div key={label} className="card badge-card">
              <span aria-hidden="true">{emoji}</span>
              <div className="badge-label">{label}</div>
            </div>
          ))}
        </div>

        <h4 className="panel-subtitle">Favorite Routes</h4>
        <div className="route-list">
          <div className="card route-row">
            <span>Delhi → Manali → Leh</span>
            <span className="mono">1,050 km</span>
          </div>
          <div className="card route-row">
            <span>Mumbai → Goa Coastal</span>
            <span className="mono">590 km</span>
          </div>
        </div>
        <p className="note">Profile details are sample content for this prototype.</p>
      </div>
    </section>
  );
}

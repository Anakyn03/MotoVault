import { useMemo, useState } from 'react';
import { BIKE_ROWS, queryBikes } from '../../js/lib/index.js';
import { useApp } from '../context/AppContext.jsx';
import useCountUp from '../hooks/useCountUp.js';
import BikeArt from '../components/BikeArt.jsx';
import { SearchIcon, PlayIcon, GarageIcon, PinIcon, ClockIcon } from '../components/Icons.jsx';

export default function Home() {
  const { navigate } = useApp();
  const [query, setQuery] = useState('');

  const totalBikes = useMemo(() => queryBikes(BIKE_ROWS, {}).length, []);
  const bikesCount = useCountUp(totalBikes);
  const ridersCount = useCountUp(12406);
  const kmCount = useCountUp(284000);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate('explore', query.trim() || null);
  };

  const ecosystem = [
    {
      href: '#/explore',
      Icon: SearchIcon,
      title: 'Discover & Compare',
      text: `Filter ${totalBikes} bikes by power, mileage, price, and features, then compare specs side-by-side.`,
    },
    {
      href: '#/garage',
      Icon: GarageIcon,
      title: 'My Garage',
      text: 'Track odometer, health score, insurance, and service history for every bike you own.',
    },
    {
      href: '#/trip',
      Icon: PinIcon,
      title: 'Trip Planner',
      text: 'Plan routes with fuel cost, packing lists, and road quality based on the destination.',
    },
    {
      href: '#/smart',
      Icon: ClockIcon,
      title: 'Smart Bike',
      text: 'A demo telemetry console with gauges for RPM, speed, temperature, and fuel.',
    },
  ];

  return (
    <>
      <section id="page-home" className="page active">
        <div className="hero">
          <div className="hero-art" aria-hidden="true">
            <BikeArt color="#FF6A00" strokeWidth={4} />
          </div>
          <div className="hero-inner">
            <div className="tick-in hero-kicker">
              <span className="badge-dot hero-dot" />
              <span className="mono">CATALOGUE · {totalBikes} bikes with source links</span>
            </div>
            <h1 className="display tick-in hero-title">
              Everything Your Bike
              <br />
              Needs. <span className="hero-grad">In One Intelligent Portal.</span>
            </h1>
            <p className="tick-in hero-sub">
              Search bikes, compare motorcycles, manage maintenance, plan rides, track expenses, and
              monitor your motorcycle like never before.
            </p>
            <form className="tick-in glass hero-search" onSubmit={submitSearch}>
              <SearchIcon />
              <input
                id="heroSearch"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 'KTM 390 Adventure' or 'classic 350'"
                aria-label="Search bikes"
              />
              <button type="submit" className="btn-accent hero-search-btn">
                Search
              </button>
            </form>
            <div className="tick-in hero-actions">
              <button type="button" className="btn-accent" onClick={() => navigate('explore')}>
                Explore Bikes
              </button>
              <button type="button" className="btn-ghost" onClick={() => navigate('garage')}>
                My Garage
              </button>
              <button type="button" className="link-btn" onClick={() => navigate('smart')}>
                <PlayIcon /> Watch Demo
              </button>
            </div>
            <div className="tick-in hero-stats">
              <div>
                <div className="display mono stat-num">{bikesCount}</div>
                <div className="stat-label">Bikes catalogued</div>
              </div>
              <div>
                <div className="display mono stat-num">{ridersCount.toLocaleString('en-IN')}</div>
                <div className="stat-label">Sample riders</div>
              </div>
              <div>
                <div className="display mono stat-num">{kmCount.toLocaleString('en-IN')}</div>
                <div className="stat-label">Sample km / mo</div>
              </div>
            </div>
          </div>
        </div>

        <div className="container-wide home-ecosystem">
          <div className="section-center">
            <div className="section-label">The Ecosystem</div>
            <h2 className="display section-title">One portal, every stage of ownership</h2>
          </div>
          <div className="ecosystem-grid">
            {ecosystem.map(({ href, Icon, title, text }) => (
              <a key={href} href={href} className="card ecosystem-card">
                <div className="icon-tile">
                  <Icon />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

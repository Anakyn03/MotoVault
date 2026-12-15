import { useApp } from '../context/AppContext.jsx';

export default function About() {
  const { navigate } = useApp();

  return (
    <section id="page-about" className="page active">
      <div className="about-wrap">
        <div className="section-label">About</div>
        <h1 className="display about-title">Built by riders, for riders.</h1>
        <p className="about-text">
          MotoVault brings together bike discovery, ownership tracking, trip planning, and live
          telemetry into a single, intelligent dashboard — so you spend less time managing your
          motorcycle and more time riding it.
        </p>
        <div className="about-actions">
          <button type="button" className="btn-accent" onClick={() => navigate('explore')}>
            Explore Bikes
          </button>
          <button type="button" className="btn-ghost" onClick={() => navigate('garage')}>
            My Garage
          </button>
        </div>
      </div>
    </section>
  );
}

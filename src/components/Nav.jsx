import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { LogoMark, ClockIcon, MenuIcon } from './Icons.jsx';

const NAV_ITEMS = [
  ['home', 'Home'],
  ['explore', 'Explore Bikes'],
  ['compare', 'Compare'],
  ['trip', 'Trip Planner'],
  ['garage', 'My Garage'],
  ['community', 'Community'],
  ['about', 'About'],
];

export default function Nav() {
  const { page, isLoggedIn, navigate } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [page]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (id) => page === id || (id === 'explore' && page === 'details');

  return (
    <>
      <nav className="nav-shell">
        <div className="glass nav-bar">
          <div className="nav-left">
            <button type="button" className="logo-btn" onClick={() => navigate('home')} aria-label="MotoVault home">
              <LogoMark />
              <span className="display logo-text">
                Moto<span className="logo-accent">Vault</span>
              </span>
            </button>
            <div className="hide-mobile scrollx nav-links" role="navigation" aria-label="Primary">
              {NAV_ITEMS.map(([id, label]) => (
                <a
                  key={id}
                  href={'#/' + id}
                  className={'nav-link' + (isActive(id) ? ' active' : '')}
                  aria-current={isActive(id) ? 'page' : undefined}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div className="nav-right">
            {isLoggedIn ? (
              <button type="button" className="nav-avatar" onClick={() => navigate('profile')} aria-label="Open profile">
                RS
              </button>
            ) : (
              <button type="button" className="btn-ghost hide-mobile nav-login" onClick={() => navigate('login')}>
                Login
              </button>
            )}
            <button
              type="button"
              className="icon-btn hide-mobile"
              aria-label="Open Smart Bike telemetry"
              title="Smart Bike"
              onClick={() => navigate('smart')}
            >
              <ClockIcon />
            </button>
            <button
              type="button"
              className="mobile-menu-btn icon-btn"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobileMenu"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </nav>
      {open && (
        <>
          <div className="mobile-overlay" onClick={() => setOpen(false)} aria-hidden="true" />
          <div id="mobileMenu" className="glass mobile-menu" role="navigation" aria-label="Mobile">
            {NAV_ITEMS.map(([id, label]) => (
              <a
                key={id}
                href={'#/' + id}
                className={'nav-link' + (isActive(id) ? ' active' : '')}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            ))}
            <div className="divider" />
            <a href="#/login" className="nav-link" onClick={() => setOpen(false)}>
              Login
            </a>
          </div>
        </>
      )}
    </>
  );
}

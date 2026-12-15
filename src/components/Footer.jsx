import { useApp } from '../context/AppContext.jsx';

export default function Footer() {
  const { navigate } = useApp();
  return (
    <footer className="site-footer">
      MotoVault — a prototype concept. ·{' '}
      <button type="button" className="footer-link" onClick={() => navigate('admin')}>
        Admin Panel
      </button>
    </footer>
  );
}

import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { LogoMark } from '../components/Icons.jsx';

export default function Login() {
  const { login } = useApp();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = (e) => {
    e.preventDefault();
    login();
  };

  return (
    <section id="page-login" className="page active">
      <div className="login-wrap">
        <div className="card glass login-card">
          <div className="login-head">
            <LogoMark size={34} />
            <h2 className="display login-title">{signup ? 'Create your account' : 'Welcome back, rider'}</h2>
            <p className="login-sub">
              {signup ? 'Join the community of riders' : 'Log in to access My Garage'}
            </p>
          </div>

          <form onSubmit={submit}>
            <button type="button" className="btn-ghost google-btn" onClick={login}>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FFF"
                  d="M21.35 11.1h-9.17v2.92h5.28c-.23 1.4-1.68 4.1-5.28 4.1-3.18 0-5.78-2.63-5.78-5.87s2.6-5.87 5.78-5.87c1.81 0 3.03.77 3.72 1.44l2.54-2.45C16.9 3.79 14.7 2.8 12.18 2.8 6.99 2.8 2.8 6.99 2.8 12.18s4.19 9.38 9.38 9.38c5.41 0 9-3.8 9-9.15 0-.62-.07-1.09-.15-1.31z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="or-row">
              <div className="divider" /> or <div className="divider" />
            </div>

            <div className="form-stack">
              <input
                className="input"
                type="email"
                placeholder="Email address"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              <input
                className="input"
                type="password"
                placeholder="Password"
                aria-label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={signup ? 'new-password' : 'current-password'}
              />
              <div className="login-forgot">
                <a href="#/login" onClick={(e) => e.preventDefault()}>
                  Forgot password?
                </a>
              </div>
              <button type="submit" className="btn-accent login-submit">
                {signup ? 'Sign up' : 'Log in'}
              </button>
            </div>
          </form>

          <p className="login-toggle">
            <span>{signup ? 'Already have an account?' : 'New to MotoVault?'}</span>{' '}
            <button type="button" className="link-accent" onClick={() => setSignup((v) => !v)}>
              {signup ? 'Log in' : 'Sign up'}
            </button>
          </p>
          <p className="login-demo-note">Demo only — no account is created and no data leaves this browser.</p>
        </div>
      </div>
    </section>
  );
}

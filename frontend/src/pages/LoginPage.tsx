import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

type LoginPageProps = {
  onContinueToPreview: () => void;
};

export default function LoginPage({ onContinueToPreview }: LoginPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      'Authentication is not connected yet. Your credentials were not sent or saved.',
    );
  }

  return (
    <main className="login-screen">
      <section className="login-brand-panel">
        <a className="login-brand" href="/" aria-label="CXOA home">
          <span className="login-mark">C<span>✦</span></span>
          <span>
            <strong>CXOA</strong>
            <small>CEO OPERATING SYSTEM</small>
          </span>
        </a>
        <div className="login-story">
          <span className="login-eyebrow">PLAN · EXECUTE · REVIEW</span>
          <h1>A clearer view of your next <em>90 days.</em></h1>
          <p>
            Bring strategy, execution and leadership decisions into one
            thoughtful operating rhythm.
          </p>
          <div className="login-orbit" aria-hidden="true">
            <div className="login-orbit-ring">
              <span>90<small>DAYS</small></span>
            </div>
            <i className="orbit-point point-one" />
            <i className="orbit-point point-two" />
            <i className="orbit-point point-three" />
          </div>
        </div>
        <div className="login-panel-footer">
          <span className="live-dot" />
          <span>Designed for focus, ownership and follow-through</span>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <div className="login-mobile-brand">
            <span className="login-mark">C<span>✦</span></span>
            <strong>CXOA</strong>
          </div>
          <span className="login-eyebrow light">YOUR EXECUTIVE WORKSPACE</span>
          <h2>Welcome back</h2>
          <p className="login-intro">
            Sign in to continue to your operating workspace.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="login-email">Work email</label>
            <div className="login-input">
              <Mail size={17} aria-hidden="true" />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="you@company.com"
                required
              />
            </div>
            <div className="login-password-label">
              <label htmlFor="login-password">Password</label>
              <span>Authentication preview</span>
            </div>
            <div className="login-input">
              <LockKeyhole size={17} aria-hidden="true" />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <span className="login-help">Need access? Contact your admin.</span>
            </div>
            <button type="submit" className="login-submit">
              Sign in <ArrowRight size={17} />
            </button>
            {notice && (
              <p className="login-status" role="status">
                {notice}
              </p>
            )}
          </form>

          <div className="login-divider"><span>OR</span></div>
          <button
            type="button"
            className="login-preview-button"
            onClick={onContinueToPreview}
          >
            Continue to the UI preview
          </button>
          <p className="login-security-note">
            <LockKeyhole size={14} />
            Sign-in is a visual prototype. No credentials leave this page.
          </p>
        </div>
        <footer className="login-footer">
          <span>© 2026 CXOA</span>
          <span>Built for better operating rhythm</span>
        </footer>
      </section>
    </main>
  );
}

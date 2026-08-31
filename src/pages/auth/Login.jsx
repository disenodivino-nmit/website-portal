import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginWithEmailOrUsername, loginWithGoogle } from '../../services/authService';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your email/username and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await loginWithEmailOrUsername(identifier.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background glows */}
      <div
        className="sphere-glow w-96 h-96 -top-20 -right-20 opacity-30"
        style={{ background: 'radial-gradient(circle, #5ff3e8 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="sphere-glow w-80 h-80 -bottom-20 -left-20 opacity-20"
        style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/login" className="logo-pill" aria-label="Diseño Divino Portal">
            <span className="font-extrabold text-base text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Diseño <span className="text-primary">Divino</span>
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="glass-card-featured p-8">
          <div className="mb-8">
            <h1 className="font-extrabold text-3xl text-on-surface mb-2" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Welcome back
            </h1>
            <p className="text-on-surface-variant text-sm">
              Sign in to access the Diseño Divino portal.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              className="mb-6 p-4 rounded-xl flex items-start gap-3"
              style={{ background: 'rgba(147, 0, 10, 0.2)', border: '1px solid rgba(255, 180, 171, 0.3)' }}
              role="alert"
            >
              <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0 mt-0.5">
                error
              </span>
              <p className="text-error text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-5">
              <Input
                id="identifier"
                name="identifier"
                type="text"
                label="Email or Username"
                placeholder="you@example.com or diseno_divino"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
                leftIcon="person"
              />

              <Input
                id="password"
                name="password"
                type="password"
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:text-primary-fixed-dim transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={loading}
                disabled={loading || googleLoading}
                id="login-submit"
              >
                Enter Portal
              </Button>
            </div>
          </form>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
            <span className="mx-4 text-outline text-xs uppercase tracking-widest">or</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
          </div>

          {/* Google Sign In */}
          <button
            onClick={handleGoogle}
            disabled={loading || googleLoading}
            className="w-full flex items-center justify-center gap-3 py-3 px-6 rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
            id="google-signin"
            aria-label="Sign in with Google"
          >
            {googleLoading ? (
              <span className="w-5 h-5 border-2 border-on-surface/30 border-t-on-surface rounded-full animate-spin" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 002.38-5.88c0-.57-.05-.66-.15-1.18z"/>
                <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 01-7.18-2.54H1.83v2.07A8 8 0 008.98 17z"/>
                <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 010-3.04V5.41H1.83a8 8 0 000 7.18l2.67-2.07z"/>
                <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 001.83 5.4L4.5 7.49a4.77 4.77 0 014.48-3.3z"/>
              </svg>
            )}
            <span className="text-on-surface text-sm font-medium">Sign in with Google</span>
          </button>
        </div>

        <p className="text-center text-on-surface-variant text-xs mt-6">
          Not a member?{' '}
          <Link to="/apply" className="text-primary hover:underline">
            Apply to join the club
          </Link>
        </p>
      </div>
    </div>
  );
}

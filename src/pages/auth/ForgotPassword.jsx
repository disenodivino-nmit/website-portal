import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordReset } from '../../services/authService';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background glows */}
      <div
        className="sphere-glow w-96 h-96 -top-20 -left-20 opacity-20"
        style={{ background: 'radial-gradient(circle, #5ff3e8 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="sphere-glow w-80 h-80 -bottom-20 -right-20 opacity-20"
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

        <div className="glass-card-featured p-8">
          {success ? (
            /* Success State */
            <div className="text-center py-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ background: 'rgba(95, 243, 232, 0.15)', border: '1px solid rgba(95, 243, 232, 0.3)' }}
              >
                <span className="material-symbols-outlined text-primary text-[32px]">mark_email_read</span>
              </div>
              <h1 className="font-extrabold text-2xl text-on-surface mb-3" style={{ fontFamily: 'Bricolage Grotesque' }}>
                Reset link sent
              </h1>
              <p className="text-on-surface-variant text-sm mb-2">
                A password reset link has been sent to:
              </p>
              <p className="text-primary text-sm font-medium mb-6">{email}</p>
              <p className="text-on-surface-variant text-xs mb-8">
                Check your inbox and follow the link to reset your password.
                The link expires in 1 hour.
              </p>
              <Link to="/login">
                <Button variant="secondary" fullWidth>
                  Back to Login
                </Button>
              </Link>
            </div>
          ) : (
            /* Form State */
            <>
              <div className="mb-8">
                <h1 className="font-extrabold text-3xl text-on-surface mb-2" style={{ fontFamily: 'Bricolage Grotesque' }}>
                  Forgot password?
                </h1>
                <p className="text-on-surface-variant text-sm">
                  Enter your member email address and we'll send you a reset link.
                </p>
              </div>

              {error && (
                <div
                  className="mb-6 p-4 rounded-xl flex items-start gap-3"
                  style={{ background: 'rgba(147, 0, 10, 0.2)', border: '1px solid rgba(255, 180, 171, 0.3)' }}
                  role="alert"
                >
                  <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0 mt-0.5">error</span>
                  <p className="text-error text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="space-y-5">
                  <Input
                    id="reset-email"
                    name="email"
                    type="email"
                    label="Member Email Address"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                    leftIcon="mail"
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    loading={loading}
                    id="send-reset-link"
                  >
                    Send Reset Link
                  </Button>
                </div>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="text-sm text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { verifyResetCode, confirmReset } from '../../services/authService';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/LoadingSpinner';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get('oobCode');

  const [accountEmail, setAccountEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [codeError, setCodeError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!oobCode) {
      setCodeError('Invalid reset link. Please request a new one.');
      setVerifying(false);
      return;
    }
    verifyResetCode(oobCode)
      .then((email) => {
        setAccountEmail(email);
        setVerifying(false);
      })
      .catch((err) => {
        setCodeError(err.message);
        setVerifying(false);
      });
  }, [oobCode]);

  const validate = () => {
    const errors = {};
    if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setError('');
    setLoading(true);
    try {
      await confirmReset(oobCode, password);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (verifying) return <PageLoader text="Verifying reset link..." />;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <div
        className="sphere-glow w-96 h-96 -top-20 -right-20 opacity-25"
        style={{ background: 'radial-gradient(circle, #5ff3e8 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="sphere-glow w-80 h-80 -bottom-20 -left-20 opacity-20"
        style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="w-full max-w-md relative z-10">
        <div className="flex justify-center mb-8">
          <Link to="/login" className="logo-pill" aria-label="Diseño Divino Portal">
            <span className="font-extrabold text-base text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Diseño <span className="text-primary">Divino</span>
            </span>
          </Link>
        </div>

        <div className="glass-card-featured p-8">
          {codeError ? (
            /* Invalid/Expired Link */
            <div className="text-center py-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ background: 'rgba(147, 0, 10, 0.2)', border: '1px solid rgba(255, 180, 171, 0.3)' }}
              >
                <span className="material-symbols-outlined text-error text-[32px]">link_off</span>
              </div>
              <h1 className="font-extrabold text-2xl text-on-surface mb-3" style={{ fontFamily: 'Bricolage Grotesque' }}>
                Link expired or invalid
              </h1>
              <p className="text-on-surface-variant text-sm mb-8">{codeError}</p>
              <Link to="/forgot-password">
                <Button variant="primary" fullWidth>Request New Reset Link</Button>
              </Link>
              <div className="mt-4">
                <Link to="/login" className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">
                  Back to Login
                </Link>
              </div>
            </div>
          ) : success ? (
            /* Success */
            <div className="text-center py-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ background: 'rgba(95, 243, 232, 0.15)', border: '1px solid rgba(95, 243, 232, 0.3)' }}
              >
                <span className="material-symbols-outlined text-primary text-[32px]">check_circle</span>
              </div>
              <h1 className="font-extrabold text-2xl text-on-surface mb-3" style={{ fontFamily: 'Bricolage Grotesque' }}>
                Password reset!
              </h1>
              <p className="text-on-surface-variant text-sm mb-8">
                Your password has been successfully updated. You can now sign in with your new password.
              </p>
              <Button variant="primary" fullWidth onClick={() => navigate('/login')}>
                Back to Login
              </Button>
            </div>
          ) : (
            /* Reset Form */
            <>
              <div className="mb-6">
                <h1 className="font-extrabold text-3xl text-on-surface mb-2" style={{ fontFamily: 'Bricolage Grotesque' }}>
                  Reset password
                </h1>
                <p className="text-on-surface-variant text-sm">
                  Set a new password for{' '}
                  <span className="text-primary font-medium">{accountEmail}</span>
                </p>
              </div>

              {error && (
                <div
                  className="mb-5 p-4 rounded-xl flex items-start gap-3"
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
                    id="new-password"
                    name="new-password"
                    type="password"
                    label="New Password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    error={fieldErrors.password}
                    required
                  />
                  <Input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    label="Confirm Password"
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    error={fieldErrors.confirmPassword}
                    required
                  />
                  <Button type="submit" variant="primary" fullWidth loading={loading} id="reset-password-submit">
                    Save New Password
                  </Button>
                </div>
              </form>

              <div className="mt-6 text-center">
                <Link to="/login" className="text-sm text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center gap-1">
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

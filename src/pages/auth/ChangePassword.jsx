import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function ChangePassword() {
  const { user, refreshMemberData, signOut } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errors = {};
    if (!currentPassword) errors.currentPassword = 'Enter your current password (your USN).';
    if (newPassword.length < 6) errors.newPassword = 'New password must be at least 6 characters.';
    if (newPassword === currentPassword) errors.newPassword = 'New password must be different from your current password.';
    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
    return errors;
  };

  const handleBack = async () => {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setError('');
    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      await refreshMemberData();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <div
        className="sphere-glow w-96 h-96 -top-20 -right-20 opacity-25"
        style={{ background: 'radial-gradient(circle, #5ff3e8 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div className="w-full max-w-md relative z-10">
        <div className="flex justify-between items-center mb-8 relative">
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors absolute left-0"
            aria-label="Back to login"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            <span className="text-sm font-medium">Back</span>
          </button>
          
          <div className="logo-pill mx-auto">
            <span className="font-extrabold text-base text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Diseño <span className="text-primary">Divino</span>
            </span>
          </div>
        </div>

        <div className="glass-card-featured p-8">
          {/* Warning banner */}
          <div
            className="mb-6 p-4 rounded-xl flex items-start gap-3"
            style={{ background: 'rgba(255,177,86,0.12)', border: '1px solid rgba(255,177,86,0.3)' }}
          >
            <span className="material-symbols-outlined text-tertiary-container text-[18px] flex-shrink-0 mt-0.5">
              lock_reset
            </span>
            <div>
              <p className="text-tertiary-container text-sm font-medium mb-0.5">Action required</p>
              <p className="text-on-surface-variant text-xs">
                You must change your password before accessing the portal. Your current password is your USN.
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="font-extrabold text-2xl text-on-surface mb-1" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Set your password
            </h1>
            <p className="text-on-surface-variant text-sm">
              Signed in as <span className="text-primary">{user?.email}</span>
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
                id="current-password"
                name="current-password"
                type="password"
                label="Current Password (Your USN)"
                placeholder="Enter your USN"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                error={fieldErrors.currentPassword}
                required
              />
              <Input
                id="new-password"
                name="new-password"
                type="password"
                label="New Password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                error={fieldErrors.newPassword}
                helperText="Must be different from your current password"
                required
              />
              <Input
                id="confirm-new-password"
                name="confirm-new-password"
                type="password"
                label="Confirm New Password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                error={fieldErrors.confirmPassword}
                required
              />
              <Button type="submit" variant="primary" fullWidth loading={loading} id="set-password-submit">
                Set Password & Enter Portal
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

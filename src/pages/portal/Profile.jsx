import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import { changePassword } from '../../services/authService';
import { subscribeMember, updateMemberProfile } from '../../services/memberService';
import { DOMAIN_LABELS } from '../../config/constants';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { DomainBadge, RoleBadge, StatusBadge } from '../../components/ui/Badge';

export default function Profile() {
  const { user, memberData, refreshMemberData } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Password change form
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeMember(user.uid, (m) => {
      setProfile(m);
      if (!editMode) {
        setForm({
          displayName: m?.displayName || '',
          bio: m?.bio || '',
          status_message: m?.status_message || '',
          github: m?.github || '',
          linkedin: m?.linkedin || '',
          website: m?.website || '',
          instagram: m?.instagram || '',
        });
      }
    });
    return () => unsub();
  }, [user, editMode]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');
    setSaving(true);
    try {
      await updateMemberProfile(user.uid, form);
      await refreshMemberData();
      setSaveSuccess('Profile updated successfully!');
      setEditMode(false);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (!pwForm.current) return setPwError('Enter your current password');
    if (pwForm.newPw.length < 6) return setPwError('New password must be at least 6 characters');
    if (pwForm.newPw !== pwForm.confirm) return setPwError('Passwords do not match');

    setPwLoading(true);
    try {
      await changePassword(pwForm.current, pwForm.newPw);
      setPwSuccess('Password changed successfully!');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwLoading(false);
    }
  };

  const displayName = profile?.displayName || user?.email?.split('@')[0] || 'Member';
  const initials = displayName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

  return (
    <PortalLayout>
      <div className="space-y-6 max-w-3xl" style={{ animation: 'fadeIn 0.3s ease-out' }}>
        {/* Header */}
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account information</p>
        </div>

        {/* Profile Card */}
        <div className="glass-card p-6">
          {/* Avatar + Info */}
          <div className="flex items-start gap-6 mb-6">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center font-extrabold text-3xl flex-shrink-0"
              style={{
                background: 'rgba(95,243,232,0.15)',
                border: '2px solid rgba(95,243,232,0.3)',
                color: '#5ff3e8',
                fontFamily: 'Bricolage Grotesque',
              }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-extrabold text-2xl text-on-surface mb-1" style={{ fontFamily: 'Bricolage Grotesque' }}>
                {displayName}
              </h2>
              <p className="text-on-surface-variant text-sm mb-3">{user?.email}</p>
              <div className="flex items-center gap-2 flex-wrap">
                {profile?.domain && <DomainBadge domain={profile.domain} />}
                {profile?.role && <RoleBadge role={profile.role} />}
                {profile?.status && <StatusBadge status={profile.status} />}
              </div>
            </div>
          </div>

          {/* Profile info */}
          <div className="grid sm:grid-cols-2 gap-4 mb-6 text-sm">
            {[
              { label: 'Position', value: profile?.position },
              { label: 'Branch', value: profile?.branch },
              { label: 'Semester', value: profile?.semester ? `Semester ${profile.semester}` : null },
              { label: 'USN', value: profile?.usn },
            ].filter(i => i.value).map(({ label, value }) => (
              <div key={label}>
                <span className="text-on-surface-variant text-xs uppercase tracking-wider">{label}</span>
                <p className="text-on-surface font-medium mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {profile?.bio && !editMode && (
            <div className="mb-4">
              <p className="text-on-surface-variant text-xs uppercase tracking-wider mb-1">Bio</p>
              <p className="text-on-surface text-sm">{profile.bio}</p>
            </div>
          )}

          {/* Social Links (view mode) */}
          {!editMode && (profile?.github || profile?.linkedin || profile?.website || profile?.instagram) && (
            <div className="flex flex-wrap gap-3 mb-4">
              {[
                { key: 'github', icon: 'code', label: 'GitHub', prefix: 'https://github.com/' },
                { key: 'linkedin', icon: 'work', label: 'LinkedIn', prefix: 'https://linkedin.com/in/' },
                { key: 'website', icon: 'language', label: 'Website', prefix: '' },
                { key: 'instagram', icon: 'photo_camera', label: 'Instagram', prefix: 'https://instagram.com/' },
              ].filter(s => profile?.[s.key]).map(s => (
                <a
                  key={s.key}
                  href={s.prefix + profile[s.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                >
                  <span className="material-symbols-outlined text-[14px]">{s.icon}</span>
                  {s.label}
                </a>
              ))}
            </div>
          )}

          {/* Status message */}
          {profile?.status_message && !editMode && (
            <div className="p-3 rounded-xl text-sm text-on-surface italic" style={{ background: 'rgba(95,243,232,0.05)', border: '1px solid rgba(95,243,232,0.15)' }}>
              "{profile.status_message}"
            </div>
          )}

          {/* Edit button */}
          <div className="mt-6 pt-4 border-t border-outline-variant/30 flex justify-end">
            <Button variant={editMode ? 'secondary' : 'primary'} icon={editMode ? 'close' : 'edit'} onClick={() => setEditMode(v => !v)}>
              {editMode ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>
        </div>

        {/* Edit Form */}
        {editMode && (
          <div className="glass-card p-6" style={{ animation: 'slideUp 0.3s ease-out' }}>
            <h2 className="font-bold text-on-surface mb-5" style={{ fontFamily: 'Bricolage Grotesque' }}>Edit Profile</h2>

            {saveError && (
              <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ background: 'rgba(147,0,10,0.2)', border: '1px solid rgba(255,180,171,0.3)' }} role="alert">
                <span className="material-symbols-outlined text-error text-[16px]">error</span>
                <p className="text-error text-sm">{saveError}</p>
              </div>
            )}
            {saveSuccess && (
              <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ background: 'rgba(95,243,232,0.08)', border: '1px solid rgba(95,243,232,0.2)' }} role="status">
                <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>
                <p className="text-primary text-sm">{saveSuccess}</p>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input id="p-name" label="Display Name" value={form.displayName} onChange={e => setForm(f => ({...f, displayName: e.target.value}))} />
              <div>
                <label className="field-label" htmlFor="p-bio">Bio</label>
                <textarea
                  id="p-bio"
                  value={form.bio}
                  onChange={e => setForm(f => ({...f, bio: e.target.value}))}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="input-field resize-none"
                />
              </div>
              <Input id="p-status" label="Status Message" value={form.status_message} onChange={e => setForm(f => ({...f, status_message: e.target.value}))} placeholder="What are you working on?" />
              <div className="grid sm:grid-cols-2 gap-4">
                <Input id="p-github" label="GitHub Username" value={form.github} onChange={e => setForm(f => ({...f, github: e.target.value}))} placeholder="username" leftIcon="code" />
                <Input id="p-linkedin" label="LinkedIn Username" value={form.linkedin} onChange={e => setForm(f => ({...f, linkedin: e.target.value}))} placeholder="username" leftIcon="work" />
                <Input id="p-instagram" label="Instagram Username" value={form.instagram} onChange={e => setForm(f => ({...f, instagram: e.target.value}))} placeholder="@username" leftIcon="photo_camera" />
                <Input id="p-website" label="Website URL" value={form.website} onChange={e => setForm(f => ({...f, website: e.target.value}))} placeholder="https://..." leftIcon="language" />
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="secondary" type="button" onClick={() => setEditMode(false)}>Cancel</Button>
                <Button variant="primary" type="submit" loading={saving}>Save Profile</Button>
              </div>
            </form>
          </div>
        )}

        {/* Change Password */}
        <div className="glass-card p-6">
          <h2 className="font-bold text-on-surface mb-5" style={{ fontFamily: 'Bricolage Grotesque' }}>Change Password</h2>

          {pwError && (
            <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ background: 'rgba(147,0,10,0.2)', border: '1px solid rgba(255,180,171,0.3)' }} role="alert">
              <span className="material-symbols-outlined text-error text-[16px]">error</span>
              <p className="text-error text-sm">{pwError}</p>
            </div>
          )}
          {pwSuccess && (
            <div className="mb-4 p-3 rounded-xl flex items-center gap-2" style={{ background: 'rgba(95,243,232,0.08)', border: '1px solid rgba(95,243,232,0.2)' }} role="status">
              <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>
              <p className="text-primary text-sm">{pwSuccess}</p>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input id="pw-current" type="password" label="Current Password" value={pwForm.current} onChange={e => setPwForm(f => ({...f, current: e.target.value}))} autoComplete="current-password" />
            <Input id="pw-new" type="password" label="New Password" value={pwForm.newPw} onChange={e => setPwForm(f => ({...f, newPw: e.target.value}))} autoComplete="new-password" helperText="At least 6 characters" />
            <Input id="pw-confirm" type="password" label="Confirm New Password" value={pwForm.confirm} onChange={e => setPwForm(f => ({...f, confirm: e.target.value}))} autoComplete="new-password" />
            <div className="flex justify-end">
              <Button variant="secondary" type="submit" loading={pwLoading} icon="lock">
                Change Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </PortalLayout>
  );
}

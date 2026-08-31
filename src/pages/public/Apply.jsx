import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { submitJoinRequest } from '../../services/requestService';
import Button from '../../components/ui/Button';

const SEMESTERS = [
  '1st Semester', '2nd Semester', '3rd Semester', '4th Semester',
  '5th Semester', '6th Semester', '7th Semester', '8th Semester'
];

const DOMAIN_OPTIONS = [
  { value: 'uiux', label: 'UI/UX' },
  { value: 'tech', label: 'Tech' },
  { value: 'graphics', label: 'Graphics' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'pr_marketing', label: 'PR / Marketing & Sponsorship' },
  { value: 'operations', label: 'Operations' },
];

export default function Apply() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    gmail: '',
    usn: '',
    branch: '',
    semester: '',
    domain: '',
    portfolioLink: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (!success) return;
    setCountdown(5);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          window.location.href = 'https://www.disenodivino.studio/#contact';
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [success]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitJoinRequest(form);
      setSuccess(true);
      setForm({
        name: '', email: '', gmail: '', usn: '',
        branch: '', semester: '', domain: '', portfolioLink: ''
      });
    } catch (err) {
      setError(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden flex flex-col items-center justify-center">
      {/* Background glow effects */}
      <div
        className="sphere-glow w-96 h-96 -top-20 -right-20 opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #5ff3e8 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="sphere-glow w-96 h-96 -bottom-20 -left-20 opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="max-w-2xl w-full relative z-10">
        {/* Header / Brand */}
        <div className="text-center mb-8">
          <Link to="/login" className="logo-pill inline-flex mb-6" aria-label="Diseño Divino Portal">
            <span className="font-extrabold text-base text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Diseño <span className="text-primary">Divino</span>
            </span>
          </Link>
          <span
            className="text-xs font-bold tracking-[0.25em] uppercase mb-2 block"
            style={{ color: '#5ff3e8' }}
          >
            MEMBERSHIP APPLICATION
          </span>
          <h1
            className="font-extrabold text-on-surface text-3xl sm:text-4xl mb-3"
            style={{ fontFamily: 'Bricolage Grotesque' }}
          >
            Join the Diseño Divino Collective
          </h1>
          <p className="text-on-surface-variant text-sm leading-relaxed max-w-lg mx-auto">
            Submit your application to become part of our core team.
            Applications are reviewed directly by domain heads.
          </p>
        </div>

        {/* Success Card */}
        {success ? (
          <div
            className="text-center py-12 px-8 rounded-3xl"
            style={{
              background: 'rgba(95,243,232,0.06)',
              border: '1px solid rgba(95,243,232,0.25)',
              backdropFilter: 'blur(20px)',
            }}
            role="status"
            aria-live="polite"
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: 'rgba(95,243,232,0.15)', border: '2px solid rgba(95,243,232,0.4)' }}
            >
              <span className="material-symbols-outlined text-primary text-[32px]">check_circle</span>
            </div>
            <h2
              className="font-extrabold text-2xl text-on-surface mb-3"
              style={{ fontFamily: 'Bricolage Grotesque' }}
            >
              Application Submitted!
            </h2>
            <p className="text-on-surface-variant text-sm mb-6 max-w-md mx-auto leading-relaxed">
              Your application has been received and the domain head has been notified.
              Redirecting you back to the main website in <span className="text-primary font-bold">{countdown}s</span>...
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <a
                href="https://www.disenodivino.studio/#contact"
                className="btn-primary !text-xs !py-2.5 !px-6 flex items-center justify-center gap-1.5"
              >
                Return to Website Now
              </a>
              <Link to="/login" className="btn-secondary !text-xs !py-2.5 !px-5">
                Sign in to Portal
              </Link>
            </div>
          </div>
        ) : (
          /* Application Form Card */
          <div
            className="rounded-3xl p-6 sm:p-10"
            style={{
              background: 'rgba(26, 33, 32, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.10)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {error && (
              <div
                className="flex items-center gap-3 p-4 rounded-xl mb-6"
                style={{ background: 'rgba(147,0,10,0.2)', border: '1px solid rgba(255,180,171,0.3)' }}
                role="alert"
              >
                <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0">error</span>
                <p className="text-error text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Row 1: Full Name & College Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="join-name" className="field-label">
                    FULL NAME <span className="text-error">*</span>
                  </label>
                  <input
                    id="join-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Alex Rivera"
                    className="input-field"
                    required
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label htmlFor="join-email" className="field-label">
                    COLLEGE EMAIL <span className="text-error">*</span>
                  </label>
                  <input
                    id="join-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="e.g. alex@nmit.ac.in"
                    className="input-field"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Row 2: Personal Gmail (for Google Sign-in) */}
              <div>
                <label htmlFor="join-gmail" className="field-label">
                  PERSONAL GMAIL (For Google Sign-in) <span className="text-error">*</span>
                </label>
                <input
                  id="join-gmail"
                  name="gmail"
                  type="email"
                  value={form.gmail}
                  onChange={handleChange}
                  placeholder="e.g. yourname@gmail.com"
                  className="input-field"
                  required
                />
                <p className="text-on-surface-variant text-xs mt-1.5 opacity-80">
                  Used strictly for matching your account when you click "Sign in with Google".
                </p>
              </div>

              {/* Row 3: USN & Branch */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="join-usn" className="field-label">
                    USN / STUDENT ID <span className="text-error">*</span>
                  </label>
                  <input
                    id="join-usn"
                    name="usn"
                    type="text"
                    value={form.usn}
                    onChange={handleChange}
                    placeholder="e.g. 1NT23AI001"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="join-branch" className="field-label">
                    BRANCH / MAJOR <span className="text-error">*</span>
                  </label>
                  <input
                    id="join-branch"
                    name="branch"
                    type="text"
                    value={form.branch}
                    onChange={handleChange}
                    placeholder="e.g. Artificial Intelligence & ML"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              {/* Row 4: Semester & Domain */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="join-semester" className="field-label">
                    CURRENT SEMESTER <span className="text-error">*</span>
                  </label>
                  <select
                    id="join-semester"
                    name="semester"
                    value={form.semester}
                    onChange={handleChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select semester...</option>
                    {SEMESTERS.map((s, i) => (
                      <option key={i} value={String(i + 1)}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="join-domain" className="field-label">
                    DESIRED DOMAIN <span className="text-error">*</span>
                  </label>
                  <select
                    id="join-domain"
                    name="domain"
                    value={form.domain}
                    onChange={handleChange}
                    className="input-field"
                    required
                  >
                    <option value="">Select domain...</option>
                    {DOMAIN_OPTIONS.map(d => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Portfolio Link */}
              <div>
                <label htmlFor="join-portfolio" className="field-label">
                  PORTFOLIO / GITHUB / WORK LINK <span className="text-error">*</span>
                </label>
                <input
                  id="join-portfolio"
                  name="portfolioLink"
                  type="url"
                  value={form.portfolioLink}
                  onChange={handleChange}
                  placeholder="e.g. https://behance.net/yourprofile or https://github.com/yourhandle"
                  className="input-field"
                  required
                />
                <p className="text-on-surface-variant text-xs mt-1.5 opacity-80">
                  Share a Figma file, Behance/Dribbble link, GitHub profile, or Google Drive folder.
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={submitting}
                id="apply-submit-btn"
              >
                Submit Application
              </Button>
            </form>
          </div>
        )}

        {/* Existing Member link */}
        <p className="text-center text-on-surface-variant text-xs mt-6">
          Already an approved member?{' '}
          <Link to="/login" className="text-primary hover:underline font-medium">
            Sign in to Portal
          </Link>
        </p>
      </div>
    </div>
  );
}

import React from 'react';
import { DOMAIN_LABELS } from '../../config/constants';

export function Badge({ children, variant = 'neutral', className = '' }) {
  const variants = {
    primary: 'badge-primary',
    secondary: 'badge-secondary',
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    neutral: 'badge-neutral',
  };
  return (
    <span className={`badge ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function DomainBadge({ domain }) {
  const colors = {
    uiux: 'primary',
    tech: 'secondary',
    graphics: 'warning',
    social_media: 'primary',
    pr_marketing: 'secondary',
    operations: 'warning',
  };
  return (
    <Badge variant={colors[domain] || 'neutral'}>
      {DOMAIN_LABELS[domain] || domain}
    </Badge>
  );
}

export function RoleBadge({ role }) {
  const config = {
    president: { variant: 'primary', label: 'President' },
    domain_head: { variant: 'secondary', label: 'Domain Head' },
    member: { variant: 'neutral', label: 'Member' },
  };
  const { variant, label } = config[role] || { variant: 'neutral', label: role };
  return <Badge variant={variant}>{label}</Badge>;
}

export function StatusBadge({ status }) {
  const config = {
    active: { variant: 'success', label: 'Active' },
    disabled: { variant: 'error', label: 'Disabled' },
    pending: { variant: 'warning', label: 'Pending' },
    accepted: { variant: 'success', label: 'Accepted' },
    accepted_by_head: { variant: 'primary', label: 'Head Accepted' },
    rejected: { variant: 'error', label: 'Rejected' },
    waiting: { variant: 'neutral', label: 'Waiting List' },
    upcoming: { variant: 'primary', label: 'Upcoming' },
    concluded: { variant: 'neutral', label: 'Concluded' },
    completed: { variant: 'success', label: 'Completed' },
  };
  const { variant, label } = config[status] || { variant: 'neutral', label: status };
  return <Badge variant={variant}>{label}</Badge>;
}

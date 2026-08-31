import React from 'react';

export default function LoadingSpinner({ size = 'md', centered = false, text = '' }) {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
    xl: 'w-16 h-16 border-4',
  };

  const spinner = (
    <div
      className={`${sizes[size]} rounded-full border-primary/30 border-t-primary`}
      style={{ animation: 'spin 0.8s linear infinite' }}
      role="status"
      aria-label={text || 'Loading...'}
    />
  );

  if (centered) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12">
        {spinner}
        {text && <p className="text-on-surface-variant text-sm animate-pulse">{text}</p>}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {spinner}
      {text && <p className="text-on-surface-variant text-sm">{text}</p>}
    </div>
  );
}

export function PageLoader({ text = 'Loading...' }) {
  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        {/* Logo */}
        <div className="logo-pill mb-4">
          <span className="font-display font-extrabold text-xl text-on-surface">
            Diseño{' '}
            <span className="text-primary">Divino</span>
          </span>
        </div>
        <div
          className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary"
          style={{ animation: 'spin 0.8s linear infinite' }}
        />
        <p className="text-on-surface-variant text-sm animate-pulse">{text}</p>
      </div>
    </div>
  );
}

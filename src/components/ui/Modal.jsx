import React, { useEffect } from 'react';
import Button from './Button';

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  danger = false,
}) {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`modal-content ${sizes[size]}`}>
        <div className={`glass-card p-6 ${danger ? 'border-error/30' : ''}`}>
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <h2
              id="modal-title"
              className="font-headline text-xl text-on-surface"
              style={{ fontFamily: 'Bricolage Grotesque' }}
            >
              {title}
            </h2>
            <button
              onClick={onClose}
              className="text-outline hover:text-on-surface transition-colors ml-4 flex-shrink-0"
              aria-label="Close dialog"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {/* Body */}
          <div className="text-on-surface-variant text-sm leading-relaxed">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-outline-variant/50">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React from 'react';

export default function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'rgba(95, 243, 232, 0.08)', border: '1px solid rgba(95, 243, 232, 0.15)' }}
      >
        <span className="material-symbols-outlined text-primary text-[28px]">{icon}</span>
      </div>
      <h3 className="font-headline text-lg text-on-surface mb-2" style={{ fontFamily: 'Bricolage Grotesque' }}>
        {title}
      </h3>
      {description && (
        <p className="text-on-surface-variant text-sm max-w-xs">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

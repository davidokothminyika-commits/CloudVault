import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="animate-in flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface-muted px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface text-subtle shadow-card">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-fg">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[13px] leading-6 text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

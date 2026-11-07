import React from 'react';
import {
  ArrowLeftStartOnRectangleIcon,
  CloudArrowUpIcon,
  CloudIcon,
  FolderIcon,
  StarIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import { cn } from './ui';
import { formatBytes } from '../lib/format';

const NAV_ITEMS = [
  { key: 'files', label: 'All files', icon: FolderIcon },
  { key: 'favourites', label: 'Favourites', icon: StarIcon },
  { key: 'trash', label: 'Trash', icon: TrashIcon },
];

export default function Sidebar({
  section,
  counts,
  storage,
  mode,
  user,
  onSelect,
  onUpload,
  onSignOut,
  onClose,
}) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-line bg-surface">
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-fg shadow-card">
            <CloudIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[14.5px] font-semibold leading-5 tracking-tight text-fg">
              CloudVault
            </span>
            <span className="block truncate text-[11px] leading-4 text-subtle">
              {mode === 'demo' ? 'Demo workspace' : 'Personal workspace'}
            </span>
          </span>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-sunken hover:text-fg lg:hidden"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="px-3 pb-1 pt-2">
        <button
          type="button"
          onClick={onUpload}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-accent px-3 text-[13.5px] font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
        >
          <CloudArrowUpIcon className="h-4 w-4" aria-hidden="true" />
          Upload files
        </button>
      </div>

      <nav aria-label="Sections" className="mt-3 flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-subtle">
          Library
        </p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = section === key;
            const count = counts[key];
            return (
              <li key={key}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelect(key)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors',
                    active
                      ? 'bg-accent-soft font-medium text-accent'
                      : 'text-muted hover:bg-sunken hover:text-fg'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate text-left">{label}</span>
                  {count > 0 ? (
                    <span
                      className={cn(
                        'inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[11px] font-medium tabular-nums',
                        active ? 'bg-accent text-accent-fg' : 'bg-sunken text-muted'
                      )}
                    >
                      {count > 999 ? '999+' : count}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line p-3">
        <div className="rounded-xl border border-line bg-surface-muted p-3">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-medium text-fg">Storage</span>
            <span className="tabular-nums text-subtle">{storage.label}</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sunken" role="presentation">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                storage.percentage >= 90 ? 'bg-danger' : 'bg-accent'
              )}
              style={{ width: `${Math.max(storage.percentage, 2)}%` }}
            />
          </div>
          <p className="mt-2 text-[11.5px] leading-4 text-subtle">
            {formatBytes(storage.used)} of {formatBytes(storage.limit)} used
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl px-1.5 py-1">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-[11px] font-semibold uppercase text-fg">
            {(mode === 'demo' ? 'demo' : user?.username || user?.email || 'cv')
              .replace(/[^a-zA-Z0-9]/g, '')
              .slice(0, 2) || 'cv'}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-medium leading-4 text-fg">
              {mode === 'demo' ? 'Demo session' : user?.username || 'Signed in'}
            </span>
            <span className="block truncate text-[11px] leading-4 text-subtle">
              {mode === 'demo' ? 'Sample data only' : user?.email || 'Cookie session'}
            </span>
          </span>
          <button
            type="button"
            onClick={onSignOut}
            title={mode === 'demo' ? 'Exit demo' : 'Sign out'}
            aria-label={mode === 'demo' ? 'Exit demo' : 'Sign out'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-sunken hover:text-danger"
          >
            <ArrowLeftStartOnRectangleIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

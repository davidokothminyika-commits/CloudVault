import React, { useEffect, useRef } from 'react';
import {
  CloudArrowUpIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  QueueListIcon,
  SunIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import { IconButton } from './ui';

export default function Topbar({ query, onQueryChange, theme, onToggleTheme, onUpload, onOpenNav }) {
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (event.key === '/' && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape' && document.activeElement === searchRef.current) {
        onQueryChange('');
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onQueryChange]);

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface/85 px-3 backdrop-blur-md sm:gap-3 sm:px-5">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-sunken hover:text-fg lg:hidden"
      >
        <QueueListIcon className="h-5 w-5" />
      </button>

      <div className="relative min-w-0 flex-1 sm:max-w-md">
        <MagnifyingGlassIcon
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
          aria-hidden="true"
        />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search files"
          aria-label="Search files by name or type"
          className="h-9 w-full rounded-lg border border-line bg-surface-muted pl-9 pr-8 text-[13px] text-fg placeholder:text-subtle transition-colors focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-subtle transition-colors hover:bg-sunken hover:text-fg"
          >
            <XMarkIcon className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-surface px-1.5 py-0.5 font-sans text-[10px] font-medium text-subtle sm:block">
            /
          </kbd>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <IconButton
          label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          icon={theme === 'dark' ? SunIcon : MoonIcon}
          onClick={onToggleTheme}
          className="border-line bg-surface-muted hover:bg-sunken"
        />

        <button
          type="button"
          onClick={onUpload}
          className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-lg border border-transparent bg-accent text-[13px] font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover sm:h-10 sm:w-auto sm:rounded-xl sm:px-4"
        >
          <CloudArrowUpIcon className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Upload</span>
          <span className="sr-only sm:hidden">Upload files</span>
        </button>
      </div>
    </header>
  );
}

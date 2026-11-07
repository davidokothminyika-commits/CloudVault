import React, { useEffect, useId, useRef, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/solid';

export function cn(...values) {
  return values.filter(Boolean).join(' ');
}

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg className={cn('animate-spin', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const BUTTON_VARIANTS = {
  primary:
    'bg-accent text-accent-fg border border-transparent shadow-card hover:bg-accent-hover disabled:hover:bg-accent',
  secondary:
    'bg-surface text-fg border border-line-strong shadow-card hover:bg-surface-muted disabled:hover:bg-surface',
  ghost: 'bg-transparent text-muted border border-transparent hover:bg-sunken hover:text-fg',
  danger:
    'bg-danger text-white border border-transparent shadow-card hover:bg-danger-hover disabled:hover:bg-danger',
  'danger-ghost':
    'bg-transparent text-danger border border-transparent hover:bg-danger-soft',
};

const BUTTON_SIZES = {
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
};

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55',
        BUTTON_SIZES[size],
        BUTTON_VARIANTS[variant],
        className
      )}
      {...props}
    >
      {loading ? <Spinner className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} /> : null}
      {children}
    </button>
  );
}

export function IconButton({ label, icon: Icon, className, active = false, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150',
        active
          ? 'border-line-strong bg-sunken text-fg'
          : 'border-transparent bg-transparent text-muted hover:border-line hover:bg-sunken hover:text-fg',
        className
      )}
      {...props}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}

export function Modal({ open, onClose, title, description, children, footer, width = 'max-w-lg' }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-overlay p-4 backdrop-blur-[2px] sm:items-center">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
        tabIndex={-1}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          'animate-dialog relative z-10 w-full rounded-2xl border border-line bg-surface shadow-float',
          width
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[15px] font-semibold tracking-tight text-fg">
              {title}
            </h2>
            {description ? <p className="mt-1 text-[13px] leading-5 text-muted">{description}</p> : null}
          </div>
          <IconButton label="Close" icon={XMarkIcon} onClick={onClose} className="-mr-1 -mt-1" />
        </div>

        <div className="px-5 py-4">{children}</div>

        {footer ? (
          <div className="flex flex-col-reverse gap-2 border-t border-line bg-surface-muted px-5 py-3.5 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Menu({ items, label = 'More actions', align = 'right', trigger: Trigger }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
          open ? 'bg-sunken text-fg' : 'text-muted hover:bg-sunken hover:text-fg'
        )}
      >
        {Trigger ? <Trigger /> : <span className="text-lg leading-none">&#8942;</span>}
      </button>

      {open ? (
        <div
          role="menu"
          className={cn(
            'absolute z-30 mt-1 w-52 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-float animate-in',
            align === 'right' ? 'right-0' : 'left-0'
          )}
          onClick={(event) => event.stopPropagation()}
        >
          {items.map((item) => {
            if (item.separator) return <div key={item.key} className="my-1 h-px bg-line" />;
            return (
              <button
                key={item.key}
                role="menuitem"
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-45',
                  item.tone === 'danger'
                    ? 'text-danger hover:bg-danger-soft'
                    : 'text-fg hover:bg-sunken'
                )}
              >
                {item.icon ? <item.icon className="h-4 w-4 shrink-0 opacity-80" /> : null}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

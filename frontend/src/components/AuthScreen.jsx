import React, { useState } from 'react';
import {
  ArrowRightIcon,
  CloudIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  MoonIcon,
  ShieldCheckIcon,
  SquaresPlusIcon,
  SunIcon,
  UserIcon,
} from '@heroicons/react/24/solid';
import { Button, IconButton, cn } from './ui';
import { config } from '../lib/api';

const FEATURES = [
  {
    icon: ShieldCheckIcon,
    title: 'Token protected',
    description: 'Sign in once and the server keeps your session in an httpOnly cookie.',
  },
  {
    icon: SquaresPlusIcon,
    title: 'One home for every file',
    description: 'Documents, images, video, audio and archives in a single tidy library.',
  },
  {
    icon: CloudIcon,
    title: 'Trash that forgives',
    description: 'Restore anything from trash until you decide to delete it for good.',
  },
];

const fieldClass = (invalid) =>
  cn(
    'h-10 w-full rounded-lg border bg-surface pl-9 pr-3 text-[13px] text-fg transition-colors placeholder:text-subtle focus:outline-none focus:ring-2',
    invalid
      ? 'border-danger focus:border-danger focus:ring-danger/20'
      : 'border-line-strong focus:border-accent focus:ring-accent/20'
  );

export default function AuthScreen({
  onLogin,
  onRegister,
  onDemo,
  connecting,
  initialError,
  theme = 'light',
  onToggleTheme,
}) {
  const [form, setForm] = useState({ email: '', password: '', username: '', confirmPassword: '' });
  const [mode, setMode] = useState('login');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState(initialError || '');
  const [notice, setNotice] = useState('');

  const isRegister = mode === 'register';

  const update = (field) => (event) => {
    setForm((previous) => ({ ...previous, [field]: event.target.value }));
    setError('');
    setNotice('');
  };

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const submit = async (event) => {
    event.preventDefault();
    const email = form.email.trim();
    const username = form.username.trim();

    if (!email) return setError('Enter the email address on your account.');
    if (!form.password) return setError('Enter your password.');
    if (isRegister && !username) return setError('Choose a username for your account.');
    if (isRegister && form.password !== form.confirmPassword) {
      return setError('The two passwords do not match.');
    }

    setError('');
    try {
      if (isRegister) {
        await onRegister({
          email,
          username,
          password: form.password,
          confirmPassword: form.confirmPassword,
        });
        setForm((previous) => ({ ...previous, username: '', confirmPassword: '' }));
        setMode('login');
        setNotice('Account created. Sign in to open your library.');
      } else {
        await onLogin(email, form.password);
      }
    } catch (submitError) {
      setError(submitError?.message || 'That sign-in attempt was rejected. Try again.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <section className="relative flex flex-col justify-between border-b border-line bg-accent-soft px-6 py-8 lg:w-[46%] lg:border-b-0 lg:border-r lg:px-12 lg:py-12">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-fg shadow-card">
            <CloudIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-fg">CloudVault</span>
        </div>

        <div className="flex flex-1 items-center py-10">
          <div className="max-w-md">
            <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-fg sm:text-[30px]">
              Your files, calmly organised.
            </h1>
            <p className="mt-3 text-[13.5px] leading-6 text-muted">
              Upload, favourite, rename, move to trash and restore. CloudVault is the interface for your
              file API, with nothing extra in the way.
            </p>

            <ul className="mt-8 space-y-4">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-accent shadow-card">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[13px] font-medium text-fg">{title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-5 text-muted">{description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="flex items-center gap-2 text-[11.5px] text-subtle">
          <LockClosedIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Credentials go straight to your API. The session cookie is never readable from scripts.
        </p>
      </section>

      <section className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <IconButton
            label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            icon={theme === 'dark' ? SunIcon : MoonIcon}
            onClick={onToggleTheme}
            className="border-line bg-surface hover:bg-surface-muted"
          />
        </div>

        <div className="w-full max-w-sm">
          <h2 className="text-[19px] font-semibold tracking-tight text-fg">
            {isRegister ? 'Create your account' : 'Sign in to your workspace'}
          </h2>
          <p className="mt-1.5 text-[13px] leading-5 text-muted">
            {isRegister
              ? 'Your workspace starts empty — upload your first file once you sign in.'
              : 'CloudVault talks to your existing file API. Use the account you registered with it.'}
          </p>

          <form onSubmit={submit} className="mt-6" noValidate>
            {isRegister ? (
              <div className="mb-3">
                <label htmlFor="username" className="text-[12.5px] font-medium text-fg">
                  Username
                </label>
                <div className="relative mt-1.5">
                  <UserIcon
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                    aria-hidden="true"
                  />
                  <input
                    id="username"
                    name="username"
                    value={form.username}
                    onChange={update('username')}
                    autoComplete="username"
                    placeholder="ada"
                    className={fieldClass(Boolean(error) && !form.username)}
                  />
                </div>
              </div>
            ) : null}

            <label htmlFor="email" className="text-[12.5px] font-medium text-fg">
              Email
            </label>
            <div className="relative mt-1.5">
              <EnvelopeIcon
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                aria-hidden="true"
              />
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
                placeholder="you@example.com"
                spellCheck={false}
                aria-invalid={Boolean(error)}
                className={fieldClass(Boolean(error) && !form.email)}
              />
            </div>

            <label htmlFor="password" className="mt-3 block text-[12.5px] font-medium text-fg">
              Password
            </label>
            <div className="relative mt-1.5">
              <LockClosedIcon
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                aria-hidden="true"
              />
              <input
                id="password"
                name="password"
                type={visible ? 'text' : 'password'}
                value={form.password}
                onChange={update('password')}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder="Your password"
                aria-invalid={Boolean(error)}
                className={cn(fieldClass(Boolean(error) && !form.password), 'pr-10')}
              />
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-subtle transition-colors hover:bg-sunken hover:text-fg"
              >
                {visible ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>

            {isRegister ? (
              <>
                <label htmlFor="confirmPassword" className="mt-3 block text-[12.5px] font-medium text-fg">
                  Confirm password
                </label>
                <div className="relative mt-1.5">
                  <LockClosedIcon
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                    aria-hidden="true"
                  />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={visible ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={update('confirmPassword')}
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    className={fieldClass(Boolean(error) && !form.confirmPassword)}
                  />
                </div>
              </>
            ) : null}

            {error ? (
              <p role="alert" className="mt-3 text-[12px] leading-4 text-danger">
                {error}
              </p>
            ) : notice ? (
              <p role="status" className="mt-3 text-[12px] leading-4 text-accent">
                {notice}
              </p>
            ) : (
              <p className="mt-3 text-[11.5px] leading-4 text-subtle">
                Calls go to <span className="font-mono text-[11px]">{config.baseUrl}</span>, proxied to the
                API on port 5000 during development.
              </p>
            )}

            <Button type="submit" variant="primary" className="mt-4 w-full" loading={connecting}>
              {isRegister ? 'Create account' : 'Sign in'}
              {!connecting ? <ArrowRightIcon className="h-4 w-4" aria-hidden="true" /> : null}
            </Button>
          </form>

          <p className="mt-4 text-center text-[12px] text-muted">
            {isRegister ? 'Already have an account?' : 'New to CloudVault?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="font-medium text-accent underline-offset-2 hover:underline focus:outline-none focus-visible:underline"
            >
              {isRegister ? 'Sign in' : 'Create one'}
            </button>
          </p>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10.5px] font-medium uppercase tracking-wider text-subtle">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <Button variant="secondary" className="w-full" onClick={onDemo} disabled={connecting}>
            Explore the demo workspace
          </Button>
          <p className="mt-2 text-center text-[11.5px] leading-4 text-subtle">
            Sample files with no server. Uploads stay in memory.
          </p>
        </div>
      </section>
    </div>
  );
}

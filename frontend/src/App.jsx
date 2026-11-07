import React, { useCallback, useEffect, useState } from 'react';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import { ToastProvider, useToast } from './components/Toasts';
import { useTheme } from './hooks/useTheme';
import { api, auth, sessionStore } from './lib/api';

const DEMO_KEY = 'cloudvault.demo';

function readDemo() {
  try {
    return localStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}

function BootSplash({ theme, onToggleTheme }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas text-muted">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      <p className="text-[13px]">Checking your session…</p>
      <button
        type="button"
        onClick={onToggleTheme}
        className="text-[11.5px] text-subtle underline-offset-2 hover:underline"
      >
        Switch to {theme === 'dark' ? 'light' : 'dark'} theme
      </button>
    </div>
  );
}

function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();

  const [mode, setMode] = useState(() => (readDemo() ? 'demo' : 'checking'));
  const [user, setUser] = useState(() => sessionStore.get());
  const [connecting, setConnecting] = useState(false);
  const [authError, setAuthError] = useState('');

  // The session lives in an httpOnly cookie, so the only way to know whether the
  // browser still holds one is to ask for a protected resource.
  useEffect(() => {
    if (readDemo()) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    api
      .listFiles({ signal: controller.signal })
      .then(() => {
        if (!cancelled) setMode('live');
      })
      .catch((error) => {
        if (cancelled || error?.name === 'AbortError') return;
        setMode('locked');
        if (error?.status && error.status !== 401) {
          setAuthError(
            error.status === 0
              ? 'The API on port 5000 is not answering. Start the backend and try again.'
              : error.message
          );
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const enterLive = useCallback(() => {
    try {
      localStorage.removeItem(DEMO_KEY);
    } catch {
      /* ignore */
    }
    setAuthError('');
    setMode('live');
  }, []);

  const handleLogin = useCallback(
    async (email, password) => {
      setConnecting(true);
      try {
        const signedIn = await auth.login(email, password);
        setUser(signedIn);
        await api.listFiles();
        enterLive();
      } finally {
        setConnecting(false);
      }
    },
    [enterLive]
  );

  const handleRegister = useCallback(async (values) => {
    await auth.register(values);
  }, []);

  const handleDemo = useCallback(() => {
    try {
      localStorage.setItem(DEMO_KEY, '1');
    } catch {
      /* ignore */
    }
    setAuthError('');
    setMode('demo');
  }, []);

  const handleSignOut = useCallback(
    (options) => {
      const wasDemo = mode === 'demo';
      try {
        localStorage.removeItem(DEMO_KEY);
      } catch {
        /* ignore */
      }
      if (!wasDemo) auth.logout();
      sessionStore.clear();
      setUser(null);
      setMode('locked');
      setAuthError(
        options?.expired ? 'Your session expired. Sign in again to keep working.' : ''
      );
      if (!options?.expired) {
        toast.info(wasDemo ? 'Demo closed' : 'Signed out', wasDemo ? 'Back to the sign-in screen.' : 'Your session cookie was cleared.');
      }
    },
    [mode, toast]
  );

  if (mode === 'checking') {
    return <BootSplash theme={theme} onToggleTheme={toggleTheme} />;
  }

  if (mode === 'locked') {
    return (
      <AuthScreen
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemo={handleDemo}
        connecting={connecting}
        initialError={authError}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <Dashboard
      mode={mode}
      theme={theme}
      user={mode === 'live' ? user : null}
      onToggleTheme={toggleTheme}
      onSignOut={handleSignOut}
    />
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}

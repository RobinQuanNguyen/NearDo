import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import toast, { Toaster } from 'react-hot-toast';
import { api } from './lib/api';
import AuthPage from './pages/AuthPage';
import NotesPage from './pages/NotesPage';
import './style.css';

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [retry, setRetry] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    setChecking(true);
    setSessionError('');
    api('/api/auth/me').then(result => {
      if (active) setUser(result.user);
    }).catch(error => {
      if (!active) return;
      setUser(null);
      if (error.status !== 401) setSessionError(error.message);
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [retry]);

  function sessionExpired() {
    setUser(null);
    toast.dismiss();
    toast.error('Your session expired. Please log in again.', { id: 'session-expired' });
  }

  async function logout() {
    setLoggingOut(true); // Unmount notes and stop GPS immediately.
    toast.dismiss();
    try {
      await api('/api/auth/logout', { method: 'POST' });
      setUser(null);
      toast.success('Logged out.');
    } catch (error) {
      toast.error(error.message); // Keep the account if server logout failed.
    } finally { setLoggingOut(false); }
  }

  return <>
    <Toaster position="top-center" toastOptions={{ duration: 4500, style: { borderRadius: '14px', maxWidth: '360px' } }} />
    {checking || loggingOut ? <main className="mx-auto max-w-md p-8" role="status"><span className="loading loading-spinner mr-3" />{loggingOut ? 'Logging out…' : 'Checking your session…'}</main>
      : sessionError ? <main className="mx-auto max-w-md p-8"><p role="alert">{sessionError}</p><button className="btn btn-primary" onClick={() => setRetry(value => value + 1)}>Retry connection</button></main>
      : user ? <NotesPage key={user.id} user={user} onLogout={logout} onExpired={sessionExpired} />
      : <AuthPage onLogin={setUser} />}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);

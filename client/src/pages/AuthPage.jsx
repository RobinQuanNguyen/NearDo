import React, { useState } from 'react';
import { MapPin, LogIn, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, jsonRequest } from '../lib/api';

export default function AuthPage({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (signup && (!name.trim() || [...password].length < 8 || new TextEncoder().encode(password).length > 72)) {
      setError('Enter your name and a password with at least 8 characters and at most 72 UTF-8 bytes.');
      return;
    }
    setBusy(true);
    try {
      if (signup) {
        await api('/api/auth/signup', jsonRequest('POST', { name: name.trim(), email: email.trim(), password }));
        setSignup(false);
        setPassword('');
        setMessage('Account created. Log in to start saving notes.');
        toast.success('Account created.');
      } else {
        const result = await api('/api/auth/login', jsonRequest('POST', { email: email.trim(), password }));
        setPassword('');
        onLogin(result.user);
        toast.success('Welcome back.');
      }
    } catch (failure) {
      setError(failure.message);
      toast.error(failure.message, { id: 'auth-error' });
    } finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-md px-4 py-12 sm:py-20">
    <div className="mb-8 flex items-center justify-center gap-2 text-2xl font-bold"><MapPin className="text-primary" />NearDo</div>
    <section className="card bg-base-100 shadow-sm panel">
      <h1 className="text-2xl font-bold">{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted">Your notes, in the right place.</p>
      <form onSubmit={submit}>
        {signup && <><label htmlFor="auth-name">Name</label><input id="auth-name" className="input w-full" autoComplete="name" maxLength={100} required value={name} onChange={e => setName(e.target.value)} disabled={busy} /></>}
        <label htmlFor="auth-email">Email</label>
        <input id="auth-email" className="input w-full" type="email" autoComplete="email" maxLength={254} required value={email} onChange={e => setEmail(e.target.value)} disabled={busy} />
        <label htmlFor="auth-password">Password</label>
        <input id="auth-password" className="input w-full" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required value={password} onChange={e => setPassword(e.target.value)} disabled={busy} />
        {signup && <p className="muted">At least 8 characters; maximum 72 UTF-8 bytes.</p>}
        <button className="btn btn-primary w-full mt-6" disabled={busy} type="submit">
          {busy ? <span className="loading loading-spinner loading-xs" /> : signup ? <UserPlus size={18} /> : <LogIn size={18} />}
          {busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <button className="btn btn-ghost mt-3" disabled={busy} onClick={() => { setSignup(!signup); setPassword(''); setError(''); setMessage(''); }}>
        {signup ? 'Already have an account? Log in' : 'New here? Create an account'}
      </button>
    </section>
  </main>;
}

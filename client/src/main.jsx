import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LocationStatus from './components/LocationStatus';
import NoteForm from './components/NoteForm';
import LocationMonitoring from './components/LocationMonitoring';
import './style.css';
import toast, { Toaster } from 'react-hot-toast';
import { MapPin, NotebookPen, Radio, Navigation } from 'lucide-react';

const userId = 'user001'; // Development only; this is not authentication.

async function requestNotes(options, id) {
  const response = await fetch(`/notes${id ? `/${encodeURIComponent(id)}` : ''}?userId=${userId}`, options);
  if (response.status === 204) return null;
  let body;
  try { body = await response.json(); } catch { throw new Error('Unable to reach the notes API. Check the backend and try again.'); }
  if (!response.ok) throw new Error(body.error || 'Request failed.');
  return body;
}

function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function updateNote(id, changes) {
    const updated = await requestNotes({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes) }, id);
    setNotes(current => current.map(note => note.id === id ? updated : note));
  }

  async function deleteNote(id) {
    await requestNotes({ method: 'DELETE' }, id);
    setNotes(current => current.filter(note => note.id !== id));
  }

  async function refreshNotes() {
    try {
      setNotes(await requestNotes());
      setError('');
    } catch (error) {
      setError('Could not load notes. Check the backend connection and refresh the page.');
      toast.error('Could not load notes. Check the backend connection.', { id: 'notes-load' });
      throw error;
    }
  }

  useEffect(() => {
    refreshNotes().catch(() => {}).finally(() => setLoading(false));
  }, []);

  return <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
    <Toaster position="top-center" toastOptions={{ duration: 4500, style: { borderRadius: '14px', maxWidth: '360px' } }} />
    <nav className="navbar mb-8 flex-wrap gap-2 border-b border-base-300 px-0" aria-label="Main navigation">
      <a href="#" className="flex items-center gap-2 text-xl font-bold"><span className="rounded-xl bg-primary p-2 text-primary-content"><MapPin size={22} aria-hidden="true" /></span>NearDo</a>
      <div className="ml-auto flex gap-1"><a className="btn btn-ghost btn-sm" href="#notes-heading"><NotebookPen size={16} />Notes</a><a className="btn btn-ghost btn-sm" href="#monitoring-heading"><Radio size={16} />Monitoring</a></div>
    </nav>
    <header className="page-header">
      <p className="eyebrow">A little reminder, in the right place</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Less to remember.<br /><span className="text-primary">More to get done.</span></h1>
      <p className="muted">Demo user: {userId}. This is not authentication.</p>
    </header>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="compose-column">
        <NoteForm userId={userId} loading={loading} onRefresh={refreshNotes}
          onCreate={body => requestNotes({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })} />
        <details className="card bg-base-100 shadow-sm panel location-details">
          <summary><Navigation size={18} className="mr-2 inline" />Check my current location</summary>
          <LocationStatus />
        </details>
      </div>
      <LocationMonitoring notes={notes} loading={loading} loadError={error} onUpdate={updateNote} onDelete={deleteNote} />
    </div>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);

import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import LocationStatus from '../components/LocationStatus';
import NoteForm from '../components/NoteForm';
import NotesMap from '../components/NotesMap';
import LocationMonitoring from '../components/LocationMonitoring';

import toast from 'react-hot-toast';
import { Map, MapPin, NotebookPen, Radio, Navigation } from 'lucide-react';

export default function NotesPage({ user, onLogout, onExpired }) {
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  async function requestNotes(options, id) {
    try {
      return await api(`/notes${id ? `/${encodeURIComponent(id)}` : ''}`, options);
    } catch (error) {
      if (active.current && error.status === 401) onExpired();
      throw error;
    }
  }
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);

  async function viewNote(id) {
    try {
      // Reuse the protected list endpoint to detect changes from another session.
      const current = await requestNotes();
      if (!active.current) return;
      setNotes(current);
      setError('');
      const note = current.find(item => item.id === id);
      if (!note || note.completed) {
        setSelectedNote(null);
        toast('This note was completed or removed. The map has been refreshed.');
        return;
      }
      // A new object also lets repeated visits focus the same note again.
      setSelectedNote({ id });
    } catch (failure) {
      if (active.current && failure.status !== 401) toast.error('Could not open the note. Check your connection and try again.');
    }
  }

  async function updateNote(id, changes) {
    const updated = await requestNotes({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes) }, id);
    setNotes(current => current.map(note => note.id === id ? updated : note));
  }

  async function deleteNote(id) {
    await requestNotes({ method: 'DELETE' }, id);
    setNotes(current => current.filter(note => note.id !== id));
  }

  async function refreshNotes() {
    setLoading(true);
    try {
      setNotes(await requestNotes());
      setError('');
    } catch (error) {
      if (!active.current || error.status === 401) throw error;
      setError('Could not load notes. Check your connection, then retry.');
      toast.error('Could not load notes. Check the backend connection.', { id: 'notes-load' });
      throw error;
    } finally {
      if (active.current) setLoading(false);
    }
  }

  useEffect(() => {
    refreshNotes().catch(() => {});
  }, []);

  return <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
    <nav className="navbar mb-8 flex-wrap gap-2 border-b border-base-300 px-0" aria-label="Main navigation">
      <a href="#" className="flex items-center gap-2 text-xl font-bold"><span className="rounded-xl bg-primary p-2 text-primary-content"><MapPin size={22} aria-hidden="true" /></span>NearDo</a>
      <div className="ml-auto flex flex-wrap gap-1"><a className="btn btn-ghost btn-sm" href="#notes-heading"><NotebookPen size={16} />Notes</a><a className="btn btn-ghost btn-sm" href="#map-heading"><Map size={16} />Map</a><a className="btn btn-ghost btn-sm" href="#monitoring-heading"><Radio size={16} />Monitoring</a></div>
    <button className="btn btn-outline btn-sm mb-2" onClick={onLogout}>Log out</button></nav>
    <header className="page-header">
      <p className="eyebrow">A little reminder, in the right place</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Less to remember.<br /><span className="text-primary">More to get done.</span></h1>
      <p className="muted">Signed in as {user.name} · {user.email}</p>
    </header>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="compose-column">
        <NoteForm loading={loading} onRefresh={refreshNotes}
          onCreate={body => requestNotes({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })} />
        <details className="card bg-base-100 shadow-sm panel location-details">
          <summary><Navigation size={18} className="mr-2 inline" />Check my current location</summary>
          <LocationStatus />
        </details>
      </div>
      <LocationMonitoring notes={notes} loading={loading} loadError={error}
        selectedNote={selectedNote}
        onRetry={() => refreshNotes().catch(() => {})} onUpdate={updateNote} onDelete={deleteNote} />
    </div>
    <NotesMap notes={notes} loading={loading} error={error} onRetry={() => refreshNotes().catch(() => {})} onViewNote={viewNote} />
  </main>;
}




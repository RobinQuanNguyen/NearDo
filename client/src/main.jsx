import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LocationStatus from './components/LocationStatus';
import './style.css';

const userId = 'user001'; // Development only; this is not authentication.

async function requestNotes(options) {
  const response = await fetch(`/notes?userId=${userId}`, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Request failed.');
  return body;
}

function App() {
  const [text, setText] = useState('');
  const [notes, setNotes] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    requestNotes().then(setNotes)
      .catch(error => setError(error.message))
      .finally(() => setLoading(false));
  }, []);

  async function saveNote(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!text.trim()) {
      setError('Please enter a note.');
      return;
    }
    setSaving(true);
    try {
      await requestNotes({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, text }),
      });
      setText('');
      setMessage('Note saved.');
      setNotes(await requestNotes());
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>NearDo Notes</h1>
      <p>Demo user: {userId}. This is not authentication.</p>
      <form onSubmit={saveNote}>
        <label htmlFor="note">Your note</label>
        <input id="note" value={text} onChange={event => setText(event.target.value)}
          disabled={saving} />
        <button type="submit" disabled={saving || loading}>Save</button>
      </form>
      <p role="status">{loading ? 'Loading notes…' : saving ? 'Saving…' : message}</p>
      {error && <p role="alert">{error}</p>}
      <ul>{notes.map(note => <li key={note.id}>{note.text}</li>)}</ul>
      <LocationStatus />
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

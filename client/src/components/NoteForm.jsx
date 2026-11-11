import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Save } from 'lucide-react';
import LocationsEditor, { locationDrafts, serializeLocations } from './LocationsEditor';

export default function NoteForm({ loading, onCreate, onRefresh }) {
  const [text, setText] = useState('');
  const [locations, setLocations] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function saveNote(event) {
    event.preventDefault();
    setError('');
    if (!text.trim()) { setError('Please enter a note.'); return; }
    let targets;
    try { targets = serializeLocations(locations); } catch (failure) { setError(failure.message); return; }
    setSaving(true);
    try {
      await onCreate({ text: text.trim(), locations: targets });
      setText('');
      setLocations([]);
      toast.success('Note saved.');
      await onRefresh().catch(() => {});
    } catch (failure) {
      setError(failure.message);
      toast.error(failure.message, { id: 'note-save' });
    } finally { setSaving(false); }
  }
  return <section className="card bg-base-100 shadow-sm panel" aria-labelledby="new-note-heading">
    <h2 id="new-note-heading"><Plus size={20} className="inline mr-2 text-primary" />New note</h2>
    <p className="muted">Add alternative places to get reminded near any of them.</p>
    <form onSubmit={saveNote}>
      <label htmlFor="note">Your note</label>
      <input id="note" className="input w-full" value={text} onChange={e => setText(e.target.value)} disabled={saving} required />
      <label className="location-toggle"><input className="checkbox checkbox-primary" type="checkbox" checked={locations.length > 0} disabled={saving}
        onChange={e => setLocations(e.target.checked ? locationDrafts([{ label: '', latitude: '', longitude: '', radiusMeters: 150 }]) : [])} />Attach locations</label>
      {locations.length > 0 && <LocationsEditor locations={locations} onChange={setLocations} disabled={saving} />}
      <button className="btn btn-primary w-full mt-4" type="submit" disabled={saving || loading}>{saving ? <span className="loading loading-spinner loading-xs" /> : <Save size={18} />}{saving ? 'Saving…' : 'Save note'}</button>
    </form>
    {error && <p role="alert">{error}</p>}
  </section>;
}

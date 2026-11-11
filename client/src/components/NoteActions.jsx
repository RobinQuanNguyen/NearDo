import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Trash2, Check, RotateCcw } from 'lucide-react';
import LocationsEditor, { locationDrafts, serializeLocations } from './LocationsEditor';

export default function NoteActions({ note, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note.text);
  const [locations, setLocations] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const editButton = useRef(null);
  const deleteButton = useRef(null);
  const previousMode = useRef('');
  useEffect(() => {
    if (busy) return;
    if (!editing && !confirmDelete && previousMode.current) {
      (previousMode.current === 'edit' ? editButton : deleteButton).current?.focus();
    }
    previousMode.current = editing ? 'edit' : confirmDelete ? 'delete' : '';
  }, [editing, confirmDelete, busy]);

  async function perform(action, message) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
      setEditing(false);
      setConfirmDelete(false);
      toast.success(message);
    } catch (failure) {
      const message = failure.message || 'Could not update the note. Please try again.';
      setError(message);
      toast.error(message, { id: `note-action-${note.id}` });
    } finally {
      setBusy(false);
    }
  }

  return <div className="mt-4 border-t border-base-200 pt-3" onKeyDown={event => {
    if (event.key === 'Escape' && !busy) {
      setEditing(false);
      setConfirmDelete(false);
      setError('');
    }
  }}>
    {editing ? <form onSubmit={event => {
      event.preventDefault();
      if (!draft.trim()) { setError('Please enter a note.'); return; }
      let targets;
      try { targets = serializeLocations(locations); } catch (failure) { setError(failure.message); return; }
      perform(() => onUpdate(note.id, { text: draft.trim(), locations: targets }), 'Note updated.');
    }}>
      <label htmlFor={`edit-${note.id}`}>Edit note</label>
      <textarea id={`edit-${note.id}`} className="textarea textarea-bordered w-full" value={draft}
        onChange={event => setDraft(event.target.value)} disabled={busy} autoFocus required />
      <LocationsEditor locations={locations} onChange={setLocations} disabled={busy} />
      <div className="button-row">
        <button className="btn btn-primary btn-sm" disabled={busy} type="submit">Save changes</button>
        <button className="btn btn-ghost btn-sm" disabled={busy} type="button" onClick={() => { setEditing(false); setError(''); }}>Cancel</button>
      </div>
    </form> : confirmDelete ? <div>
      <p>Delete this note permanently?</p>
      <div className="button-row">
        <button className="btn btn-error btn-sm" disabled={busy} onClick={() => perform(() => onDelete(note.id), 'Note deleted.')}>Delete note</button>
        <button className="btn btn-ghost btn-sm" autoFocus disabled={busy} onClick={() => { setConfirmDelete(false); setError(''); }}>Cancel</button>
      </div>
    </div> : <div className="flex flex-wrap gap-2">
      <button className="btn btn-sm btn-outline" disabled={busy} onClick={() => perform(() => onUpdate(note.id, { completed: !note.completed }), note.completed ? 'Note reopened.' : 'Note completed.')}>
        {note.completed ? <RotateCcw size={16} /> : <Check size={16} />}{note.completed ? 'Reopen' : 'Complete'}
      </button>
      <button ref={editButton} className="btn btn-sm btn-ghost" disabled={busy} onClick={() => { setDraft(note.text); setLocations(locationDrafts(note.locations)); setEditing(true); setError(''); }}><Pencil size={16} />Edit</button>
      <button ref={deleteButton} className="btn btn-sm btn-ghost text-error" disabled={busy} onClick={() => { setConfirmDelete(true); setError(''); }}><Trash2 size={16} />Delete</button>
    </div>}
    {busy && <p role="status"><span className="loading loading-spinner loading-xs mr-2" />Saving changes…</p>}
    {error && <p role="alert">{error}</p>}
  </div>;
}

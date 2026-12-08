import React, { useEffect, useRef } from 'react';
import { targetStatus } from '../utils/distance';
import ReminderBanner from './ReminderBanner';
import NoteActions from './NoteActions';
import LocationPreview from './LocationPreview';
import { MapPin, NotebookPen } from 'lucide-react';

export default function NoteList({ notes, position, monitoring, reminders, onDismiss, loading, error, onRetry, onUpdate, onDelete, selectedNote }) {
  const selectedCard = useRef(null);
  useEffect(() => {
    if (!selectedNote || !selectedCard.current) return;
    selectedCard.current.focus({ preventScroll: true });
    selectedCard.current.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [selectedNote]);
  return <section aria-labelledby="notes-heading">
    <div className="section-heading"><h2 id="notes-heading">Your notes</h2><span className="badge">{notes.length}</span></div>
    {loading && <p role="status"><span className="loading loading-spinner loading-sm mr-2" />Loading notes…</p>}
    {error && <div><p role="alert">{error}</p><button className="btn btn-outline" disabled={loading} onClick={onRetry}>{loading ? 'Retrying…' : 'Retry loading notes'}</button></div>}
    {!loading && !error && notes.length === 0 && <p className="empty-state">No notes yet. Save your first note using the form.</p>}
    <ul className="note-list">{notes.map(note => <li className={`note-card card bg-base-100 transition-shadow duration-200 hover:shadow-md ${selectedNote?.id === note.id ? 'ring-2 ring-primary' : ''}`} key={note.id}
      id={`note-${note.id}`} ref={selectedNote?.id === note.id ? selectedCard : null} tabIndex={-1} aria-label={`Note: ${note.text}`}>
      <ReminderBanner active={!note.completed && reminders.some(item => item.noteId === note.id)}
        onDismiss={() => onDismiss(note.id)}>
        {selectedNote?.id === note.id && <p className="text-sm font-semibold text-primary">Selected from map</p>}
        <div className={`note-title ${note.completed ? 'line-through opacity-60' : ''}`}><NotebookPen size={18} className="inline mr-2 text-primary" />{note.text}</div>
        {note.completed && <span className="badge">Completed · reminders off</span>}
        {!note.completed && reminders.some(item => item.noteId === note.id) && <p className="text-sm font-semibold" role="status">Reminder places: {note.locations?.filter(target => targetStatus(position, target)?.near).map(target => target.label || 'Target location').join(', ') || 'You have left the reminder area.'}</p>}
        {!note.locations?.length && <p className="muted">No reminder location</p>}
        {note.locations?.map((target, index) => {
          const status = targetStatus(position, target);
          return <div className="note-target" key={index}>
            <strong><MapPin size={15} className="inline mr-1 text-primary" />{target.label || 'Target location'}</strong>
            <p className="muted">Radius {target.radiusMeters} m · {target.latitude}, {target.longitude}</p>
            {status ? <span className={`badge ${status.near ? 'near' : ''}`}>
              {Math.round(status.distance)} m · {status.near ? 'Near' : 'Far'}
            </span> : <span className="muted">{monitoring ? 'Waiting for location…' : 'Start monitoring to see distance'}</span>}
            <LocationPreview target={target} />
          </div>;
        })}
        <NoteActions note={note} onUpdate={onUpdate} onDelete={onDelete} />
      </ReminderBanner>
    </li>)}</ul>
  </section>;
}

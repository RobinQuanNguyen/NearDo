import React, { useEffect, useRef, useState } from 'react';
import useGeolocation from '../hooks/useGeolocation';
import { targetStatus } from '../utils/distance';
import { evaluateEntries } from '../utils/reminders';
import ReminderBanner from './ReminderBanner';

export default function LocationMonitoring({ notes }) {
  const { position, monitoring, error, start, stop } = useGeolocation();
  const previousInside = useRef(new Set());
  const nextId = useRef(0);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    if (!monitoring) { previousInside.current = new Set(); return; }
    if (!position) return;
    const result = evaluateEntries(notes, position, previousInside.current);
    previousInside.current = result.inside;
    const added = result.entries.map(entry => ({ ...entry, id: ++nextId.current }));
    if (added.length) setReminders(current => [...current, ...added]);
  }, [notes, position, monitoring]);

  return <section aria-labelledby="monitoring-heading">
    <h2 id="monitoring-heading">Nearby reminders</h2>
    <p>Monitoring works while this page is active; it is not guaranteed when the browser is closed or suspended.
      Live coordinates stay in this page and are not saved.</p>
    <button type="button" disabled={monitoring} onClick={() => { setReminders([]); start(); }}>Start monitoring</button>
    <button type="button" disabled={!monitoring} onClick={stop}>Stop monitoring</button>
    <p role="status">{monitoring ? (position ? 'Monitoring active.' : 'Monitoring started — waiting for location…') : 'Monitoring stopped.'}</p>
    {position && <p>Last reading: {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}.
      Reported accuracy: {Math.round(position.accuracy)} meters. Distances are approximate.</p>}
    {error && <p role="alert">{error}</p>}
    <p>Starting inside a target radius gives one reminder. Leaving and returning can trigger another.
      Starting a new monitoring session resets entry detection.</p>
    <ul>{notes.map(note => <li key={note.id}>
      {note.text}{note.completed && ' — Completed (reminders disabled)'}
      {!note.locations?.length && <p>No reminder location.</p>}
      {note.locations?.map((target, index) => {
        const status = targetStatus(position, target);
        return <p key={index}>{target.label || 'Target location'}: {status
          ? `${Math.round(status.distance)} m — ${status.near ? 'Near' : 'Far'}`
          : monitoring ? 'Waiting for a valid location.' : 'Start monitoring to see distance.'}</p>;
      })}
    </li>)}</ul>
    <ReminderBanner reminders={reminders} onDismiss={id => setReminders(current => current.filter(item => item.id !== id))} />
  </section>;
}

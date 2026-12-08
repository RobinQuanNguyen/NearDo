import React, { useEffect, useRef, useState } from 'react';
import useGeolocation from '../hooks/useGeolocation';
import useNotifications from '../hooks/useNotifications';
import { evaluateEntries } from '../utils/reminders';
import NoteList from './NoteList';
import toast from 'react-hot-toast';
import { Radio, Play, Square, MapPin } from 'lucide-react';

export default function LocationMonitoring({ notes, loading, loadError, onRetry, onUpdate, onDelete, selectedNote }) {
  const { position, monitoring, error, start, stop } = useGeolocation();
  const notifications = useNotifications();
  const previousInside = useRef(new Set());
  const processedPosition = useRef(null);
  const nextId = useRef(0);
  const [reminders, setReminders] = useState([]);
  const lastError = useRef('');
  const announcedMonitoring = useRef(false);
  useEffect(() => {
    if (monitoring) toast('Starting live monitoring — waiting for your location…', { id: 'gps-monitoring' });
  }, [monitoring]);

  useEffect(() => {
    if (!monitoring) {
      announcedMonitoring.current = false;
      return;
    }
    if (position && !announcedMonitoring.current) {
      announcedMonitoring.current = true;
      toast.success('Live monitoring is on.', { id: 'gps-monitoring' });
    }
  }, [monitoring, position]);

  useEffect(() => {
    if (error && error !== lastError.current) toast.error(error, { id: 'gps-monitoring' });
    lastError.current = error;
  }, [error]);

  useEffect(() => {
    if (!monitoring) {
      processedPosition.current = null;
      previousInside.current = new Set();
      setReminders(current => current.length ? [] : current);
      return;
    }
    if (!position) return;
    const freshPosition = processedPosition.current !== position;
    processedPosition.current = position;
    const result = evaluateEntries(notes, position, previousInside.current);
    previousInside.current = result.inside;
    const added = result.entries.map(entry => ({ ...entry, id: ++nextId.current }));
    setReminders(current => {
      const nearby = current.filter(item => result.inside.has(item.noteId));
      if (!added.length && nearby.length === current.length) return current;
      return [...nearby, ...added];
    });
    if (added.length) {
      if (freshPosition) void notifications.notify(added);
      toast(added.length === 1 ? `Nearby: ${added[0].text} — ${added[0].label}` : `${added.length} nearby reminders`, { id: 'nearby-reminders', icon: <MapPin size={20} className="text-primary shrink-0" /> });
    }
  }, [notes, position, monitoring]);

  return <div className="notes-column"><section className="card bg-base-100 shadow-sm panel monitoring-panel" aria-labelledby="monitoring-heading">
    <h2 id="monitoring-heading"><Radio size={20} className="inline mr-2 text-primary" />Nearby reminders</h2>
    <div className="rounded-xl border border-base-300 p-3 mb-4">
      <p className="font-medium">System notifications: {notifications.permission === 'unsupported' ? 'Not supported'
        : notifications.permission === 'denied' ? 'Blocked'
        : notifications.permission === 'granted' ? `Allowed — ${notifications.enabled ? 'enabled' : 'off'} for this session` : 'Not enabled'}</p>
      <button className="btn btn-outline btn-sm" type="button" disabled={notifications.busy || !notifications.supported}
        onClick={notifications.enabled ? notifications.disable : notifications.enable}>
        {notifications.busy ? 'Working…' : notifications.enabled ? 'Turn off system notifications' : 'Enable system notifications'}
      </button>
      <button className="btn btn-outline btn-sm ml-2" type="button"
        disabled={notifications.busy || !notifications.enabled || notifications.permission !== 'granted'}
        onClick={notifications.sendTest}>Send test notification</button>
      {notifications.permission === 'denied' && <p className="muted">Notifications are blocked. Allow them in browser/site settings; in-app reminders still work.</p>}
      {(!notifications.enabled || notifications.permission !== 'granted') && <p className="muted">Enable system notifications and allow permission to send a test. GPS monitoring is not required for the test.</p>}
      <p className="muted" role="status">{notifications.supported ? notifications.status : 'System notifications are unavailable in this browser or insecure connection. In-app reminders still work.'}</p>
      <p className="muted">Notifications may display note text and place names on your device. Keep this page active and monitoring on; notifications do not provide background GPS.</p>
    </div>
    <p>Location reminders depend on the browser receiving GPS updates. They may stop when this tab is backgrounded or the phone is locked, and will not detect new arrivals after the browser is closed.
      Live coordinates stay in this page and are not saved.</p>
    <div className="button-row"><button className="btn btn-primary" type="button" disabled={monitoring} onClick={() => { setReminders([]); start(); }}><Play size={16} />Start monitoring</button>
    <button className="btn btn-outline" type="button" disabled={!monitoring} onClick={() => { stop(); toast('Live monitoring is off.', { id: 'gps-monitoring' }); }}><Square size={16} />Stop monitoring</button></div>
    <p className={`monitor-state ${monitoring ? 'active' : ''}`} role="status">{monitoring ? (position ? 'Monitoring active.' : 'Monitoring started — waiting for location…') : 'Monitoring stopped.'}</p>
    {position && <p>Last reading: {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}.
      Reported accuracy: {Math.round(position.accuracy)} meters. Distances are approximate.</p>}
    {error && <p role="alert">{error}</p>}
    <p>Starting inside a target radius gives one reminder. Leaving and returning can trigger another.
      Starting a new monitoring session resets entry detection.</p>
  </section>
    <NoteList notes={notes} position={position} monitoring={monitoring} reminders={reminders} selectedNote={selectedNote}
      onUpdate={async (id, changes) => {
        await onUpdate(id, changes);
        if (changes.completed) setReminders(current => current.filter(item => item.noteId !== id));
      }}
      onDelete={async id => {
        await onDelete(id);
        setReminders(current => current.filter(item => item.noteId !== id));
      }}
      loading={loading} error={loadError} onRetry={onRetry}
      onDismiss={noteId => setReminders(current => current.filter(item => item.noteId !== noteId))} />
  </div>;
}

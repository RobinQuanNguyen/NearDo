import React, { useState } from 'react';
import LocationPicker from './LocationPicker';
import toast from 'react-hot-toast';
import { Plus, MapPin, Save } from 'lucide-react';

export default function NoteForm({ userId, loading, onCreate, onRefresh }) {
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [includeLocation, setIncludeLocation] = useState(false);
  const [label, setLabel] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [radius, setRadius] = useState('150');

  async function saveNote(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!text.trim()) {
      setError('Please enter a note.');
      return;
    }
    const locations = [];
    if (includeLocation) {
      const lat = Number(latitude);
      const lon = Number(longitude);
      const meters = Number(radius);
      if (!latitude.trim() || !longitude.trim() || !radius.trim() ||
          !Number.isFinite(lat) || lat < -90 || lat > 90 ||
          !Number.isFinite(lon) || lon < -180 || lon > 180 ||
          !Number.isFinite(meters) || meters <= 0) {
        setError('Choose a target on the map or with GPS, and enter a positive radius. Manual coordinates must be within valid ranges.');
        return;
      }
      locations.push({ label: label.trim() || 'Pinned location', latitude: lat, longitude: lon, radiusMeters: meters });
    }
    setSaving(true);
    try {
      await onCreate({ userId, text, locations });
      setText('');
      setIncludeLocation(false);
      setLabel('');
      setLatitude('');
      setLongitude('');
      setRadius('150');
      setMessage('Note saved.');
      toast.success('Note saved.');
      // The list owns refresh errors; a failed refresh does not undo a saved note.
      await onRefresh().catch(() => {});
    } catch (error) {
      setError(error.message);
      toast.error(error.message, { id: 'note-save' });
    } finally {
      setSaving(false);
    }
  }

  return <section className="card bg-base-100 shadow-sm panel" aria-labelledby="new-note-heading">
    <h2 id="new-note-heading"><Plus size={20} className="inline mr-2 text-primary" />New note</h2>
    <p className="muted">Write it down. Add a place if you want a nearby reminder.</p>
      <form onSubmit={saveNote}>
        <label htmlFor="note">Your note</label>
        <input className="input input-bordered w-full" id="note" value={text} onChange={event => setText(event.target.value)}
          disabled={saving} />
        <label className="location-toggle">
          <input className="checkbox checkbox-primary" type="checkbox" checked={includeLocation} disabled={saving}
            onChange={event => {
              setIncludeLocation(event.target.checked);
              if (!event.target.checked) { setLatitude(''); setLongitude(''); setLabel(''); }
            }} />
          <MapPin size={17} aria-hidden="true" />Attach a location
        </label>
        {includeLocation && <fieldset disabled={saving}>
          <legend>Target location</legend>
          <LocationPicker latitude={latitude} longitude={longitude} label={label} disabled={saving}
            onSelect={target => {
              setLatitude(String(target.latitude));
              setLongitude(String(target.longitude));
              setLabel(target.label);
            }} />
          <label htmlFor="radius">Reminder radius (meters)</label>
          <input className="input input-bordered w-full" id="radius" type="number" step="any" required
            value={radius} onChange={event => setRadius(event.target.value)} />
          <details>
          <summary>Developer fallback: manual coordinates</summary>
          <label htmlFor="target-label">Place label (optional)</label>
          <input className="input input-bordered w-full" id="target-label" value={label} onChange={event => setLabel(event.target.value)} />
          <label htmlFor="latitude">Latitude</label>
          <input className="input input-bordered w-full" id="latitude" type="number" step="any" min="-90" max="90"
            value={latitude} onChange={event => setLatitude(event.target.value)} />
          <label htmlFor="longitude">Longitude</label>
          <input className="input input-bordered w-full" id="longitude" type="number" step="any" min="-180" max="180"
            value={longitude} onChange={event => setLongitude(event.target.value)} />
          </details>
        </fieldset>}
        <button className="btn btn-primary w-full mt-4" type="submit" disabled={saving || loading}>
          {saving ? <span className="loading loading-spinner loading-xs" /> : <Save size={18} aria-hidden="true" />} {saving ? 'Saving…' : 'Save note'}
        </button>
      </form>
      <p role="status">{saving ? 'Saving…' : message}</p>
      {error && <p role="alert">{error}</p>}
  </section>;
}

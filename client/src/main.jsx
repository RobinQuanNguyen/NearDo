import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LocationStatus from './components/LocationStatus';
import LocationPicker from './components/LocationPicker';
import LocationMonitoring from './components/LocationMonitoring';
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
  const [includeLocation, setIncludeLocation] = useState(false);
  const [label, setLabel] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [radius, setRadius] = useState('150');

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
      await requestNotes({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, text, locations }),
      });
      setText('');
      setIncludeLocation(false);
      setLabel('');
      setLatitude('');
      setLongitude('');
      setRadius('150');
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
        <label className="location-toggle">
          <input type="checkbox" checked={includeLocation} disabled={saving}
            onChange={event => {
              setIncludeLocation(event.target.checked);
              if (!event.target.checked) { setLatitude(''); setLongitude(''); setLabel(''); }
            }} />
          Attach a location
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
          <input id="radius" type="number" step="any" required
            value={radius} onChange={event => setRadius(event.target.value)} />
          <details>
          <summary>Developer fallback: manual coordinates</summary>
          <label htmlFor="target-label">Place label (optional)</label>
          <input id="target-label" value={label} onChange={event => setLabel(event.target.value)} />
          <label htmlFor="latitude">Latitude</label>
          <input id="latitude" type="number" step="any" min="-90" max="90"
            value={latitude} onChange={event => setLatitude(event.target.value)} />
          <label htmlFor="longitude">Longitude</label>
          <input id="longitude" type="number" step="any" min="-180" max="180"
            value={longitude} onChange={event => setLongitude(event.target.value)} />
          </details>
        </fieldset>}
        <button type="submit" disabled={saving || loading}>Save</button>
      </form>
      <p role="status">{loading ? 'Loading notes…' : saving ? 'Saving…' : message}</p>
      {error && <p role="alert">{error}</p>}
      <ul>{notes.map(note => <li key={note.id}>
        {note.text}
        {note.locations?.map((location, index) => <p key={index}>
          {location.label || 'Target location'}: {location.latitude}, {location.longitude}
          {' — '}radius {location.radiusMeters} meters
        </p>)}
      </li>)}</ul>
      <LocationStatus disabled={saving} />
      <LocationMonitoring notes={notes} />
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

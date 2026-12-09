import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Map as MapIcon } from 'lucide-react';
import { pinIcon } from '../lib/mapIcon';
import 'leaflet/dist/leaflet.css';

function MapBounds({ markers }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length) {
      map.fitBounds(markers.map(marker => marker.position), { padding: [36, 36], maxZoom: 14 });
    } else {
      map.setView([20, 0], 2);
    }
  }, [map, markers]);
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

export default function NotesMap({ notes, loading, error, onRetry, onViewNote }) {
  const [tileError, setTileError] = useState(false);
  const [opening, setOpening] = useState(false);
  async function viewNote(id) {
    setOpening(true);
    try { await onViewNote(id); } finally { setOpening(false); }
  }
  const markers = useMemo(() => {
    const result = [];
    for (const note of notes) {
      if (note.completed || !Array.isArray(note.locations)) continue;
      const occurrences = new Map();
      for (const location of note.locations) {
        if (!location) continue;
        const { latitude, longitude } = location;
        if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
            !Number.isFinite(longitude) || longitude < -180 || longitude > 180) continue;
        // Locations have no database IDs. Coordinates keep keys stable on reorder,
        // with an occurrence suffix for duplicate saved coordinates within a note.
        const point = `${latitude}:${longitude}`;
        const occurrence = occurrences.get(point) || 0;
        occurrences.set(point, occurrence + 1);
        result.push({ key: `${note.id}:${point}:${occurrence}`, position: [latitude, longitude], note, location });
      }
    }
    return result;
  }, [notes]);

  return <section className="card bg-base-100 shadow-sm panel mt-6" aria-labelledby="map-heading">
    <h2 id="map-heading" className="scroll-mt-4"><MapIcon size={20} className="inline mr-2 text-primary" aria-hidden="true" />Map</h2>
    <p className="muted">Saved locations for unfinished notes. Viewing this map does not start GPS or monitoring. Use Notes to edit destinations.</p>
    {loading ? <p role="status">Loading note locations…</p>
      : error ? <div><p role="alert">{error}</p><button className="btn btn-outline btn-sm" type="button" onClick={onRetry}>Retry map</button></div>
      : <>
        <p role="status" className={markers.length ? 'muted' : 'empty-state'}>{markers.length
          ? `${markers.length} saved location${markers.length === 1 ? '' : 's'} on the map.`
          : 'No unfinished notes with saved locations yet. Add a destination to a note to see it here.'}</p>
        <MapContainer className="location-map notes-overview-map" center={[20, 0]} zoom={2}
          scrollWheelZoom={false} attributionControl={true}>
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            eventHandlers={{ tileerror: () => setTileError(true) }} />
          <MapBounds markers={markers} />
          {markers.map(marker => <Marker key={marker.key} position={marker.position} icon={pinIcon}
            alt={`Note location: ${marker.location.label || marker.note.text || 'Untitled note'}`} draggable={false}>
            <Popup maxWidth={260}>
              <p className="font-semibold whitespace-pre-wrap break-words">{marker.note.text?.slice(0, 180) || 'Untitled note'}{marker.note.text?.length > 180 ? '…' : ''}</p>
              {marker.location.label && <p>{marker.location.label}</p>}
              {Number.isFinite(marker.location.radiusMeters) && marker.location.radiusMeters > 0 && <p>Reminder radius: {marker.location.radiusMeters} m</p>}
              <button type="button" className="btn btn-primary btn-sm" disabled={opening}
                onClick={() => viewNote(marker.note.id)}>{opening ? 'Opening…' : 'View Note'}</button>
            </Popup>
          </Marker>)}
        </MapContainer>
        {tileError && <p role="alert">Some map tiles could not load. Check your connection and reload the page. Your saved locations are unchanged.</p>}
      </>}
  </section>;
}

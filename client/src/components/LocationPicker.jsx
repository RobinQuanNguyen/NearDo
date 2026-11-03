import React, { useEffect, useState, useId } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { Icon } from 'leaflet';
import markerUrl from 'leaflet/dist/images/marker-icon.png';
import markerRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';
import LocationStatus from './LocationStatus';
import { searchLocations } from '../lib/locationSearch';
import toast from 'react-hot-toast';
import { Search, MapPin } from 'lucide-react';

const pinIcon = new Icon({
  iconUrl: markerUrl, iconRetinaUrl: markerRetinaUrl, shadowUrl,
  iconSize: [25, 41], iconAnchor: [12, 41], shadowSize: [41, 41],
});

function Selection({ latitude, longitude, onSelect, disabled }) {
  const map = useMap();
  useMapEvents({
    click(event) {
      if (disabled) return;
      const point = event.latlng.wrap();
      if (point.lat < -90 || point.lat > 90) return;
      onSelect({ latitude: point.lat, longitude: point.lng, label: 'Pinned location' });
    },
  });
  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      map.setView([latitude, longitude], Math.max(map.getZoom(), 14));
    }
  }, [latitude, longitude, map]);
  return latitude === null || longitude === null ? null : (
    <Marker position={[latitude, longitude]} icon={pinIcon} alt="Selected target location" />
  );
}

export default function LocationPicker({ latitude, longitude, label, onSelect, disabled, readOnly = false }) {
  const searchId = useId();
  const [tileError, setTileError] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searchStatus, setSearchStatus] = useState('');
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    setResults([]);
    setSearchError('');
    setSearchStatus('');
    if (readOnly || disabled || query.replace(/\s/g, '').length < 3) return;
    setSearchStatus('Waiting to search…');
    const timer = setTimeout(async () => {
      setSearchStatus('Searching…');
      try {
        const places = await searchLocations(query, { signal: controller.signal });
        if (!current) return;
        setResults(places);
        setSearchStatus(places.length ? 'Choose a result below.' : 'No results. Try a more specific address.');
      } catch (error) {
        if (!current || error.name === 'AbortError') return;
        setSearchStatus('');
        setSearchError(error.message);
        toast.error(error.message, { id: 'location-search' });
      }
    }, 400);
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [query, disabled, readOnly]);

  function selectTarget(target) {
    setQuery('');
    setResults([]);
    setSearchStatus('');
    setSearchError('');
    onSelect(target);
  }
  const lat = latitude.trim() ? Number(latitude) : NaN;
  const lon = longitude.trim() ? Number(longitude) : NaN;
  const hasPin = Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180;

  return (
    <div>
      {!readOnly && <>
      <label htmlFor={searchId}><Search size={16} className="inline mr-2" />Search a place or address</label>
      <input className="input input-bordered w-full" id={searchId} type="search" autoComplete="off" value={query}
        disabled={disabled} placeholder="Enter at least 3 characters"
        onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }}
        onChange={event => { setQuery(event.target.value); setResults([]); }} />
      <p role="status">{searchStatus}</p>
      {searchError && <p role="alert">{searchError}</p>}
      {results.length > 0 && <ul className="location-results" aria-label="Address suggestions">
        {results.map((place, index) => <li key={`${place.latitude}-${place.longitude}-${index}`}>
          <button className="btn btn-ghost h-auto justify-start text-left font-normal py-3" type="button" disabled={disabled} onClick={() => selectTarget({
            label: place.name, latitude: place.latitude, longitude: place.longitude,
          })}><MapPin size={16} className="shrink-0" />{place.name}</button>
        </li>)}
      </ul>}
      <small>Address search by <a href="https://www.geoapify.com/">Geoapify</a>.</small>
      <p>Click the map to choose one target. Click elsewhere to move the pin.</p>
      </>}
      {readOnly && <p className="muted">Saved location preview. Use Edit to change this destination.</p>}
      <MapContainer className="location-map" center={[20, 0]} zoom={2}
        scrollWheelZoom={false} attributionControl={true}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19} eventHandlers={{ tileerror: () => setTileError(true) }} />
        <Selection latitude={hasPin ? lat : null} longitude={hasPin ? lon : null}
          onSelect={selectTarget} disabled={disabled || readOnly} />
      </MapContainer>
      {tileError && <p role="alert">Some map tiles could not load. Check your connection and try again.</p>}
      <p role="status">{hasPin
        ? `${label || 'Pinned location'}: ${lat.toFixed(6)}, ${lon.toFixed(6)}`
        : 'No target selected yet.'}</p>
      {!readOnly && <LocationStatus targetOnly disabled={disabled} onUseAsTarget={coords => selectTarget({
        latitude: coords.latitude, longitude: coords.longitude, label: 'Current location',
      })} />}
    </div>
  );
}

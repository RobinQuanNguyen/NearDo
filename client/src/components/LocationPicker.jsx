import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { Icon } from 'leaflet';
import markerUrl from 'leaflet/dist/images/marker-icon.png';
import markerRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';
import LocationStatus from './LocationStatus';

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

export default function LocationPicker({ latitude, longitude, label, onSelect, disabled }) {
  const [tileError, setTileError] = useState(false);
  const lat = latitude.trim() ? Number(latitude) : NaN;
  const lon = longitude.trim() ? Number(longitude) : NaN;
  const hasPin = Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180;

  return (
    <div>
      <p>Click the map to choose one target. Click elsewhere to move the pin.</p>
      <MapContainer className="location-map" center={[20, 0]} zoom={2}
        scrollWheelZoom={false} attributionControl={true}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19} eventHandlers={{ tileerror: () => setTileError(true) }} />
        <Selection latitude={hasPin ? lat : null} longitude={hasPin ? lon : null}
          onSelect={onSelect} disabled={disabled} />
      </MapContainer>
      {tileError && <p role="alert">Some map tiles could not load. Check your connection; GPS and manual coordinates remain available.</p>}
      <p role="status">{hasPin
        ? `${label || 'Pinned location'}: ${lat.toFixed(6)}, ${lon.toFixed(6)}`
        : 'No target selected yet.'}</p>
      <LocationStatus targetOnly disabled={disabled} onUseAsTarget={coords => onSelect({
        latitude: coords.latitude, longitude: coords.longitude, label: 'Current location',
      })} />
    </div>
  );
}

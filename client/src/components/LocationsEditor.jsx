import React, { useId, useState } from 'react';
import LocationPicker from './LocationPicker';

export function locationDrafts(locations = []) {
  return locations.map(location => ({ ...location, key: crypto.randomUUID() }));
}

export function serializeLocations(locations) {
  return locations.map((location, index) => {
    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);
    const radiusMeters = Number(location.radiusMeters);
    if ([location.latitude, location.longitude, location.radiusMeters].some(value => !String(value ?? '').trim()) ||
        !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
        !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
        !Number.isFinite(radiusMeters) || radiusMeters <= 0) {
      throw new Error(`Location ${index + 1}: choose valid coordinates and a positive radius.`);
    }
    return { label: location.label.trim() || 'Pinned location', latitude, longitude, radiusMeters };
  });
}

function LocationEntry({ location, index, disabled, onChange, onRemove }) {
  const id = useId();
  const [showPicker, setShowPicker] = useState(true);
  return <fieldset disabled={disabled}>
    <legend>{location.label || `Location ${index + 1}`}</legend>
    <label htmlFor={`${id}-label`}>Place label</label>
    <input id={`${id}-label`} className="input w-full" value={location.label} onChange={e => onChange({ label: e.target.value })} />
    <button className="btn btn-outline btn-sm mt-3" type="button" aria-expanded={showPicker} onClick={() => setShowPicker(value => !value)}>{showPicker ? 'Hide map and search' : 'Choose with map, search or GPS'}</button>
    {showPicker && <LocationPicker latitude={String(location.latitude)} longitude={String(location.longitude)} label={location.label} disabled={disabled} onSelect={onChange} />}
    <div className="grid gap-3 sm:grid-cols-2">
      <div><label htmlFor={`${id}-lat`}>Latitude</label><input id={`${id}-lat`} className="input w-full" type="number" step="any" min="-90" max="90" required value={location.latitude} onChange={e => onChange({ latitude: e.target.value })} /></div>
      <div><label htmlFor={`${id}-lon`}>Longitude</label><input id={`${id}-lon`} className="input w-full" type="number" step="any" min="-180" max="180" required value={location.longitude} onChange={e => onChange({ longitude: e.target.value })} /></div>
    </div>
    <label htmlFor={`${id}-radius`}>Reminder radius (meters)</label>
    <input id={`${id}-radius`} className="input w-full" type="number" step="any" required value={location.radiusMeters} onChange={e => onChange({ radiusMeters: e.target.value })} />
    <button className="btn btn-ghost btn-sm text-error mt-3" type="button" onClick={onRemove}>Remove location {index + 1}</button>
  </fieldset>;
}

export default function LocationsEditor({ locations, onChange, disabled }) {
  const [selectedKey, setSelectedKey] = useState(null);
  const selected = locations.find(item => item.key === selectedKey) || locations[0];
  return <div>
    <p className="muted">Choose a destination to review or edit. Other destinations stay unchanged.</p>
    <ul className="space-y-2" aria-label="Reminder destinations">
      {locations.map((location, index) => <li key={location.key} className="flex items-center gap-2 rounded-xl border border-base-300 p-2">
        <button type="button" className={`btn h-auto min-w-0 flex-1 justify-start whitespace-normal break-words py-2 text-left ${selected?.key === location.key ? 'btn-primary' : 'btn-ghost'}`}
          aria-pressed={selected?.key === location.key} disabled={disabled} onClick={() => setSelectedKey(location.key)}>
          {index + 1}. {location.label || 'Unnamed location'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm text-error" disabled={disabled} aria-label={`Remove ${location.label || `location ${index + 1}`}`}
          onClick={() => onChange(locations.filter(item => item.key !== location.key))}>Remove</button>
      </li>)}
    </ul>
    {selected && <LocationEntry key={selected.key} location={selected} index={locations.indexOf(selected)} disabled={disabled}
      onChange={changes => onChange(locations.map(item => item.key === selected.key ? { ...item, ...changes } : item))}
      onRemove={() => onChange(locations.filter(item => item.key !== selected.key))} />}
    <button className="btn btn-outline btn-sm mt-3" type="button" disabled={disabled} onClick={() => {
      const [added] = locationDrafts([{ label: '', latitude: '', longitude: '', radiusMeters: 150 }]);
      onChange([...locations, added]);
      setSelectedKey(added.key);
    }}>Add {locations.length ? 'another ' : 'a '}location</button>
  </div>;
}

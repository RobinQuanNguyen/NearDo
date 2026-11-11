import React, { useId, useState } from 'react';
import LocationPicker from './LocationPicker';

export default function LocationPreview({ target }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <div className="mt-2">
    <button className="btn btn-outline btn-sm" type="button" aria-expanded={open} aria-controls={id}
      onClick={() => setOpen(value => !value)}>{open ? 'Hide map' : 'View on map'}</button>
    <div id={id}>
      {open && <LocationPicker readOnly latitude={String(target.latitude)} longitude={String(target.longitude)} label={target.label} />}
    </div>
  </div>;
}

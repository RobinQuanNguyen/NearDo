import React, { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { LocateFixed } from 'lucide-react';

export default function LocationStatus({ onUseAsTarget, disabled = false, targetOnly = false }) {
  const headingId = useId();
  const toastId = `gps-position-${headingId}`;
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(true);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; toast.dismiss(toastId); };
  }, [toastId]);

  function getLocation(useAsTarget = false) {
    setError('');
    setPosition(null);
    if (!window.isSecureContext) {
      setError('Location requires HTTPS or localhost. Open the app on a secure address.');
      toast.error('Location requires HTTPS or localhost.', { id: toastId });
      return;
    }
    if (!navigator.geolocation) {
      setError('This browser does not support location access.');
      toast.error('This browser does not support location access.', { id: toastId });
      return;
    }

    setLoading(true);
    toast.loading('Finding your current position…', { id: toastId });
    function showError(message) {
      if (!active.current) return;
      setLoading(false);
      setError(message);
      toast.error(message, { id: toastId });
    }

    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (!active.current) return;
          setPosition({
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
          });
          setLoading(false);
          if (useAsTarget && onUseAsTarget) onUseAsTarget(coords);
          toast.success(useAsTarget ? 'Current position selected as your reminder location.' : 'Current position found.', { id: toastId });
        },
        (failure) => {
          const messages = {
            1: 'Location permission was denied. Allow location in your browser site settings, then try again.',
            2: 'Your location is unavailable. Check device location settings and try again.',
            3: 'Getting your location timed out. Please try again.',
          };
          showError(messages[failure.code] || 'Unable to get your location. Please try again.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    } catch {
      showError('Location access could not start. Check browser permissions and try again.');
    }
  }

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>{targetOnly ? 'Select with GPS' : 'Current location'}</h2>
      <p>Requires HTTPS or localhost and your permission. This reads your location
        once per click.</p>
      {!targetOnly && <button className="btn btn-outline" type="button" onClick={() => getLocation()} disabled={loading || disabled}>
        <LocateFixed size={18} />
        Get my current location
      </button>}
      {onUseAsTarget && <button className="btn btn-outline w-full" type="button" onClick={() => getLocation(true)} disabled={loading || disabled}>
        {loading ? <span className="loading loading-spinner loading-xs" /> : <LocateFixed size={18} />}
        Use my current location
      </button>}
      {onUseAsTarget && <p>Using your location as a target fills the form. It is saved only when you press Save.</p>}
      <div role="status" aria-live="polite">
        {loading && <p>Getting your location…</p>}
        {position && (
          <dl>
            <dt>Latitude</dt><dd>{position.latitude.toFixed(6)}°</dd>
            <dt>Longitude</dt><dd>{position.longitude.toFixed(6)}°</dd>
            <dt>Reported accuracy</dt><dd>{Math.round(position.accuracy)} meters</dd>
          </dl>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

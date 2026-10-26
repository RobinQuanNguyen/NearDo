import { useCallback, useEffect, useRef, useState } from 'react';
import { validPosition } from '../utils/distance';

export default function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [monitoring, setMonitoring] = useState(false);
  const [error, setError] = useState('');
  const watch = useRef(null);
  const generation = useRef(0);

  const clear = useCallback(() => {
    generation.current++;
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null;
  }, []);

  const stop = useCallback(() => {
    clear();
    setMonitoring(false);
    setPosition(null);
    setError('');
  }, [clear]);

  const start = useCallback(() => {
    if (watch.current !== null) return;
    setError('');
    if (!window.isSecureContext || !navigator.geolocation) {
      setError('Location monitoring requires HTTPS or localhost and a browser with geolocation support.');
      return;
    }
    const session = ++generation.current;
    setPosition(null);
    setMonitoring(true);
    try {
      watch.current = navigator.geolocation.watchPosition(({ coords }) => {
        if (session !== generation.current) return;
        if (!validPosition(coords)) { setError('The device returned an invalid location. Waiting for another reading.'); return; }
        setPosition({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
        setError('');
      }, failure => {
        if (session !== generation.current) return;
        const messages = {
          1: 'Location permission denied. Allow it in browser settings and start again.',
          2: 'Location unavailable. Monitoring is waiting for another reading.',
          3: 'Location request timed out. Monitoring is waiting for another reading.',
        };
        setError(messages[failure.code] || 'Unable to read location. Try stopping and restarting monitoring.');
        if (failure.code === 1) { clear(); setMonitoring(false); setPosition(null); }
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
    } catch {
      clear();
      setMonitoring(false);
      setError('Could not start location monitoring. Check browser permissions.');
    }
  }, [clear]);

  useEffect(() => clear, [clear]);
  return { position, monitoring, error, start, stop };
}

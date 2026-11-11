import { useEffect, useRef, useState } from 'react';
import { notificationsSupported, enableNotifications, showReminderNotification, closeReminderNotifications } from '../lib/notifications';

export default function useNotifications() {
  const [status, setStatus] = useState('System notifications are off. In-app reminders remain available.');
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const registration = useRef(null);
  const alive = useRef(true);
  const prefix = useRef(`neardo-${crypto.randomUUID()}-`);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      void closeReminderNotifications(registration.current, prefix.current);
      registration.current = null;
    };
  }, []);

  async function enable() {
    setBusy(true);
    try {
      const result = await enableNotifications();
      if (!alive.current) return;
      registration.current = result;
      setEnabled(true);
      setStatus('System notifications enabled for this session.');
    } catch (error) {
      if (alive.current) setStatus(`${error.message} In-app reminders remain available.`);
    } finally { if (alive.current) setBusy(false); }
  }

  function disable() {
    void closeReminderNotifications(registration.current, prefix.current);
    registration.current = null;
    setEnabled(false);
    setStatus('System notifications are off. In-app reminders remain available.');
  }

  async function notify(entries) {
    const current = registration.current;
    if (!current) return;
    try {
      const shown = await showReminderNotification(current, entries, `${prefix.current}nearby`);
      if (!alive.current || registration.current !== current) {
        await closeReminderNotifications(current, prefix.current);
      } else if (!shown) {
        disable();
        setStatus('Notification permission is no longer available. In-app reminders remain active.');
      }
    } catch {
      if (alive.current) setStatus('System notification could not be displayed. Your in-app reminder is still available.');
    }
  }
  return { supported: notificationsSupported(), busy, enabled, status, enable, disable, notify };
}

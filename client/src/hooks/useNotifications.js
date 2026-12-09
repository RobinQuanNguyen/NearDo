import { useEffect, useRef, useState } from 'react';
import { notificationsSupported, notificationPermission, enableNotifications, showReminderNotification, showTestNotification, closeReminderNotifications } from '../lib/notifications';
import toast from 'react-hot-toast';

export default function useNotifications() {
  const [status, setStatus] = useState('System notifications are off. In-app reminders remain available.');
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const registration = useRef(null);
  const alive = useRef(true);
  const prefix = useRef(`neardo-${crypto.randomUUID()}-`);
  const [, refreshPermission] = useState(0);
  useEffect(() => {
    alive.current = true;
    const refresh = () => refreshPermission(value => value + 1);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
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
      toast.success('System notifications enabled.', { id: 'system-notifications' });
    } catch (error) {
      if (alive.current) setStatus(`${error.message} In-app reminders remain available.`);
    } finally { if (alive.current) setBusy(false); }
  }

  async function sendTest() {
    const current = registration.current;
    setBusy(true);
    try {
      const shown = await showTestNotification(current, `${prefix.current}test`);
      if (!alive.current || registration.current !== current) {
        await closeReminderNotifications(current, prefix.current);
        return;
      }
      const message = shown ? 'Test notification sent. Browser and device settings control its display.'
        : 'Enable system notifications and allow permission before sending a test.';
      setStatus(message);
      toast(message, { id: 'system-notifications' });
    } catch {
      if (alive.current) setStatus('Could not send the test notification. Check browser and device notification settings.');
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
  return { supported: notificationsSupported(), permission: notificationPermission(), busy, enabled, status, enable, disable, notify, sendTest };
}

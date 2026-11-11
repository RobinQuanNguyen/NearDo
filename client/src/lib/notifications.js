export function notificationsSupported() {
  return typeof window !== 'undefined' && window.isSecureContext &&
    'Notification' in window && 'serviceWorker' in navigator;
}

export async function enableNotifications() {
  if (!notificationsSupported()) throw new Error('System notifications are unavailable here. Use HTTPS or localhost in a supported browser.');
  // Call before any other await to preserve the button's user gesture.
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error(permission === 'denied'
    ? 'Notifications are blocked. You can allow them in browser site settings.'
    : 'Notification permission was not granted. You can try again.');
  const registration = await navigator.serviceWorker.register('/notifications-sw.js');
  if (!registration.active) {
    await new Promise((resolve, reject) => {
      const worker = registration.installing || registration.waiting;
      if (!worker) { reject(new Error('Notification worker is unavailable. Try again.')); return; }
      const timer = setTimeout(() => finish(new Error('Notification setup timed out. Try again.')), 10000);
      function finish(error) {
        clearTimeout(timer);
        worker.removeEventListener('statechange', check);
        error ? reject(error) : resolve();
      }
      function check() {
        if (worker.state === 'activated') finish();
        else if (worker.state === 'redundant') finish(new Error('Notification setup failed. Try again.'));
      }
      worker.addEventListener('statechange', check);
      check();
    });
  }
  if (typeof registration.showNotification !== 'function') throw new Error('This browser cannot display system notifications.');
  return registration;
}

export async function showReminderNotification(registration, entries, tag) {
  if (!entries.length || !registration || Notification.permission !== 'granted') return false;
  await registration.showNotification('NearDo nearby reminder', {
    body: entries.length === 1 ? `${entries[0].text} — ${entries[0].label}` : `${entries.length} notes have nearby reminder locations. Open NearDo to review them.`,
    tag,
  });
  return true;
}

export async function closeReminderNotifications(registration, prefix) {
  try {
    const notifications = await registration?.getNotifications();
    notifications?.filter(item => item.tag.startsWith(prefix)).forEach(item => item.close());
  } catch { /* Closing is best effort; in-app state still clears on logout. */ }
}

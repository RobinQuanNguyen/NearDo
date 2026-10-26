import React from 'react';

export default function ReminderBanner({ reminders, onDismiss }) {
  return <div aria-live="polite" aria-relevant="additions">
    {reminders.map(reminder => <div className="reminder-banner" key={reminder.id}>
      <p><strong>Nearby reminder:</strong> {reminder.text} — {reminder.label}</p>
      <button type="button" onClick={() => onDismiss(reminder.id)}>Dismiss reminder</button>
    </div>)}
  </div>;
}

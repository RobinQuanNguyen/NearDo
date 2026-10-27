import React from 'react';
import { BellRing, X } from 'lucide-react';

export default function ReminderBanner({ active, onDismiss, children }) {
  return <div className={active ? 'reminder-banner' : undefined}>
    <div role="status">{active && <strong className="flex items-center gap-2"><BellRing size={18} />Nearby reminder</strong>}</div>
    {children}
    {active && <button className="btn btn-sm btn-outline mt-4" type="button" onClick={onDismiss}><X size={16} />Dismiss reminder</button>}
  </div>;
}

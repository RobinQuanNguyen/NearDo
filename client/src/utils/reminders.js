import { targetStatus } from './distance.js';

export function evaluateEntries(notes, position, previousInside = new Set()) {
  const inside = new Set();
  const entries = [];
  for (const note of notes) {
    if (note.completed || !Array.isArray(note.locations)) continue;
    note.locations.forEach((target, index) => {
      const key = JSON.stringify([note.id, index, target?.latitude, target?.longitude, target?.radiusMeters]);
      const status = targetStatus(position, target);
      if (!status?.near) return;
      inside.add(key);
      if (!previousInside.has(key)) entries.push({ key, noteId: note.id, text: note.text, label: target.label || 'Target location' });
    });
  }
  return { inside, entries };
}

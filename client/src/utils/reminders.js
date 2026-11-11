import { targetStatus } from './distance.js';

export function evaluateEntries(notes, position, previousInside = new Set()) {
  const inside = new Set();
  const entries = [];
  for (const note of notes) {
    if (note.completed || !Array.isArray(note.locations)) continue;
    const matches = [];
    note.locations.forEach(target => {
      const status = targetStatus(position, target);
      if (!status?.near) return;
      matches.push(target.label || 'Target location');
    });
    if (matches.length) {
      inside.add(note.id);
      if (!previousInside.has(note.id)) entries.push({ key: note.id, noteId: note.id, text: note.text, label: [...new Set(matches)].join(', ') });
    }
  }
  return { inside, entries };
}

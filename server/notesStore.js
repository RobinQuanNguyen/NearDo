const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const dataDirectory = path.join(__dirname, 'data');
const notesFile = path.join(dataDirectory, 'notes.json');
let writeQueue = Promise.resolve();

async function readNotes() {
  const notes = JSON.parse(await fs.readFile(notesFile, 'utf8'));
  if (!Array.isArray(notes) || !notes.every(note =>
    note && typeof note.id === 'string' && typeof note.userId === 'string' &&
    typeof note.text === 'string' && typeof note.createdAt === 'string'
  )) {
    throw new Error('notes.json must contain an array of valid notes.');
  }
  return notes;
}

async function initializeStore() {
  await fs.mkdir(dataDirectory, { recursive: true });
  try {
    await fs.writeFile(notesFile, '[]\n', { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  await readNotes();
}

async function writeNotes(notes) {
  // Replace the file only after the complete JSON has been written.
  const temporaryFile = `${notesFile}.tmp`;
  await fs.writeFile(temporaryFile, `${JSON.stringify(notes, null, 2)}\n`);
  await fs.rename(temporaryFile, notesFile);
}

function updateNotes(change) {
  // Serialize the whole read/change/write operation to avoid lost updates.
  const operation = writeQueue.then(async () => {
    const notes = await readNotes();
    const result = change(notes);
    await writeNotes(notes);
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}

function createNote(userId, text) {
  return updateNotes(notes => {
    const note = { id: randomUUID(), userId, text, createdAt: new Date().toISOString() };
    notes.push(note);
    return note;
  });
}

async function getNotesByUser(userId) {
  await writeQueue;
  const notes = await readNotes();
  return notes.filter(note => note.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

function deleteNote(id, userId) {
  return updateNotes(notes => {
    const index = notes.findIndex(note => note.id === id && note.userId === userId);
    if (index === -1) return false;
    notes.splice(index, 1);
    return true;
  });
}

module.exports = { initializeStore, createNote, getNotesByUser, deleteNote };

const { createNote, getNotesByUser, deleteNote } = require('../../notesStore');

function validString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

async function create(req, res) {
  const { userId, text } = req.body || {};
  if (!validString(userId) || !validString(text)) {
    return res.status(400).json({ error: 'userId and text must be non-empty strings.' });
  }
  res.status(201).json(await createNote(userId.trim(), text.trim()));
}

async function list(req, res) {
  if (!validString(req.query.userId)) {
    return res.status(400).json({ error: 'userId must be a non-empty string.' });
  }
  res.json(await getNotesByUser(req.query.userId.trim()));
}

async function remove(req, res) {
  if (!validString(req.params.id) || !validString(req.query.userId)) {
    return res.status(400).json({ error: 'id and userId must be non-empty strings.' });
  }
  const removed = await deleteNote(req.params.id.trim(), req.query.userId.trim());
  if (!removed) return res.status(404).json({ error: 'Note not found.' });
  res.status(204).end();
}

module.exports = { create, list, remove };

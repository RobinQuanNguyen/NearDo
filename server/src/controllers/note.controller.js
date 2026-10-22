const mongoose = require('mongoose');
const Note = require('../models/Note');

function validString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

async function create(req, res) {
  const { userId, text } = req.body || {};
  if (!validString(userId) || !validString(text)) {
    return res.status(400).json({ error: 'userId and text must be non-empty strings.' });
  }
  const note = await Note.create({ userId: userId.trim(), text: text.trim() });
  res.status(201).json(note);
}

async function list(req, res) {
  if (!validString(req.query.userId)) {
    return res.status(400).json({ error: 'userId must be a non-empty string.' });
  }
  const notes = await Note.find({ userId: req.query.userId.trim() })
    .sort({ createdAt: -1, _id: -1 });
  res.json(notes);
}

async function remove(req, res) {
  if (!validString(req.params.id) || !validString(req.query.userId)) {
    return res.status(400).json({ error: 'id and userId must be non-empty strings.' });
  }
  const id = req.params.id.trim();
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  const result = await Note.deleteOne({ _id: id, userId: req.query.userId.trim() });
  if (result.deletedCount === 0) return res.status(404).json({ error: 'Note not found.' });
  res.status(204).end();
}

module.exports = { create, list, remove };

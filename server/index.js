const express = require('express');
const { initializeStore, createNote, getNotesByUser, deleteNote } = require('./notesStore');

const app = express();
const port = process.env.PORT || 3000;
app.use(express.json());

function validString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/notes', async (req, res) => {
  const { userId, text } = req.body || {};
  if (!validString(userId) || !validString(text)) {
    return res.status(400).json({ error: 'userId and text must be non-empty strings.' });
  }
  const note = await createNote(userId.trim(), text.trim());
  res.status(201).json(note);
});

app.get('/notes', async (req, res) => {
  if (!validString(req.query.userId)) {
    return res.status(400).json({ error: 'userId must be a non-empty string.' });
  }
  res.json(await getNotesByUser(req.query.userId.trim()));
});

app.delete('/notes/:id', async (req, res) => {
  if (!validString(req.params.id) || !validString(req.query.userId)) {
    return res.status(400).json({ error: 'id and userId must be non-empty strings.' });
  }
  const removed = await deleteNote(req.params.id.trim(), req.query.userId.trim());
  if (!removed) return res.status(404).json({ error: 'Note not found.' });
  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  console.error('Notes API error:', error);
  res.status(500).json({ error: 'Unable to process notes. Please try again.' });
});

async function startServer() {
  await initializeStore();
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

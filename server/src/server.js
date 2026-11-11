const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const { connectDB } = require('./lib/db');
const noteRoutes = require('./routes/note.routes');
const authRoutes = require('./routes/auth.routes');
const User = require('./models/User');
const { getJwtSecret } = require('./lib/token');

const app = express();
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/notes', noteRoutes);
app.use('/api/auth', authRoutes);

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  console.error('Notes API error:', error);
  res.status(500).json({ error: 'Unable to process notes. Please try again.' });
});

async function startServer() {
  try {
    process.loadEnvFile(path.join(__dirname, '..', '.env'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error('Unable to read server/.env. Check its permissions and format.');
  }
  getJwtSecret();
  await connectDB();
  // Do not accept signups until the unique email index is ready.
  try {
    await User.init();
  } catch {
    throw new Error('Unable to initialize the user collection and email index. Check database permissions and existing email duplicates.');
  }
  const server = app.listen(process.env.PORT || 3000, process.env.HOST || undefined, (error) => {
    if (error) return; // Express also calls this callback when listening fails.
    console.log(`Server running at http://localhost:${server.address().port}`);
  });
  server.on('error', async (error) => {
    console.error(`HTTP server failed to start (${error.code || 'unknown error'}). Check PORT and whether another server is running.`);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}

startServer().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});

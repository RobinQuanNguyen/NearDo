const path = require('node:path');
const fs = require('node:fs/promises');
const mongoose = require('mongoose');
const { connectDB } = require('../src/lib/db');

async function backup() {
  process.loadEnvFile(path.join(__dirname, '..', '.env'));
  await connectDB();
  // Read raw documents so legacy string owners and BSON types are preserved.
  const notes = await mongoose.connection.db.collection('notes').find({}).toArray();
  const directory = path.join(__dirname, '..', 'data', 'backups');
  await fs.mkdir(directory, { recursive: true });
  const file = path.join(directory, `notes-before-auth-${Date.now()}.json`);
  const json = mongoose.mongo.BSON.EJSON.stringify(notes, { relaxed: false });
  await fs.writeFile(file, json, { flag: 'wx' });
  const verified = mongoose.mongo.BSON.EJSON.parse(await fs.readFile(file, 'utf8'));
  if (verified.length !== notes.length) throw new Error('Backup verification failed.');
  console.log(`Verified backup of ${notes.length} notes: ${file}`);
}

backup().catch(() => {
  console.error('Notes backup failed. Check database access and local file permissions.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());

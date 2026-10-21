const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    throw new Error('Set MONGODB_URI (or MONGO_URI) in server/.env before starting the backend.');
  }
  try {
    const options = {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      dbName: process.env.DB_NAME || 'notes_app',
    };
    if (process.env.MONGODB_USERNAME) options.user = process.env.MONGODB_USERNAME;
    if (process.env.MONGODB_PASSWORD) options.pass = process.env.MONGODB_PASSWORD;
    await mongoose.connect(uri, options);
    await mongoose.connection.db.command({ ping: 1 });
    console.log('MongoDB connected (ping successful). Notes still use the JSON file.');
  } catch {
    await mongoose.disconnect().catch(() => {});
    // Driver messages can contain credentials or hostnames; keep this safe.
    throw new Error('MongoDB connection failed. Check the URI, database availability, credentials, and network access.');
  }
}

module.exports = { connectDB };

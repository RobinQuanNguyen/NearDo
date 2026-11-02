const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { randomBytes } = require('node:crypto');
const { setSessionCookie, clearSessionCookie } = require('../lib/token');

// Unknown accounts still perform a password comparison.
let dummyHash;

async function signup(req, res) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => !['name', 'email', 'password'].includes(key))) {
    return res.status(400).json({ error: 'Provide name, email and password only.' });
  }
  const { name, email, password } = body;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ error: 'Name must contain between 1 and 100 characters.' });
  }
  if (typeof email !== 'string' || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  // Reject long UTF-8 passwords instead of silently letting bcrypt truncate them.
  if (typeof password !== 'string' || [...password].length < 8 || bcrypt.truncates(password)) {
    return res.status(400).json({ error: 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.' });
  }
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash });
    return res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } });
  } catch (error) {
    // The unique index also handles simultaneous signups for the same email.
    if (error.code === 11000) return res.status(409).json({ error: 'An account with this email already exists.' });
    return res.status(500).json({ error: 'Unable to create your account. Please try again.' });
  }
}

async function login(req, res) {
  res.set('Cache-Control', 'no-store');
  const { email, password } = req.body || {};
  const invalid = () => res.status(401).json({ error: 'Invalid email or password.' });
  if (typeof email !== 'string' || !email.trim() || email.trim().length > 254 ||
      typeof password !== 'string' || !password || bcrypt.truncates(password)) return invalid();
  let stage = 'account lookup';
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    stage = 'password verification';
    if (!dummyHash && !user) dummyHash = bcrypt.hash(randomBytes(32).toString('hex'), 12);
    const matches = await bcrypt.compare(password, user ? user.passwordHash : await dummyHash);
    if (!user || !matches) return invalid();
    stage = 'session cookie creation';
    setSessionCookie(res, user.id);
    return res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    // Report only a fixed stage name, never credentials, tokens or database details.
    console.error(`Login failed during ${stage}.`);
    return res.status(500).json({ error: 'Unable to log in. Please try again.' });
  }
}

function logout(req, res) {
  res.set('Cache-Control', 'no-store');
  clearSessionCookie(res);
  return res.status(204).end();
}

module.exports = { signup, login, logout };

const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { COOKIE_NAME, getJwtSecret } = require('../lib/token');

async function requireAuth(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const unauthorized = () => res.status(401).json({ error: 'Please log in to continue.' });
  let claims;
  try {
    const cookies = (req.headers.cookie || '').split(';').map(value => value.trim());
    const sessions = cookies.filter(value => value.startsWith(`${COOKIE_NAME}=`));
    if (sessions.length !== 1) return unauthorized();
    const token = decodeURIComponent(sessions[0].slice(COOKIE_NAME.length + 1));
    claims = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (typeof claims.sub !== 'string' || !mongoose.isObjectIdOrHexString(claims.sub) ||
        !Number.isFinite(claims.exp)) return unauthorized();
  } catch {
    return unauthorized();
  }
  try {
    const user = await User.findById(claims.sub).select('_id name email');
    if (!user) return unauthorized();
    req.user = user;
  } catch {
    return res.status(503).json({ error: 'Unable to check your session. Please try again.' });
  }
  return next();
}

module.exports = requireAuth;

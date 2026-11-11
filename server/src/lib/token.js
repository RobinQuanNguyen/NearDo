const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'neardo_session';
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret.trim(), 'utf8') < 32) {
    throw new Error('Set JWT_SECRET in server/.env to a random secret of at least 32 bytes.');
  }
  return secret;
}

function cookieOptions() {
  return { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' };
}

function setSessionCookie(res, userId) {
  const token = jwt.sign({}, getJwtSecret(), {
    algorithm: 'HS256', subject: String(userId), expiresIn: SESSION_SECONDS,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_SECONDS * 1000 });
}

function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

module.exports = { COOKIE_NAME, getJwtSecret, setSessionCookie, clearSessionCookie };

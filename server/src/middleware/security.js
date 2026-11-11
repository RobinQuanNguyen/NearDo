// A custom header forces cross-origin browsers to preflight. This app never enables
// CORS, so an attacker cannot send it. Fetch Metadata adds defense in depth.
function csrfProtection(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  if (req.get('X-NearDo-Request') !== '1' ||
      ['cross-site', 'same-site'].includes(req.get('Sec-Fetch-Site'))) {
    return res.status(403).json({ error: 'Request origin could not be verified. Reload NearDo and try again.' });
  }
  next();
}

function authRateLimit({ limit = 60, windowMs = 15 * 60 * 1000, maxEntries = 10000, now = Date.now } = {}) {
  const entries = new Map();
  return (req, res, next) => {
    if (req.method !== 'POST') return next();
    const time = now();
    for (const [key, entry] of entries) if (entry.reset <= time) entries.delete(key);
    const key = req.ip;
    let entry = entries.get(key);
    if (!entry && entries.size < maxEntries) {
      entry = { count: 0, reset: time + windowMs };
      entries.set(key, entry);
    }
    if (!entry || ++entry.count > limit) {
      res.set('Retry-After', String(Math.ceil(((entry?.reset || time + windowMs) - time) / 1000)));
      return res.status(429).json({ error: 'Too many authentication attempts. Please try again later.' });
    }
    next();
  };
}
module.exports = { csrfProtection, authRateLimit };

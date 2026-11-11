const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const authRoutes = require('./routes/auth.routes');
const noteRoutes = require('./routes/note.routes');
const { csrfProtection, authRateLimit } = require('./middleware/security');

function createApp({ staticDir, limiter = authRateLimit() } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Only Azure's directly connected ingress is trusted. Never trust the entire XFF chain.
  // Keep this disabled locally; Azure must remain the sole public ingress.
  if (process.env.WEBSITE_INSTANCE_ID) app.set('trust proxy', 1);
  app.use((req, res, next) => { res.set('X-Content-Type-Options', 'nosniff'); next(); });
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use(csrfProtection);
  app.use('/api/auth', limiter);
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/auth', authRoutes);
  app.use('/notes', noteRoutes);
  app.use((req, res, next) => {
    if (/^\/(api|notes)/i.test(req.path)) return res.status(404).json({ error: 'Route not found.' });
    next();
  });
  const packaged = path.resolve(__dirname, '../public');
  const publicDir = staticDir || (fs.existsSync(packaged) ? packaged : path.resolve(__dirname, '../../client/dist'));
  app.use(express.static(publicDir, { index: false, redirect: false }));
  // The current UI has only one URL; do not disguise missing assets/routes as HTML.
  app.get('/', (req, res, next) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(publicDir, 'index.html'), error => { if (error) next(error); });
  });
  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status === 404 ? 404 : error.type === 'entity.parse.failed' ? 400 : error.type === 'entity.too.large' ? 413 : 500;
    // Never log request bodies, driver errors, tokens, or stack traces.
    res.status(status).json({ error: status === 400 ? 'Request body must be valid JSON.' : status === 413 ? 'Request body is too large.' : status === 404 ? 'Route not found.' : 'Unable to process request. Please try again.' });
  });
  return app;
}
module.exports = { createApp };

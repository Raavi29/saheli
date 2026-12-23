const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const { createAuth } = require('./auth');
const { BadInput } = require('./input');

const MAP_TILES = ['https://*.tile.openstreetmap.org', 'https://*.tile.opentopomap.org', 'https://server.arcgisonline.com'];

function createApp(db, { uploadDir, staticDir, quiet = false, limits = true }) {
  const app = express();
  const auth = createAuth(db);
  const addLog = db.prepare('INSERT INTO activity_log (type, message, message_hi) VALUES (?, ?, ?)');
  const log = (type, message, messageHi) => addLog.run(type, message, messageHi);

  app.use(helmet({
    contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:', 'blob:', ...MAP_TILES], upgradeInsecureRequests: null } },
    // OpenStreetMap refuses map requests that do not say which site they come from.
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    strictTransportSecurity: false,
  }));
  if (!quiet) app.use(morgan('dev', { skip: (req) => !req.originalUrl.startsWith('/api') }));
  app.use(express.json({ limit: '100kb' }));

  const limit = (minutes, count) => rateLimit({
    windowMs: minutes * 60 * 1000, limit: count, skip: () => !limits, message: { error: 'Too many tries. Wait a few minutes.' },
  });
  app.use('/api', limit(1, 300));
  app.use(['/api/auth/login', '/api/auth/register'], limit(15, 30));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', require('./routes/auth')(db, auth));
  app.use('/api/admin', require('./routes/admin')(db, auth));
  app.use('/api', require('./routes/shop')(db, auth, log));
  app.use('/api', require('./routes/work')(db, auth, log, path.resolve(uploadDir)));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  if (staticDir && fs.existsSync(path.join(staticDir, 'index.html'))) {
    app.use(express.static(staticDir));
    app.use((req, res) => res.sendFile('index.html', { root: path.resolve(staticDir) }));
  }

  app.use((err, req, res, next) => {
    if (err instanceof BadInput) return res.status(err.status).json({ error: err.message });
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'The photo is too big. 5 MB is the most.' });
    if (err.name === 'MulterError' || (err.status >= 400 && err.status < 500)) return res.status(400).json({ error: 'The request could not be read.' });
    console.error(err);
    res.status(500).json({ error: 'Something broke on the server. Try again.' });
  });
  return app;
}

module.exports = { createApp };

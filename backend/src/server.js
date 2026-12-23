const path = require('path');
const root = path.join(__dirname, '..');
require('dotenv').config({ path: path.join(root, '.env'), quiet: true });
const { openDb } = require('./db/schema');
const { createApp } = require('./app');

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '127.0.0.1';
const inRoot = (p) => path.resolve(root, p);

let db;
try {
  db = openDb(inRoot(process.env.DB_PATH || 'saheli.db'));
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
const app = createApp(db, {
  uploadDir: inRoot(process.env.UPLOAD_DIR || 'uploads'),
  staticDir: inRoot('../frontend/dist'),
});

const server = app.listen(port, host, (err) => {
  if (err) {
    console.error(`Could not start on port ${port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Saheli is running at http://localhost:${port}`);
  if (!db.prepare('SELECT 1 FROM users').get()) console.log('The database is empty. Run "npm run seed" for the demo data.');
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => { db.close(); process.exit(0); });
    server.closeIdleConnections();
  });
}

// Makes the first administrator for a real (not demo) database.
// Usage: npm run admin -- "Full Name" name@example.com
const path = require('path');
const root = path.join(__dirname, '..', '..');
require('dotenv').config({ path: path.join(root, '.env'), quiet: true });
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { openDb } = require('./schema');

const [name, email] = process.argv.slice(2);
if (!name || !email?.includes('@')) {
  console.error('Usage: npm run admin -- "Full Name" name@example.com');
  process.exit(1);
}
const db = openDb(path.resolve(root, process.env.DB_PATH || 'saheli.db'));
const password = crypto.randomBytes(9).toString('base64url');
db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')").run(name, email, bcrypt.hashSync(password, 10));
console.log(`Administrator ${email} is ready. The password is ${password}. It is not shown again.`);

const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const { BadInput, text, oneOf } = require('../input');
const { getSetting } = require('../db/schema');
const { CATEGORIES } = require('./shop');
const DEMO = require('../db/demo');

module.exports = function authRoutes(db, auth) {
  const router = express.Router();
  const byEmail = db.prepare('SELECT id, password FROM users WHERE email = ?');
  const decoy = bcrypt.hashSync('nobody has this password', 10);
  const session = (id) => {
    const user = auth.findUser(id);
    return { token: auth.sign(user), user };
  };

  router.get('/demo', (req, res) => res.json({ accounts: getSetting(db, 'sample_data') ? DEMO : [] }));

  router.post('/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const user = byEmail.get(String(email ?? '').trim());
    // Always check a hash, so the answer takes as long for an unknown email.
    const ok = bcrypt.compareSync(String(password ?? ''), user?.password ?? decoy);
    if (!user || !ok) return res.status(401).json({ error: 'Wrong email or password.' });
    res.json(session(user.id));
  });

  router.post('/register', (req, res) => {
    const b = req.body ?? {};
    const role = oneOf(b.role, 'Account type', ['user', 'saheli', 'business', 'factory']);
    const name = text(b.name, 'Name', { required: true });
    const email = text(b.email, 'Email', { required: true });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadInput('This does not look like an email address.');
    const password = typeof b.password === 'string' ? b.password : '';
    if (password.length < 8 || password.length > 72) throw new BadInput('Use a password with 8 to 72 characters.');
    const area = text(b.area, 'Area', { required: true });
    const phone = text(b.phone, 'Phone', { max: 20 });
    const company = role === 'factory' ? text(b.company, 'Company name', { required: true }) : '';
    const shop = role === 'business' && {
      name: text(b.shop_name, 'Shop name', { required: true }),
      category: oneOf(b.category, 'Category', CATEGORIES),
    };
    if (byEmail.get(email)) throw new BadInput('There is already an account with this email.', 409);

    const id = db.transaction(() => {
      const { lastInsertRowid } = db.prepare('INSERT INTO users (name, email, password, role, area, phone, company) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(name, email, bcrypt.hashSync(password, 10), role, area, phone, company);
      if (role === 'saheli') {
        db.prepare('INSERT INTO sahelis (user_id, ref_code) VALUES (?, ?)').run(lastInsertRowid, crypto.randomBytes(4).toString('hex'));
      }
      if (shop) db.prepare('INSERT INTO businesses (user_id, name, category, address) VALUES (?, ?, ?, ?)').run(lastInsertRowid, shop.name, shop.category, area);
      return lastInsertRowid;
    })();
    res.status(201).json(session(id));
  });

  router.get('/me', auth.signedIn, (req, res) => res.json({ user: req.user }));

  return router;
};

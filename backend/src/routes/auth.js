// src/routes/auth.js
const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { getDb } = require('../db/schema');
const { auth } = require('../middleware/auth');
const router   = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const db   = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const match = bcrypt.compareSync(password, user.password);
  if (!match) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user.id, uuid: user.uuid, email: user.email, name: user.name, name_hi: user.name_hi, role: user.role, area: user.area },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  // If saheli, get saheli details
  let saheliProfile = null;
  if (user.role === 'saheli') {
    saheliProfile = db.prepare('SELECT * FROM sahelis WHERE user_id = ?').get(user.id);
  }

  res.json({ token, user: { id: user.id, uuid: user.uuid, name: user.name, name_hi: user.name_hi, email: user.email, role: user.role, area: user.area, phone: user.phone }, saheliProfile });
});

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  const db   = getDb();
  const user = db.prepare('SELECT id, uuid, name, name_hi, email, role, area, phone, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let saheliProfile = null;
  if (user.role === 'saheli') {
    saheliProfile = db.prepare('SELECT * FROM sahelis WHERE user_id = ?').get(user.id);
  }

  res.json({ user, saheliProfile });
});

// GET /api/auth/users  (admin only via direct call in admin routes, but exposed for demo)
router.get('/users', auth, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  const db    = getDb();
  const users = db.prepare('SELECT id, uuid, name, name_hi, email, role, area, phone, created_at FROM users ORDER BY role, name').all();
  res.json({ users });
});

module.exports = router;

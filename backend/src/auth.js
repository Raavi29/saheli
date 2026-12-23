const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { getSetting, setSetting } = require('./db/schema');

function createAuth(db) {
  let secret = process.env.JWT_SECRET || getSetting(db, 'jwt_secret');
  if (!secret) {
    secret = crypto.randomBytes(48).toString('hex');
    setSetting(db, 'jwt_secret', secret);
  }
  const findUser = db.prepare(`
    SELECT u.id, u.name, u.name_hi, u.email, u.role, u.area, u.phone, u.company, s.id AS saheli_id
    FROM users u LEFT JOIN sahelis s ON s.user_id = u.id WHERE u.id = ?`);

  return {
    findUser: (id) => findUser.get(id),
    sign: (user) => jwt.sign({ id: user.id }, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }),

    // The token only says who it is. The role is read from the database each time,
    // so changing or removing an account takes effect at once.
    signedIn(req, res, next) {
      const token = (req.headers.authorization || '').replace(/^Bearer /, '');
      try {
        req.user = findUser.get(jwt.verify(token, secret, { algorithms: ['HS256'] }).id);
      } catch { /* missing, wrong or expired */ }
      if (!req.user) return res.status(401).json({ error: 'Please sign in again.' });
      next();
    },
    only: (...roles) => (req, res, next) => (roles.includes(req.user.role)
      ? next()
      : res.status(403).json({ error: 'Your account cannot do this.' })),
  };
}

module.exports = { createAuth };

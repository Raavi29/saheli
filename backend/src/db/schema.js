const Database = require('better-sqlite3');
const { RULES } = require('../rules');

const VERSION = 2;

function openDb(file) {
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  const version = db.pragma('user_version', { simple: true });
  const isOld = version < VERSION && db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'users'").get();
  if (isOld) {
    db.close();
    throw new Error(`${file} was made by an older version of Saheli. Move or delete it, then run "npm run seed" again.`);
  }
  createTables(db);
  db.pragma(`user_version = ${VERSION}`);
  return db;
}

function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY,
      name       TEXT NOT NULL,
      name_hi    TEXT NOT NULL DEFAULT '',
      email      TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password   TEXT NOT NULL,
      role       TEXT NOT NULL CHECK (role IN ('admin','business','factory','saheli','user')),
      area       TEXT NOT NULL DEFAULT '',
      phone      TEXT NOT NULL DEFAULT '',
      company    TEXT NOT NULL DEFAULT '',            -- factories only
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sahelis (
      id        INTEGER PRIMARY KEY,
      user_id   INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      ref_code  TEXT NOT NULL UNIQUE,                 -- goes in the link she shares
      lat       REAL,
      lng       REAL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS businesses (
      id          INTEGER PRIMARY KEY,
      user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name        TEXT NOT NULL,
      name_hi     TEXT NOT NULL DEFAULT '',
      category    TEXT NOT NULL,
      address     TEXT NOT NULL DEFAULT '',
      lat         REAL,
      lng         REAL,
      sub_expires TEXT                                -- the paid plan runs until this day
    );

    CREATE TABLE IF NOT EXISTS subscription_payments (
      id          INTEGER PRIMARY KEY,
      business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      amount      REAL NOT NULL,
      paid_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY,
      business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      name        TEXT NOT NULL,
      name_hi     TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      price       REAL NOT NULL CHECK (price > 0),
      category    TEXT NOT NULL,
      emoji       TEXT NOT NULL DEFAULT '📦',
      in_stock    INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id           INTEGER PRIMARY KEY,
      customer_id  INTEGER NOT NULL REFERENCES users(id),
      business_id  INTEGER NOT NULL REFERENCES businesses(id),
      referred_by  INTEGER REFERENCES sahelis(id),    -- whose link the customer used
      subtotal     REAL NOT NULL,
      delivery_fee REAL NOT NULL,
      status       TEXT NOT NULL DEFAULT 'placed'
                   CHECK (status IN ('placed','confirmed','delivering','delivered','cancelled')),
      name         TEXT NOT NULL,
      phone        TEXT NOT NULL,
      block        TEXT NOT NULL,
      landmark     TEXT NOT NULL DEFAULT '',
      pay_method   TEXT NOT NULL CHECK (pay_method IN ('cash','upi')),
      rating       INTEGER CHECK (rating BETWEEN 1 AND 5),
      placed_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      delivered_at TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id         INTEGER PRIMARY KEY,
      order_id   INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      name       TEXT NOT NULL,                       -- name and price on the day it was bought
      name_hi    TEXT NOT NULL DEFAULT '',
      qty        INTEGER NOT NULL CHECK (qty > 0),
      price      REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS deliveries (
      id         INTEGER PRIMARY KEY,
      order_id   INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
      saheli_id  INTEGER REFERENCES sahelis(id),      -- empty until someone accepts it
      status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','accepted','delivered')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id          INTEGER PRIMARY KEY,
      factory_id  INTEGER NOT NULL REFERENCES users(id),
      task_name   TEXT NOT NULL,
      task_hi     TEXT NOT NULL DEFAULT '',
      quantity    INTEGER NOT NULL CHECK (quantity > 0),
      pay_per_pc  REAL NOT NULL CHECK (pay_per_pc > 0),
      deadline    TEXT,
      saheli_id   INTEGER REFERENCES sahelis(id),     -- empty until someone accepts it
      status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','working','submitted','approved')),
      proof_file  TEXT,
      sent_back   TEXT NOT NULL DEFAULT '',           -- why the factory returned the proof
      posted_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      approved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS survey_responses (
      id           INTEGER PRIMARY KEY,
      user_id      INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      block        TEXT NOT NULL,
      need_grocery INTEGER NOT NULL,
      need_food    INTEGER NOT NULL,
      need_tailor  INTEGER NOT NULL,
      need_organic INTEGER NOT NULL,
      monthly_spend REAL NOT NULL,
      workshop     TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id         INTEGER PRIMARY KEY,
      type       TEXT NOT NULL,
      message    TEXT NOT NULL,
      message_hi TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS orders_by_shop ON orders(business_id, placed_at);
    CREATE INDEX IF NOT EXISTS orders_by_customer ON orders(customer_id, placed_at);

    -- Totals are always counted from finished work, never typed in or stored twice.
    DROP VIEW IF EXISTS saheli_totals;
    CREATE VIEW saheli_totals AS
      SELECT id AS saheli_id, tasks_done, orders_gen, deliveries,
             ROUND(task_pay + orders_gen * ${RULES.REFERRAL_PAY} + deliveries * ${RULES.DELIVERY_PAY}, 2) AS earnings
      FROM (
        SELECT s.id,
          (SELECT COUNT(*) FROM tasks t WHERE t.saheli_id = s.id AND t.status = 'approved') AS tasks_done,
          (SELECT COALESCE(SUM(quantity * pay_per_pc), 0) FROM tasks t WHERE t.saheli_id = s.id AND t.status = 'approved') AS task_pay,
          (SELECT COUNT(*) FROM orders o WHERE o.referred_by = s.id AND o.status = 'delivered') AS orders_gen,
          (SELECT COUNT(*) FROM deliveries d WHERE d.saheli_id = s.id AND d.status = 'delivered') AS deliveries
        FROM sahelis s
      );
  `);
}

const getSetting = (db, key) => db.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value;
const setSetting = (db, key, value) => db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);

module.exports = { openDb, getSetting, setSetting };

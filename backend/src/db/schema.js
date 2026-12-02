// src/db/schema.js
const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || './saheli.db';

let db;

function getDb() {
  if (!db) {
    db = new Database(path.resolve(DB_PATH));
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initDb() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid       TEXT UNIQUE NOT NULL,
      name       TEXT NOT NULL,
      name_hi    TEXT,
      email      TEXT UNIQUE NOT NULL,
      password   TEXT NOT NULL,
      role       TEXT NOT NULL CHECK(role IN ('admin','business','factory','saheli','user')),
      area       TEXT,
      phone      TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sahelis (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER UNIQUE REFERENCES users(id),
      score       INTEGER DEFAULT 0,
      badge       TEXT DEFAULT 'Bronze',
      earnings    REAL DEFAULT 0,
      tasks_done  INTEGER DEFAULT 0,
      orders_gen  INTEGER DEFAULT 0,
      deliveries  INTEGER DEFAULT 0,
      lat         REAL DEFAULT 30.3165,
      lng         REAL DEFAULT 77.9010,
      is_active   INTEGER DEFAULT 1,
      joined_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS businesses (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER REFERENCES users(id),
      name         TEXT NOT NULL,
      name_hi      TEXT,
      category     TEXT,
      address      TEXT,
      lat          REAL,
      lng          REAL,
      subscribed   INTEGER DEFAULT 0,
      sub_expires  DATETIME,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      business_id  INTEGER REFERENCES businesses(id),
      name         TEXT NOT NULL,
      name_hi      TEXT,
      description  TEXT,
      price        REAL NOT NULL,
      category     TEXT,
      emoji        TEXT DEFAULT '📦',
      in_stock     INTEGER DEFAULT 1,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid          TEXT UNIQUE NOT NULL,
      customer_id   INTEGER REFERENCES users(id),
      saheli_id     INTEGER REFERENCES sahelis(id),
      business_id   INTEGER REFERENCES businesses(id),
      total         REAL NOT NULL,
      delivery_fee  REAL DEFAULT 20,
      status        TEXT DEFAULT 'placed' CHECK(status IN ('placed','confirmed','delivering','delivered','cancelled')),
      address       TEXT,
      block         TEXT,
      pay_method    TEXT DEFAULT 'COD',
      placed_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
      delivered_at  DATETIME
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id   INTEGER REFERENCES orders(id),
      product_id INTEGER REFERENCES products(id),
      qty        INTEGER NOT NULL,
      price      REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS task_orders (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      company     TEXT NOT NULL,
      task_name   TEXT NOT NULL,
      task_hi     TEXT,
      quantity    INTEGER NOT NULL,
      pay_per_pc  REAL NOT NULL,
      deadline    TEXT,
      saheli_id   INTEGER REFERENCES sahelis(id),
      status      TEXT DEFAULT 'Pending' CHECK(status IN ('Pending','In Progress','Completed','Approved')),
      proof_url   TEXT,
      posted_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      approved_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS deliveries (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id     INTEGER REFERENCES orders(id),
      saheli_id    INTEGER REFERENCES sahelis(id),
      pickup_from  TEXT,
      drop_to      TEXT,
      earn         REAL DEFAULT 25,
      status       TEXT DEFAULT 'pending' CHECK(status IN ('pending','accepted','delivered')),
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      type       TEXT,
      message    TEXT,
      message_hi TEXT,
      ref_id     INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS survey_responses (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      block        TEXT,
      need_grocery INTEGER DEFAULT 0,
      need_food    INTEGER DEFAULT 0,
      need_tailor  INTEGER DEFAULT 0,
      need_organic INTEGER DEFAULT 0,
      monthly_spend REAL DEFAULT 0,
      pay_premium  INTEGER DEFAULT 0,
      workshop_interest TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('✅ Database schema initialized');
  return db;
}

module.exports = { getDb, initDb };

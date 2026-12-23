const express = require('express');
const { RULES, scoreOf } = require('../rules');
const { getSetting } = require('../db/schema');

/** Numbers for the administrator. Everything is counted from the tables. */
module.exports = function adminRoutes(db, auth) {
  const router = express.Router();
  router.use(auth.signedIn, auth.only('admin'));
  const one = (sql) => db.prepare(sql).pluck().get();

  router.get('/overview', (req, res) => {
    // Names and home locations of the women who work here are for the administrator only.
    const sahelis = db.prepare(`
      SELECT s.id, s.lat, s.lng, u.name, u.name_hi, u.area, t.*
      FROM sahelis s JOIN users u ON u.id = s.user_id JOIN saheli_totals t ON t.saheli_id = s.id
      WHERE s.is_active = 1`).all().map((s) => ({ ...s, ...scoreOf(s) })).sort((a, b) => b.score - a.score || b.earnings - a.earnings);
    res.json({
      sample: Boolean(getSetting(db, 'sample_data')),
      sahelis,
      shops: db.prepare('SELECT id, name, name_hi, category, address, lat, lng FROM businesses').all(),
      activity: db.prepare('SELECT * FROM activity_log ORDER BY created_at DESC, id DESC LIMIT 20').all(),
      stats: {
        paid_to_sahelis: one('SELECT COALESCE(SUM(earnings), 0) FROM saheli_totals'),
        orders_delivered: one("SELECT COUNT(*) FROM orders WHERE status = 'delivered'"),
        orders_waiting: one("SELECT COUNT(*) FROM orders WHERE status IN ('placed','confirmed','delivering')"),
        tasks_done: one("SELECT COUNT(*) FROM tasks WHERE status = 'approved'"),
        tasks_waiting: one("SELECT COUNT(*) FROM tasks WHERE status != 'approved'"),
        shops: one('SELECT COUNT(*) FROM businesses'),
        shops_subscribed: one('SELECT COUNT(*) FROM businesses WHERE sub_expires > CURRENT_TIMESTAMP'),
      },
    });
  });

  router.get('/revenue', (req, res) => {
    const monthly = db.prepare(`
      WITH RECURSIVE months(m) AS (
        SELECT date('now', 'start of month', '-5 months') UNION ALL SELECT date(m, '+1 month') FROM months WHERE m < date('now', 'start of month')
      )
      SELECT strftime('%Y-%m', m) AS month,
        (SELECT COALESCE(SUM(amount), 0) FROM subscription_payments WHERE strftime('%Y-%m', paid_at) = strftime('%Y-%m', m)) AS subscriptions,
        (SELECT COALESCE(SUM(quantity * pay_per_pc), 0) * ${RULES.TASK_FEE} FROM tasks
          WHERE status = 'approved' AND strftime('%Y-%m', approved_at) = strftime('%Y-%m', m)) AS task_fees,
        (SELECT COALESCE(SUM(subtotal), 0) * ${RULES.SHOP_COMMISSION} FROM orders
          WHERE status = 'delivered' AND strftime('%Y-%m', delivered_at) = strftime('%Y-%m', m)) AS commission,
        (SELECT COALESCE(SUM(delivery_fee), 0) FROM orders
          WHERE status = 'delivered' AND strftime('%Y-%m', delivered_at) = strftime('%Y-%m', m)) AS delivery_fees
      FROM months`).all();
    const ratings = db.prepare('SELECT rating AS stars, COUNT(*) AS n FROM orders WHERE rating IS NOT NULL GROUP BY rating ORDER BY rating DESC').all();
    res.json({ monthly, ratings, rules: RULES });
  });

  router.get('/survey', (req, res) => {
    const needs = ['grocery', 'food', 'tailor', 'organic'].map((n) => `ROUND(AVG(need_${n}) * 100) AS ${n}`).join(', ');
    res.json({
      total: one('SELECT COUNT(*) FROM survey_responses'),
      spend: one('SELECT ROUND(AVG(monthly_spend)) FROM survey_responses'),
      overall: db.prepare(`SELECT ${needs} FROM survey_responses`).get(),
      by_block: db.prepare(`SELECT block, COUNT(*) AS answers, ${needs} FROM survey_responses GROUP BY block ORDER BY block`).all(),
      workshops: db.prepare('SELECT workshop, COUNT(*) AS votes FROM survey_responses GROUP BY workshop ORDER BY votes DESC').all(),
      products: Object.fromEntries(db.prepare('SELECT category, COUNT(*) AS n FROM products WHERE in_stock = 1 GROUP BY category').all().map((r) => [r.category, r.n])),
    });
  });

  router.get('/users', (req, res) => {
    res.json({ users: db.prepare('SELECT id, name, name_hi, email, role, area, phone, company, created_at FROM users ORDER BY role, name').all() });
  });

  return router;
};

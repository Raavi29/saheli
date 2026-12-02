// src/routes/api.js  — all main API routes
const express  = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb }      = require('../db/schema');
const { auth, requireRole } = require('../middleware/auth');
const router   = express.Router();

// ════════════════════════════════════════
// PRODUCTS
// ════════════════════════════════════════
router.get('/products', (req, res) => {
  const db = getDb();
  const { category } = req.query;
  let query = `
    SELECT p.*, b.name as biz_name, b.name_hi as biz_name_hi, b.category as biz_category
    FROM products p JOIN businesses b ON b.id = p.business_id
    WHERE p.in_stock = 1
  `;
  const params = [];
  if (category && category !== 'All') { query += ' AND p.category = ?'; params.push(category); }
  query += ' ORDER BY p.category, p.name';
  res.json({ products: db.prepare(query).all(...params) });
});

router.post('/products', auth, requireRole('business', 'admin'), (req, res) => {
  const { name, name_hi, description, price, category, emoji, business_id } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'name and price required' });
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO products (business_id, name, name_hi, description, price, category, emoji) VALUES (?,?,?,?,?,?,?)'
  ).run(business_id, name, name_hi || '', description || '', price, category || 'Other', emoji || '📦');
  res.status(201).json({ id: result.lastInsertRowid, message: 'Product created' });
});

// ════════════════════════════════════════
// BUSINESSES
// ════════════════════════════════════════
router.get('/businesses', auth, (req, res) => {
  const db = getDb();
  const businesses = db.prepare(`
    SELECT b.*, u.name as owner_name, u.phone as owner_phone,
           (SELECT COUNT(*) FROM products p WHERE p.business_id = b.id AND p.in_stock = 1) as product_count,
           (SELECT COUNT(*) FROM orders o WHERE o.business_id = b.id) as order_count
    FROM businesses b JOIN users u ON u.id = b.user_id
    ORDER BY b.subscribed DESC, b.name
  `).all();
  res.json({ businesses });
});

router.post('/businesses', auth, requireRole('admin'), (req, res) => {
  const { name, name_hi, category, address, lat, lng } = req.body;
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO businesses (user_id, name, name_hi, category, address, lat, lng) VALUES (?,?,?,?,?,?,?)'
  ).run(req.user.id, name, name_hi || '', category || '', address || '', lat || 30.3165, lng || 77.9010);
  res.status(201).json({ id: result.lastInsertRowid });
});

// ════════════════════════════════════════
// ORDERS
// ════════════════════════════════════════
router.get('/orders', auth, (req, res) => {
  const db = getDb();
  let query;
  let params = [];

  if (req.user.role === 'admin') {
    query = `SELECT o.*, u.name as customer_name, b.name as biz_name FROM orders o
             JOIN users u ON u.id = o.customer_id
             JOIN businesses b ON b.id = o.business_id
             ORDER BY o.placed_at DESC LIMIT 50`;
  } else if (req.user.role === 'business') {
    const biz = db.prepare('SELECT id FROM businesses WHERE user_id = ?').get(req.user.id);
    if (!biz) return res.json({ orders: [] });
    query  = `SELECT o.*, u.name as customer_name FROM orders o JOIN users u ON u.id = o.customer_id WHERE o.business_id = ? ORDER BY o.placed_at DESC LIMIT 20`;
    params = [biz.id];
  } else if (req.user.role === 'user') {
    query  = `SELECT o.*, b.name as biz_name FROM orders o JOIN businesses b ON b.id = o.business_id WHERE o.customer_id = ? ORDER BY o.placed_at DESC`;
    params = [req.user.id];
  } else {
    return res.status(403).json({ error: 'Not allowed' });
  }
  res.json({ orders: db.prepare(query).all(...params) });
});

router.post('/orders', auth, (req, res) => {
  const db = getDb();
  const { items, business_id, address, block, pay_method, total } = req.body;
  if (!items?.length || !business_id) return res.status(400).json({ error: 'items and business_id required' });

  const orderId = db.prepare(
    'INSERT INTO orders (uuid, customer_id, business_id, total, address, block, pay_method, status) VALUES (?,?,?,?,?,?,?,?)'
  ).run(uuidv4(), req.user.id, business_id, total || 0, address || '', block || '', pay_method || 'COD', 'placed').lastInsertRowid;

  const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?,?,?,?)');
  for (const item of items) insertItem.run(orderId, item.id, item.qty, item.price);

  // Log activity
  db.prepare("INSERT INTO activity_log (type, message, message_hi) VALUES (?,?,?)")
    .run('commerce', `New order #${orderId} placed — ₹${total}`, `नया ऑर्डर #${orderId} — ₹${total}`);

  res.status(201).json({ orderId, uuid: db.prepare('SELECT uuid FROM orders WHERE id=?').get(orderId).uuid, message: 'Order placed successfully' });
});

router.patch('/orders/:id/status', auth, requireRole('admin', 'saheli', 'business'), (req, res) => {
  const { status } = req.body;
  const db = getDb();
  const valid = ['placed','confirmed','delivering','delivered','cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ message: 'Status updated' });
});

// ════════════════════════════════════════
// TASK ORDERS
// ════════════════════════════════════════
router.get('/tasks', auth, (req, res) => {
  const db = getDb();
  let query, params = [];

  if (req.user.role === 'admin' || req.user.role === 'factory') {
    query = `SELECT t.*, u.name as saheli_name, s.score as saheli_score
             FROM task_orders t LEFT JOIN sahelis s ON s.id = t.saheli_id
             LEFT JOIN users u ON u.id = s.user_id ORDER BY t.posted_at DESC`;
  } else if (req.user.role === 'saheli') {
    const s = db.prepare('SELECT id FROM sahelis WHERE user_id = ?').get(req.user.id);
    if (!s) return res.json({ tasks: [] });
    query  = `SELECT t.* FROM task_orders t WHERE t.saheli_id = ? ORDER BY t.posted_at DESC`;
    params = [s.id];
  } else {
    return res.status(403).json({ error: 'Not allowed' });
  }
  res.json({ tasks: db.prepare(query).all(...params) });
});

router.post('/tasks', auth, requireRole('factory', 'admin'), (req, res) => {
  const { company, task_name, task_hi, quantity, pay_per_pc, deadline, saheli_id } = req.body;
  if (!company || !task_name || !quantity || !pay_per_pc) return res.status(400).json({ error: 'Required fields missing' });
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO task_orders (company, task_name, task_hi, quantity, pay_per_pc, deadline, saheli_id) VALUES (?,?,?,?,?,?,?)'
  ).run(company, task_name, task_hi || '', quantity, pay_per_pc, deadline || '', saheli_id || null);
  db.prepare("INSERT INTO activity_log (type, message, message_hi) VALUES (?,?,?)")
    .run('task', `New task posted: ${company} — ${quantity} pcs @ ₹${pay_per_pc}/pc`, `नया काम: ${company}`);
  res.status(201).json({ id: result.lastInsertRowid, message: 'Task posted' });
});

router.patch('/tasks/:id', auth, requireRole('factory','admin','saheli'), (req, res) => {
  const { status, proof_url } = req.body;
  const db = getDb();
  if (status) db.prepare('UPDATE task_orders SET status = ? WHERE id = ?').run(status, req.params.id);
  if (proof_url) db.prepare('UPDATE task_orders SET proof_url = ? WHERE id = ?').run(proof_url, req.params.id);
  if (status === 'Approved') db.prepare('UPDATE task_orders SET approved_at = CURRENT_TIMESTAMP WHERE id = ?').run(req.params.id);
  res.json({ message: 'Task updated' });
});

// ════════════════════════════════════════
// SAHELIS (map pins + profiles)
// ════════════════════════════════════════
router.get('/sahelis', (req, res) => {
  const db = getDb();
  const sahelis = db.prepare(`
    SELECT s.*, u.name, u.name_hi, u.area, u.phone
    FROM sahelis s JOIN users u ON u.id = s.user_id
    WHERE s.is_active = 1 ORDER BY s.score DESC
  `).all();
  res.json({ sahelis });
});

router.get('/sahelis/me', auth, requireRole('saheli'), (req, res) => {
  const db = getDb();
  const profile = db.prepare(`
    SELECT s.*, u.name, u.name_hi, u.area, u.phone, u.email
    FROM sahelis s JOIN users u ON u.id = s.user_id WHERE s.user_id = ?
  `).get(req.user.id);
  if (!profile) return res.status(404).json({ error: 'Saheli profile not found' });
  const tasks = db.prepare('SELECT * FROM task_orders WHERE saheli_id = ? ORDER BY posted_at DESC LIMIT 5').all(profile.id);
  res.json({ profile, tasks });
});

// ════════════════════════════════════════
// DELIVERIES
// ════════════════════════════════════════
router.get('/deliveries', auth, requireRole('saheli','admin'), (req, res) => {
  const db = getDb();
  let query, params = [];
  if (req.user.role === 'saheli') {
    const s = db.prepare('SELECT id FROM sahelis WHERE user_id = ?').get(req.user.id);
    query  = 'SELECT d.*, o.uuid as order_uuid FROM deliveries d JOIN orders o ON o.id = d.order_id WHERE d.saheli_id = ? ORDER BY d.created_at DESC';
    params = [s?.id];
  } else {
    query = 'SELECT d.*, o.uuid as order_uuid, u.name as saheli_name FROM deliveries d JOIN orders o ON o.id = d.order_id JOIN sahelis s ON s.id = d.saheli_id JOIN users u ON u.id = s.user_id ORDER BY d.created_at DESC LIMIT 20';
  }
  res.json({ deliveries: db.prepare(query).all(...params) });
});

router.patch('/deliveries/:id', auth, requireRole('saheli','admin'), (req, res) => {
  const { status } = req.body;
  const db = getDb();
  db.prepare('UPDATE deliveries SET status = ? WHERE id = ?').run(status, req.params.id);
  if (status === 'accepted') {
    db.prepare("INSERT INTO activity_log (type, message, message_hi) VALUES (?,?,?)")
      .run('delivery', `Saheli accepted delivery #${req.params.id}`, `सहेली ने डिलीवरी #${req.params.id} accept की`);
  }
  res.json({ message: 'Delivery updated' });
});

// ════════════════════════════════════════
// ADMIN — analytics + survey
// ════════════════════════════════════════
router.get('/admin/stats', auth, requireRole('admin'), (req, res) => {
  const db = getDb();
  const stats = {
    totalUsers:      db.prepare("SELECT COUNT(*) as n FROM users").get().n,
    activeSahelis:   db.prepare("SELECT COUNT(*) as n FROM sahelis WHERE is_active=1").get().n,
    totalOrders:     db.prepare("SELECT COUNT(*) as n FROM orders").get().n,
    totalRevenue:    db.prepare("SELECT COALESCE(SUM(total),0) as n FROM orders WHERE status != 'cancelled'").get().n,
    tasksDone:       db.prepare("SELECT COUNT(*) as n FROM task_orders WHERE status IN ('Completed','Approved')").get().n,
    businesses:      db.prepare("SELECT COUNT(*) as n FROM businesses").get().n,
    subscribedBiz:   db.prepare("SELECT COUNT(*) as n FROM businesses WHERE subscribed=1").get().n,
  };
  res.json({ stats });
});

router.get('/admin/survey', auth, requireRole('admin'), (req, res) => {
  const db = getDb();
  const byBlock = db.prepare(`
    SELECT block,
      COUNT(*) as responses,
      ROUND(AVG(need_grocery)*100) as grocery_pct,
      ROUND(AVG(need_food)*100) as food_pct,
      ROUND(AVG(need_tailor)*100) as tailor_pct,
      ROUND(AVG(need_organic)*100) as organic_pct,
      ROUND(AVG(monthly_spend)) as avg_spend,
      ROUND(AVG(pay_premium)*100) as premium_pct
    FROM survey_responses GROUP BY block
  `).all();

  const workshopInterest = db.prepare(`
    SELECT workshop_interest as subject, COUNT(*) as interest
    FROM survey_responses WHERE workshop_interest IS NOT NULL
    GROUP BY workshop_interest ORDER BY interest DESC
  `).all();

  const totalResponses = db.prepare('SELECT COUNT(*) as n FROM survey_responses').get().n;

  res.json({ byBlock, workshopInterest, totalResponses });
});

router.get('/admin/revenue', auth, requireRole('admin'), (req, res) => {
  const db = getDb();
  // Simulated monthly revenue since orders are demo
  const monthly = [
    { month: 'Oct', subscriptions: 8970,  tasks: 6800,  commissions: 4200,  delivery: 2100 },
    { month: 'Nov', subscriptions: 11940, tasks: 8400,  commissions: 5600,  delivery: 2800 },
    { month: 'Dec', subscriptions: 14910, tasks: 10200, commissions: 7200,  delivery: 3500 },
    { month: 'Jan', subscriptions: 18780, tasks: 12800, commissions: 9400,  delivery: 4200 },
    { month: 'Feb', subscriptions: 22440, tasks: 15600, commissions: 11800, delivery: 5100 },
    { month: 'Mar', subscriptions: 26100, tasks: 18400, commissions: 14200, delivery: 6200 },
  ];
  res.json({ monthly });
});

// Activity feed
router.get('/activity', (req, res) => {
  const db = getDb();
  const feed = db.prepare('SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 20').all();
  res.json({ feed });
});

module.exports = router;

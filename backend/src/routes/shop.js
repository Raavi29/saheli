const express = require('express');
const { RULES } = require('../rules');
const { BadInput, text, number, oneOf, idOf } = require('../input');

const CATEGORIES = ['Bakery', 'Organic', 'Clothing', 'Home Kitchen'];
const BLOCKS = ['Block A', 'Block B', 'Block C', 'Sector 1', 'Sector 2', 'Selaqui Chowk', 'Near Gate 1', 'Near Gate 2'];

/** Products, shops, orders and the household survey. */
function shopRoutes(db, auth, log) {
  const router = express.Router();
  const { signedIn, only } = auth;

  const ownShop = (id, user) => {
    const shop = db.prepare('SELECT * FROM businesses WHERE id = ? AND user_id = ?').get(idOf(id), user.id);
    if (!shop) throw new BadInput('This is not one of your shops.', 404);
    return shop;
  };
  const withItems = (orders) => {
    const items = db.prepare('SELECT name, name_hi, qty, price FROM order_items WHERE order_id = ?');
    return orders.map((o) => ({ ...o, total: o.subtotal + o.delivery_fee, items: items.all(o.id) }));
  };

  // ── Products ──
  router.get('/products', (req, res) => {
    res.json({
      products: db.prepare(`
        SELECT p.id, p.name, p.name_hi, p.description, p.price, p.category, p.emoji, p.business_id,
               b.name AS shop, b.name_hi AS shop_hi
        FROM products p JOIN businesses b ON b.id = p.business_id
        WHERE p.in_stock = 1 ORDER BY p.category, p.name`).all(),
    });
  });

  const readProduct = (b) => ({
    name: text(b.name, 'Product name', { required: true }),
    name_hi: text(b.name_hi, 'Hindi name'),
    description: text(b.description, 'Description', { max: 200 }),
    price: number(b.price, 'Price', { min: 1, max: 100000 }),
    category: oneOf(b.category, 'Category', CATEGORIES),
    emoji: text(b.emoji, 'Picture', { max: 8 }) || '📦',
  });
  router.post('/products', signedIn, only('business'), (req, res) => {
    const p = readProduct(req.body ?? {});
    const shop = ownShop(req.body.business_id, req.user);
    const { lastInsertRowid } = db.prepare(`
      INSERT INTO products (business_id, name, name_hi, description, price, category, emoji)
      VALUES (@business_id, @name, @name_hi, @description, @price, @category, @emoji)`).run({ ...p, business_id: shop.id });
    res.status(201).json({ id: lastInsertRowid });
  });
  router.patch('/products/:id', signedIn, only('business'), (req, res) => {
    const old = db.prepare('SELECT p.* FROM products p JOIN businesses b ON b.id = p.business_id WHERE p.id = ? AND b.user_id = ?')
      .get(req.params.id, req.user.id);
    if (!old) throw new BadInput('This is not one of your products.', 404);
    const p = readProduct({ ...old, ...req.body });
    const inStock = req.body?.in_stock === undefined ? old.in_stock : Number(Boolean(req.body.in_stock));
    db.prepare(`UPDATE products SET name = @name, name_hi = @name_hi, description = @description, price = @price,
      category = @category, emoji = @emoji, in_stock = @in_stock WHERE id = @id`).run({ ...p, in_stock: inStock, id: old.id });
    res.json({ ok: true });
  });

  // ── A shop owner's shops ──
  router.get('/my/shops', signedIn, only('business'), (req, res) => {
    const shops = db.prepare(`
      SELECT b.*, b.sub_expires > CURRENT_TIMESTAMP AS subscribed,
        (SELECT COUNT(*) FROM orders o WHERE o.business_id = b.id AND date(o.placed_at) = date('now')) AS orders_today,
        (SELECT COALESCE(SUM(subtotal), 0) FROM orders o WHERE o.business_id = b.id AND o.status = 'delivered'
           AND o.delivered_at >= datetime('now', '-30 days')) AS sales_30_days,
        (SELECT COUNT(DISTINCT referred_by) FROM orders o WHERE o.business_id = b.id AND o.status = 'delivered') AS ambassadors,
        (SELECT ROUND(AVG(rating), 1) FROM orders o WHERE o.business_id = b.id) AS rating
      FROM businesses b WHERE b.user_id = ? ORDER BY b.id`).all(req.user.id);
    const products = db.prepare('SELECT * FROM products WHERE business_id = ? ORDER BY in_stock DESC, name');
    res.json({ price: RULES.SUBSCRIPTION, shops: shops.map((s) => ({ ...s, products: products.all(s.id) })) });
  });

  // No payment company is connected. This records the plan as paid so the rest of the app can be tried.
  router.post('/my/shops/:id/subscribe', signedIn, only('business'), (req, res) => {
    const shop = ownShop(req.params.id, req.user);
    db.transaction(() => {
      db.prepare('INSERT INTO subscription_payments (business_id, amount) VALUES (?, ?)').run(shop.id, RULES.SUBSCRIPTION);
      db.prepare("UPDATE businesses SET sub_expires = datetime(MAX(COALESCE(sub_expires, ''), CURRENT_TIMESTAMP), '+1 month') WHERE id = ?").run(shop.id);
      log('commerce', `${shop.name} renewed its monthly plan`, `${shop.name_hi || shop.name} ने महीने का प्लान लिया`);
    })();
    res.json({ ok: true });
  });

  // ── Orders ──
  router.get('/orders', signedIn, (req, res) => {
    const base = `
      SELECT o.*, b.name AS shop, b.name_hi AS shop_hi, d.status AS delivery_status,
             c.name AS carrier, c.name_hi AS carrier_hi
      FROM orders o JOIN businesses b ON b.id = o.business_id
      LEFT JOIN deliveries d ON d.order_id = o.id
      LEFT JOIN sahelis s ON s.id = d.saheli_id LEFT JOIN users c ON c.id = s.user_id`;
    // Shop owners see their shops' orders here, and what they bought themselves with ?bought=1.
    const forShop = req.user.role === 'business' && !req.query.bought;
    const by = forShop ? ['WHERE b.user_id = ?', [req.user.id]] : ['WHERE o.customer_id = ?', [req.user.id]];
    res.json({ orders: withItems(db.prepare(`${base} ${by[0]} ORDER BY o.placed_at DESC, o.id DESC LIMIT 100`).all(...by[1])) });
  });

  router.post('/orders', signedIn, (req, res) => {
    const b = req.body ?? {};
    if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > 50) throw new BadInput('Your cart is empty.');
    const to = {
      name: text(b.name, 'Name', { required: true }),
      phone: text(b.phone, 'Phone', { required: true, max: 20 }),
      block: oneOf(b.block, 'Block', BLOCKS),
      landmark: text(b.landmark, 'Landmark'),
      pay_method: oneOf(b.pay_method, 'Payment', ['cash', 'upi']),
    };
    if (!/^\+?[\d\s-]{10,16}$/.test(to.phone)) throw new BadInput('Enter a phone number with 10 digits.');

    // Prices always come from the database, never from the browser.
    const find = db.prepare('SELECT * FROM products WHERE id = ? AND in_stock = 1');
    const byShop = new Map();
    for (const item of b.items) {
      const product = find.get(idOf(item?.id));
      if (!product) throw new BadInput('Something in your cart is no longer for sale. Remove it and try again.', 409);
      const qty = number(item.qty, 'Quantity', { min: 1, max: 50, whole: true });
      byShop.set(product.business_id, [...(byShop.get(product.business_id) ?? []), { product, qty }]);
    }
    const helper = typeof b.ref === 'string' ? db.prepare('SELECT id, user_id FROM sahelis WHERE ref_code = ?').get(b.ref) : null;
    const referredBy = helper && helper.user_id !== req.user.id ? helper.id : null;

    // Each shop packs its own goods, so a mixed cart becomes one order per shop.
    const ids = db.transaction(() => [...byShop].map(([shopId, lines]) => {
      // Rounded to the paisa, because 33.3 × 3 comes out as 99.89999999999999.
      const subtotal = Math.round(lines.reduce((sum, l) => sum + l.product.price * l.qty, 0) * 100) / 100;
      const { lastInsertRowid: id } = db.prepare(`
        INSERT INTO orders (customer_id, business_id, referred_by, subtotal, delivery_fee, name, phone, block, landmark, pay_method)
        VALUES (@customer, @shop, @referredBy, @subtotal, @fee, @name, @phone, @block, @landmark, @pay_method)`)
        .run({ ...to, customer: req.user.id, shop: shopId, referredBy, subtotal, fee: RULES.DELIVERY_FEE });
      const add = db.prepare('INSERT INTO order_items (order_id, product_id, name, name_hi, qty, price) VALUES (?, ?, ?, ?, ?, ?)');
      for (const { product, qty } of lines) add.run(id, product.id, product.name, product.name_hi, qty, product.price);
      log('commerce', `New order #${id}, ₹${subtotal}`, `नया ऑर्डर #${id}, ₹${subtotal}`);
      return id;
    }))();
    res.status(201).json({ orders: ids });
  });

  // The shop confirms or cancels a new order. The customer can cancel until the shop confirms.
  const step = (name) => (req, res) => {
    const order = db.prepare('SELECT o.*, b.user_id AS owner FROM orders o JOIN businesses b ON b.id = o.business_id WHERE o.id = ?').get(req.params.id);
    const isShop = order?.owner === req.user.id;
    const isCustomer = order?.customer_id === req.user.id;
    if (!order || !(isShop || (name === 'cancelled' && isCustomer))) throw new BadInput('Order not found.', 404);
    if (order.status !== 'placed') throw new BadInput('The shop has already answered this order.', 409);
    db.transaction(() => {
      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(name, order.id);
      if (name === 'confirmed') db.prepare('INSERT INTO deliveries (order_id) VALUES (?)').run(order.id);
    })();
    res.json({ ok: true });
  };
  router.post('/orders/:id/confirm', signedIn, step('confirmed'));
  router.post('/orders/:id/cancel', signedIn, step('cancelled'));

  router.post('/orders/:id/rating', signedIn, (req, res) => {
    const stars = number(req.body?.stars, 'Stars', { min: 1, max: 5, whole: true });
    const { changes } = db.prepare("UPDATE orders SET rating = ? WHERE id = ? AND customer_id = ? AND status = 'delivered'")
      .run(stars, req.params.id, req.user.id);
    if (!changes) throw new BadInput('You can rate an order after it is delivered.', 404);
    res.json({ ok: true });
  });

  // ── Household survey ──
  const WORKSHOPS = ['Packaging Work', 'Stitching/Tailoring', 'Cooking/Tiffin', 'Digital Payments', 'WhatsApp Business'];
  router.get('/survey', signedIn, (req, res) => {
    const done = db.prepare('SELECT 1 FROM survey_responses WHERE user_id = ?').get(req.user.id);
    res.json({ done: Boolean(done), blocks: BLOCKS, workshops: WORKSHOPS });
  });
  router.post('/survey', signedIn, (req, res) => {
    const b = req.body ?? {};
    const needs = ['need_grocery', 'need_food', 'need_tailor', 'need_organic'].map((k) => Number(b[k] === true));
    db.prepare(`INSERT INTO survey_responses (user_id, block, need_grocery, need_food, need_tailor, need_organic, monthly_spend, workshop)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET block = excluded.block, need_grocery = excluded.need_grocery, need_food = excluded.need_food,
        need_tailor = excluded.need_tailor, need_organic = excluded.need_organic, monthly_spend = excluded.monthly_spend, workshop = excluded.workshop`)
      .run(req.user.id, oneOf(b.block, 'Block', BLOCKS), ...needs,
        number(b.monthly_spend, 'Monthly spend', { min: 0, max: 200000 }), oneOf(b.workshop, 'Workshop', WORKSHOPS));
    res.status(201).json({ ok: true });
  });

  return router;
}

module.exports = shopRoutes;
module.exports.CATEGORIES = CATEGORIES;
module.exports.BLOCKS = BLOCKS;

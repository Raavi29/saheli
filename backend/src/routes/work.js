const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const { RULES, POINTS, scoreOf } = require('../rules');
const { BadInput, text, number } = require('../input');

// What the first bytes of each picture type look like. File names and browsers can lie about it.
const PICTURES = [
  { type: 'image/jpeg', ext: '.jpg', test: (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) },
  { type: 'image/png', ext: '.png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: 'image/webp', ext: '.webp', test: (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' },
];

/** Factory work, photo proof and deliveries. */
module.exports = function workRoutes(db, auth, log, uploadDir) {
  const router = express.Router();
  const { signedIn, only } = auth;
  fs.mkdirSync(uploadDir, { recursive: true });
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single('photo');

  const TASK = `
    SELECT t.id, t.task_name, t.task_hi, t.quantity, t.pay_per_pc, ROUND(t.quantity * t.pay_per_pc, 2) AS pay, t.deadline,
           t.status, t.sent_back, t.posted_at, t.proof_file IS NOT NULL AS has_proof, t.saheli_id, t.factory_id,
           f.company, u.name AS saheli, u.name_hi AS saheli_hi
    FROM tasks t JOIN users f ON f.id = t.factory_id
    LEFT JOIN sahelis s ON s.id = t.saheli_id LEFT JOIN users u ON u.id = s.user_id`;

  // ── Factory work ──
  router.get('/tasks', signedIn, only('factory', 'saheli', 'admin'), (req, res) => {
    const by = {
      factory: ['WHERE t.factory_id = ?', [req.user.id]],
      saheli: ["WHERE t.saheli_id = ? OR t.status = 'open'", [req.user.saheli_id]],
      admin: ['', []],
    }[req.user.role];
    res.json({ fee: RULES.TASK_FEE, tasks: db.prepare(`${TASK} ${by[0]} ORDER BY t.posted_at DESC, t.id DESC LIMIT 100`).all(...by[1]) });
  });

  router.post('/tasks', signedIn, only('factory'), (req, res) => {
    const b = req.body ?? {};
    const deadline = text(b.deadline, 'Deadline', { required: true, max: 10 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(Date.parse(deadline))) throw new BadInput('Choose a deadline.');
    if (deadline < new Date().toISOString().slice(0, 10)) throw new BadInput('The deadline has already passed.');
    const t = {
      factory_id: req.user.id,
      task_name: text(b.task_name, 'Work', { required: true }),
      task_hi: text(b.task_hi, 'Work in Hindi'),
      quantity: number(b.quantity, 'Pieces', { min: 1, max: 100000, whole: true }),
      pay_per_pc: number(b.pay_per_pc, 'Pay per piece', { min: 0.5, max: 10000 }),
      deadline,
    };
    const { lastInsertRowid } = db.prepare(`INSERT INTO tasks (factory_id, task_name, task_hi, quantity, pay_per_pc, deadline)
      VALUES (@factory_id, @task_name, @task_hi, @quantity, @pay_per_pc, @deadline)`).run(t);
    log('task', `${req.user.company} posted ${t.quantity} pieces of ${t.task_name}`, `${req.user.company}: नया काम, ${t.quantity} पीस`);
    res.status(201).json({ id: lastInsertRowid });
  });

  router.delete('/tasks/:id', signedIn, only('factory'), (req, res) => {
    const { changes } = db.prepare("DELETE FROM tasks WHERE id = ? AND factory_id = ? AND status = 'open'").run(req.params.id, req.user.id);
    if (!changes) throw new BadInput('Only work that nobody has taken yet can be removed.', 409);
    res.json({ ok: true });
  });

  // The status is part of the WHERE, so if two Sahelis tap at the same moment only one gets the work.
  router.post('/tasks/:id/accept', signedIn, only('saheli'), (req, res) => {
    const { changes } = db.prepare("UPDATE tasks SET saheli_id = ?, status = 'working' WHERE id = ? AND status = 'open'").run(req.user.saheli_id, req.params.id);
    if (!changes) throw new BadInput('Someone else has already taken this work.', 409);
    res.json({ ok: true });
  });

  router.post('/tasks/:id/proof', signedIn, only('saheli'), upload, (req, res) => {
    const task = db.prepare(`${TASK} WHERE t.id = ? AND t.saheli_id = ?`).get(req.params.id, req.user.saheli_id);
    if (!task) throw new BadInput('This is not your work.', 404);
    if (task.status !== 'working') throw new BadInput('A photo has already been sent for this work.', 409);
    const picture = req.file && PICTURES.find((p) => p.test(req.file.buffer));
    if (!picture) throw new BadInput('Choose a photo (JPG, PNG or WebP).');
    const file = crypto.randomUUID() + picture.ext;
    fs.writeFileSync(path.join(uploadDir, file), req.file.buffer);
    const old = db.prepare('SELECT proof_file FROM tasks WHERE id = ?').get(task.id).proof_file;
    db.prepare("UPDATE tasks SET status = 'submitted', proof_file = ?, sent_back = '' WHERE id = ?").run(file, task.id);
    if (old) fs.rmSync(path.join(uploadDir, old), { force: true });
    log('task', `${req.user.name} sent a photo for ${task.company}`, `${req.user.name_hi || req.user.name} ने ${task.company} के काम की फोटो भेजी`);
    res.json({ ok: true });
  });

  router.get('/tasks/:id/proof', signedIn, only('factory', 'saheli', 'admin'), (req, res) => {
    const t = db.prepare('SELECT factory_id, saheli_id, proof_file FROM tasks WHERE id = ?').get(req.params.id);
    const allowed = t && (req.user.role === 'admin' || t.factory_id === req.user.id || (t.saheli_id && t.saheli_id === req.user.saheli_id));
    if (!allowed || !t.proof_file) throw new BadInput('There is no photo to show.', 404);
    res.type(PICTURES.find((p) => t.proof_file.endsWith(p.ext)).type);
    res.sendFile(t.proof_file, { root: uploadDir });
  });

  const review = (req) => {
    const task = db.prepare(`${TASK} WHERE t.id = ? AND t.factory_id = ?`).get(req.params.id, req.user.id);
    if (!task) throw new BadInput('This is not your work order.', 404);
    if (task.status !== 'submitted') throw new BadInput('There is no photo waiting for you to check.', 409);
    return task;
  };
  router.post('/tasks/:id/approve', signedIn, only('factory'), (req, res) => {
    const task = review(req);
    db.prepare("UPDATE tasks SET status = 'approved', approved_at = CURRENT_TIMESTAMP WHERE id = ?").run(task.id);
    log('task', `${task.company} approved ${task.saheli}'s work, ₹${task.pay}`, `${task.company} ने ${task.saheli_hi || task.saheli} का काम पास किया, ₹${task.pay}`);
    res.json({ ok: true });
  });
  router.post('/tasks/:id/send-back', signedIn, only('factory'), (req, res) => {
    const reason = text(req.body?.reason, 'Reason', { required: true, max: 200 });
    const task = review(req);
    db.prepare("UPDATE tasks SET status = 'working', sent_back = ? WHERE id = ?").run(reason, task.id);
    res.json({ ok: true });
  });

  // ── Deliveries ──
  router.get('/deliveries', signedIn, only('saheli'), (req, res) => {
    const rows = db.prepare(`
      SELECT d.id, d.status, d.order_id, b.name AS shop, b.name_hi AS shop_hi, b.address AS pickup, o.block, o.pay_method,
             o.subtotal + o.delivery_fee AS collect, o.landmark, o.name AS customer, o.phone
      FROM deliveries d JOIN orders o ON o.id = d.order_id JOIN businesses b ON b.id = o.business_id
      WHERE d.status = 'open' OR (d.saheli_id = ? AND d.status = 'accepted') ORDER BY d.status, d.created_at`).all(req.user.saheli_id);
    // The customer's name, phone and landmark are only for the person making the delivery.
    const hide = ({ landmark, customer, phone, ...rest }) => rest;
    res.json({ pay: RULES.DELIVERY_PAY, deliveries: rows.map((d) => (d.status === 'open' ? hide(d) : d)) });
  });

  router.post('/deliveries/:id/accept', signedIn, only('saheli'), (req, res) => {
    db.transaction(() => {
      const { changes } = db.prepare("UPDATE deliveries SET saheli_id = ?, status = 'accepted' WHERE id = ? AND status = 'open'").run(req.user.saheli_id, req.params.id);
      if (!changes) throw new BadInput('Someone else has already taken this delivery.', 409);
      db.prepare("UPDATE orders SET status = 'delivering' WHERE id = (SELECT order_id FROM deliveries WHERE id = ?)").run(req.params.id);
    })();
    res.json({ ok: true });
  });

  router.post('/deliveries/:id/done', signedIn, only('saheli'), (req, res) => {
    db.transaction(() => {
      const { changes } = db.prepare("UPDATE deliveries SET status = 'delivered' WHERE id = ? AND saheli_id = ? AND status = 'accepted'").run(req.params.id, req.user.saheli_id);
      if (!changes) throw new BadInput('This is not a delivery you are making.', 409);
      const { order_id: id } = db.prepare('SELECT order_id FROM deliveries WHERE id = ?').get(req.params.id);
      db.prepare("UPDATE orders SET status = 'delivered', delivered_at = CURRENT_TIMESTAMP WHERE id = ?").run(id);
      log('delivery', `${req.user.name} delivered order #${id}`, `${req.user.name_hi || req.user.name} ने ऑर्डर #${id} पहुँचाया`);
    })();
    res.json({ ok: true });
  });

  // ── A Saheli's own page ──
  router.get('/my/work', signedIn, only('saheli'), (req, res) => {
    const me = db.prepare('SELECT s.ref_code, t.* FROM sahelis s JOIN saheli_totals t ON t.saheli_id = s.id WHERE s.id = ?').get(req.user.saheli_id);
    res.json({ ...me, ...scoreOf(me), points: POINTS, referral_pay: RULES.REFERRAL_PAY });
  });

  return router;
};

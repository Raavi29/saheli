// Fills the database with made-up demo data. Usage: npm run seed
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { openDb, getSetting, setSetting } = require('./schema');
const { RULES } = require('../rules');
const DEMO = require('./demo');

// A small number generator with a fixed start, so every seed gives the same demo.
function dice(seed) {
  let n = seed;
  const roll = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
  return { chance: (p) => roll() < p, int: (min, max) => min + Math.floor(roll() * (max - min + 1)), pick: (list) => list[Math.floor(roll() * list.length)] };
}

const PEOPLE = [
  { ...DEMO[0], area: 'Head Office, Dehradun' },
  { ...DEMO[1], area: 'Hope Town Chowk, Selaqui' },
  { role: 'business', name: 'Parvati Thapliyal', name_hi: 'पार्वती थपलियाल', email: 'parvati@saheli.in', area: 'Main Rd, Hope Town' },
  { ...DEMO[2], area: 'Selaqui Industrial Area', company: 'Flair Pens' },
  { role: 'factory', name: 'Seema Gupta', name_hi: 'सीमा गुप्ता', email: 'bodycare@saheli.in', area: 'Selaqui Industrial Area', company: 'Bodycare International' },
  { role: 'factory', name: 'Imran Khan', name_hi: 'इमरान खान', email: 'fabco@saheli.in', area: 'Selaqui Industrial Area', company: 'Fabco Bag' },
  { ...DEMO[3], area: 'Block A, Hope Town', ref: 'sunita', at: [30.3165, 77.9] },
  { role: 'saheli', name: 'Kavita Rawat', name_hi: 'कविता रावत', email: 'kavita@saheli.in', area: 'Near Gate 1, Selaqui', ref: 'kavita', at: [30.318, 77.902] },
  { role: 'saheli', name: 'Meena Bisht', name_hi: 'मीना बिष्ट', email: 'meena@saheli.in', area: 'Sector 2, Hope Town', ref: 'meena', at: [30.315, 77.901] },
  { role: 'saheli', name: 'Priya Sharma', name_hi: 'प्रिया शर्मा', email: 'priya@saheli.in', area: 'Lane 7, Hope Town', ref: 'priya', at: [30.317, 77.899] },
  { role: 'saheli', name: 'Rekha Negi', name_hi: 'रेखा नेगी', email: 'rekha@saheli.in', area: 'Selaqui Chowk', ref: 'rekha', at: [30.3155, 77.9035] },
  { role: 'saheli', name: 'Anita Joshi', name_hi: 'अनिता जोशी', email: 'anita@saheli.in', area: 'Block C, Hope Town', ref: 'anita', at: [30.319, 77.898] },
  { ...DEMO[4], area: 'Sector 2, Hope Town' },
  { role: 'user', name: 'Neha Singh', name_hi: 'नेहा सिंह', email: 'neha@saheli.in', area: 'Block B, Hope Town' },
];

const SHOPS = [
  { owner: 'sharma@saheli.in', name: 'Sharma Ji Ki Bakery', name_hi: 'शर्मा जी की बेकरी', category: 'Bakery', address: 'Hope Town Chowk, Selaqui', at: [30.3172, 77.9005], months: 6 },
  { owner: 'parvati@saheli.in', name: 'Parvati Organics', name_hi: 'पार्वती ऑर्गेनिक्स', category: 'Organic', address: 'Main Rd, Hope Town', at: [30.3158, 77.9025], months: 5 },
  { owner: 'sharma@saheli.in', name: 'Ridhi Boutique', name_hi: 'रिधि बुटीक', category: 'Clothing', address: 'Near School, Hope Town', at: [30.318, 77.9018], months: 0 },
  { owner: 'parvati@saheli.in', name: 'Himalayan Home Foods', name_hi: 'हिमालयन होम फूड्स', category: 'Home Kitchen', address: 'Block B, Hope Town', at: [30.3162, 77.8995], months: 3 },
];

const PRODUCTS = [
  ['Sharma Ji Ki Bakery', 'Butter Croissant', 'बटर क्रोइसां', 120, '🥐', 'Fresh-baked every morning'],
  ['Sharma Ji Ki Bakery', 'Whole Wheat Bread', 'गेहूं की ब्रेड', 180, '🍞', 'A full loaf of whole wheat bread'],
  ['Sharma Ji Ki Bakery', 'Cake Slice', 'केक स्लाइस', 120, '🎂', 'Homemade cake by the slice'],
  ['Parvati Organics', 'Mustard Honey Jar', 'सरसों का शहद', 280, '🍯', 'Local mountain honey'],
  ['Parvati Organics', 'Turmeric 500g', 'हल्दी पाउडर 500 ग्राम', 160, '🌿', 'Pure Dehradun haldi'],
  ['Parvati Organics', 'Rose Face Pack', 'गुलाब फेस पैक', 220, '🌹', 'Made with Himalayan rose'],
  ['Ridhi Boutique', 'Cotton Kurti (L)', 'कॉटन कुर्ती (L)', 650, '👗', 'Hand-block printed cotton'],
  ['Ridhi Boutique', 'Silk Dupatta', 'सिल्क दुपट्टा', 450, '🧣', 'Handloom silk'],
  ['Himalayan Home Foods', 'Rajma Masala Pack', 'राजमा मसाला', 140, '🫘', 'Kumaoni rajma, ready to cook'],
  ['Himalayan Home Foods', 'Pahadi Chips', 'पहाड़ी चिप्स', 80, '🥔', 'Made from pahadi potatoes'],
];

const WORK = [
  ['flair@saheli.in', 'Pen cap assembly', 'पेन कैप असेंबली', 3.5, [150, 250]],
  ['bodycare@saheli.in', 'Lotion labelling', 'लोशन पर लेबल लगाना', 4, [100, 200]],
  ['fabco@saheli.in', 'Stitching check', 'सिलाई की जाँच', 6, [60, 120]],
];
// How often each Saheli gets picked, so their scores come out different.
const SHARE = ['rekha', 'rekha', 'rekha', 'rekha', 'sunita', 'sunita', 'sunita', 'kavita', 'kavita', 'meena', 'meena', 'anita', 'priya'];

function seed(db) {
  const { chance, int, pick } = dice(2026);
  const daysAgo = (days, hour = 10) => {
    const d = new Date(Date.now() - days * 86400000);
    d.setUTCHours(hour, int(0, 59), 0, 0);
    if (d > new Date()) d.setTime(Date.now() - 3600000);
    return d.toISOString().slice(0, 19).replace('T', ' ');
  };

  const userIds = {};
  const sahelis = {};
  for (const p of PEOPLE) {
    // Only the five accounts on the login screen can be signed in to.
    const password = p.password ? bcrypt.hashSync(p.password, 10) : 'no password, cannot sign in';
    userIds[p.email] = db.prepare(`INSERT INTO users (name, name_hi, email, password, role, area, phone, company, created_at)
      VALUES (@name, @name_hi, @email, @password, @role, @area, @phone, @company, @created_at)`).run({
      company: '', ...pickKeys(p, ['name', 'name_hi', 'email', 'role', 'area', 'company']), password,
      phone: `98765000${String(Object.keys(userIds).length + 1).padStart(2, '0')}`, created_at: daysAgo(185),
    }).lastInsertRowid;
    if (p.ref) {
      sahelis[p.ref] = db.prepare('INSERT INTO sahelis (user_id, ref_code, lat, lng) VALUES (?, ?, ?, ?)').run(userIds[p.email], p.ref, ...p.at).lastInsertRowid;
    }
  }

  const shopIds = {};
  for (const s of SHOPS) {
    const id = db.prepare('INSERT INTO businesses (user_id, name, name_hi, category, address, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(userIds[s.owner], s.name, s.name_hi, s.category, s.address, ...s.at).lastInsertRowid;
    shopIds[s.name] = id;
    for (let m = s.months - 1; m >= 0; m -= 1) {
      db.prepare('INSERT INTO subscription_payments (business_id, amount, paid_at) VALUES (?, ?, ?)').run(id, RULES.SUBSCRIPTION, daysAgo(m * 30 + 3));
    }
    if (s.months) db.prepare("UPDATE businesses SET sub_expires = datetime('now', '+27 days') WHERE id = ?").run(id);
  }
  const products = PRODUCTS.map(([shop, name, name_hi, price, emoji, description]) => {
    const p = { business_id: shopIds[shop], name, name_hi, price, emoji, description, category: SHOPS.find((s) => s.name === shop).category };
    return { ...p, id: db.prepare(`INSERT INTO products (business_id, name, name_hi, price, emoji, description, category)
      VALUES (@business_id, @name, @name_hi, @price, @emoji, @description, @category)`).run(p).lastInsertRowid };
  });

  const customers = ['amit@saheli.in', 'neha@saheli.in'];
  const addOrder = (when, status, { customer = pick(customers), carrier = null } = {}) => {
    const shop = pick(products).business_id;
    const lines = products.filter((p) => p.business_id === shop && chance(0.6)).slice(0, 2);
    if (!lines.length) lines.push(products.find((p) => p.business_id === shop));
    const basket = lines.map((p) => ({ p, qty: int(1, 3) }));
    const subtotal = basket.reduce((sum, { p, qty }) => sum + p.price * qty, 0);
    const person = PEOPLE.find((x) => x.email === customer);
    const id = db.prepare(`INSERT INTO orders (customer_id, business_id, referred_by, subtotal, delivery_fee, status, name, phone, block, landmark, pay_method, rating, placed_at, delivered_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, '9876500000', ?, 'Near Hanuman Mandir', ?, ?, ?, ?)`).run(
      userIds[customer], shop, chance(0.7) ? sahelis[pick(SHARE)] : null, subtotal, RULES.DELIVERY_FEE, status, person.name,
      person.area.split(',')[0], pick(['cash', 'upi']), status === 'delivered' && chance(0.6) ? int(3, 5) : null,
      when, status === 'delivered' ? when : null).lastInsertRowid;
    for (const { p, qty } of basket) {
      db.prepare('INSERT INTO order_items (order_id, product_id, name, name_hi, qty, price) VALUES (?, ?, ?, ?, ?, ?)').run(id, p.id, p.name, p.name_hi, qty, p.price);
    }
    if (status === 'delivered') db.prepare("INSERT INTO deliveries (order_id, saheli_id, status, created_at) VALUES (?, ?, 'delivered', ?)").run(id, sahelis[pick(SHARE)], when);
    if (status === 'delivering') db.prepare("INSERT INTO deliveries (order_id, saheli_id, status, created_at) VALUES (?, ?, 'accepted', ?)").run(id, sahelis[carrier], when);
    if (status === 'confirmed') db.prepare('INSERT INTO deliveries (order_id, created_at) VALUES (?, ?)').run(id, when);
    return id;
  };
  // Six months of finished orders, slowly growing, then a few that are still open today.
  for (let month = 5; month >= 0; month -= 1) {
    for (let i = 0; i < 6 + (5 - month) * 2; i += 1) addOrder(daysAgo(month * 30 + int(1, 28), int(4, 14)), 'delivered');
  }
  addOrder(daysAgo(0, 5), 'confirmed');
  addOrder(daysAgo(0, 6), 'confirmed');
  addOrder(daysAgo(0, 6), 'delivering', { customer: 'amit@saheli.in', carrier: 'kavita' });
  addOrder(daysAgo(0, 7), 'placed', { customer: 'neha@saheli.in' });
  addOrder(daysAgo(0, 7), 'placed', { customer: 'neha@saheli.in' });

  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const addTask = (work, status, who, when, extra = {}) => {
    const [email, name, nameHi, pay, [min, max]] = work;
    db.prepare(`INSERT INTO tasks (factory_id, task_name, task_hi, quantity, pay_per_pc, deadline, saheli_id, status, posted_at, approved_at, sent_back)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(userIds[email], name, nameHi, int(min / 10, max / 10) * 10, pay,
      extra.deadline ?? when.slice(0, 10), who ? sahelis[who] : null, status, when, status === 'approved' ? when : null, extra.sent_back ?? '');
  };
  for (let month = 5; month >= 0; month -= 1) {
    for (let i = 0; i < 5 + Math.floor((5 - month) / 2); i += 1) addTask(pick(WORK), 'approved', pick(SHARE), daysAgo(month * 30 + int(1, 28)));
  }
  addTask(WORK[0], 'working', 'sunita', daysAgo(2), { deadline: day(5) });
  addTask(WORK[1], 'working', 'rekha', daysAgo(1), { deadline: day(4) });
  addTask(WORK[0], 'open', null, daysAgo(1), { deadline: day(8) });
  addTask(WORK[2], 'open', null, daysAgo(0), { deadline: day(6) });

  const recent = db.prepare(`SELECT o.id, o.delivered_at, u.name, u.name_hi FROM orders o JOIN deliveries d ON d.order_id = o.id
    JOIN sahelis s ON s.id = d.saheli_id JOIN users u ON u.id = s.user_id WHERE o.status = 'delivered' ORDER BY o.delivered_at DESC LIMIT 6`).all();
  for (const r of recent) {
    db.prepare("INSERT INTO activity_log (type, message, message_hi, created_at) VALUES ('delivery', ?, ?, ?)")
      .run(`${r.name} delivered order #${r.id}`, `${r.name_hi} ने ऑर्डर #${r.id} पहुँचाया`, r.delivered_at);
  }

  const workshops = ['Packaging Work', 'Stitching/Tailoring', 'Cooking/Tiffin', 'Digital Payments', 'WhatsApp Business'];
  for (const block of ['Block A', 'Block B', 'Block C', 'Sector 1', 'Sector 2', 'Selaqui Chowk']) {
    for (let i = 0; i < 20; i += 1) {
      db.prepare(`INSERT INTO survey_responses (block, need_grocery, need_food, need_tailor, need_organic, monthly_spend, workshop)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(block, +chance(0.88), +chance(0.76), +chance(0.62), +chance(0.7), int(20, 70) * 100, pick(workshops));
    }
  }
  setSetting(db, 'sample_data', new Date().toISOString());
}

const pickKeys = (from, keys) => Object.fromEntries(keys.filter((k) => k in from).map((k) => [k, from[k]]));

if (require.main === module) {
  const root = path.join(__dirname, '..', '..');
  require('dotenv').config({ path: path.join(root, '.env'), quiet: true });
  const file = path.resolve(root, process.env.DB_PATH || 'saheli.db');
  if (fs.existsSync(file) && !process.argv.includes('--force')) {
    let real = true;
    try {
      const db = openDb(file);
      real = db.prepare('SELECT 1 FROM users').get() && !getSetting(db, 'sample_data');
      db.close();
    } catch { /* an older database, treat it as real */ }
    if (real) {
      console.error(`${file} already has data that did not come from this script, so nothing was changed.`);
      console.error('To throw that data away and start the demo: npm run seed -- --force');
      process.exit(1);
    }
  }
  for (const end of ['', '-wal', '-shm']) fs.rmSync(file + end, { force: true });
  const db = openDb(file);
  db.transaction(() => seed(db))();
  db.close();
  console.log('The demo data is ready. Sign in with any of these:');
  for (const a of DEMO) console.log(`  ${a.email.padEnd(18)} ${a.password.padEnd(11)} ${a.role}`);
}

module.exports = { seed };

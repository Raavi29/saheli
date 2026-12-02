// src/db/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { initDb, getDb } = require('./schema');

async function seed() {
  initDb();
  const db = getDb();

  console.log('🌱 Seeding Saheli database...');

  // Clear existing data
  db.exec(`
    DELETE FROM activity_log; DELETE FROM deliveries; DELETE FROM order_items;
    DELETE FROM orders; DELETE FROM task_orders; DELETE FROM products;
    DELETE FROM businesses; DELETE FROM sahelis; DELETE FROM users;
    DELETE FROM survey_responses;
  `);

  // ── Users ────────────────────────────────────────────────────
  const users = [
    { uuid: uuidv4(), name: 'Parneet Kaur',   name_hi: 'परनीत कौर',     email: 'admin@saheli.in',   password: 'admin123',   role: 'admin',    area: 'Head Office, Dehradun',          phone: '9876500001' },
    { uuid: uuidv4(), name: 'Rajesh Sharma',  name_hi: 'राजेश शर्मा',   email: 'sharma@saheli.in',  password: 'biz123',     role: 'business', area: 'Hope Town Chowk, Selaqui',       phone: '9876500002' },
    { uuid: uuidv4(), name: 'Parvati T.',     name_hi: 'पार्वती थपलियाल',email: 'parvati@saheli.in', password: 'biz123',     role: 'business', area: 'Main Rd, Hope Town',             phone: '9876500003' },
    { uuid: uuidv4(), name: 'Vikram Mehta',   name_hi: 'विक्रम मेहता',   email: 'flair@saheli.in',   password: 'factory123', role: 'factory',  area: 'Selaqui Industrial Area',        phone: '9876500004' },
    { uuid: uuidv4(), name: 'Sunita Devi',    name_hi: 'सुनीता देवी',   email: 'sunita@saheli.in',  password: 'saheli123',  role: 'saheli',   area: 'Block A, Hope Town',             phone: '9876500005' },
    { uuid: uuidv4(), name: 'Kavita Rawat',   name_hi: 'कविता रावत',    email: 'kavita@saheli.in',  password: 'saheli123',  role: 'saheli',   area: 'Near Gate 1, Selaqui',           phone: '9876500006' },
    { uuid: uuidv4(), name: 'Meena Bisht',    name_hi: 'मीना बिष्ट',    email: 'meena@saheli.in',   password: 'saheli123',  role: 'saheli',   area: 'Sector 2, Hope Town',            phone: '9876500007' },
    { uuid: uuidv4(), name: 'Priya Sharma',   name_hi: 'प्रिया शर्मा',   email: 'priya@saheli.in',   password: 'saheli123',  role: 'saheli',   area: 'Lane 7, Hope Town',              phone: '9876500008' },
    { uuid: uuidv4(), name: 'Rekha Negi',     name_hi: 'रेखा नेगी',     email: 'rekha@saheli.in',   password: 'saheli123',  role: 'saheli',   area: 'Selaqui Chowk',                  phone: '9876500009' },
    { uuid: uuidv4(), name: 'Anita Joshi',    name_hi: 'अनिता जोशी',    email: 'anita@saheli.in',   password: 'saheli123',  role: 'saheli',   area: 'Block C, Hope Town',             phone: '9876500010' },
    { uuid: uuidv4(), name: 'Amit Verma',     name_hi: 'अमित वर्मा',     email: 'amit@saheli.in',    password: 'user123',    role: 'user',     area: 'Sector 2, Hope Town',            phone: '9876500011' },
    { uuid: uuidv4(), name: 'Neha Singh',     name_hi: 'नेहा सिंह',      email: 'neha@saheli.in',    password: 'user123',    role: 'user',     area: 'Block B, Hope Town',             phone: '9876500012' },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (uuid, name, name_hi, email, password, role, area, phone)
    VALUES (@uuid, @name, @name_hi, @email, @password, @role, @area, @phone)
  `);

  const userIds = {};
  for (const u of users) {
    u.password = bcrypt.hashSync(u.password, 10);
    const result = insertUser.run(u);
    userIds[u.email] = result.lastInsertRowid;
  }
  console.log(`  ✓ ${users.length} users created`);

  // ── Sahelis ──────────────────────────────────────────────────
  const saheliData = [
    { email: 'sunita@saheli.in', score: 84, badge: 'Gold',   earnings: 4200, tasks_done: 12, orders_gen: 28, deliveries: 9,  lat: 30.3165, lng: 77.9000 },
    { email: 'kavita@saheli.in', score: 71, badge: 'Silver', earnings: 3100, tasks_done: 9,  orders_gen: 19, deliveries: 6,  lat: 30.3180, lng: 77.9020 },
    { email: 'meena@saheli.in',  score: 62, badge: 'Silver', earnings: 2400, tasks_done: 7,  orders_gen: 14, deliveries: 4,  lat: 30.3150, lng: 77.9010 },
    { email: 'priya@saheli.in',  score: 45, badge: 'Bronze', earnings: 1200, tasks_done: 4,  orders_gen: 8,  deliveries: 2,  lat: 30.3170, lng: 77.8990 },
    { email: 'rekha@saheli.in',  score: 88, badge: 'Gold',   earnings: 5600, tasks_done: 15, orders_gen: 33, deliveries: 12, lat: 30.3155, lng: 77.9035 },
    { email: 'anita@saheli.in',  score: 55, badge: 'Bronze', earnings: 1800, tasks_done: 5,  orders_gen: 11, deliveries: 3,  lat: 30.3190, lng: 77.8980 },
  ];

  const insertSaheli = db.prepare(`
    INSERT INTO sahelis (user_id, score, badge, earnings, tasks_done, orders_gen, deliveries, lat, lng)
    VALUES (@user_id, @score, @badge, @earnings, @tasks_done, @orders_gen, @deliveries, @lat, @lng)
  `);

  for (const s of saheliData) {
    insertSaheli.run({ ...s, user_id: userIds[s.email] });
  }
  console.log(`  ✓ ${saheliData.length} sahelis created`);

  // ── Businesses ────────────────────────────────────────────────
  const bizData = [
    { email: 'sharma@saheli.in',  name: 'Sharma Ji Ki Bakery',  name_hi: 'शर्मा जी की बेकरी',  category: 'Bakery',       address: 'Hope Town Chowk, Selaqui', lat: 30.3172, lng: 77.9005, subscribed: 1 },
    { email: 'parvati@saheli.in', name: 'Parvati Organics',     name_hi: 'पार्वती ऑर्गेनिक्स',  category: 'Organic',      address: 'Main Rd, Hope Town',       lat: 30.3158, lng: 77.9025, subscribed: 1 },
    { email: 'sharma@saheli.in',  name: 'Ridhi Boutique',       name_hi: 'रिधि बुटीक',          category: 'Clothing',     address: 'Near School, Hope Town',   lat: 30.3180, lng: 77.9018, subscribed: 0 },
    { email: 'parvati@saheli.in', name: 'Himalayan Home Foods', name_hi: 'हिमालयन होम फूड्स',   category: 'Home Kitchen', address: 'Block B, Hope Town',       lat: 30.3162, lng: 77.8995, subscribed: 1 },
  ];

  const insertBiz = db.prepare(`
    INSERT INTO businesses (user_id, name, name_hi, category, address, lat, lng, subscribed)
    VALUES (@user_id, @name, @name_hi, @category, @address, @lat, @lng, @subscribed)
  `);

  const bizIds = {};
  for (const b of bizData) {
    const result = insertBiz.run({ ...b, user_id: userIds[b.email] });
    bizIds[b.name] = result.lastInsertRowid;
  }
  console.log(`  ✓ ${bizData.length} businesses created`);

  // ── Products ──────────────────────────────────────────────────
  const productData = [
    { biz: 'Sharma Ji Ki Bakery',  name: 'Butter Croissant',  name_hi: 'बटर क्रोइसां',   price: 120, category: 'Bakery',       emoji: '🥐', description: 'Fresh-baked every morning' },
    { biz: 'Sharma Ji Ki Bakery',  name: 'Whole Wheat Loaf',  name_hi: 'गेहूं की रोटी',   price: 180, category: 'Bakery',       emoji: '🍞', description: 'Artisan whole wheat bread' },
    { biz: 'Sharma Ji Ki Bakery',  name: 'Cake Slice',        name_hi: 'केक स्लाइस',      price: 120, category: 'Bakery',       emoji: '🎂', description: 'Homemade pastry cake' },
    { biz: 'Parvati Organics',     name: 'Mustard Honey Jar', name_hi: 'सरसों-शहद जार',   price: 280, category: 'Organic',      emoji: '🍯', description: 'Local mountain honey' },
    { biz: 'Parvati Organics',     name: 'Turmeric 500g',     name_hi: 'हल्दी पाउडर',     price: 160, category: 'Organic',      emoji: '🌿', description: 'Pure Dehradun haldi' },
    { biz: 'Parvati Organics',     name: 'Rose Face Pack',    name_hi: 'गुलाब फेस पैक',   price: 220, category: 'Organic',      emoji: '🌹', description: 'Natural Himalayan rose' },
    { biz: 'Ridhi Boutique',       name: 'Cotton Kurti (L)',  name_hi: 'कॉटन कुर्ती',      price: 650, category: 'Clothing',     emoji: '👗', description: 'Hand-block printed cotton' },
    { biz: 'Ridhi Boutique',       name: 'Silk Dupatta',      name_hi: 'सिल्क दुपट्टा',   price: 450, category: 'Clothing',     emoji: '🧣', description: 'Handloom silk dupatta' },
    { biz: 'Himalayan Home Foods', name: 'Rajma Masala Pack', name_hi: 'राजमा मसाला',      price: 140, category: 'Home Kitchen', emoji: '🫘', description: 'Kumaoni rajma ready-to-cook' },
    { biz: 'Himalayan Home Foods', name: 'Pahadi Chips',      name_hi: 'पहाड़ी चिप्स',     price: 80,  category: 'Home Kitchen', emoji: '🥔', description: 'Made from Pahadi potatoes' },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (business_id, name, name_hi, description, price, category, emoji)
    VALUES (@business_id, @name, @name_hi, @description, @price, @category, @emoji)
  `);

  for (const p of productData) {
    insertProduct.run({ ...p, business_id: bizIds[p.biz] });
  }
  console.log(`  ✓ ${productData.length} products created`);

  // ── Task Orders ───────────────────────────────────────────────
  const getSaheliByEmail = db.prepare('SELECT s.id FROM sahelis s JOIN users u ON u.id = s.user_id WHERE u.email = ?');

  const taskData = [
    { company: 'Flair Pens',           task_name: 'Pen cap assembly',   task_hi: 'पेन कैप असेंबली',  quantity: 500, pay_per_pc: 3.5, deadline: '28 Mar', saheli_email: 'sunita@saheli.in', status: 'In Progress' },
    { company: 'Bodycare International',task_name: 'Lotion labelling',  task_hi: 'लोशन लेबलिंग',     quantity: 300, pay_per_pc: 4.0, deadline: '27 Mar', saheli_email: 'rekha@saheli.in',  status: 'Completed' },
    { company: 'Fabco Bag',            task_name: 'Stitching check',    task_hi: 'सिलाई जांच',        quantity: 150, pay_per_pc: 6.0, deadline: '29 Mar', saheli_email: 'kavita@saheli.in', status: 'Pending' },
    { company: 'Numero Uno',           task_name: 'Tag pinning',        task_hi: 'टैग लगाना',          quantity: 400, pay_per_pc: 2.5, deadline: '30 Mar', saheli_email: 'priya@saheli.in',  status: 'In Progress' },
    { company: 'Apache Footwear',      task_name: 'Sole inspection',    task_hi: 'सोल जांच',           quantity: 200, pay_per_pc: 5.0, deadline: '28 Mar', saheli_email: 'anita@saheli.in',  status: 'Pending' },
  ];

  const insertTask = db.prepare(`
    INSERT INTO task_orders (company, task_name, task_hi, quantity, pay_per_pc, deadline, saheli_id, status)
    VALUES (@company, @task_name, @task_hi, @quantity, @pay_per_pc, @deadline, @saheli_id, @status)
  `);

  for (const t of taskData) {
    const saheli = getSaheliByEmail.get(t.saheli_email);
    if (saheli) insertTask.run({ ...t, saheli_id: saheli.id });
  }
  console.log(`  ✓ ${taskData.length} task orders created`);

  // ── Activity Log ──────────────────────────────────────────────
  const activityData = [
    { type: 'delivery', message: 'Sunita delivered order #1042 at Selaqui Chowk',           message_hi: 'सुनीता ने ऑर्डर #1042 सेलाकुई चौक पर डिलीवर किया' },
    { type: 'task',     message: 'Rekha submitted proof for Bodycare labelling (300 pcs)',   message_hi: 'रेखा ने बॉडीकेयर लेबलिंग का प्रूफ भेजा' },
    { type: 'commerce', message: "Priya's referral — ₹340 order at Sharma Ji Bakery",       message_hi: 'प्रिया के रेफरल से ₹340 का ऑर्डर' },
    { type: 'score',    message: "Kavita's Saheli Score rose to 71 — Silver badge 🥈",        message_hi: 'कविता का स्कोर 71 हुआ — Silver बैज 🥈' },
    { type: 'task',     message: 'New task: Flair Pens — 500 pen caps @ ₹3.5/pc',           message_hi: 'नया काम: फ्लेयर पेन्स — 500 पेन कैप' },
    { type: 'delivery', message: 'Meena completed a delivery — earned ₹25',                  message_hi: 'मीना ने डिलीवरी की — ₹25 मिली' },
    { type: 'commerce', message: 'Parvati Organics got 3 orders via Rekha WhatsApp Status',  message_hi: 'पार्वती ऑर्गेनिक्स को रेखा के WhatsApp से 3 ऑर्डर मिले' },
  ];

  const insertActivity = db.prepare(`INSERT INTO activity_log (type, message, message_hi) VALUES (@type, @message, @message_hi)`);
  for (const a of activityData) insertActivity.run(a);
  console.log(`  ✓ ${activityData.length} activity logs created`);

  // ── Survey Responses ──────────────────────────────────────────
  const blocks = ['Block A','Block B','Block C','Sector 1','Sector 2','Selaqui Chowk'];
  const insertSurvey = db.prepare(`
    INSERT INTO survey_responses (block, need_grocery, need_food, need_tailor, need_organic, monthly_spend, pay_premium, workshop_interest)
    VALUES (@block, @need_grocery, @need_food, @need_tailor, @need_organic, @monthly_spend, @pay_premium, @workshop_interest)
  `);

  const workshops = ['Packaging Work','Stitching/Tailoring','Cooking/Tiffin','Digital Payments','WhatsApp Business'];
  let surveyCount = 0;
  for (const block of blocks) {
    for (let i = 0; i < 48; i++) {
      insertSurvey.run({
        block,
        need_grocery: Math.random() > 0.12 ? 1 : 0,
        need_food:    Math.random() > 0.24 ? 1 : 0,
        need_tailor:  Math.random() > 0.38 ? 1 : 0,
        need_organic: Math.random() > 0.29 ? 1 : 0,
        monthly_spend: Math.floor(2000 + Math.random() * 5000),
        pay_premium:  Math.random() > 0.36 ? 1 : 0,
        workshop_interest: workshops[Math.floor(Math.random() * workshops.length)],
      });
      surveyCount++;
    }
  }
  console.log(`  ✓ ${surveyCount} survey responses created`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Demo Login Credentials:');
  console.log('  admin@saheli.in    / admin123   (Administrator)');
  console.log('  sharma@saheli.in   / biz123     (Business Owner)');
  console.log('  flair@saheli.in    / factory123 (Factory)');
  console.log('  sunita@saheli.in   / saheli123  (Saheli Worker)');
  console.log('  amit@saheli.in     / user123    (Customer)');

  db.close();
  process.exit(0);
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });

const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDb } = require('../src/db/schema');
const { seed } = require('../src/db/seed');
const { createApp } = require('../src/app');
const { jpeg } = require('./helpers/pictures');

const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-'));
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let db; let server; let url;

before(() => { process.env.JWT_SECRET = 'only for tests'; });
beforeEach(async () => {
  await stop();
  db = openDb(':memory:');
  db.transaction(() => seed(db))();
  server = createApp(db, { uploadDir, quiet: true, limits: false }).listen(0);
  await new Promise((r) => { server.once('listening', r); });
  url = `http://127.0.0.1:${server.address().port}/api`;
});
const stop = async () => { if (server) { server.closeAllConnections(); await new Promise((r) => { server.close(r); }); db.close(); server = null; } };
after(async () => { await stop(); fs.rmSync(uploadDir, { recursive: true }); });

function as(token) {
  const call = (method) => async (route, body) => {
    const form = body instanceof FormData;
    const res = await fetch(url + route, {
      method,
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !form && { 'Content-Type': 'application/json' }) },
      body: form ? body : body && JSON.stringify(body),
    });
    const isJson = res.headers.get('content-type')?.includes('json');
    return { status: res.status, type: res.headers.get('content-type'), body: isJson ? await res.json() : Buffer.from(await res.arrayBuffer()) };
  };
  return { get: call('GET'), post: call('POST'), patch: call('PATCH'), del: call('DELETE') };
}
const login = async (email, password) => as((await as().post('/auth/login', { email, password })).body.token);
const join = async (role, email, extra = {}) => {
  const res = await as().post('/auth/register', { role, email, name: email.split('@')[0], password: 'long enough', area: 'Block A', ...extra });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return as(res.body.token);
};
const roles = {
  admin: () => login('admin@saheli.in', 'admin123'), shop: () => login('sharma@saheli.in', 'biz123'), factory: () => login('flair@saheli.in', 'factory123'),
  saheli: () => login('sunita@saheli.in', 'saheli123'), customer: () => login('amit@saheli.in', 'user123'),
};
const address = { name: 'Amit', phone: '9876500011', block: 'Sector 2', landmark: '', pay_method: 'cash' };
const photo = (data = PNG) => { const f = new FormData(); f.append('photo', new Blob([data]), 'photo.png'); return f; };

test('every demo account can sign in, and a wrong password cannot', async () => {
  const { body } = await as().get('/auth/demo');
  assert.equal(body.accounts.length, 5);
  for (const a of body.accounts) {
    const res = await as().post('/auth/login', { email: a.email, password: a.password });
    assert.equal(res.body.user.role, a.role);
    assert.equal('password' in res.body.user, false);
  }
  assert.equal((await as().post('/auth/login', { email: 'admin@saheli.in', password: 'nope' })).status, 401);
  assert.equal((await as().post('/auth/login', { email: 'kavita@saheli.in', password: 'no password, cannot sign in' })).status, 401);
});

test('people can register, but not as an administrator', async () => {
  const saheli = await join('saheli', 'geeta@example.com');
  assert.equal((await saheli.get('/my/work')).body.score, 0);
  const shop = await join('business', 'kiran@example.com', { shop_name: 'Kiran Store', category: 'Bakery' });
  assert.equal((await shop.get('/my/shops')).body.shops[0].name, 'Kiran Store');
  assert.equal((await as().post('/auth/register', { role: 'admin', email: 'x@example.com', name: 'X', password: 'long enough', area: 'A' })).status, 400);
  assert.equal((await as().post('/auth/register', { role: 'user', email: 'GEETA@example.com', name: 'G', password: 'long enough', area: 'A' })).status, 409);
});

test('an order goes from the cart to the door and everyone is paid what the rules say', async () => {
  const [customer, shop, saheli, admin] = await Promise.all([roles.customer(), roles.shop(), roles.saheli(), roles.admin()]);
  const { products } = (await as().get('/products')).body;
  const bread = products.find((p) => p.name === 'Whole Wheat Bread');
  const before = (await saheli.get('/my/work')).body;

  // The browser tries to name its own price. The server ignores it.
  const placed = await customer.post('/orders', { ...address, items: [{ id: bread.id, qty: 2, price: 1 }], total: 1, ref: 'sunita' });
  assert.equal(placed.status, 201);
  const [id] = placed.body.orders;
  const mine = async () => (await customer.get('/orders')).body.orders.find((o) => o.id === id);
  assert.equal((await mine()).total, bread.price * 2 + 20);
  assert.equal((await customer.post(`/orders/${id}/rating`, { stars: 5 })).status, 404);

  assert.equal((await shop.post(`/orders/${id}/confirm`)).status, 200);
  assert.equal((await customer.post(`/orders/${id}/cancel`)).status, 409);
  const job = (await saheli.get('/deliveries')).body.deliveries.find((d) => d.order_id === id);
  assert.equal(job.phone, undefined, 'the phone number stays hidden until she accepts');
  await saheli.post(`/deliveries/${job.id}/accept`);
  assert.equal((await saheli.get('/deliveries')).body.deliveries.find((d) => d.order_id === id).phone, address.phone);
  assert.equal((await mine()).status, 'delivering');
  await saheli.post(`/deliveries/${job.id}/done`);
  assert.equal((await mine()).status, 'delivered');
  assert.equal((await customer.post(`/orders/${id}/rating`, { stars: 5 })).status, 200);

  const now = (await saheli.get('/my/work')).body;
  assert.equal(now.earnings - before.earnings, 25 + 15);
  assert.equal(now.deliveries - before.deliveries, 1);
  assert.equal(now.orders_gen - before.orders_gen, 1);
  assert.equal((await admin.get('/admin/overview')).body.activity[0].message, `Sunita Devi delivered order #${id}`);
});

test('a cart from two shops becomes two orders', async () => {
  const customer = await roles.customer();
  const { products } = (await as().get('/products')).body;
  const items = ['Whole Wheat Bread', 'Pahadi Chips'].map((n) => ({ id: products.find((p) => p.name === n).id, qty: 1 }));
  const { orders } = (await customer.post('/orders', { ...address, items })).body;
  assert.equal(orders.length, 2);
  const saved = (await customer.get('/orders')).body.orders.filter((o) => orders.includes(o.id));
  assert.deepEqual(saved.map((o) => o.shop).sort(), ['Himalayan Home Foods', 'Sharma Ji Ki Bakery']);
});

test('bad orders are refused', async () => {
  const customer = await roles.customer();
  const [{ id }] = (await as().get('/products')).body.products;
  for (const change of [{ items: [] }, { items: [{ id: 9999, qty: 1 }] }, { items: [{ id, qty: -3 }] }, { items: [{ id, qty: 1.5 }] }, { phone: '12' }, { block: 'Mars' }]) {
    const { status } = await customer.post('/orders', { ...address, items: [{ id, qty: 1 }], ...change });
    assert.ok(status === 400 || status === 409, `${JSON.stringify(change)} gave ${status}`);
  }
});

test('factory work: post, accept once, photo, send back, approve, paid', async () => {
  const [factory, saheli] = await Promise.all([roles.factory(), roles.saheli()]);
  const other = await join('saheli', 'geeta@example.com');
  const deadline = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const { id } = (await factory.post('/tasks', { task_name: 'Refill packing', quantity: 100, pay_per_pc: 2.5, deadline })).body;

  assert.equal((await saheli.post(`/tasks/${id}/accept`)).status, 200);
  assert.equal((await other.post(`/tasks/${id}/accept`)).status, 409);
  assert.equal((await other.post(`/tasks/${id}/proof`, photo())).status, 404);
  assert.equal((await saheli.post(`/tasks/${id}/proof`, photo(Buffer.from('<script>alert(1)</script>')))).status, 400);
  assert.equal((await factory.post(`/tasks/${id}/approve`)).status, 409);

  assert.equal((await saheli.post(`/tasks/${id}/proof`, photo())).status, 200);
  const seen = await factory.get(`/tasks/${id}/proof`);
  assert.equal(seen.type, 'image/png');
  assert.deepEqual(seen.body, PNG);
  assert.equal((await other.get(`/tasks/${id}/proof`)).status, 404);

  assert.equal((await factory.post(`/tasks/${id}/send-back`, { reason: 'Too dark' })).status, 200);
  assert.equal((await saheli.get('/tasks')).body.tasks.find((t) => t.id === id).sent_back, 'Too dark');
  await saheli.post(`/tasks/${id}/proof`, photo());
  const before = (await saheli.get('/my/work')).body.earnings;
  assert.equal((await factory.post(`/tasks/${id}/approve`)).status, 200);
  assert.equal((await factory.post(`/tasks/${id}/approve`)).status, 409);
  assert.equal((await saheli.get('/my/work')).body.earnings - before, 250);
});

test('nobody reaches what belongs to someone else', async () => {
  const r = Object.fromEntries(await Promise.all(Object.entries(roles).map(async ([k, f]) => [k, await f()])));
  assert.equal((await as().get('/admin/overview')).status, 401);
  for (const who of ['shop', 'factory', 'saheli', 'customer']) assert.equal((await r[who].get('/admin/overview')).status, 403, who);
  assert.equal((await r.customer.get('/tasks')).status, 403);
  assert.equal((await r.saheli.post('/tasks', {})).status, 403);

  const parvatis = db.prepare("SELECT p.id, p.business_id FROM products p WHERE p.name = 'Pahadi Chips'").get();
  assert.equal((await r.shop.patch(`/products/${parvatis.id}`, { price: 1 })).status, 404);
  assert.equal((await r.shop.post('/products', { business_id: parvatis.business_id, name: 'X', price: 5, category: 'Bakery' })).status, 404);
  assert.equal((await r.shop.post(`/my/shops/${parvatis.business_id}/subscribe`)).status, 404);

  const nehas = db.prepare("SELECT o.id FROM orders o JOIN users u ON u.id = o.customer_id WHERE u.email = 'neha@saheli.in' AND o.status = 'placed'").get();
  assert.equal((await r.customer.post(`/orders/${nehas.id}/cancel`)).status, 404);
  assert.equal((await r.customer.post(`/orders/${nehas.id}/confirm`)).status, 404);

  const stranger = await join('factory', 'other@example.com', { company: 'Other Works' });
  assert.deepEqual((await stranger.get('/tasks')).body.tasks, []);
});

test('a shop can change a price and hide a product', async () => {
  const shop = await roles.shop();
  const find = async () => (await as().get('/products')).body.products.find((p) => p.name === 'Cake Slice');
  const cake = await find();
  await shop.patch(`/products/${cake.id}`, { price: 130 });
  assert.equal((await find()).price, 130);
  await shop.patch(`/products/${cake.id}`, { in_stock: false });
  assert.equal(await find(), undefined);
});

test('the admin numbers are counted from the tables', async () => {
  const [admin, customer] = await Promise.all([roles.admin(), roles.customer()]);
  const { monthly } = (await admin.get('/admin/revenue')).body;
  assert.equal(monthly.length, 6);
  const sum = (key) => monthly.reduce((n, m) => n + m[key], 0);
  const since = `${monthly[0].month}-01`;
  assert.equal(sum('delivery_fees'), db.prepare("SELECT COUNT(*) * 20 FROM orders WHERE status = 'delivered' AND delivered_at >= ?").pluck().get(since));

  const before = (await admin.get('/admin/survey')).body.total;
  const answer = { block: 'Block A', need_grocery: true, monthly_spend: 3000, workshop: 'Cooking/Tiffin' };
  await customer.post('/survey', answer);
  await customer.post('/survey', { ...answer, monthly_spend: 4000 });
  assert.equal((await admin.get('/admin/survey')).body.total, before + 1, 'one answer per person');
});

test('an id that is not a number or text is refused, not a server error', async () => {
  const [customer, shop] = await Promise.all([roles.customer(), roles.shop()]);
  for (const id of [{}, [1], true, null]) {
    assert.equal((await customer.post('/orders', { ...address, items: [{ id, qty: 1 }] })).status, 409, `product ${JSON.stringify(id)}`);
    assert.equal((await shop.post('/products', { business_id: id, name: 'X', price: 5, category: 'Bakery' })).status, 404, `shop ${JSON.stringify(id)}`);
  }
  const notText = { toString: 1 };
  assert.equal((await as().post('/auth/login', { email: notText, password: notText })).status, 401);
  const [{ id }] = (await as().get('/products')).body.products;
  assert.equal((await customer.post('/orders', { ...address, items: [{ id, qty: 1 }], ref: notText })).status, 201);
});

test('a password longer than bcrypt can read is refused', async () => {
  // bcrypt reads 72 bytes. A Hindi letter takes 3, so everything after the 24th would be ignored.
  const person = { role: 'user', email: 'hindi@example.com', name: 'H', area: 'A' };
  assert.equal((await as().post('/auth/register', { ...person, password: 'क'.repeat(25) })).status, 400);
  assert.equal((await as().post('/auth/register', { ...person, password: 'क'.repeat(24) })).status, 201);
  assert.equal((await as().post('/auth/login', { email: person.email, password: 'क'.repeat(23) + 'ख' })).status, 401);
});

test('an order total has no stray fractions of a paisa', async () => {
  const [customer, shop] = await Promise.all([roles.customer(), roles.shop()]);
  const { id } = (await as().get('/products')).body.products.find((p) => p.name === 'Cake Slice');
  await shop.patch(`/products/${id}`, { price: 33.3 });
  const { orders: [order] } = (await customer.post('/orders', { ...address, items: [{ id, qty: 3 }] })).body;
  assert.equal((await customer.get('/orders')).body.orders.find((o) => o.id === order).subtotal, 99.9);
});

test('a work photo is stored without the place it was taken', async () => {
  const [factory, saheli] = await Promise.all([roles.factory(), roles.saheli()]);
  const { id } = db.prepare("SELECT t.id FROM tasks t JOIN users f ON f.id = t.factory_id WHERE t.status = 'working' AND f.email = 'flair@saheli.in'").get();
  assert.equal((await saheli.post(`/tasks/${id}/proof`, photo(jpeg({ orientation: 6 })))).status, 200);
  const { status, body } = await factory.get(`/tasks/${id}/proof`);
  assert.equal(status, 200);
  assert.equal(body.includes('GPS-SECRET'), false);
});

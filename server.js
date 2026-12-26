require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

if (!process.env.JWT_SECRET || !process.env.ADMIN_PASSWORD) {
  console.error('Set JWT_SECRET and ADMIN_PASSWORD in .env');
  process.exit(1);
}
const STAFF_PASSWORD = (process.env.STAFF_PASSWORD || '').trim();
if (!STAFF_PASSWORD || STAFF_PASSWORD === (process.env.ADMIN_PASSWORD || '').trim()) {
  console.error('Set STAFF_PASSWORD in .env (different from ADMIN_PASSWORD)');
  process.exit(1);
}
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();
const DB_PATH = path.join(__dirname, 'database.sqlite');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /\.(jpe?g|png|webp|gif)$/i.test(file.originalname) && /^image\//.test(file.mimetype))
});

const hits = new Map();
const limit = max => (req, res, next) => {
  const key = req.ip + req.path, now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < 15 * 60000);
  if (list.length >= max) return res.status(429).json({ error: 'Too many attempts, try later' });
  hits.set(key, [...list, now]);
  next();
};

let db;

function saveDatabase() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function runQuery(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
}

// Auth middleware
function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const { role } = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    if (role !== 'admin' && !(role === 'staff' && req.staffAllowed)) throw new Error('role');
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// First run only: copy the default menu from index.html into the database
function seed() {
  if (queryAll("SELECT 1 FROM settings WHERE key = 'seeded'").length) return;
  if (!queryAll('SELECT 1 FROM products').length) {
    const html = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
    const start = html.indexOf('const DEFAULTS = SITE_CONFIG.menu ||');
    const code = html.slice(html.indexOf('{', start), html.indexOf('\n};', start) + 2);
    const menu = require('vm').runInNewContext('(' + code + ')', {
      unsplash: id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`
    });
    for (const kind of ['meal', 'drink'])
      for (const p of menu[kind])
        db.run('INSERT INTO products VALUES (?, ?, ?, ?, ?, ?, 1)', [p.id, p.name, kind + ':' + (p.category || 'other'), p.price,
          (p.badge ? `[badge:${p.badge}] ` : '') + (p.description || ''), p.image || '']);
    for (const n of ['facebook', 'instagram', 'tiktok'])
      db.run('INSERT OR IGNORE INTO socials VALUES (?, ?, ?, ?)', [n, n, '', `https://www.${n}.com/`]);
  }
  db.run("INSERT OR REPLACE INTO settings VALUES ('seeded', '1')");
}

const requireStaff = (req, res, next) => { req.staffAllowed = true; requireAdmin(req, res, next); };

async function startServer() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      image TEXT,
      available INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS promos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      badge TEXT,
      image TEXT,
      active INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS socials (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      handle TEXT,
      url TEXT
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);
  db.run("CREATE TABLE IF NOT EXISTS requests (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, details TEXT, status TEXT DEFAULT 'new', created TEXT)");
  seed();
  db.run("UPDATE requests SET type = CASE WHEN details LIKE '%table order%' THEN 'table' ELSE 'delivery' END WHERE type = 'order'");
  saveDatabase();

  for (const page of ['order', 'reservation'])
    app.get('/' + page, (req, res) => res.sendFile(path.join(__dirname, 'public', page + '.html')));
  app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

  app.post('/api/requests', limit(60), (req, res) => {
    const { type, details } = req.body;
    if (!['delivery', 'table', 'reservation'].includes(type) || typeof details !== 'string' || !details || details.length > 3000)
      return res.status(400).json({ error: 'Invalid request' });
    runQuery('INSERT INTO requests (type, details, created) VALUES (?, ?, ?)', [type, details, new Date().toISOString()]);
    res.json({ success: true });
  });
  app.get('/api/admin/data', requireAdmin, (req, res) => res.json({
    products: queryAll('SELECT * FROM products'),
    promos: queryAll('SELECT * FROM promos'),
    socials: queryAll('SELECT * FROM socials'),
    hours: JSON.parse((queryAll("SELECT value FROM settings WHERE key = 'hours'")[0] || {}).value || 'null')
  }));
  app.post('/api/requests/:id', requireStaff, (req, res) => {
    if (!['new', 'confirmed', 'done', 'cancelled'].includes(req.body.status)) return res.status(400).json({ error: 'Bad status' });
    runQuery('UPDATE requests SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ success: true });
  });

  app.get('/orders', (req, res) => res.sendFile(path.join(__dirname, 'public', 'orders.html')));
  app.post('/api/staff/login', limit(10), (req, res) => {
    if (String((req.body || {}).password || '').trim() !== STAFF_PASSWORD) return res.status(401).json({ error: 'Incorrect password' });
    res.json({ token: jwt.sign({ role: 'staff' }, JWT_SECRET, { expiresIn: '24h' }) });
  });
  app.get('/api/requests', requireStaff, (req, res) =>
    res.json(queryAll('SELECT * FROM requests ORDER BY id DESC LIMIT 200')));

  // Routes
  app.post('/api/login', limit(10), (req, res) => {
    const { password } = req.body;
    if (String(password || '').trim() === ADMIN_PASSWORD) {
      const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({ token });
    }
    res.status(401).json({ error: 'Incorrect password' });
  });

  app.get('/api/data', (req, res) => {
    const products = queryAll('SELECT * FROM products').map(p => ({
      ...p,
      available: Boolean(p.available)
    }));
    const promos = queryAll('SELECT * FROM promos WHERE active = 1').map(pr => ({
      ...pr,
      active: Boolean(pr.active)
    }));
    const socials = queryAll('SELECT * FROM socials');
    const settingsRows = queryAll('SELECT * FROM settings');
    const settings = {};
    settingsRows.forEach(r => {
      try {
        settings[r.key] = JSON.parse(r.value);
      } catch {
        settings[r.key] = r.value;
      }
    });

    res.json({ products, promos, socials, settings });
  });

  app.post('/api/upload', requireAdmin, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });

  // Products CRUD
  app.post('/api/products', requireAdmin, (req, res) => {
    const { id, name, category, price, description, image, available } = req.body;
    if (!name || !category || !Number.isFinite(Number(price)) || Number(price) < 0)
      return res.status(400).json({ error: 'Name, category and a valid price are required' });
    const itemId = id || Date.now().toString();
    runQuery(
      `INSERT OR REPLACE INTO products (id, name, category, price, description, image, available)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [itemId, name, category, Number(price), description || '', image || '', available === false ? 0 : 1]
    );
    res.json({ success: true, id: itemId });
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    runQuery('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Promos CRUD
  app.post('/api/promos', requireAdmin, (req, res) => {
    const { id, title, subtitle, badge, image, active } = req.body;
    const promoId = id || Date.now().toString();
    runQuery(
      `INSERT OR REPLACE INTO promos (id, title, subtitle, badge, image, active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [promoId, title, subtitle || '', badge || '', image || '', active === false ? 0 : 1]
    );
    res.json({ success: true, id: promoId });
  });

  app.delete('/api/promos/:id', requireAdmin, (req, res) => {
    runQuery('DELETE FROM promos WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Socials CRUD
  app.post('/api/socials', requireAdmin, (req, res) => {
    const { id, platform, handle, url } = req.body;
    const socialId = id || Date.now().toString();
    runQuery(
      `INSERT OR REPLACE INTO socials (id, platform, handle, url)
       VALUES (?, ?, ?, ?)`,
      [socialId, platform, handle || '', url || '']
    );
    res.json({ success: true, id: socialId });
  });

  app.delete('/api/socials/:id', requireAdmin, (req, res) => {
    runQuery('DELETE FROM socials WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  });

  // Settings
  app.post('/api/settings', requireAdmin, (req, res) => {
    const entries = Object.entries(req.body);
    for (const [key, value] of entries) {
      db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
        key,
        typeof value === 'string' ? value : JSON.stringify(value)
      ]);
    }
    saveDatabase();
    res.json({ success: true });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(400).json({ error: 'Invalid request' });
  });

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
// ====================================================================
//  E-Waste Collection & Recycling System — Back End
//  Node.js + Express REST API
//
//  Data model: designed for MongoDB collections (users, items, pickups),
//  as taught in the MasterClass (Days 28-29). For the demonstration
//  build, the same model is stored in JSON files under ../data, because
//  MongoDB is not installed on the demonstration machine. The code is
//  written so that the same model maps directly to MongoDB collections.
//
//  Run:  npm install  &&  npm start   (listens on http://localhost:5000)
// ====================================================================

const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, '..', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ITEMS_FILE = path.join(DATA_DIR, 'items.json');
const PICKUPS_FILE = path.join(DATA_DIR, 'pickups.json');

app.use(express.json());

// ------------------------------------------------------------------
// Tiny JSON store (stands in for the MongoDB collections)
// ------------------------------------------------------------------
function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function newId() {
  return crypto.randomBytes(8).toString('hex');
}

// ------------------------------------------------------------------
// Demo data, created only on the first run (when the files are empty)
// ------------------------------------------------------------------
function seed() {
  if (fs.existsSync(USERS_FILE) && readJson(USERS_FILE, []).length > 0) return;

  const users = [
    { id: newId(), name: 'Admin', email: 'admin@ewaste.in', password: bcrypt.hashSync('admin123', 10), role: 'admin', phone: '9876543210', address: 'Lucknow' },
    { id: newId(), name: 'Rahul Verma', email: 'resident@example.com', password: bcrypt.hashSync('resident123', 10), role: 'resident', phone: '9876500001', address: 'Gomti Nagar, Lucknow' },
    { id: newId(), name: 'Suresh Kumar', email: 'collector@example.com', password: bcrypt.hashSync('collector123', 10), role: 'collector', phone: '9876500002', address: 'Aliganj, Lucknow' },
  ];
  writeJson(USERS_FILE, users);

  const items = [
    { id: newId(), name: 'Old Mobile Phone', category: 'phone', quantity: 2, condition: 'Working', description: 'Two old smartphones with dead batteries', status: 'listed', listedBy: users[1].id, listedByName: 'Rahul Verma', dateListed: '2026-11-20' },
    { id: newId(), name: 'Laptop Battery', category: 'battery', quantity: 3, condition: 'Not working', description: 'Swollen laptop batteries', status: 'listed', listedBy: users[1].id, listedByName: 'Rahul Verma', dateListed: '2026-11-22' },
    { id: newId(), name: 'Broken Charger', category: 'charger', quantity: 5, condition: 'Not working', description: 'Mobile and laptop chargers', status: 'listed', listedBy: users[1].id, listedByName: 'Rahul Verma', dateListed: '2026-11-24' },
  ];
  writeJson(ITEMS_FILE, items);

  writeJson(PICKUPS_FILE, [
    { id: newId(), itemId: items[0].id, itemName: items[0].name, residentId: users[1].id, residentName: 'Rahul Verma', collectorId: null, collectorName: null, date: '2026-11-28', time: '10:00', status: 'scheduled', completedDate: null },
  ]);
}
seed();

// ------------------------------------------------------------------
// Simple login check. After login the server gives a token; the front
// end sends it back as "Authorization: Bearer <token>".
// (Demo only — a real system would use a proper session/JWT setup.)
// ------------------------------------------------------------------
const sessions = new Map(); // token -> userId

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const userId = sessions.get(token);
  const user = readJson(USERS_FILE, []).find((u) => u.id === userId);
  if (!user) return res.status(401).json({ error: 'Please log in first.' });
  req.user = user;
  next();
}

function publicUser(u) {
  const { password, ...rest } = u; // never send the password back
  return rest;
}

// ------------------------------------------------------------------
// Auth routes  (FR1: register and log in as resident / collector / admin)
// ------------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role, phone, address } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Name, email, password and role are required.' });
  }
  if (!['resident', 'collector', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Role must be resident, collector or admin.' });
  }
  const users = readJson(USERS_FILE, []);
  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }
  const user = {
    id: newId(),
    name,
    email,
    password: bcrypt.hashSync(password, 10), // passwords are stored hashed, never plain
    role,
    phone: phone || '',
    address: address || '',
  };
  users.push(user);
  writeJson(USERS_FILE, users);
  res.status(201).json(publicUser(user));
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = readJson(USERS_FILE, []).find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password || '', user.password)) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  const token = crypto.randomBytes(16).toString('hex');
  sessions.set(token, user.id);
  res.json({ token, user: publicUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => {
  res.json(publicUser(req.user));
});

// ------------------------------------------------------------------
// Items  (FR2: list an item; FR7: search and filter by type and status)
// ------------------------------------------------------------------
app.get('/api/items', auth, (req, res) => {
  let items = readJson(ITEMS_FILE, []);
  const { search, category, status } = req.query;
  if (search) {
    const s = search.toLowerCase();
    items = items.filter((i) => (i.name + ' ' + i.description).toLowerCase().includes(s));
  }
  if (category) items = items.filter((i) => i.category === category);
  if (status) items = items.filter((i) => i.status === status);
  res.json(items);
});

app.post('/api/items', auth, (req, res) => {
  const { name, category, quantity, condition, description } = req.body;
  if (!name || !category || !quantity) {
    return res.status(400).json({ error: 'Item name, category and quantity are required.' });
  }
  const items = readJson(ITEMS_FILE, []);
  const item = {
    id: newId(),
    name,
    category,
    quantity: Number(quantity),
    condition: condition || 'Not working',
    description: description || '',
    status: 'listed',
    listedBy: req.user.id,
    listedByName: req.user.name,
    dateListed: new Date().toISOString().slice(0, 10),
  };
  items.push(item);
  writeJson(ITEMS_FILE, items);
  res.status(201).json(item);
});

app.delete('/api/items/:id', auth, (req, res) => {
  const items = readJson(ITEMS_FILE, []);
  const item = items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  if (item.listedBy !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the resident who listed it (or the admin) can delete it.' });
  }
  writeJson(ITEMS_FILE, items.filter((i) => i.id !== item.id));
  res.json({ ok: true });
});

// ------------------------------------------------------------------
// Pickups  (FR3: schedule; FR4: collector claims; FR5: mark complete)
// ------------------------------------------------------------------
app.get('/api/pickups', auth, (req, res) => {
  let pickups = readJson(PICKUPS_FILE, []);
  if (req.query.open === 'true') {
    pickups = pickups.filter((p) => p.status === 'scheduled');
  } else if (req.user.role === 'resident') {
    pickups = pickups.filter((p) => p.residentId === req.user.id);
  } else if (req.user.role === 'collector') {
    pickups = pickups.filter((p) => p.collectorId === req.user.id || p.status === 'scheduled');
  }
  // admin sees everything
  res.json(pickups);
});

app.post('/api/pickups', auth, (req, res) => {
  const { itemId, date, time } = req.body;
  const items = readJson(ITEMS_FILE, []);
  const item = items.find((i) => i.id === itemId);
  if (!item) return res.status(404).json({ error: 'Item not found.' });
  if (!date || !time) return res.status(400).json({ error: 'Pickup date and time are required.' });
  const pickups = readJson(PICKUPS_FILE, []);
  const pickup = {
    id: newId(),
    itemId: item.id,
    itemName: item.name,
    residentId: req.user.id,
    residentName: req.user.name,
    collectorId: null,
    collectorName: null,
    date,
    time,
    status: 'scheduled',
    completedDate: null,
  };
  pickups.push(pickup);
  writeJson(PICKUPS_FILE, pickups);
  res.status(201).json(pickup);
});

app.post('/api/pickups/:id/claim', auth, (req, res) => {
  if (req.user.role !== 'collector') {
    return res.status(403).json({ error: 'Only a collector can claim a pickup.' });
  }
  const pickups = readJson(PICKUPS_FILE, []);
  const pickup = pickups.find((p) => p.id === req.params.id);
  if (!pickup) return res.status(404).json({ error: 'Pickup not found.' });
  if (pickup.status !== 'scheduled') {
    return res.status(400).json({ error: 'This pickup is already claimed or completed.' });
  }
  pickup.status = 'claimed';
  pickup.collectorId = req.user.id;
  pickup.collectorName = req.user.name;
  writeJson(PICKUPS_FILE, pickups);
  res.json(pickup);
});

app.post('/api/pickups/:id/complete', auth, (req, res) => {
  const pickups = readJson(PICKUPS_FILE, []);
  const pickup = pickups.find((p) => p.id === req.params.id);
  if (!pickup) return res.status(404).json({ error: 'Pickup not found.' });
  if (pickup.collectorId !== req.user.id) {
    return res.status(403).json({ error: 'Only the collector who claimed it can mark it complete.' });
  }
  if (pickup.status !== 'claimed') {
    return res.status(400).json({ error: 'Only a claimed pickup can be marked complete.' });
  }
  pickup.status = 'completed';
  pickup.completedDate = new Date().toISOString().slice(0, 10);
  writeJson(PICKUPS_FILE, pickups);
  // the item is now collected, so it leaves the "listed" list
  const items = readJson(ITEMS_FILE, []);
  const item = items.find((i) => i.id === pickup.itemId);
  if (item) {
    item.status = 'collected';
    writeJson(ITEMS_FILE, items);
  }
  res.json(pickup);
});

// ------------------------------------------------------------------
// Admin dashboard  (FR6: all pickups and total quantities)
// ------------------------------------------------------------------
app.get('/api/admin/stats', auth, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the admin can view this.' });
  }
  const items = readJson(ITEMS_FILE, []);
  const pickups = readJson(PICKUPS_FILE, []);
  const users = readJson(USERS_FILE, []);
  res.json({
    totalUsers: users.length,
    totalItems: items.length,
    totalQuantity: items.reduce((sum, i) => sum + (i.quantity || 0), 0),
    totalPickups: pickups.length,
    scheduled: pickups.filter((p) => p.status === 'scheduled').length,
    claimed: pickups.filter((p) => p.status === 'claimed').length,
    completed: pickups.filter((p) => p.status === 'completed').length,
    items,
    pickups,
  });
});

// ------------------------------------------------------------------
// Serve the React front end (built files in client/dist, if present)
// ------------------------------------------------------------------
const DIST = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.use((req, res) => {
    if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found.' });
    res.sendFile(path.join(DIST, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`E-Waste server running on http://localhost:${PORT}`);
});

/**
 * Dual-mode Persistent Database Adapter
 * ------------------------------------------------------------------------
 * 1. Primary Mode (MongoDB): Connects via Mongoose when MONGO_URI is reachable.
 * 2. Local Fallback (JSON File): Automatically stores all data on disk at
 *    server/data/store.json if MongoDB is not installed or not running.
 *
 * This guarantees the full-stack Express API runs reliably out of the box
 * with real persistence across server restarts in any environment.
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { User, Region, Craft, Artisan, Inquiry, Order, Metrics } = require('./models');
const {
  INITIAL_REGIONS,
  INITIAL_CRAFTS,
  INITIAL_ARTISANS,
  INITIAL_INQUIRIES,
  INITIAL_ORDERS,
  INITIAL_METRICS,
  buildInitialUsers,
} = require('./seedData');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let mode = 'uninitialized'; // 'mongodb' | 'json-file'

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const initial = {
      users: buildInitialUsers(),
      regions: INITIAL_REGIONS,
      crafts: INITIAL_CRAFTS,
      artisans: INITIAL_ARTISANS,
      inquiries: INITIAL_INQUIRIES,
      orders: INITIAL_ORDERS,
      metrics: INITIAL_METRICS,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readJsonStore() {
  ensureDataFile();
  const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  // Ensure newly added collections exist on older store.json files
  if (!Array.isArray(parsed.orders)) {
    parsed.orders = INITIAL_ORDERS;
    fs.writeFileSync(STORE_PATH, JSON.stringify(parsed, null, 2), 'utf8');
  }
  return parsed;
}

function writeJsonStore(store) {
  ensureDataFile();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function getSafeMongoErrorDetails(error) {
  const message = String(error?.message || 'Unknown MongoDB error.')
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, 'mongodb://[redacted]')
    .slice(0, 500);
  return {
    name: error?.name || 'Error',
    code: error?.code || undefined,
    codeName: error?.codeName || undefined,
    message,
  };
}

function stripMongo(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  return obj;
}

async function seedMongoIfEmpty() {
  const craftCount = await Craft.countDocuments();
  if (craftCount === 0) {
    await Region.deleteMany({});
    await Craft.deleteMany({});
    await Artisan.deleteMany({});
    await Inquiry.deleteMany({});
    await Order.deleteMany({});
    await User.deleteMany({});
    await Metrics.deleteMany({});

    await Region.insertMany(INITIAL_REGIONS);
    await Craft.insertMany(INITIAL_CRAFTS);
    await Artisan.insertMany(INITIAL_ARTISANS);
    await Inquiry.insertMany(INITIAL_INQUIRIES);
    await Order.insertMany(INITIAL_ORDERS);
    await User.insertMany(buildInitialUsers());
    await Metrics.create(INITIAL_METRICS);
    console.log('Seeded MongoDB with initial craft directory records.');
  }
}

async function initDatabase() {
  const uri =
    process.env.MONGO_URI ||
    (process.env.VERCEL === '1' ? '' : 'mongodb://127.0.0.1:27017/traditional_craft_directory');
  if (!uri) {
    const error = new Error('MONGO_URI must be configured for Vercel deployments.');
    error.status = 503;
    throw error;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    mode = 'mongodb';
    await seedMongoIfEmpty();
    console.log('Database mode: MongoDB connected');
  } catch (err) {
    if (process.env.VERCEL === '1') {
      console.error('[MongoDB initialization failed]', getSafeMongoErrorDetails(err));
      const error = new Error(
        'MongoDB initialization failed. Check the Vercel MONGO_URI, Atlas network access, and database logs.'
      );
      error.status = 503;
      throw error;
    }
    mode = 'json-file';
    ensureDataFile();
    console.log(
      `Database mode: Persistent JSON store (${STORE_PATH}) — MongoDB unreachable (${err.message})`
    );
  }
  return mode;
}

function getDbMode() {
  return mode;
}

async function resetAllData() {
  if (mode === 'mongodb') {
    await Region.deleteMany({});
    await Craft.deleteMany({});
    await Artisan.deleteMany({});
    await Inquiry.deleteMany({});
    await Order.deleteMany({});
    await User.deleteMany({});
    await Metrics.deleteMany({});

    await Region.insertMany(INITIAL_REGIONS);
    await Craft.insertMany(INITIAL_CRAFTS);
    await Artisan.insertMany(INITIAL_ARTISANS);
    await Inquiry.insertMany(INITIAL_INQUIRIES);
    await Order.insertMany(INITIAL_ORDERS);
    await User.insertMany(buildInitialUsers());
    await Metrics.create(INITIAL_METRICS);
    return;
  }
  const initial = {
    users: buildInitialUsers(),
    regions: INITIAL_REGIONS,
    crafts: INITIAL_CRAFTS,
    artisans: INITIAL_ARTISANS,
    inquiries: INITIAL_INQUIRIES,
    orders: INITIAL_ORDERS,
    metrics: INITIAL_METRICS,
  };
  writeJsonStore(initial);
}

// ---------- USERS ----------
async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (mode === 'mongodb') {
    const doc = await User.findOne({ email: normalized });
    return stripMongo(doc);
  }
  const store = readJsonStore();
  return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

async function findUserById(id) {
  if (mode === 'mongodb') {
    const doc = await User.findOne({ id });
    return stripMongo(doc);
  }
  const store = readJsonStore();
  return store.users.find((u) => u.id === id) || null;
}

async function countUsers() {
  if (mode === 'mongodb') return User.countDocuments();
  return readJsonStore().users.length;
}

async function createUser(user) {
  if (mode === 'mongodb') {
    const created = await User.create(user);
    return stripMongo(created);
  }
  const store = readJsonStore();
  store.users.push(user);
  writeJsonStore(store);
  return user;
}

async function updateUser(id, updates) {
  if (mode === 'mongodb') {
    const doc = await User.findOneAndUpdate({ id }, updates, { new: true });
    return stripMongo(doc);
  }
  const store = readJsonStore();
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  store.users[idx] = { ...store.users[idx], ...updates };
  writeJsonStore(store);
  return store.users[idx];
}

// ---------- REGIONS ----------
async function getRegions() {
  if (mode === 'mongodb') {
    return (await Region.find().sort({ name: 1 })).map(stripMongo);
  }
  return readJsonStore().regions;
}

async function createRegion(region) {
  if (mode === 'mongodb') {
    return stripMongo(await Region.create(region));
  }
  const store = readJsonStore();
  store.regions.push(region);
  writeJsonStore(store);
  return region;
}

async function deleteRegion(id) {
  if (mode === 'mongodb') {
    await Region.deleteOne({ id });
    return true;
  }
  const store = readJsonStore();
  store.regions = store.regions.filter((r) => r.id !== id);
  writeJsonStore(store);
  return true;
}

// ---------- CRAFTS ----------
async function getCrafts() {
  if (mode === 'mongodb') {
    return (await Craft.find().sort({ name: 1 })).map(stripMongo);
  }
  return readJsonStore().crafts;
}

async function findCraftBySlugOrId(slugOrId) {
  if (mode === 'mongodb') {
    const doc = await Craft.findOne({ $or: [{ slug: slugOrId }, { id: slugOrId }] });
    return stripMongo(doc);
  }
  const store = readJsonStore();
  return store.crafts.find((c) => c.slug === slugOrId || c.id === slugOrId) || null;
}

async function createCraft(craft) {
  if (mode === 'mongodb') {
    return stripMongo(await Craft.create(craft));
  }
  const store = readJsonStore();
  store.crafts.push(craft);
  writeJsonStore(store);
  return craft;
}

async function deleteCraft(id) {
  if (mode === 'mongodb') {
    await Craft.deleteOne({ id });
    return true;
  }
  const store = readJsonStore();
  store.crafts = store.crafts.filter((c) => c.id !== id);
  writeJsonStore(store);
  return true;
}

// ---------- ARTISANS ----------
async function getArtisans() {
  if (mode === 'mongodb') {
    return (await Artisan.find().sort({ createdAt: -1 })).map(stripMongo);
  }
  return readJsonStore().artisans;
}

async function findArtisanById(id) {
  if (mode === 'mongodb') {
    return stripMongo(await Artisan.findOne({ id }));
  }
  return readJsonStore().artisans.find((a) => a.id === id) || null;
}

async function createArtisan(artisan) {
  if (mode === 'mongodb') {
    return stripMongo(await Artisan.create(artisan));
  }
  const store = readJsonStore();
  store.artisans.unshift(artisan);
  writeJsonStore(store);
  return artisan;
}

async function updateArtisan(id, updates) {
  if (mode === 'mongodb') {
    return stripMongo(await Artisan.findOneAndUpdate({ id }, updates, { new: true }));
  }
  const store = readJsonStore();
  const idx = store.artisans.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  store.artisans[idx] = { ...store.artisans[idx], ...updates };
  writeJsonStore(store);
  return store.artisans[idx];
}

async function incrementArtisanView(id) {
  if (mode === 'mongodb') {
    return stripMongo(
      await Artisan.findOneAndUpdate({ id }, { $inc: { views: 1 } }, { new: true })
    );
  }
  const store = readJsonStore();
  const idx = store.artisans.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  store.artisans[idx].views = (store.artisans[idx].views || 0) + 1;
  writeJsonStore(store);
  return store.artisans[idx];
}

async function deleteArtisan(id) {
  if (mode === 'mongodb') {
    await Artisan.deleteOne({ id });
    return true;
  }
  const store = readJsonStore();
  store.artisans = store.artisans.filter((a) => a.id !== id);
  writeJsonStore(store);
  return true;
}

// ---------- INQUIRIES ----------
async function getInquiries() {
  if (mode === 'mongodb') {
    return (await Inquiry.find().sort({ createdAt: -1 })).map(stripMongo);
  }
  return readJsonStore().inquiries;
}

async function createInquiry(inquiry) {
  if (mode === 'mongodb') {
    return stripMongo(await Inquiry.create(inquiry));
  }
  const store = readJsonStore();
  store.inquiries.unshift(inquiry);
  writeJsonStore(store);
  return inquiry;
}

async function updateInquiry(id, updates) {
  if (mode === 'mongodb') {
    return stripMongo(await Inquiry.findOneAndUpdate({ id }, updates, { new: true }));
  }
  const store = readJsonStore();
  const idx = store.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  store.inquiries[idx] = { ...store.inquiries[idx], ...updates };
  writeJsonStore(store);
  return store.inquiries[idx];
}

// ---------- ORDERS ----------
async function getOrders() {
  if (mode === 'mongodb') {
    return (await Order.find().sort({ createdAt: -1 })).map(stripMongo);
  }
  return readJsonStore().orders || [];
}

async function findOrderByIdOrCode(idOrCode) {
  const key = String(idOrCode || '').trim();
  if (mode === 'mongodb') {
    const doc = await Order.findOne({
      $or: [{ id: key }, { orderCode: key.toUpperCase() }],
    });
    return stripMongo(doc);
  }
  const store = readJsonStore();
  return (
    (store.orders || []).find(
      (o) => o.id === key || o.orderCode.toUpperCase() === key.toUpperCase()
    ) || null
  );
}

async function createOrder(order) {
  if (mode === 'mongodb') {
    return stripMongo(await Order.create(order));
  }
  const store = readJsonStore();
  if (!Array.isArray(store.orders)) store.orders = [];
  store.orders.unshift(order);
  writeJsonStore(store);
  return order;
}

async function updateOrder(id, updates) {
  if (mode === 'mongodb') {
    return stripMongo(await Order.findOneAndUpdate({ id }, updates, { new: true }));
  }
  const store = readJsonStore();
  if (!Array.isArray(store.orders)) store.orders = [];
  const idx = store.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  store.orders[idx] = { ...store.orders[idx], ...updates };
  writeJsonStore(store);
  return store.orders[idx];
}

// ---------- METRICS ----------
async function getMetrics() {
  if (mode === 'mongodb') {
    let doc = await Metrics.findOne({ key: 'global' });
    if (!doc) doc = await Metrics.create(INITIAL_METRICS);
    return stripMongo(doc);
  }
  return readJsonStore().metrics || INITIAL_METRICS;
}

async function incrementMetric(field) {
  if (!['searchCount', 'filterInteractions', 'craftViews'].includes(field)) {
    return getMetrics();
  }
  if (mode === 'mongodb') {
    const doc = await Metrics.findOneAndUpdate(
      { key: 'global' },
      { $inc: { [field]: 1 } },
      { new: true, upsert: true }
    );
    return stripMongo(doc);
  }
  const store = readJsonStore();
  if (!store.metrics) store.metrics = { ...INITIAL_METRICS };
  store.metrics[field] = (store.metrics[field] || 0) + 1;
  writeJsonStore(store);
  return store.metrics;
}

module.exports = {
  initDatabase,
  getDbMode,
  resetAllData,
  findUserByEmail,
  findUserById,
  countUsers,
  createUser,
  updateUser,
  getRegions,
  createRegion,
  deleteRegion,
  getCrafts,
  findCraftBySlugOrId,
  createCraft,
  deleteCraft,
  getArtisans,
  findArtisanById,
  createArtisan,
  updateArtisan,
  incrementArtisanView,
  deleteArtisan,
  getInquiries,
  createInquiry,
  updateInquiry,
  getOrders,
  findOrderByIdOrCode,
  createOrder,
  updateOrder,
  getMetrics,
  incrementMetric,
};

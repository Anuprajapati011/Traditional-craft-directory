require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const {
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
} = require('./db');
const { signToken, optionalAuth, requireAuth, requireAdmin } = require('./auth');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isVercel = process.env.VERCEL === '1';

// Uploads directory for artwork images
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!isVercel && !fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
    cb(null, `artwork-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`);
  },
});

const upload = multer({
  storage: isVercel ? multer.memoryStorage() : diskStorage,
  limits: { fileSize: isVercel ? 4 * 1024 * 1024 : 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (PNG, JPG, WebP, GIF) are allowed.'));
    }
  },
});

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
if (!isVercel) app.use('/uploads', express.static(UPLOADS_DIR));

let databaseInitialization;
function ensureDatabaseInitialized() {
  if (!databaseInitialization) databaseInitialization = initDatabase();
  return databaseInitialization;
}

app.use((req, res, next) => {
  ensureDatabaseInitialized().then(
    () => next(),
    next
  );
});

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organization || '',
    artisanProfileId: user.artisanProfileId || null,
  };
}

async function computeStats() {
  const [artisans, crafts, regions, inquiries, orders, metrics, registeredUsers] = await Promise.all([
    getArtisans(),
    getCrafts(),
    getRegions(),
    getInquiries(),
    getOrders(),
    getMetrics(),
    countUsers(),
  ]);
  const totalArtisans = artisans.length;
  const verifiedArtisans = artisans.filter((a) => a.verificationStatus === 'verified').length;
  const pendingArtisans = totalArtisans - verifiedArtisans;
  const totalProfileViews = artisans.reduce((sum, a) => sum + (a.views || 0), 0);
  const verifiedPercentage =
    totalArtisans > 0 ? Math.round((verifiedArtisans / totalArtisans) * 100) : 0;
  const searchCount = metrics.searchCount || 0;
  const filterInteractions = metrics.filterInteractions || 0;
  const craftViews = metrics.craftViews || 0;
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'completed').length;

  return {
    totalArtisans,
    verifiedArtisans,
    pendingArtisans,
    totalCrafts: crafts.length,
    totalRegions: regions.length,
    totalProfileViews,
    verifiedPercentage,
    searchCount,
    filterInteractions,
    craftViews,
    searchEngagement: searchCount + filterInteractions + craftViews,
    registeredUsers,
    totalInquiries: inquiries.length,
    totalOrders,
    completedOrders,
  };
}

// =========================================================================
// HEALTH & BOOTSTRAP
// =========================================================================
app.get('/api/health', async (_req, res) => {
  res.json({
    status: 'ok',
    service: 'traditional-craft-directory-api',
    database: getDbMode(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/bootstrap', optionalAuth, async (req, res, next) => {
  try {
    const [artisans, crafts, regions, metrics, stats] = await Promise.all([
      getArtisans(),
      getCrafts(),
      getRegions(),
      getMetrics(),
      computeStats(),
    ]);
    let inquiries = [];
    let orders = [];
    if (req.user?.role === 'admin') {
      [inquiries, orders] = await Promise.all([getInquiries(), getOrders()]);
    } else if (req.user?.role === 'artisan') {
      const user = await findUserById(req.user.sub);
      const [allInquiries, allOrders] = await Promise.all([getInquiries(), getOrders()]);
      if (user?.artisanProfileId) {
        inquiries = allInquiries.filter((i) => i.artisanId === user.artisanProfileId);
        orders = allOrders.filter((o) => o.artisanId === user.artisanProfileId);
      }
    } else if (req.user?.role === 'visitor') {
      const allOrders = await getOrders();
      orders = allOrders.filter(
        (o) =>
          o.buyerUserId === req.user.sub ||
          o.buyerEmail.toLowerCase() === (req.user.email || '').toLowerCase()
      );
    }
    res.json({
      database: getDbMode(),
      artisans,
      crafts,
      regions,
      inquiries,
      orders,
      metrics,
      stats,
    });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// AUTHENTICATION (bcrypt + JWT)
// =========================================================================
app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'visitor', organization = '' } = req.body || {};
    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const userRecord = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(String(password), 10),
      role: role === 'artisan' ? 'artisan' : 'visitor',
      organization: String(organization || '').trim(),
      artisanProfileId: null,
    };

    const saved = await createUser(userRecord);
    const token = signToken(saved);
    res.status(201).json({ token, user: sanitizeUser(saved) });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user.sub);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// FILE UPLOADS (Artwork Images)
// =========================================================================
app.post('/api/uploads', upload.single('image'), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please attach an image file under field "image".' });
  }
  try {
    if (isVercel) {
      const { put } = await import('@vercel/blob');
      const blob = await put(req.file.filename, req.file.buffer, {
        access: 'public',
        contentType: req.file.mimetype,
      });
      return res.status(201).json({ url: blob.url, filename: req.file.filename });
    }
    const url = `/uploads/${req.file.filename}`;
    return res.status(201).json({ url, filename: req.file.filename });
  } catch (err) {
    return next(err);
  }
});

// =========================================================================
// ARTISANS CRUD + FILTERING + VIEW TRACKING
// =========================================================================
app.get('/api/artisans', async (req, res, next) => {
  try {
    const { category, craftId, region, specialization, verified, q, sort } = req.query;
    let list = await getArtisans();

    if (category) list = list.filter((a) => a.category === category);
    if (craftId) list = list.filter((a) => a.craftId === craftId);
    if (region) list = list.filter((a) => a.region === region);
    if (specialization) {
      const s = String(specialization).toLowerCase();
      list = list.filter((a) => (a.specialization || '').toLowerCase().includes(s));
    }
    if (verified === 'true') list = list.filter((a) => a.verificationStatus === 'verified');
    if (q) {
      const term = String(q).toLowerCase();
      list = list.filter((a) =>
        `${a.name} ${a.craftName} ${a.category} ${a.specialization} ${a.region} ${a.district} ${a.culturalOrigin} ${a.bio} ${a.techniques}`
          .toLowerCase()
          .includes(term)
      );
    }

    if (sort === 'experience') {
      list.sort((a, b) => (b.yearsExperience || 0) - (a.yearsExperience || 0));
    } else if (sort === 'views') {
      list.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => {
        if (a.verificationStatus !== b.verificationStatus) {
          return a.verificationStatus === 'verified' ? -1 : 1;
        }
        return (b.views || 0) - (a.views || 0);
      });
    }

    res.json(list);
  } catch (err) {
    next(err);
  }
});

app.get('/api/artisans/:id', async (req, res, next) => {
  try {
    const artisan = await findArtisanById(req.params.id);
    if (!artisan) return res.status(404).json({ message: 'Artisan profile not found.' });
    res.json(artisan);
  } catch (err) {
    next(err);
  }
});

app.post('/api/artisans/:id/view', async (req, res, next) => {
  try {
    const updated = await incrementArtisanView(req.params.id);
    if (!updated) return res.status(404).json({ message: 'Artisan not found.' });
    res.json({ id: updated.id, views: updated.views });
  } catch (err) {
    next(err);
  }
});

app.post('/api/artisans', optionalAuth, async (req, res, next) => {
  try {
    const payload = req.body || {};
    if (!payload.name?.trim() || !payload.specialization?.trim() || !payload.craftId || !payload.region) {
      return res.status(400).json({
        message: 'Name, craft discipline, specialization, and state/region are required.',
      });
    }
    if (!payload.contactPhone?.trim() && !payload.contactEmail?.trim()) {
      return res.status(400).json({
        message: 'Provide at least one contact method (phone number or email).',
      });
    }

    const crafts = await getCrafts();
    const matchedCraft = crafts.find((c) => c.id === payload.craftId);
    const id = `art-${Date.now()}`;
    const isAdmin = req.user?.role === 'admin';
    const ownerUserId = req.user && req.user.role !== 'admin' ? req.user.sub : payload.ownerUserId || null;

    const newArtisan = {
      id,
      ownerUserId,
      name: payload.name.trim(),
      craftId: payload.craftId,
      craftName: matchedCraft ? matchedCraft.name : payload.craftName || 'Traditional Craft',
      category: matchedCraft ? matchedCraft.category : payload.category || 'Handloom & Textiles',
      specialization: payload.specialization.trim(),
      yearsExperience: Number(payload.yearsExperience) || 0,
      region: payload.region,
      district: (payload.district || '').trim(),
      culturalOrigin: (payload.culturalOrigin || '').trim(),
      workshopAddress: (payload.workshopAddress || '').trim(),
      contactPhone: (payload.contactPhone || '').trim(),
      contactEmail: (payload.contactEmail || '').trim(),
      bio: (payload.bio || '').trim(),
      techniques: (payload.techniques || '').trim(),
      artworkKey: matchedCraft ? matchedCraft.artworkKey : 'banarasi',
      gallery:
        Array.isArray(payload.gallery) && payload.gallery.length > 0
          ? payload.gallery
          : [
            {
              title: payload.specialization.trim(),
              caption: matchedCraft ? matchedCraft.name : 'Artisan submission',
              artworkKey: matchedCraft ? matchedCraft.artworkKey : 'banarasi',
              imageUrl: '',
            },
          ],
      verificationStatus:
        isAdmin && payload.verificationStatus === 'verified' ? 'verified' : 'pending',
      verificationSource:
        (payload.verificationSource || '').trim() ||
        'Self-submitted — pending editorial verification',
      lastReviewed: new Date().toISOString().slice(0, 10),
      isDemo: Boolean(payload.isDemo),
      views: 1,
      acceptingCommissions: payload.acceptingCommissions !== false,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const created = await createArtisan(newArtisan);
    if (ownerUserId) {
      await updateUser(ownerUserId, { artisanProfileId: id });
    }
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/artisans/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await findArtisanById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Artisan not found.' });

    const isAdmin = req.user.role === 'admin';
    const isOwner = existing.ownerUserId && existing.ownerUserId === req.user.sub;
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'You do not have permission to edit this profile.' });
    }

    const updates = { ...req.body };
    delete updates.id;
    delete updates.views;
    if (!isAdmin) {
      delete updates.verificationStatus;
      delete updates.verificationSource;
    }

    if (updates.craftId) {
      const crafts = await getCrafts();
      const matched = crafts.find((c) => c.id === updates.craftId);
      if (matched) {
        updates.craftName = matched.name;
        updates.category = matched.category;
        updates.artworkKey = matched.artworkKey;
      }
    }
    if (updates.yearsExperience !== undefined) {
      updates.yearsExperience = Number(updates.yearsExperience) || 0;
    }
    updates.lastReviewed = updates.lastReviewed || new Date().toISOString().slice(0, 10);

    const saved = await updateArtisan(req.params.id, updates);
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/admin/artisans/:id/verify', requireAdmin, async (req, res, next) => {
  try {
    const { verificationStatus, verificationSource, lastReviewed } = req.body || {};
    if (!['verified', 'pending'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Status must be "verified" or "pending".' });
    }
    const saved = await updateArtisan(req.params.id, {
      verificationStatus,
      verificationSource: (verificationSource || '').trim() || 'Editorial review',
      lastReviewed: lastReviewed || new Date().toISOString().slice(0, 10),
      isDemo: false,
    });
    if (!saved) return res.status(404).json({ message: 'Artisan not found.' });
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/artisans/:id', requireAdmin, async (req, res, next) => {
  try {
    await deleteArtisan(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// CRAFTS
// =========================================================================
app.get('/api/crafts', async (_req, res, next) => {
  try {
    res.json(await getCrafts());
  } catch (err) {
    next(err);
  }
});

app.get('/api/crafts/:slug', async (req, res, next) => {
  try {
    const craft = await findCraftBySlugOrId(req.params.slug);
    if (!craft) return res.status(404).json({ message: 'Craft not found.' });
    res.json(craft);
  } catch (err) {
    next(err);
  }
});

app.post('/api/crafts', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body || {};
    if (!payload.name?.trim() || !payload.category || !payload.region) {
      return res.status(400).json({ message: 'Craft name, category, and region are required.' });
    }
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const craft = {
      id: `craft-${Date.now()}`,
      slug,
      name: payload.name.trim(),
      category: payload.category,
      region: payload.region,
      originCity: (payload.originCity || payload.region).trim(),
      giTagged: Boolean(payload.giTagged),
      giNote: (payload.giNote || '').trim(),
      artworkKey: payload.artworkKey || 'banarasi',
      summary: (payload.summary || '').trim(),
      description: (payload.description || payload.summary || '').trim(),
      techniques: (payload.techniques || '').trim(),
      materials: (payload.materials || '').trim(),
      sourceName: (payload.sourceName || 'Admin entry').trim(),
      sourceUrl: (payload.sourceUrl || 'https://handicrafts.nic.in/').trim(),
      lastReviewed: new Date().toISOString().slice(0, 10),
      verified: Boolean(payload.verified),
    };
    res.status(201).json(await createCraft(craft));
  } catch (err) {
    next(err);
  }
});

app.delete('/api/crafts/:id', requireAdmin, async (req, res, next) => {
  try {
    await deleteCraft(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// REGIONS
// =========================================================================
app.get('/api/regions', async (_req, res, next) => {
  try {
    res.json(await getRegions());
  } catch (err) {
    next(err);
  }
});

app.post('/api/regions', requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body || {};
    if (!payload.name?.trim()) {
      return res.status(400).json({ message: 'Region name is required.' });
    }
    const region = {
      id: `reg-${Date.now()}`,
      name: payload.name.trim(),
      zone: payload.zone || 'India',
      highlights: (payload.highlights || '').trim(),
      description: (payload.description || '').trim(),
    };
    res.status(201).json(await createRegion(region));
  } catch (err) {
    next(err);
  }
});

app.delete('/api/regions/:id', requireAdmin, async (req, res, next) => {
  try {
    await deleteRegion(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// DIRECT INQUIRIES
// =========================================================================
app.get('/api/inquiries', requireAuth, async (req, res, next) => {
  try {
    const all = await getInquiries();
    if (req.user.role === 'admin') {
      return res.json(all);
    }
    if (req.user.role === 'artisan') {
      const user = await findUserById(req.user.sub);
      if (user?.artisanProfileId) {
        return res.json(all.filter((i) => i.artisanId === user.artisanProfileId));
      }
    }
    return res.json([]);
  } catch (err) {
    next(err);
  }
});

app.post('/api/inquiries', optionalAuth, async (req, res, next) => {
  try {
    const p = req.body || {};
    if (!p.artisanId || !p.senderName?.trim() || !p.senderEmail?.trim() || !p.message?.trim()) {
      return res.status(400).json({
        message: 'Artisan, sender name, email, and message are required.',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.senderEmail.trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    const artisan = await findArtisanById(p.artisanId);
    const inquiry = {
      id: `inq-${Date.now()}`,
      artisanId: p.artisanId,
      artisanName: artisan ? artisan.name : p.artisanName || 'Artisan',
      senderUserId: req.user?.sub || null,
      senderName: p.senderName.trim(),
      senderEmail: p.senderEmail.trim(),
      senderPhone: (p.senderPhone || '').trim(),
      organization: (p.organization || 'Independent Visitor').trim(),
      inquiryType: p.inquiryType || 'Direct Purchase',
      message: p.message.trim(),
      artisanReply: '',
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    res.status(201).json(await createInquiry(inquiry));
  } catch (err) {
    next(err);
  }
});

app.patch('/api/inquiries/:id', requireAuth, async (req, res, next) => {
  try {
    if (!['admin', 'artisan'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not permitted to update inquiry status.' });
    }
    const { status, artisanReply } = req.body || {};
    const updates = {};
    if (status !== undefined) {
      if (!['new', 'forwarded', 'responded'].includes(status)) {
        return res.status(400).json({ message: 'Invalid inquiry status.' });
      }
      updates.status = status;
    }
    if (artisanReply !== undefined) {
      updates.artisanReply = String(artisanReply).trim();
      if (updates.artisanReply && !updates.status) {
        updates.status = 'responded';
      }
    }
    const updated = await updateInquiry(req.params.id, updates);
    if (!updated) return res.status(404).json({ message: 'Inquiry not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// ORDERS & ORDER TRACKING
// =========================================================================
app.get('/api/orders', requireAuth, async (req, res, next) => {
  try {
    const all = await getOrders();
    if (req.user.role === 'admin') {
      return res.json(all);
    }
    if (req.user.role === 'artisan') {
      const user = await findUserById(req.user.sub);
      if (user?.artisanProfileId) {
        return res.json(all.filter((o) => o.artisanId === user.artisanProfileId));
      }
      return res.json([]);
    }
    return res.json(
      all.filter(
        (o) =>
          o.buyerUserId === req.user.sub ||
          o.buyerEmail.toLowerCase() === (req.user.email || '').toLowerCase()
      )
    );
  } catch (err) {
    next(err);
  }
});

app.get('/api/orders/track/:code', async (req, res, next) => {
  try {
    const order = await findOrderByIdOrCode(req.params.code);
    if (!order) {
      return res.status(404).json({
        message: 'No order found with that Order ID. Please check the code (e.g. TCD-2026-1001).',
      });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
});

app.post('/api/orders', optionalAuth, async (req, res, next) => {
  try {
    const p = req.body || {};
    if (
      !p.artisanId ||
      !p.itemTitle?.trim() ||
      !p.buyerName?.trim() ||
      !p.buyerEmail?.trim()
    ) {
      return res.status(400).json({
        message: 'Artisan, item/craft name, buyer name, and buyer email are required.',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.buyerEmail.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    const quantity = Math.max(1, Number(p.quantity) || 1);
    const artisan = await findArtisanById(p.artisanId);
    const now = new Date().toISOString();
    const randomNum = Math.floor(1000 + Math.random() * 8999);
    const orderCode = `TCD-${new Date().getFullYear()}-${randomNum}`;

    const order = {
      id: `ord-${Date.now()}`,
      orderCode,
      artisanId: p.artisanId,
      artisanName: artisan ? artisan.name : p.artisanName || 'Artisan',
      craftName: artisan ? artisan.craftName : p.craftName || 'Traditional Craft',
      itemTitle: p.itemTitle.trim(),
      quantity,
      buyerUserId: req.user?.sub || null,
      buyerName: p.buyerName.trim(),
      buyerEmail: p.buyerEmail.trim().toLowerCase(),
      buyerPhone: (p.buyerPhone || '').trim(),
      shippingAddress: (p.shippingAddress || '').trim(),
      notes: (p.notes || '').trim(),
      trackingNote: '',
      status: 'placed',
      statusHistory: [
        {
          status: 'placed',
          note: 'Order placed directly with artisan.',
          updatedAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    const saved = await createOrder(order);
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/orders/:id/status', requireAuth, async (req, res, next) => {
  try {
    const existing = await findOrderByIdOrCode(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Order not found.' });

    const isAdmin = req.user.role === 'admin';
    let isOwningArtisan = false;
    if (req.user.role === 'artisan') {
      const user = await findUserById(req.user.sub);
      isOwningArtisan = user?.artisanProfileId === existing.artisanId;
    }

    if (!isAdmin && !isOwningArtisan) {
      return res.status(403).json({
        message: 'Only the assigned artisan or an administrator can update this order status.',
      });
    }

    const { status, trackingNote } = req.body || {};
    const allowed = ['placed', 'in_progress', 'sent', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const now = new Date().toISOString();
    const defaultNoteMap = {
      placed: 'Order marked as placed.',
      in_progress: 'Artisan started crafting / preparing your order.',
      sent: 'Order has been dispatched / sent by artisan.',
      completed: 'Order marked as completed.',
      cancelled: 'Order was cancelled.',
    };
    const note = (trackingNote || '').trim() || defaultNoteMap[status];
    const history = Array.isArray(existing.statusHistory) ? [...existing.statusHistory] : [];
    history.push({ status, note, updatedAt: now });

    const updated = await updateOrder(existing.id, {
      status,
      trackingNote: (trackingNote || '').trim() || existing.trackingNote || note,
      statusHistory: history,
      updatedAt: now,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// METRICS & ANALYTICS
// =========================================================================
app.get('/api/metrics', async (_req, res, next) => {
  try {
    const [metrics, stats] = await Promise.all([getMetrics(), computeStats()]);
    res.json({ metrics, stats });
  } catch (err) {
    next(err);
  }
});

app.post('/api/metrics/track', async (req, res, next) => {
  try {
    const map = {
      search: 'searchCount',
      filter: 'filterInteractions',
      craftView: 'craftViews',
    };
    const field = map[req.body?.event];
    if (!field) return res.status(400).json({ message: 'Unknown tracking event.' });
    const metrics = await incrementMetric(field);
    res.json(metrics);
  } catch (err) {
    next(err);
  }
});

// =========================================================================
// ADMIN RESET DEMO DATA
// =========================================================================
app.post('/api/admin/reset-demo', requireAdmin, async (_req, res, next) => {
  try {
    await resetAllData();
    const [artisans, crafts, regions, inquiries, metrics, stats] = await Promise.all([
      getArtisans(),
      getCrafts(),
      getRegions(),
      getInquiries(),
      getMetrics(),
      computeStats(),
    ]);
    res.json({ artisans, crafts, regions, inquiries, metrics, stats });
  } catch (err) {
    next(err);
  }
});

// Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(err.status || 400).json({ message: err.message || 'Server error' });
});

async function startServer() {
  await ensureDatabaseInitialized();
  app.listen(PORT, () => {
    console.log(`Traditional Craft Directory API running at http://localhost:${PORT}`);
    console.log(`Health endpoint: http://localhost:${PORT}/api/health`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['visitor', 'artisan', 'admin'], default: 'visitor' },
    organization: { type: String, default: '' },
    artisanProfileId: { type: String, default: null },
  },
  { timestamps: true }
);

const regionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    zone: { type: String, default: 'India' },
    highlights: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

const artworkSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    caption: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    artworkKey: { type: String, default: 'banarasi' },
  },
  { _id: false }
);

const craftSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    region: { type: String, required: true },
    originCity: { type: String, default: '' },
    giTagged: { type: Boolean, default: false },
    giNote: { type: String, default: '' },
    artworkKey: { type: String, default: 'banarasi' },
    summary: { type: String, default: '' },
    description: { type: String, default: '' },
    techniques: { type: String, default: '' },
    materials: { type: String, default: '' },
    sourceName: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
    lastReviewed: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const artisanSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    ownerUserId: { type: String, default: null },
    name: { type: String, required: true, trim: true },
    craftId: { type: String, required: true },
    craftName: { type: String, required: true },
    category: { type: String, required: true },
    specialization: { type: String, required: true },
    yearsExperience: { type: Number, default: 0, min: 0 },
    region: { type: String, required: true },
    district: { type: String, default: '' },
    culturalOrigin: { type: String, default: '' },
    workshopAddress: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    bio: { type: String, default: '' },
    techniques: { type: String, default: '' },
    artworkKey: { type: String, default: 'banarasi' },
    gallery: { type: [artworkSchema], default: [] },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified'],
      default: 'pending',
    },
    verificationSource: { type: String, default: 'Self-submitted — pending editorial verification' },
    lastReviewed: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    isDemo: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    acceptingCommissions: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const inquirySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    artisanId: { type: String, required: true },
    artisanName: { type: String, required: true },
    senderUserId: { type: String, default: null },
    senderName: { type: String, required: true, trim: true },
    senderEmail: { type: String, required: true, trim: true },
    senderPhone: { type: String, default: '' },
    organization: { type: String, default: 'Independent Visitor' },
    inquiryType: { type: String, default: 'Direct Purchase' },
    message: { type: String, required: true },
    artisanReply: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'forwarded', 'responded'],
      default: 'new',
    },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  { timestamps: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    orderCode: { type: String, required: true, unique: true },
    artisanId: { type: String, required: true },
    artisanName: { type: String, required: true },
    craftName: { type: String, required: true },
    itemTitle: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    buyerUserId: { type: String, default: null },
    buyerName: { type: String, required: true, trim: true },
    buyerEmail: { type: String, required: true, trim: true },
    buyerPhone: { type: String, default: '' },
    shippingAddress: { type: String, default: '' },
    notes: { type: String, default: '' },
    trackingNote: { type: String, default: '' },
    status: {
      type: String,
      enum: ['placed', 'in_progress', 'sent', 'completed', 'cancelled'],
      default: 'placed',
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    createdAt: { type: String, default: () => new Date().toISOString() },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  { timestamps: false }
);

const metricsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    searchCount: { type: Number, default: 0 },
    filterInteractions: { type: Number, default: 0 },
    craftViews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.model('User', userSchema),
  Region: mongoose.model('Region', regionSchema),
  Craft: mongoose.model('Craft', craftSchema),
  Artisan: mongoose.model('Artisan', artisanSchema),
  Inquiry: mongoose.model('Inquiry', inquirySchema),
  Order: mongoose.model('Order', orderSchema),
  Metrics: mongoose.model('Metrics', metricsSchema),
};

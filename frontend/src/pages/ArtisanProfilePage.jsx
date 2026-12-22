import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  MapPin,
  Phone,
  Mail,
  Award,
  Eye,
  Send,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Hammer,
  AlertCircle,
  Package,
  MessageSquare,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { CraftArtwork } from '../components/CraftArtwork';
import { EmptyState } from '../components/StateViews';
import { ArtisanOrdersDashboard } from '../components/ArtisanOrdersDashboard';
import { calculateProfileCompleteness, formatDate } from '../utils/completeness';

export function ArtisanProfilePage() {
  const { id } = useParams();
  const {
    artisans,
    crafts,
    orders,
    inquiries,
    currentUser,
    incrementArtisanViews,
    submitInquiry,
    placeOrder,
    updateOrderStatus,
    updateInquiryStatus,
  } = useDirectory();

  const artisan = artisans.find((a) => a.id === id);
  const craft = artisan ? crafts.find((c) => c.id === artisan.craftId) : null;

  const [selectedArtworkIndex, setSelectedArtworkIndex] = useState(0);
  const [sidebarTab, setSidebarTab] = useState('message'); // message | order
  const [formData, setFormData] = useState({
    senderName: currentUser?.name || '',
    senderEmail: currentUser?.email || '',
    senderPhone: '',
    organization: currentUser?.organization || '',
    inquiryType: 'Direct Purchase',
    message: '',
  });
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [orderForm, setOrderForm] = useState({
    itemTitle: artisan?.gallery?.[0]?.title || artisan?.specialization || '',
    quantity: 1,
    buyerName: currentUser?.name || '',
    buyerEmail: currentUser?.email || '',
    buyerPhone: '',
    shippingAddress: '',
    notes: '',
  });
  const [orderError, setOrderError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (artisan?.id) {
      incrementArtisanViews(artisan.id);
    }
    // Only count once per profile navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        senderName: prev.senderName || currentUser.name,
        senderEmail: prev.senderEmail || currentUser.email,
        organization: prev.organization || currentUser.organization || '',
      }));
      setOrderForm((prev) => ({
        ...prev,
        buyerName: prev.buyerName || currentUser.name,
        buyerEmail: prev.buyerEmail || currentUser.email,
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (artisan) {
      setOrderForm((prev) => ({
        ...prev,
        itemTitle: prev.itemTitle || artisan.gallery?.[0]?.title || artisan.specialization || artisan.craftName,
      }));
    }
  }, [artisan?.id]);

  if (!artisan) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16">
        <EmptyState
          title="Artisan profile not found"
          description="This artisan profile may have been updated or removed from the directory."
          actionLabel="Browse Directory"
          onAction={() => window.history.back()}
        />
      </main>
    );
  }

  const isVerified = artisan.verificationStatus === 'verified';
  const completeness = calculateProfileCompleteness(artisan);
  const gallery =
    artisan.gallery && artisan.gallery.length > 0
      ? artisan.gallery
      : [{ title: artisan.craftName, caption: artisan.specialization, artworkKey: artisan.artworkKey }];
  const activeArtwork = gallery[selectedArtworkIndex] || gallery[0];

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.senderName.trim() || !formData.senderEmail.trim() || !formData.message.trim()) {
      setFormError('Please provide your name, email address, and a brief message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.senderEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    try {
      await submitInquiry({
        artisanId: artisan.id,
        artisanName: artisan.name,
        ...formData,
      });
      setSubmitted(true);
      setFormData((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      setFormError(err.message || 'Unable to send inquiry right now. Please try again.');
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderError('');
    if (!orderForm.itemTitle.trim() || !orderForm.buyerName.trim() || !orderForm.buyerEmail.trim()) {
      setOrderError('Please enter the craft item name, your name, and email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderForm.buyerEmail.trim())) {
      setOrderError('Please enter a valid email address.');
      return;
    }
    try {
      const created = await placeOrder({
        artisanId: artisan.id,
        artisanName: artisan.name,
        craftName: artisan.craftName,
        ...orderForm,
        quantity: Number(orderForm.quantity) || 1,
      });
      setPlacedOrder(created);
      setOrderForm((prev) => ({ ...prev, quantity: 1, notes: '' }));
    } catch (err) {
      setOrderError(err.message || 'Unable to place order. Please try again.');
    }
  };

  const canManageDashboard = Boolean(
    currentUser &&
      (currentUser.role === 'admin' ||
        currentUser.artisanProfileId === artisan.id ||
        artisan.ownerUserId === currentUser.id)
  );
  const artisanOrders = orders.filter((o) => o.artisanId === artisan.id);
  const artisanInquiries = inquiries.filter((i) => i.artisanId === artisan.id);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Return Path */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link to="/artisans" className="hover:text-ink inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          Artisan Directory
        </Link>
        <span>/</span>
        {craft && (
          <>
            <Link to={`/crafts/${craft.slug}`} className="hover:text-ink">
              {craft.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink font-medium">{artisan.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Profile Content */}
        <div className="lg:col-span-7 space-y-8">
          {/* Header Card */}
          <section className="rounded-3xl bg-white border border-parchment overflow-hidden shadow-card">
            <div className="relative aspect-[16/10] bg-sand overflow-hidden">
              <CraftArtwork
                artworkKey={activeArtwork.artworkKey || artisan.artworkKey}
                imageUrl={activeArtwork.imageUrl}
                title={activeArtwork.title || artisan.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 top-0 p-4 flex flex-wrap items-center justify-between gap-2">
                {isVerified ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-600 text-ivory text-xs font-semibold shadow-sm">
                    <BadgeCheck className="w-4 h-4" />
                    Verified Artisan Profile
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ochre-600 text-ivory text-xs font-semibold shadow-sm">
                    <Clock className="w-4 h-4" />
                    Verification Pending
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink/70 text-ivory text-xs backdrop-blur-sm">
                  <Eye className="w-3.5 h-3.5" />
                  {artisan.views || 0} views
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent p-4 pt-10 text-ivory">
                <p className="text-sm font-medium">{activeArtwork.title}</p>
                {activeArtwork.caption && (
                  <p className="text-xs text-ivory/80">{activeArtwork.caption}</p>
                )}
              </div>
            </div>

            {gallery.length > 1 && (
              <div className="p-4 border-b border-parchment bg-ivory/60 flex gap-3 overflow-x-auto">
                {gallery.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedArtworkIndex(idx)}
                    className={`relative w-24 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      idx === selectedArtworkIndex
                        ? 'border-terracotta-600 shadow-sm'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <CraftArtwork
                      artworkKey={item.artworkKey || artisan.artworkKey}
                      imageUrl={item.imageUrl}
                      title={item.title || `Work sample ${idx + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-terracotta-700">
                  {artisan.category}
                </span>
                <span className="text-muted">•</span>
                {craft ? (
                  <Link
                    to={`/crafts/${craft.slug}`}
                    className="text-xs font-semibold text-indigoCraft-700 hover:underline"
                  >
                    {craft.name}
                  </Link>
                ) : (
                  <span className="text-xs font-medium text-muted">{artisan.craftName}</span>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-tight">
                {artisan.name}
              </h1>
              <p className="text-base sm:text-lg font-medium text-terracotta-700 mt-1">
                {artisan.specialization}
              </p>

              <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-terracotta-600" />
                  {artisan.district ? `${artisan.district}, ` : ''}
                  {artisan.region}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-ochre-600" />
                  {artisan.yearsExperience} years of experience
                </span>
                {artisan.culturalOrigin && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-indigoCraft-600" />
                    {artisan.culturalOrigin}
                  </span>
                )}
              </div>

              <div className="mt-7 space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink mb-2">
                    Artisan Background
                  </h2>
                  <p className="text-sm sm:text-base text-ink/85 leading-relaxed">{artisan.bio}</p>
                </div>

                <div className="pt-5 border-t border-parchment/80">
                  <h2 className="font-display text-2xl font-bold text-ink mb-2 flex items-center gap-2">
                    <Hammer className="w-5 h-5 text-terracotta-600" />
                    Techniques &amp; Process
                  </h2>
                  <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
                    {artisan.techniques}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Verification Audit Card */}
          <section className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sage-600" />
                  Verification Record
                </h2>
                <p className="text-xs text-muted mt-1">
                  Source: <span className="text-ink font-medium">{artisan.verificationSource}</span>
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Last Reviewed:{' '}
                  <span className="text-ink font-medium">{formatDate(artisan.lastReviewed)}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                  Profile Completeness
                </p>
                <p className="font-display text-3xl font-bold text-indigoCraft-700">
                  {completeness.percentage}%
                </p>
              </div>
            </div>
            <div className="mt-4 w-full h-2 rounded-full bg-sand overflow-hidden">
              <div
                className="h-full bg-sage-600 rounded-full transition-all"
                style={{ width: `${completeness.percentage}%` }}
              />
            </div>
          </section>
        </div>

        {/* Right: Workshop Contact & Direct Inquiry Form */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Workshop Details */}
          <section className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-ink mb-4">
              Workshop &amp; Contact Details
            </h2>
            <dl className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-terracotta-600 shrink-0 mt-1" />
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted font-semibold">
                    Workshop Address
                  </dt>
                  <dd className="text-ink mt-0.5">{artisan.workshopAddress || 'Available on request'}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-terracotta-600 shrink-0 mt-1" />
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted font-semibold">
                    Contact Number
                  </dt>
                  <dd className="text-ink mt-0.5">{artisan.contactPhone || 'Shared via direct inquiry'}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-terracotta-600 shrink-0 mt-1" />
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted font-semibold">
                    Email Address
                  </dt>
                  <dd className="text-ink mt-0.5 break-all">
                    {artisan.contactEmail || 'Use the inquiry form below'}
                  </dd>
                </div>
              </div>
            </dl>
            <p className="mt-4 pt-3 border-t border-parchment/70 text-[11px] text-muted leading-relaxed">
              Responsible contact notice: Please reach out solely for genuine commissions,
              direct purchases, exhibitions, or craft research.
            </p>
          </section>

          {/* Direct Contact & Place Order Panel */}
          <section className="rounded-2xl bg-white border border-parchment p-6 shadow-warm">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-sand mb-5">
              <button
                type="button"
                onClick={() => setSidebarTab('message')}
                className={`py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  sidebarTab === 'message' ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Send Message
              </button>
              <button
                type="button"
                onClick={() => setSidebarTab('order')}
                className={`py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  sidebarTab === 'order' ? 'bg-terracotta-600 text-ivory shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                Place Order
              </button>
            </div>

            {sidebarTab === 'message' ? (
              <>
                <div className="mb-4">
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Contact {artisan.name.split(' ')[0]} Directly
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    Send your details and inquiry straight to the artisan with zero middlemen.
                  </p>
                </div>

                {submitted && (
                  <div className="mb-4 rounded-xl bg-sage-50 border border-sage-100 p-3.5 flex items-start gap-2.5 text-xs text-sage-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Message delivered directly to {artisan.name}’s dashboard!
                    </p>
                  </div>
                )}

                {formError && (
                  <div role="alert" className="mb-4 rounded-xl bg-terracotta-50 border border-terracotta-100 p-3 text-xs text-terracotta-700">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleInquirySubmit} className="space-y-3.5" noValidate>
                  <div>
                    <label htmlFor="inq-name" className="block text-xs font-medium text-ink mb-1">
                      Your Full Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      value={formData.senderName}
                      onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="inq-email" className="block text-xs font-medium text-ink mb-1">
                        Email *
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={formData.senderEmail}
                        onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-phone" className="block text-xs font-medium text-ink mb-1">
                        Phone Number
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        value={formData.senderPhone}
                        onChange={(e) => setFormData({ ...formData, senderPhone: e.target.value })}
                        placeholder="+91 98..."
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="inq-org" className="block text-xs font-medium text-ink mb-1">
                        Organization (Optional)
                      </label>
                      <input
                        id="inq-org"
                        type="text"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        placeholder="Studio, museum, buyer..."
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-type" className="block text-xs font-medium text-ink mb-1">
                        Inquiry Purpose
                      </label>
                      <select
                        id="inq-type"
                        value={formData.inquiryType}
                        onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
                      >
                        <option value="Direct Purchase">Direct Purchase</option>
                        <option value="Commission / Bulk Order">Commission / Bulk Order</option>
                        <option value="Research / Documentation">Research / Documentation</option>
                        <option value="Exhibition / Workshop">Exhibition / Workshop</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inq-message" className="block text-xs font-medium text-ink mb-1">
                      Message &amp; Requirements *
                    </label>
                    <textarea
                      id="inq-message"
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={`Share quantity, preferred craft style, timeline, or research questions for ${artisan.name}...`}
                      className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    Send Direct Message
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <h2 className="font-display text-2xl font-bold text-ink">
                    Order Directly from {artisan.name.split(' ')[0]}
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    Submit a direct craft order and receive a live tracking code to follow progress
                    from crafting to delivery.
                  </p>
                </div>

                {placedOrder && (
                  <div className="mb-4 rounded-xl bg-sage-50 border border-sage-100 p-4 text-xs text-sage-700 space-y-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Order confirmed &amp; sent to artisan!</p>
                        <p className="mt-0.5">
                          Tracking ID:{' '}
                          <span className="font-mono font-bold text-ink bg-white px-2 py-0.5 rounded border border-sage-100">
                            {placedOrder.orderCode}
                          </span>
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/orders?code=${encodeURIComponent(placedOrder.orderCode)}`}
                      className="inline-block font-semibold underline text-sage-700 hover:text-ink"
                    >
                      Track this order now →
                    </Link>
                  </div>
                )}

                {orderError && (
                  <div role="alert" className="mb-4 rounded-xl bg-terracotta-50 border border-terracotta-100 p-3 text-xs text-terracotta-700">
                    {orderError}
                  </div>
                )}

                <form onSubmit={handleOrderSubmit} className="space-y-3.5" noValidate>
                  <div>
                    <label htmlFor="ord-item" className="block text-xs font-medium text-ink mb-1">
                      Craft Item / Artwork *
                    </label>
                    <input
                      id="ord-item"
                      type="text"
                      required
                      value={orderForm.itemTitle}
                      onChange={(e) => setOrderForm({ ...orderForm, itemTitle: e.target.value })}
                      placeholder="e.g. Kadwa Zari Brocade Saree"
                      className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="ord-qty" className="block text-xs font-medium text-ink mb-1">
                        Quantity *
                      </label>
                      <input
                        id="ord-qty"
                        type="number"
                        min="1"
                        max="500"
                        value={orderForm.quantity}
                        onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="ord-name" className="block text-xs font-medium text-ink mb-1">
                        Your Full Name *
                      </label>
                      <input
                        id="ord-name"
                        type="text"
                        required
                        value={orderForm.buyerName}
                        onChange={(e) => setOrderForm({ ...orderForm, buyerName: e.target.value })}
                        placeholder="Full name"
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ord-email" className="block text-xs font-medium text-ink mb-1">
                        Email *
                      </label>
                      <input
                        id="ord-email"
                        type="email"
                        required
                        value={orderForm.buyerEmail}
                        onChange={(e) => setOrderForm({ ...orderForm, buyerEmail: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="ord-phone" className="block text-xs font-medium text-ink mb-1">
                        Phone Number
                      </label>
                      <input
                        id="ord-phone"
                        type="tel"
                        value={orderForm.buyerPhone}
                        onChange={(e) => setOrderForm({ ...orderForm, buyerPhone: e.target.value })}
                        placeholder="+91 98..."
                        className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ord-addr" className="block text-xs font-medium text-ink mb-1">
                      Delivery Address
                    </label>
                    <input
                      id="ord-addr"
                      type="text"
                      value={orderForm.shippingAddress}
                      onChange={(e) =>
                        setOrderForm({ ...orderForm, shippingAddress: e.target.value })
                      }
                      placeholder="Street, city, state, PIN code"
                      className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="ord-notes" className="block text-xs font-medium text-ink mb-1">
                      Customization Notes
                    </label>
                    <textarea
                      id="ord-notes"
                      rows={3}
                      value={orderForm.notes}
                      onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                      placeholder="Preferred colors, dimensions, or deadline..."
                      className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2 text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Package className="w-4 h-4" />
                    Place Direct Order
                  </button>
                  <p className="text-[11px] text-center text-muted">
                    No online payment charged yet — the artisan confirms pricing &amp; delivery directly.
                  </p>
                </form>
              </>
            )}
          </section>
        </aside>
      </div>

      {/* Artisan Orders & Messages Dashboard (visible to owning artisan & admin) */}
      {canManageDashboard && (
        <div className="mt-12">
          <ArtisanOrdersDashboard
            artisanName={artisan.name}
            orders={artisanOrders}
            inquiries={artisanInquiries}
            onUpdateOrderStatus={updateOrderStatus}
            onUpdateInquiry={updateInquiryStatus}
          />
        </div>
      )}
    </main>
  );
}

import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Palette,
  Save,
  Upload,
  CheckCircle2,
  ArrowRight,
  Trash2,
  AlertCircle,
  LogIn,
  Package,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { calculateProfileCompleteness } from '../utils/completeness';
import { CraftArtwork } from '../components/CraftArtwork';
import { ArtisanOrdersDashboard } from '../components/ArtisanOrdersDashboard';

export function ArtisanStudioPage() {
  const {
    currentUser,
    artisans,
    crafts,
    regions,
    orders,
    inquiries,
    addArtisan,
    updateArtisan,
    updateOrderStatus,
    updateInquiryStatus,
    uploadImage,
  } = useDirectory();
  const navigate = useNavigate();
  const [studioTab, setStudioTab] = useState('profile'); // profile | orders

  const existingProfile = useMemo(() => {
    if (!currentUser) return null;
    if (currentUser.artisanProfileId) {
      return artisans.find((a) => a.id === currentUser.artisanProfileId) || null;
    }
    return artisans.find((a) => a.ownerUserId === currentUser.id) || null;
  }, [currentUser, artisans]);

  const [form, setForm] = useState(() => ({
    name: existingProfile?.name || currentUser?.name || '',
    craftId: existingProfile?.craftId || crafts[0]?.id || '',
    specialization: existingProfile?.specialization || '',
    yearsExperience: existingProfile?.yearsExperience ?? '',
    region: existingProfile?.region || regions[0]?.name || '',
    district: existingProfile?.district || '',
    culturalOrigin: existingProfile?.culturalOrigin || '',
    workshopAddress: existingProfile?.workshopAddress || '',
    contactPhone: existingProfile?.contactPhone || '',
    contactEmail: existingProfile?.contactEmail || currentUser?.email || '',
    bio: existingProfile?.bio || '',
    techniques: existingProfile?.techniques || '',
    acceptingCommissions: existingProfile?.acceptingCommissions !== false,
  }));

  const [gallery, setGallery] = useState(
    existingProfile?.gallery || []
  );
  const [imageTitle, setImageTitle] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [error, setError] = useState('');
  const [savedId, setSavedId] = useState(existingProfile?.id || null);

  const liveCompleteness = useMemo(
    () => calculateProfileCompleteness({ ...form, yearsExperience: Number(form.yearsExperience) || 0 }),
    [form]
  );

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Please choose an image smaller than 5 MB.');
      return;
    }
    try {
      const uploaded = await uploadImage(file);
      const matchedCraft = crafts.find((c) => c.id === form.craftId);
      setGallery((prev) => [
        ...prev,
        {
          title: imageTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
          caption: matchedCraft ? matchedCraft.name : 'Artwork sample',
          artworkKey: matchedCraft?.artworkKey || 'banarasi',
          imageUrl: uploaded.url,
        },
      ]);
      setImageTitle('');
      setError('');
    } catch (err) {
      setError(err.message || 'Image upload failed. Please try again.');
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    const matchedCraft = crafts.find((c) => c.id === form.craftId);
    setGallery((prev) => [
      ...prev,
      {
        title: imageTitle.trim() || 'Sample Artwork',
        caption: matchedCraft ? matchedCraft.name : 'External image',
        artworkKey: matchedCraft?.artworkKey || 'banarasi',
        imageUrl: imageUrlInput.trim(),
      },
    ]);
    setImageUrlInput('');
    setImageTitle('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.specialization.trim() || !form.craftId || !form.region) {
      setError('Please complete all required fields marked with *.');
      return;
    }
    if (!form.contactPhone.trim() && !form.contactEmail.trim()) {
      setError('Please provide at least one contact method (phone number or email).');
      return;
    }

    try {
      if (existingProfile) {
        await updateArtisan(existingProfile.id, {
          ...form,
          gallery,
          isDemo: false,
        });
        setSavedId(existingProfile.id);
      } else {
        const created = await addArtisan({
          ...form,
          ownerUserId: currentUser?.id || null,
          gallery,
          verificationStatus: 'pending',
          isDemo: false,
        });
        setSavedId(created.id);
      }
    } catch (err) {
      setError(err.message || 'Unable to save artisan profile. Please try again.');
    }
  };

  const selectedCraft = crafts.find((c) => c.id === form.craftId);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-parchment">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold flex items-center gap-1.5">
            <Palette className="w-4 h-4" />
            Artisan Onboarding &amp; Profile Studio
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1">
            {existingProfile ? 'Edit Your Artisan Profile' : 'Create Your Artisan Profile'}
          </h1>
          <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
            Add your experience, craft specialization, workshop details, techniques, and sample
            artwork so buyers and institutions can discover and contact you directly.
          </p>
        </div>

        {!currentUser && (
          <Link
            to="/login"
            state={{ from: '/artisan-studio' }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-parchment bg-white text-sm font-medium text-ink hover:border-terracotta-500 shrink-0"
          >
            <LogIn className="w-4 h-4" />
            Sign In to Link Account
          </Link>
        )}
      </div>

      {!currentUser && (
        <div className="mt-6 rounded-2xl bg-indigoCraft-50 border border-indigoCraft-100 p-4 flex items-start gap-2.5 text-xs text-indigoCraft-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            You can submit a profile right away, or{' '}
            <Link to="/login" className="underline font-semibold">
              create an Artisan account
            </Link>{' '}
            first so you can return later to update your workshop information and artwork anytime.
          </p>
        </div>
      )}

      {savedId && (
        <div className="mt-6 rounded-2xl bg-sage-50 border border-sage-100 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-sage-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-sage-700">
                Profile saved to The Traditional Craft Directory!
              </h2>
              <p className="text-xs text-sage-700/80 mt-0.5">
                New profiles enter the directory with “Pending Review” status until an administrator
                verifies details and records the verification source.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/artisans/${savedId}`)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage-600 text-ivory text-xs font-semibold hover:bg-sage-700"
          >
            View Live Profile <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2 border-b border-parchment pb-3">
        <button
          type="button"
          onClick={() => setStudioTab('profile')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
            studioTab === 'profile'
              ? 'bg-indigoCraft-800 text-ivory'
              : 'bg-white border border-parchment text-ink/80 hover:bg-sand'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          Profile &amp; Artwork
        </button>
        <button
          type="button"
          onClick={() => setStudioTab('orders')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
            studioTab === 'orders'
              ? 'bg-indigoCraft-800 text-ivory'
              : 'bg-white border border-parchment text-ink/80 hover:bg-sand'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          Orders &amp; Messages ({orders.length + inquiries.length})
        </button>
      </div>

      {studioTab === 'orders' ? (
        <div className="mt-6">
          <ArtisanOrdersDashboard
            artisanName={existingProfile?.name || currentUser?.name}
            orders={
              existingProfile
                ? orders.filter((o) => o.artisanId === existingProfile.id)
                : orders
            }
            inquiries={
              existingProfile
                ? inquiries.filter((i) => i.artisanId === existingProfile.id)
                : inquiries
            }
            onUpdateOrderStatus={updateOrderStatus}
            onUpdateInquiry={updateInquiryStatus}
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 rounded-3xl bg-white border border-parchment p-6 sm:p-8 shadow-card space-y-6">
          {error && (
            <div role="alert" className="rounded-xl bg-terracotta-50 border border-terracotta-100 p-3.5 text-xs text-terracotta-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="st-name" className="block text-xs font-semibold text-ink mb-1">
                Artisan / Master Craftsperson Name *
              </label>
              <input
                id="st-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name or family workshop name"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="st-craft" className="block text-xs font-semibold text-ink mb-1">
                Craft Discipline *
              </label>
              <select
                id="st-craft"
                value={form.craftId}
                onChange={(e) => setForm({ ...form, craftId: e.target.value })}
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              >
                {crafts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.region})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="st-exp" className="block text-xs font-semibold text-ink mb-1">
                Years of Experience *
              </label>
              <input
                id="st-exp"
                type="number"
                min="0"
                max="85"
                value={form.yearsExperience}
                onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })}
                placeholder="e.g. 15"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="st-spec" className="block text-xs font-semibold text-ink mb-1">
                Craft Specialization *
              </label>
              <input
                id="st-spec"
                type="text"
                required
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="e.g. Natural-dye Kachni panels, Kadwa brocade sarees, Tarkashi silver inlay"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="st-region" className="block text-xs font-semibold text-ink mb-1">
                State / Region *
              </label>
              <select
                id="st-region"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="st-district" className="block text-xs font-semibold text-ink mb-1">
                City / District
              </label>
              <input
                id="st-district"
                type="text"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="e.g. Varanasi, Jaipur, Bidar"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="st-origin" className="block text-xs font-semibold text-ink mb-1">
                Cultural Origin / Lineage
              </label>
              <input
                id="st-origin"
                type="text"
                value={form.culturalOrigin}
                onChange={(e) => setForm({ ...form, culturalOrigin: e.target.value })}
                placeholder="e.g. Third-generation Madanpura weaving guild"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="st-address" className="block text-xs font-semibold text-ink mb-1">
                Workshop Address
              </label>
              <input
                id="st-address"
                type="text"
                value={form.workshopAddress}
                onChange={(e) => setForm({ ...form, workshopAddress: e.target.value })}
                placeholder="Street, cluster/village, town, state, PIN code"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="st-phone" className="block text-xs font-semibold text-ink mb-1">
                Contact Phone
              </label>
              <input
                id="st-phone"
                type="tel"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                placeholder="+91 98..."
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="st-email" className="block text-xs font-semibold text-ink mb-1">
                Contact Email
              </label>
              <input
                id="st-email"
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                placeholder="workshop@example.com"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="st-bio" className="block text-xs font-semibold text-ink mb-1">
                Background &amp; Story
              </label>
              <textarea
                id="st-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share your family craft history, awards, mentoring work, or studio mission..."
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="st-tech" className="block text-xs font-semibold text-ink mb-1">
                Techniques &amp; Materials Used
              </label>
              <textarea
                id="st-tech"
                rows={3}
                value={form.techniques}
                onChange={(e) => setForm({ ...form, techniques: e.target.value })}
                placeholder="Describe looms, natural dyes, tools, firing methods, or finishing process..."
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Sample Artwork Upload */}
          <div className="pt-5 border-t border-parchment">
            <h2 className="font-display text-2xl font-bold text-ink mb-2">
              Sample Artwork &amp; Product Images
            </h2>
            <p className="text-xs text-muted mb-4">
              Upload photos directly from your device (up to 1.5 MB each) or add an image URL.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4">
              <input
                type="text"
                value={imageTitle}
                onChange={(e) => setImageTitle(e.target.value)}
                placeholder="Artwork title (optional)"
                className="sm:col-span-4 rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://... image URL"
                className="sm:col-span-5 rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="sm:col-span-3 rounded-xl bg-sand hover:bg-parchment text-ink text-xs font-semibold py-2 px-3 transition-colors"
              >
                Add Image URL
              </button>
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-terracotta-500/60 bg-terracotta-50/60 text-terracotta-700 text-xs font-semibold cursor-pointer hover:bg-terracotta-50">
              <Upload className="w-4 h-4" />
              Upload Photo from Device
              <input type="file" accept="image/*" onChange={handleFileUpload} className="sr-only" />
            </label>

            {gallery.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {gallery.map((item, idx) => (
                  <div key={idx} className="relative rounded-xl overflow-hidden border border-parchment bg-sand group">
                    <div className="aspect-[4/3]">
                      <CraftArtwork
                        artworkKey={item.artworkKey || selectedCraft?.artworkKey}
                        imageUrl={item.imageUrl}
                        title={item.title}
                      />
                    </div>
                    <div className="p-2 bg-white flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium truncate text-ink">{item.title}</span>
                      <button
                        type="button"
                        onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-muted hover:text-terracotta-700"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptingCommissions}
                onChange={(e) => setForm({ ...form, acceptingCommissions: e.target.checked })}
                className="rounded border-parchment text-terracotta-600 w-4 h-4"
              />
              Open for direct commissions &amp; inquiries
            </label>

            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors inline-flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              {existingProfile ? 'Update Profile' : 'Publish Artisan Profile'}
            </button>
          </div>
        </form>

        {/* Completeness Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-ink">Profile Completeness</h2>
            <p className="text-xs text-muted mt-1">
              Complete profiles are prioritized for faster editorial verification.
            </p>
            <div className="mt-4 flex items-end justify-between">
              <span className="font-display text-4xl font-bold text-indigoCraft-700">
                {liveCompleteness.percentage}%
              </span>
              <span className="text-xs text-muted">
                {liveCompleteness.filled} / {liveCompleteness.total} fields
              </span>
            </div>
            <div className="mt-2.5 w-full h-2.5 rounded-full bg-sand overflow-hidden">
              <div
                className="h-full bg-sage-600 rounded-full transition-all duration-300"
                style={{ width: `${liveCompleteness.percentage}%` }}
              />
            </div>
            {liveCompleteness.missing.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-wider text-muted font-semibold mb-1.5">
                  Still recommended:
                </p>
                <ul className="space-y-1 text-xs text-ink/80">
                  {liveCompleteness.missing.map((m) => (
                    <li key={m}>• {m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-sand/70 border border-parchment p-5 text-xs text-muted leading-relaxed">
            <strong className="text-ink block mb-1">Privacy &amp; Direct Contact</strong>
            Your contact information is shown only to help buyers, researchers, and institutions
            reach your workshop directly. Administrators review every listing before marking it
            verified.
          </div>
        </aside>
      </div>
      )}
    </main>
  );
}

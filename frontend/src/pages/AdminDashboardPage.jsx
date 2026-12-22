import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Compass,
  MapPin,
  MessageSquare,
  BarChart3,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Edit3,
  Lock,
  RotateCcw,
  X,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { CRAFT_CATEGORIES, SUCCESS_MEASURES_DOCS } from '../data/seedData';
import { calculateProfileCompleteness, formatDate } from '../utils/completeness';

export function AdminDashboardPage() {
  const {
    currentUser,
    artisans,
    crafts,
    regions,
    inquiries,
    stats,
    addArtisan,
    updateArtisan,
    verifyArtisan,
    deleteArtisan,
    addCraft,
    deleteCraft,
    addRegion,
    deleteRegion,
    updateInquiryStatus,
    resetDemoData,
    login,
    dbMode,
  } = useDirectory();

  const [activeTab, setActiveTab] = useState('artisans'); // artisans | crafts | regions | inquiries | metrics
  const [adminEmail, setAdminEmail] = useState('admin@craftdirectory.in');
  const [adminPass, setAdminPass] = useState('Admin123!');
  const [authError, setAuthError] = useState('');

  // Modal / inline edit states
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifySource, setVerifySource] = useState('');
  const [verifyDate, setVerifyDate] = useState(new Date().toISOString().slice(0, 10));

  const [showArtisanForm, setShowArtisanForm] = useState(false);
  const [editingArtisanId, setEditingArtisanId] = useState(null);
  const [artisanForm, setArtisanForm] = useState({
    name: '',
    craftId: crafts[0]?.id || '',
    specialization: '',
    yearsExperience: 10,
    region: regions[0]?.name || '',
    district: '',
    culturalOrigin: '',
    workshopAddress: '',
    contactPhone: '',
    contactEmail: '',
    bio: '',
    techniques: '',
    verificationStatus: 'pending',
    verificationSource: '',
    isDemo: false,
  });

  const [craftForm, setCraftForm] = useState({
    name: '',
    category: CRAFT_CATEGORIES[0],
    region: regions[0]?.name || '',
    originCity: '',
    giTagged: true,
    artworkKey: 'banarasi',
    summary: '',
    techniques: '',
    materials: '',
    sourceName: 'O/o DC (Handicrafts) — handicrafts.nic.in',
    sourceUrl: 'https://handicrafts.nic.in/',
    verified: true,
  });

  const [regionForm, setRegionForm] = useState({
    name: '',
    zone: 'North India',
    highlights: '',
    description: '',
  });

  // --- Admin Auth Gate ---
  if (!currentUser || currentUser.role !== 'admin') {
    const handleAdminSignIn = async (e) => {
      e.preventDefault();
      setAuthError('');
      const res = await login(adminEmail, adminPass);
      if (!res.ok) {
        setAuthError(res.message);
      } else if (res.user.role !== 'admin') {
        setAuthError('This account does not have administrator privileges.');
      }
    };

    return (
      <main className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-white border border-parchment p-8 shadow-warm text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigoCraft-800 text-ochre-400 flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink">Admin Access Required</h1>
          <p className="text-sm text-muted mt-2 leading-relaxed">
            The Admin Dashboard is protected to ensure only authorized reviewers can verify artisan
            records and manage crafts or regions.
          </p>

          {authError && (
            <div role="alert" className="mt-4 rounded-xl bg-terracotta-50 border border-terracotta-100 p-3 text-xs text-terracotta-700 text-left">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-6 space-y-3.5 text-left">
            <div>
              <label htmlFor="adm-email" className="block text-xs font-semibold text-ink mb-1">
                Admin Email
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="adm-pass" className="block text-xs font-semibold text-ink mb-1">
                Password
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigoCraft-800 text-ivory text-sm font-semibold hover:bg-indigoCraft-900 transition-colors"
            >
              Sign In as Administrator
            </button>
          </form>
        </div>
      </main>
    );
  }

  // --- Handlers ---
  const openEditArtisan = (art) => {
    setEditingArtisanId(art.id);
    setArtisanForm({
      name: art.name,
      craftId: art.craftId,
      specialization: art.specialization,
      yearsExperience: art.yearsExperience,
      region: art.region,
      district: art.district || '',
      culturalOrigin: art.culturalOrigin || '',
      workshopAddress: art.workshopAddress || '',
      contactPhone: art.contactPhone || '',
      contactEmail: art.contactEmail || '',
      bio: art.bio || '',
      techniques: art.techniques || '',
      verificationStatus: art.verificationStatus,
      verificationSource: art.verificationSource || '',
      isDemo: Boolean(art.isDemo),
    });
    setShowArtisanForm(true);
  };

  const openNewArtisan = () => {
    setEditingArtisanId(null);
    setArtisanForm({
      name: '',
      craftId: crafts[0]?.id || '',
      specialization: '',
      yearsExperience: 10,
      region: regions[0]?.name || '',
      district: '',
      culturalOrigin: '',
      workshopAddress: '',
      contactPhone: '',
      contactEmail: '',
      bio: '',
      techniques: '',
      verificationStatus: 'pending',
      verificationSource: 'Added by Admin — pending verification source',
      isDemo: false,
    });
    setShowArtisanForm(true);
  };

  const handleSaveArtisan = async (e) => {
    e.preventDefault();
    if (!artisanForm.name.trim() || !artisanForm.specialization.trim()) return;
    try {
      if (editingArtisanId) {
        await updateArtisan(editingArtisanId, artisanForm);
      } else {
        await addArtisan(artisanForm);
      }
      setShowArtisanForm(false);
      setEditingArtisanId(null);
    } catch (err) {
      window.alert(err.message || 'Could not save artisan profile.');
    }
  };

  const openVerifyModal = (art) => {
    setVerifyTarget(art);
    setVerifySource(art.verificationSource || 'O/o DC (Handicrafts) Pehchan ID / Field Check');
    setVerifyDate(new Date().toISOString().slice(0, 10));
  };

  const handleConfirmVerify = async (status) => {
    if (!verifyTarget) return;
    try {
      await verifyArtisan(verifyTarget.id, {
        verificationStatus: status,
        verificationSource: verifySource.trim() || 'Editorial review',
        lastReviewed: verifyDate,
      });
      setVerifyTarget(null);
    } catch (err) {
      window.alert(err.message || 'Could not update verification status.');
    }
  };

  const handleAddCraft = async (e) => {
    e.preventDefault();
    if (!craftForm.name.trim()) return;
    try {
      await addCraft(craftForm);
      setCraftForm({
        ...craftForm,
        name: '',
        originCity: '',
        summary: '',
        techniques: '',
        materials: '',
      });
    } catch (err) {
      window.alert(err.message || 'Could not add craft.');
    }
  };

  const handleAddRegion = async (e) => {
    e.preventDefault();
    if (!regionForm.name.trim()) return;
    try {
      await addRegion(regionForm);
      setRegionForm({ name: '', zone: 'North India', highlights: '', description: '' });
    } catch (err) {
      window.alert(err.message || 'Could not add region.');
    }
  };

  const tabs = [
    { id: 'artisans', label: `Artisans (${artisans.length})`, icon: Users },
    { id: 'crafts', label: `Crafts (${crafts.length})`, icon: Compass },
    { id: 'regions', label: `Regions (${regions.length})`, icon: MapPin },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
    { id: 'metrics', label: 'Success Measures', icon: BarChart3 },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-parchment">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-indigoCraft-700 font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Editorial Console
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1">
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted mt-1.5">
            Signed in as <strong>{currentUser.name}</strong>. Review completeness, record
            verification sources, and keep directory entries accurate.
            {dbMode && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full bg-indigoCraft-50 text-indigoCraft-700 text-[11px] font-semibold border border-indigoCraft-100">
                DB: {dbMode === 'mongodb' ? 'MongoDB' : 'Persistent JSON Store'}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={openNewArtisan}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-terracotta-600 text-ivory text-xs font-semibold hover:bg-terracotta-700"
          >
            <Plus className="w-4 h-4" /> Add Artisan
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset directory records back to the initial seeded data?')) {
                resetDemoData();
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-parchment bg-white text-xs font-medium text-muted hover:text-ink"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Directory
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-parchment p-4 shadow-card">
          <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">Artisans</span>
          <p className="font-display text-3xl font-bold text-ink mt-1">{stats.totalArtisans}</p>
        </div>
        <div className="rounded-2xl bg-white border border-parchment p-4 shadow-card">
          <span className="text-[11px] uppercase tracking-wider text-sage-700 font-semibold">Verified</span>
          <p className="font-display text-3xl font-bold text-sage-700 mt-1">{stats.verifiedPercentage}%</p>
        </div>
        <div className="rounded-2xl bg-white border border-parchment p-4 shadow-card">
          <span className="text-[11px] uppercase tracking-wider text-ochre-600 font-semibold">Pending Review</span>
          <p className="font-display text-3xl font-bold text-ochre-600 mt-1">{stats.pendingArtisans}</p>
        </div>
        <div className="rounded-2xl bg-white border border-parchment p-4 shadow-card">
          <span className="text-[11px] uppercase tracking-wider text-indigoCraft-700 font-semibold">Profile Views</span>
          <p className="font-display text-3xl font-bold text-indigoCraft-700 mt-1">{stats.totalProfileViews}</p>
        </div>
        <div className="rounded-2xl bg-white border border-parchment p-4 shadow-card">
          <span className="text-[11px] uppercase tracking-wider text-terracotta-700 font-semibold">Inquiries</span>
          <p className="font-display text-3xl font-bold text-terracotta-700 mt-1">{stats.totalInquiries}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-parchment pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                activeTab === t.id
                  ? 'bg-indigoCraft-800 text-ivory'
                  : 'bg-white border border-parchment text-ink/80 hover:bg-sand'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: ARTISANS */}
      {activeTab === 'artisans' && (
        <section className="mt-6 rounded-2xl bg-white border border-parchment overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand/70 text-[11px] uppercase tracking-wider text-muted border-b border-parchment">
                <tr>
                  <th className="px-4 py-3 font-semibold">Artisan</th>
                  <th className="px-4 py-3 font-semibold">Craft &amp; Region</th>
                  <th className="px-4 py-3 font-semibold">Completeness</th>
                  <th className="px-4 py-3 font-semibold">Verification</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-parchment/70">
                {artisans.map((art) => {
                  const comp = calculateProfileCompleteness(art);
                  const isVerified = art.verificationStatus === 'verified';
                  return (
                    <tr key={art.id} className="hover:bg-ivory/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/artisans/${art.id}`}
                          className="font-semibold text-ink hover:text-terracotta-700"
                        >
                          {art.name}
                        </Link>
                        <div className="text-xs text-muted flex items-center gap-2 mt-0.5">
                          <span>{art.views || 0} views</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-ink font-medium">{art.craftName}</p>
                        <p className="text-xs text-muted">{art.region}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 rounded-full bg-sand overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                comp.percentage >= 80 ? 'bg-sage-600' : 'bg-ochre-500'
                              }`}
                              style={{ width: `${comp.percentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-ink">{comp.percentage}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-100 text-sage-700 text-xs font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ochre-100 text-ochre-600 text-xs font-semibold">
                            <Clock className="w-3.5 h-3.5" /> Pending
                          </span>
                        )}
                        <p className="text-[11px] text-muted mt-1">
                          Reviewed {formatDate(art.lastReviewed)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openVerifyModal(art)}
                          className="px-2.5 py-1.5 rounded-lg bg-sage-50 text-sage-700 hover:bg-sage-100 text-xs font-semibold"
                        >
                          {isVerified ? 'Audit' : 'Verify'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditArtisan(art)}
                          className="p-1.5 rounded-lg bg-sand text-ink hover:bg-parchment"
                          title="Edit artisan"
                          aria-label={`Edit ${art.name}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete artisan profile for ${art.name}?`)) {
                              deleteArtisan(art.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-terracotta-50 text-terracotta-700 hover:bg-terracotta-100"
                          title="Delete artisan"
                          aria-label={`Delete ${art.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB: CRAFTS */}
      {activeTab === 'crafts' && (
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddCraft} className="lg:col-span-5 rounded-2xl bg-white border border-parchment p-5 shadow-card space-y-3">
            <h2 className="font-display text-2xl font-bold text-ink">Add Craft Entry</h2>
            <input
              type="text"
              required
              placeholder="Craft name (e.g. Kanchipuram Silk)"
              value={craftForm.name}
              onChange={(e) => setCraftForm({ ...craftForm, name: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={craftForm.category}
                onChange={(e) => setCraftForm({ ...craftForm, category: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              >
                {CRAFT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={craftForm.region}
                onChange={(e) => setCraftForm({ ...craftForm, region: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="Origin city or cluster"
              value={craftForm.originCity}
              onChange={(e) => setCraftForm({ ...craftForm, originCity: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Short summary description..."
              value={craftForm.summary}
              onChange={(e) => setCraftForm({ ...craftForm, summary: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Techniques used..."
              value={craftForm.techniques}
              onChange={(e) => setCraftForm({ ...craftForm, techniques: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Materials used..."
              value={craftForm.materials}
              onChange={(e) => setCraftForm({ ...craftForm, materials: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={craftForm.giTagged}
                onChange={(e) => setCraftForm({ ...craftForm, giTagged: e.target.checked })}
              />
              Mark as GI-Recognized Craft
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700"
            >
              Add Craft to Directory
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {crafts.map((c) => (
              <div key={c.id} className="rounded-2xl bg-white border border-parchment p-4 flex items-start justify-between gap-4">
                <div>
                  <Link to={`/crafts/${c.slug}`} className="font-display text-2xl font-bold text-ink hover:text-terracotta-700">
                    {c.name}
                  </Link>
                  <p className="text-xs text-muted mt-0.5">
                    {c.category} • {c.originCity}, {c.region}
                  </p>
                  <p className="text-xs text-ink/80 mt-2 line-clamp-2">{c.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Remove craft "${c.name}"?`)) deleteCraft(c.id);
                  }}
                  className="p-2 rounded-lg text-muted hover:text-terracotta-700 hover:bg-terracotta-50"
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB: REGIONS */}
      {activeTab === 'regions' && (
        <section className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddRegion} className="lg:col-span-4 rounded-2xl bg-white border border-parchment p-5 shadow-card space-y-3">
            <h2 className="font-display text-2xl font-bold text-ink">Add State / Region</h2>
            <input
              type="text"
              required
              placeholder="State name (e.g. Gujarat)"
              value={regionForm.name}
              onChange={(e) => setRegionForm({ ...regionForm, name: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <select
              value={regionForm.zone}
              onChange={(e) => setRegionForm({ ...regionForm, zone: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            >
              <option>North India</option>
              <option>South India</option>
              <option>East India</option>
              <option>West India</option>
              <option>Central India</option>
              <option>North-East India</option>
            </select>
            <input
              type="text"
              placeholder="Signature crafts (e.g. Ajrakh, Patola)"
              value={regionForm.highlights}
              onChange={(e) => setRegionForm({ ...regionForm, highlights: e.target.value })}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700"
            >
              Add Region
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {regions.map((r) => (
              <div key={r.id} className="rounded-2xl bg-white border border-parchment p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigoCraft-50 text-indigoCraft-700 font-semibold">
                    {r.zone}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-ink mt-1.5">{r.name}</h3>
                  <p className="text-xs text-muted mt-1">{r.highlights}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Remove region "${r.name}"?`)) deleteRegion(r.id);
                  }}
                  className="p-2 rounded-lg text-muted hover:text-terracotta-700 hover:bg-terracotta-50"
                  aria-label={`Delete ${r.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <section className="mt-6 space-y-4">
          {inquiries.length === 0 ? (
            <p className="text-sm text-muted py-10 text-center">No direct inquiries logged yet.</p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="rounded-2xl bg-white border border-parchment p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">
                      To <strong className="text-terracotta-700">{inq.artisanName}</strong> •{' '}
                      {inq.inquiryType}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-ink mt-0.5">
                      From {inq.senderName} ({inq.organization})
                    </h3>
                    <p className="text-xs text-muted mt-0.5">
                      {inq.senderEmail} {inq.senderPhone ? `• ${inq.senderPhone}` : ''} •{' '}
                      {formatDate(inq.createdAt)}
                    </p>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                    className="rounded-full border border-parchment bg-ivory px-3 py-1 text-xs font-semibold text-ink"
                  >
                    <option value="new">New</option>
                    <option value="forwarded">Forwarded to Artisan</option>
                    <option value="responded">Responded</option>
                  </select>
                </div>
                <p className="mt-3 text-sm text-ink/85 bg-ivory/70 rounded-xl p-3.5 border border-parchment/70">
                  {inq.message}
                </p>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB: METRICS */}
      {activeTab === 'metrics' && (
        <section className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUCCESS_MEASURES_DOCS.map((m) => {
            const values = {
              totalArtisans: stats.totalArtisans,
              profileViews: stats.totalProfileViews,
              searchEngagement: `${stats.searchEngagement} (${stats.searchCount} searches, ${stats.filterInteractions} filters, ${stats.craftViews} craft views)`,
              verifiedPercentage: `${stats.verifiedPercentage}%`,
              platformAdoption: `${stats.registeredUsers} users / ${stats.totalInquiries} inquiries`,
            };
            return (
              <div key={m.key} className="rounded-2xl bg-white border border-parchment p-5 shadow-card">
                <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">{m.label}</span>
                <p className="font-display text-3xl font-bold text-indigoCraft-800 mt-1">{values[m.key]}</p>
                <p className="text-xs text-ink/80 mt-3 leading-relaxed">{m.meaning}</p>
                <p className="text-[11px] text-muted mt-2 leading-relaxed italic">{m.limitation}</p>
              </div>
            );
          })}
        </section>
      )}

      {/* VERIFY MODAL */}
      {verifyTarget && (
        <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-warm border border-parchment">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">Verify Artisan Record</h2>
                <p className="text-xs text-muted">{verifyTarget.name}</p>
              </div>
              <button onClick={() => setVerifyTarget(null)} aria-label="Close modal">
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Verification Source *
                </label>
                <input
                  type="text"
                  value={verifySource}
                  onChange={(e) => setVerifySource(e.target.value)}
                  placeholder="e.g. Pehchan ID, GI Registry, Phone check"
                  className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Last Reviewed Date
                </label>
                <input
                  type="date"
                  value={verifyDate}
                  onChange={(e) => setVerifyDate(e.target.value)}
                  className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => handleConfirmVerify('verified')}
                className="flex-1 py-2.5 rounded-xl bg-sage-600 text-ivory text-sm font-semibold hover:bg-sage-700"
              >
                Mark Verified
              </button>
              <button
                type="button"
                onClick={() => handleConfirmVerify('pending')}
                className="flex-1 py-2.5 rounded-xl bg-ochre-100 text-ink text-sm font-semibold hover:bg-ochre-400/40"
              >
                Set Pending
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD/EDIT ARTISAN MODAL */}
      {showArtisanForm && (
        <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveArtisan}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-warm border border-parchment my-8 space-y-4"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-display text-3xl font-bold text-ink">
                {editingArtisanId ? 'Edit Artisan Profile' : 'Add New Artisan'}
              </h2>
              <button type="button" onClick={() => setShowArtisanForm(false)} aria-label="Close modal">
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="Artisan Name *"
                value={artisanForm.name}
                onChange={(e) => setArtisanForm({ ...artisanForm, name: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <select
                value={artisanForm.craftId}
                onChange={(e) => setArtisanForm({ ...artisanForm, craftId: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              >
                {crafts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Specialization *"
                value={artisanForm.specialization}
                onChange={(e) => setArtisanForm({ ...artisanForm, specialization: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                placeholder="Years Experience"
                value={artisanForm.yearsExperience}
                onChange={(e) => setArtisanForm({ ...artisanForm, yearsExperience: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <select
                value={artisanForm.region}
                onChange={(e) => setArtisanForm({ ...artisanForm, region: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="District / City"
                value={artisanForm.district}
                onChange={(e) => setArtisanForm({ ...artisanForm, district: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Contact Phone"
                value={artisanForm.contactPhone}
                onChange={(e) => setArtisanForm({ ...artisanForm, contactPhone: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Contact Email"
                value={artisanForm.contactEmail}
                onChange={(e) => setArtisanForm({ ...artisanForm, contactEmail: e.target.value })}
                className="rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Workshop Address"
                value={artisanForm.workshopAddress}
                onChange={(e) => setArtisanForm({ ...artisanForm, workshopAddress: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Artisan Background / Bio"
                value={artisanForm.bio}
                onChange={(e) => setArtisanForm({ ...artisanForm, bio: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Techniques Used"
                value={artisanForm.techniques}
                onChange={(e) => setArtisanForm({ ...artisanForm, techniques: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowArtisanForm(false)}
                className="px-5 py-2.5 rounded-full border border-parchment text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700"
              >
                Save Artisan Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

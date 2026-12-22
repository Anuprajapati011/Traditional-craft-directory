import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, PlusCircle, ShieldCheck } from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { CRAFT_CATEGORIES } from '../data/seedData';
import { ArtisanCard } from '../components/ArtisanCard';
import { EmptyState, LoadingState } from '../components/StateViews';

export function ArtisanDirectoryPage() {
  const { artisans, crafts, regions, trackFilter, loading } = useDirectory();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [craftId, setCraftId] = useState(searchParams.get('craft') || '');
  const [region, setRegion] = useState(searchParams.get('region') || '');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verified') === 'true');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setRegion(searchParams.get('region') || '');
    setCategory(searchParams.get('category') || '');
    setCraftId(searchParams.get('craft') || '');
  }, [searchParams]);

  const specializations = useMemo(() => {
    const set = new Set(artisans.map((a) => a.specialization).filter(Boolean));
    return Array.from(set).sort();
  }, [artisans]);

  const filtered = useMemo(() => {
    return artisans
      .filter((a) => {
        if (category && a.category !== category) return false;
        if (craftId && a.craftId !== craftId) return false;
        if (region && a.region !== region) return false;
        if (
          specialization &&
          !a.specialization.toLowerCase().includes(specialization.toLowerCase())
        ) {
          return false;
        }
        if (verifiedOnly && a.verificationStatus !== 'verified') return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'experience') return (b.yearsExperience || 0) - (a.yearsExperience || 0);
        if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        // Featured: verified first, then views
        if (a.verificationStatus !== b.verificationStatus) {
          return a.verificationStatus === 'verified' ? -1 : 1;
        }
        return (b.views || 0) - (a.views || 0);
      });
  }, [artisans, category, craftId, region, specialization, verifiedOnly, sortBy]);

  const hasFilters = Boolean(category || craftId || region || specialization || verifiedOnly);

  const handleFilterChange = (setter, value, paramKey) => {
    setter(value);
    trackFilter();
    const next = new URLSearchParams(searchParams);
    if (value) next.set(paramKey, value);
    else next.delete(paramKey);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setCategory('');
    setCraftId('');
    setRegion('');
    setSpecialization('');
    setVerifiedOnly(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-parchment">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
            Centralized Listing
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1">
            Artisan Directory
          </h1>
          <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
            Filter India’s traditional artisans by craft discipline, state, specialization, and
            editorial verification status.
          </p>
        </div>
        <Link
          to="/artisan-studio"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors shrink-0 self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Add Your Artisan Profile
        </Link>
      </div>

      {/* Filter Bar */}
      <section
        aria-label="Directory filters"
        className="mt-6 rounded-2xl bg-white border border-parchment p-5 shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-terracotta-600" />
            Filter Listings
          </h2>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-terracotta-700 hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear all filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-muted mb-1">
              Craft Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => handleFilterChange(setCategory, e.target.value, 'category')}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm text-ink"
            >
              <option value="">All Categories</option>
              {CRAFT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-craft" className="block text-xs font-medium text-muted mb-1">
              Specific Craft
            </label>
            <select
              id="filter-craft"
              value={craftId}
              onChange={(e) => handleFilterChange(setCraftId, e.target.value, 'craft')}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm text-ink"
            >
              <option value="">All Crafts</option>
              {crafts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-region" className="block text-xs font-medium text-muted mb-1">
              State / Region
            </label>
            <select
              id="filter-region"
              value={region}
              onChange={(e) => handleFilterChange(setRegion, e.target.value, 'region')}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm text-ink"
            >
              <option value="">All States</option>
              {regions.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-spec" className="block text-xs font-medium text-muted mb-1">
              Specialization
            </label>
            <input
              id="filter-spec"
              type="text"
              list="spec-suggestions"
              value={specialization}
              onChange={(e) => {
                setSpecialization(e.target.value);
                trackFilter();
              }}
              placeholder="e.g. Zari, Ikat, Dolls..."
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
            <datalist id="spec-suggestions">
              {specializations.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="filter-sort" className="block text-xs font-medium text-muted mb-1">
              Sort By
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-parchment bg-ivory/60 px-3 py-2 text-sm text-ink"
            >
              <option value="featured">Verified &amp; Popular</option>
              <option value="experience">Most Experienced</option>
              <option value="views">Most Viewed</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-parchment/70 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer select-none">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked);
                trackFilter();
              }}
              className="rounded border-parchment text-sage-600 focus:ring-sage-600 w-4 h-4"
            />
            <ShieldCheck className="w-4 h-4 text-sage-600" />
            Show verified profiles only
          </label>
          <p className="text-xs text-muted font-medium">
            Showing <span className="text-ink font-semibold">{filtered.length}</span> of{' '}
            {artisans.length} artisans
          </p>
        </div>
      </section>

      {/* Results */}
      <section className="mt-8">
        {loading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No artisans match these filters"
            description="Try expanding your state, craft category, or specialization criteria to see more workshops."
            actionLabel="Reset All Filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((artisan) => (
              <ArtisanCard key={artisan.id} artisan={artisan} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

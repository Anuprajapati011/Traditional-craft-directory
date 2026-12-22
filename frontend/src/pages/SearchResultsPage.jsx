import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Award, RotateCcw, Compass, Users } from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { CRAFT_CATEGORIES } from '../data/seedData';
import { CraftArtwork } from '../components/CraftArtwork';
import { ArtisanCard } from '../components/ArtisanCard';
import { EmptyState } from '../components/StateViews';

export function SearchResultsPage() {
  const { artisans, crafts, regions, trackSearch, trackFilter } = useDirectory();
  const [searchParams, setSearchParams] = useSearchParams();

  const [queryInput, setQueryInput] = useState(searchParams.get('q') || '');
  const [regionFilter, setRegionFilter] = useState(searchParams.get('region') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [tab, setTab] = useState('all'); // all | artisans | crafts

  useEffect(() => {
    setQueryInput(searchParams.get('q') || '');
  }, [searchParams]);

  const activeQuery = (searchParams.get('q') || '').trim().toLowerCase();

  const handleSubmit = (e) => {
    e.preventDefault();
    trackSearch();
    const next = new URLSearchParams(searchParams);
    if (queryInput.trim()) next.set('q', queryInput.trim());
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => {
    setQueryInput('');
    setRegionFilter('');
    setCategoryFilter('');
    setTab('all');
    setSearchParams({}, { replace: true });
  };

  const matchedCrafts = useMemo(() => {
    return crafts.filter((c) => {
      if (regionFilter && c.region !== regionFilter) return false;
      if (categoryFilter && c.category !== categoryFilter) return false;
      if (!activeQuery) return true;
      const hay = `${c.name} ${c.category} ${c.region} ${c.originCity} ${c.summary} ${c.techniques} ${c.materials}`.toLowerCase();
      return hay.includes(activeQuery);
    });
  }, [crafts, activeQuery, regionFilter, categoryFilter]);

  const matchedArtisans = useMemo(() => {
    return artisans.filter((a) => {
      if (regionFilter && a.region !== regionFilter) return false;
      if (categoryFilter && a.category !== categoryFilter) return false;
      if (!activeQuery) return true;
      const hay = `${a.name} ${a.craftName} ${a.category} ${a.specialization} ${a.region} ${a.district} ${a.culturalOrigin} ${a.bio} ${a.techniques}`.toLowerCase();
      return hay.includes(activeQuery);
    });
  }, [artisans, activeQuery, regionFilter, categoryFilter]);

  const totalMatches = matchedCrafts.length + matchedArtisans.length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
          Directory Search
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1">
          {activeQuery ? `Results for “${searchParams.get('q')}”` : 'Search Crafts & Artisans'}
        </h1>
        <p className="text-sm text-muted mt-2">
          Found <span className="font-semibold text-ink">{totalMatches}</span> total entries (
          {matchedArtisans.length} artisans and {matchedCrafts.length} traditional crafts).
        </p>
      </div>

      {/* Adjustable Search & Filters Panel */}
      <section className="rounded-2xl bg-white border border-parchment p-5 shadow-card mb-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-5 relative">
            <label htmlFor="search-page-input" className="sr-only">
              Search keyword
            </label>
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="search-page-input"
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search artisan name, craft, technique, or city..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-parchment bg-ivory/60 text-sm"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by state or region"
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value);
                trackFilter();
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-parchment bg-ivory/60 text-sm"
            >
              <option value="">All States / Regions</option>
              {regions.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by craft category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                trackFilter();
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-parchment bg-ivory/60 text-sm"
            >
              <option value="">All Categories</option>
              {CRAFT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={clearAll}
              title="Reset search and filters"
              aria-label="Reset search and filters"
              className="p-2.5 rounded-xl border border-parchment bg-sand/70 text-ink hover:bg-parchment transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Tabs */}
        <div className="mt-4 pt-4 border-t border-parchment/70 flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All Results (${totalMatches})` },
            { id: 'artisans', label: `Artisans (${matchedArtisans.length})` },
            { id: 'crafts', label: `Crafts (${matchedCrafts.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-indigoCraft-800 text-ivory'
                  : 'bg-sand text-ink/80 hover:bg-parchment'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {totalMatches === 0 ? (
        <EmptyState
          title="No matching crafts or artisans"
          description="Try searching with terms like 'Banarasi', 'Madhubani', 'Rajasthan', 'silver inlay', or reset your active filters."
          actionLabel="Clear Search & Filters"
          onAction={clearAll}
        />
      ) : (
        <div className="space-y-14">
          {/* Crafts Section */}
          {(tab === 'all' || tab === 'crafts') && matchedCrafts.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
                  <Compass className="w-6 h-6 text-indigoCraft-700" />
                  Traditional Crafts ({matchedCrafts.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchedCrafts.map((craft) => (
                  <Link
                    key={craft.id}
                    to={`/crafts/${craft.slug}`}
                    className="group bg-white rounded-2xl border border-parchment overflow-hidden shadow-card hover:shadow-warm transition-all flex flex-col"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-sand">
                      <CraftArtwork artworkKey={craft.artworkKey} title={craft.name} />
                      {craft.giTagged && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigoCraft-800/90 text-ivory text-[10px] font-semibold">
                          <Award className="w-3 h-3 text-ochre-400" />
                          GI Craft
                        </span>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                        {craft.category}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-ink mt-1 group-hover:text-terracotta-700 transition-colors">
                        {craft.name}
                      </h3>
                      <p className="text-sm text-muted mt-1.5 line-clamp-2">{craft.summary}</p>
                      <div className="mt-auto pt-3 flex items-center justify-between text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
                          {craft.region}
                        </span>
                        <span className="font-semibold text-terracotta-700">Explore craft →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Artisans Section */}
          {(tab === 'all' || tab === 'artisans') && matchedArtisans.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
                  <Users className="w-6 h-6 text-terracotta-600" />
                  Artisans ({matchedArtisans.length})
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {matchedArtisans.map((artisan) => (
                  <ArtisanCard key={artisan.id} artisan={artisan} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

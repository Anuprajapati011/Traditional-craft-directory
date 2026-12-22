import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Users,
  Sparkles,
  Compass,
  Award,
  MessageSquare,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { CraftArtwork, HeroCraftCollage } from '../components/CraftArtwork';
import { ArtisanCard } from '../components/ArtisanCard';

const POPULAR_SEARCHES = ['Banarasi', 'Blue Pottery', 'Madhubani', 'Karnataka', 'Ikat', 'Metalwork'];

export function HomePage() {
  const { crafts, artisans, regions, stats, trackSearch } = useDirectory();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    trackSearch();
    navigate(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search');
  };

  const featuredCrafts = crafts.slice(0, 6);
  const featuredArtisans = artisans
    .filter((a) => a.verificationStatus === 'verified')
    .slice(0, 4);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ivory pattern-weave border-b border-parchment/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-50 border border-terracotta-100 text-terracotta-700 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                India’s Living Craft Archive &amp; Artisan Directory
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.06] tracking-tight">
                Discover India’s master artisans,{' '}
                <span className="text-terracotta-600 italic">without middlemen.</span>
              </h1>

              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                Explore authentic GI-recognized crafts, read verified regional techniques, and
                connect directly with traditional workshops across India.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white border border-parchment shadow-warm max-w-xl"
                role="search"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-5 h-5 text-muted ml-3 shrink-0" />
                  <label htmlFor="hero-search" className="sr-only">
                    Search crafts, artisans, or regions
                  </label>
                  <input
                    id="hero-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Try “Banarasi”, “Jaipur”, or “Silk Weaving”..."
                    className="w-full px-3 py-2.5 text-sm sm:text-base bg-transparent text-ink placeholder:text-muted/75 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors flex items-center justify-center gap-2 shrink-0"
                >
                  Search Directory
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted font-medium">Popular:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    to={`/search?q=${encodeURIComponent(term)}`}
                    onClick={() => trackSearch()}
                    className="px-3 py-1 rounded-full bg-sand/80 hover:bg-parchment text-ink/85 font-medium transition-colors"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroCraftCollage />
            </div>
          </div>

          {/* Live Directory Metrics Strip */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white/90 border border-parchment p-5 shadow-card">
              <div className="flex items-center justify-between text-terracotta-600 mb-2">
                <Users className="w-5 h-5" />
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                  Artisans
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-ink">{stats.totalArtisans}</p>
              <p className="text-xs text-muted mt-1">Profiles listed across India</p>
            </div>
            <div className="rounded-2xl bg-white/90 border border-parchment p-5 shadow-card">
              <div className="flex items-center justify-between text-sage-600 mb-2">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                  Verified
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-ink">
                {stats.verifiedPercentage}%
              </p>
              <p className="text-xs text-muted mt-1">{stats.verifiedArtisans} editorially reviewed</p>
            </div>
            <div className="rounded-2xl bg-white/90 border border-parchment p-5 shadow-card">
              <div className="flex items-center justify-between text-indigoCraft-600 mb-2">
                <Compass className="w-5 h-5" />
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                  Crafts
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-ink">{stats.totalCrafts}</p>
              <p className="text-xs text-muted mt-1">Across {stats.totalRegions} Indian states</p>
            </div>
            <div className="rounded-2xl bg-white/90 border border-parchment p-5 shadow-card">
              <div className="flex items-center justify-between text-ochre-600 mb-2">
                <MessageSquare className="w-5 h-5" />
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                  Connections
                </span>
              </div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-ink">
                {stats.totalInquiries}
              </p>
              <p className="text-xs text-muted mt-1">Direct buyer inquiries logged</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Crafts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
              Documented Heritage
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Featured Traditional Crafts
            </h2>
            <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
              Learn about India’s Geographical Indication (GI) recognized craft traditions, their
              authentic materials, and the artisans keeping them alive.
            </p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:text-terracotta-800 shrink-0"
          >
            Browse all crafts <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCrafts.map((craft) => {
            const count = artisans.filter((a) => a.craftId === craft.id).length;
            return (
              <Link
                key={craft.id}
                to={`/crafts/${craft.slug}`}
                className="group bg-white rounded-2xl border border-parchment overflow-hidden shadow-card hover:shadow-warm hover:border-terracotta-500/40 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-sand">
                  <CraftArtwork
                    artworkKey={craft.artworkKey}
                    title={craft.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {craft.giTagged && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigoCraft-800/90 text-ivory text-[11px] font-semibold backdrop-blur-sm">
                      <Award className="w-3 h-3 text-ochre-400" />
                      GI Recognized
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
                  <p className="text-sm text-muted mt-2 line-clamp-2 leading-relaxed">
                    {craft.summary}
                  </p>
                  <div className="mt-auto pt-4 flex items-center justify-between text-xs border-t border-parchment/70">
                    <span className="inline-flex items-center gap-1 text-muted font-medium">
                      <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
                      {craft.region}
                    </span>
                    <span className="font-semibold text-indigoCraft-700">
                      {count} {count === 1 ? 'artisan' : 'artisans'} →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Browse by Region */}
      <section className="bg-sand/70 border-y border-parchment py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs uppercase tracking-[0.18em] text-indigoCraft-700 font-semibold">
              Regional Craft Map
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Explore by State &amp; Region
            </h2>
            <p className="text-sm sm:text-base text-muted mt-2">
              Every Indian state carries distinct soils, fibers, dyes, and workshop lineages. Select
              a state to discover its resident artisans.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {regions.map((region) => {
              const artisanCount = artisans.filter((a) => a.region === region.name).length;
              return (
                <Link
                  key={region.id}
                  to={`/artisans?region=${encodeURIComponent(region.name)}`}
                  className="group rounded-2xl bg-white border border-parchment p-5 hover:border-indigoCraft-600 hover:shadow-warm transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-indigoCraft-50 text-indigoCraft-700 font-semibold">
                      {region.zone}
                    </span>
                    <span className="text-xs font-semibold text-terracotta-700">
                      {artisanCount} listed
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ink mt-3 group-hover:text-indigoCraft-700 transition-colors">
                    {region.name}
                  </h3>
                  <p className="text-xs text-muted mt-1.5 line-clamp-2 leading-relaxed">
                    {region.highlights}
                  </p>
                  <span className="mt-4 text-xs font-semibold text-indigoCraft-700 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                    View artisans <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Verified Artisans */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-sage-700 font-semibold">
              Verified Profiles
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Meet the Artisans
            </h2>
            <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
              Direct access to workshop backgrounds, techniques, and inquiry forms for India’s
              traditional artisans and craft guilds.
            </p>
          </div>
          <Link
            to="/artisans"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-ink text-ivory text-sm font-medium hover:bg-terracotta-700 transition-colors shrink-0"
          >
            View All Artisans <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredArtisans.map((artisan) => (
            <ArtisanCard key={artisan.id} artisan={artisan} />
          ))}
        </div>
      </section>

      {/* Artisan Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-3xl bg-gradient-to-br from-indigoCraft-900 via-indigoCraft-800 to-terracotta-800 text-ivory p-8 sm:p-12 shadow-warm overflow-hidden relative">
          <div className="max-w-2xl relative z-10">
            <span className="inline-block text-xs uppercase tracking-[0.18em] text-ochre-400 font-semibold">
              For Traditional Artisans &amp; Cooperatives
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 leading-tight">
              Share your craft directly with buyers, museums, and researchers.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ivory/80 leading-relaxed">
              Create your free artisan profile to showcase your years of experience, regional
              origin, workshop address, techniques, and sample artwork—with zero middleman fees.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/artisan-studio"
                className="px-6 py-3 rounded-full bg-ochre-400 text-ink text-sm font-semibold hover:bg-ochre-100 transition-colors inline-flex items-center gap-2"
              >
                Create Artisan Profile <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="px-6 py-3 rounded-full border border-ivory/30 text-ivory text-sm font-medium hover:bg-white/10 transition-colors"
              >
                How Verification Works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

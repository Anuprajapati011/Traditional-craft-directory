import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Award,
  BadgeCheck,
  ExternalLink,
  Layers,
  Hammer,
  Calendar,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { CraftArtwork } from '../components/CraftArtwork';
import { ArtisanCard } from '../components/ArtisanCard';
import { EmptyState } from '../components/StateViews';
import { formatDate } from '../utils/completeness';

export function CraftDetailsPage() {
  const { slug } = useParams();
  const { crafts, artisans, trackCraftView } = useDirectory();

  const craft = crafts.find((c) => c.slug === slug || c.id === slug);

  useEffect(() => {
    if (craft) trackCraftView();
  }, [craft?.id, trackCraftView]);

  if (!craft) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16">
        <EmptyState
          title="Craft not found"
          description="The craft entry you are looking for may have been renamed or removed."
          actionLabel="Explore All Crafts"
          onAction={() => window.history.back()}
        />
        <div className="text-center mt-4">
          <Link to="/search" className="text-sm font-semibold text-terracotta-700 hover:underline">
            Return to Search Directory
          </Link>
        </div>
      </main>
    );
  }

  const practitioners = artisans.filter((a) => a.craftId === craft.id);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link to="/" className="hover:text-ink inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          Discover
        </Link>
        <span>/</span>
        <Link to="/search" className="hover:text-ink">
          Crafts
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{craft.name}</span>
      </nav>

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden border border-parchment shadow-warm aspect-[4/3] bg-sand">
            <CraftArtwork artworkKey={craft.artworkKey} title={craft.name} />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-sand text-ink text-xs font-semibold">
              {craft.category}
            </span>
            {craft.giTagged && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigoCraft-800 text-ivory text-xs font-semibold">
                <Award className="w-3.5 h-3.5 text-ochre-400" />
                GI Tagged Craft
              </span>
            )}
            {craft.verified && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sage-100 text-sage-700 text-xs font-semibold">
                <BadgeCheck className="w-3.5 h-3.5" />
                Source Verified
              </span>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-tight">
            {craft.name}
          </h1>

          <div className="flex flex-wrap items-center gap-5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <MapPin className="w-4 h-4 text-terracotta-600" />
              {craft.originCity}, {craft.region}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-muted" />
              Last reviewed {formatDate(craft.lastReviewed)}
            </span>
          </div>

          <p className="text-base text-ink/85 leading-relaxed">{craft.description}</p>

          {craft.giNote && (
            <div className="rounded-xl bg-indigoCraft-50 border border-indigoCraft-100 p-4 text-xs text-indigoCraft-800 leading-relaxed">
              <strong>Geographical Indication Note:</strong> {craft.giNote}
            </div>
          )}

          {/* Official Reference */}
          <div className="rounded-2xl bg-white border border-parchment p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                Documentation Source
              </p>
              <p className="text-sm font-medium text-ink mt-0.5">{craft.sourceName}</p>
            </div>
            {craft.sourceUrl && (
              <a
                href={craft.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sand hover:bg-parchment text-xs font-semibold text-ink transition-colors"
              >
                Visit Source <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Techniques & Materials */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
          <div className="flex items-center gap-2.5 text-terracotta-700 mb-3">
            <Hammer className="w-5 h-5" />
            <h2 className="font-display text-2xl font-bold text-ink">Traditional Techniques</h2>
          </div>
          <p className="text-sm sm:text-base text-muted leading-relaxed">{craft.techniques}</p>
        </div>

        <div className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
          <div className="flex items-center gap-2.5 text-indigoCraft-700 mb-3">
            <Layers className="w-5 h-5" />
            <h2 className="font-display text-2xl font-bold text-ink">Materials &amp; Tools</h2>
          </div>
          <p className="text-sm sm:text-base text-muted leading-relaxed">{craft.materials}</p>
        </div>
      </section>

      {/* Practitioners */}
      <section className="mt-16 pt-12 border-t border-parchment">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
              Direct Connection
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Artisans Practicing {craft.name}
            </h2>
            <p className="text-sm text-muted mt-1.5">
              Open any artisan profile below to inspect workshop details and send a direct inquiry.
            </p>
          </div>
          <Link
            to={`/artisans?craft=${encodeURIComponent(craft.id)}`}
            className="text-sm font-semibold text-terracotta-700 hover:underline shrink-0"
          >
            View in Artisan Directory →
          </Link>
        </div>

        {practitioners.length === 0 ? (
          <div className="rounded-2xl bg-sand/60 border border-dashed border-parchment p-10 text-center">
            <p className="text-sm text-muted">
              No artisans are currently listed under this craft yet.
            </p>
            <Link
              to="/artisan-studio"
              className="mt-4 inline-block px-5 py-2.5 rounded-full bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700"
            >
              Register as a Practitioner
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {practitioners.map((artisan) => (
              <ArtisanCard key={artisan.id} artisan={artisan} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

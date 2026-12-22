import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, BadgeCheck, Clock, ArrowUpRight, Award } from 'lucide-react';
import { CraftArtwork } from './CraftArtwork';

export function ArtisanCard({ artisan }) {
  const isVerified = artisan.verificationStatus === 'verified';
  const primaryImage = artisan.gallery?.[0]?.imageUrl || '';

  return (
    <article className="group bg-white rounded-2xl border border-parchment/90 overflow-hidden shadow-card hover:shadow-warm hover:border-terracotta-500/40 transition-all duration-300 flex flex-col h-full">
      <Link to={`/artisans/${artisan.id}`} className="relative block aspect-[4/3] overflow-hidden bg-sand">
        <CraftArtwork
          artworkKey={artisan.artworkKey}
          imageUrl={primaryImage}
          title={`${artisan.name} — ${artisan.craftName}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-x-0 top-0 p-3 flex items-start justify-between gap-2">
          {isVerified ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sage-600/95 text-ivory text-[11px] font-semibold shadow-sm backdrop-blur-sm">
              <BadgeCheck className="w-3.5 h-3.5" />
              Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ochre-600/95 text-ivory text-[11px] font-semibold shadow-sm backdrop-blur-sm">
              <Clock className="w-3.5 h-3.5" />
              Pending Review
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/25 to-transparent p-3 pt-8">
          <span className="text-[11px] font-medium text-ochre-100 uppercase tracking-wider">
            {artisan.category}
          </span>
        </div>
      </Link>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to={`/artisans/${artisan.id}`}
              className="font-display text-2xl font-bold text-ink leading-tight group-hover:text-terracotta-700 transition-colors"
            >
              {artisan.name}
            </Link>
            <p className="text-sm font-medium text-terracotta-700 mt-0.5">{artisan.craftName}</p>
          </div>
          <Link
            to={`/artisans/${artisan.id}`}
            aria-label={`View profile for ${artisan.name}`}
            className="p-1.5 rounded-full bg-sand text-ink group-hover:bg-terracotta-600 group-hover:text-ivory transition-colors shrink-0"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <p className="text-sm text-muted mt-2.5 line-clamp-2">{artisan.specialization}</p>

        <div className="mt-auto pt-4 border-t border-parchment/70 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
            {artisan.district ? `${artisan.district}, ` : ''}
            {artisan.region}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink/80">
            <Award className="w-3.5 h-3.5 text-ochre-600" />
            {artisan.yearsExperience} yrs exp.
          </span>
        </div>
      </div>
    </article>
  );
}

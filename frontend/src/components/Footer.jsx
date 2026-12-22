import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-indigoCraft-900 text-ivory/90 mt-20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h2 className="font-display text-2xl font-bold text-ivory">
              The Traditional Craft Directory
            </h2>
            <p className="mt-3 text-sm text-ivory/75 leading-relaxed">
              A centralized, preservation-first directory giving India’s traditional artisans direct
              visibility and helping buyers, researchers, and institutions discover verified craft
              heritage without middlemen.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-ochre-100 bg-indigoCraft-800 px-3 py-1.5 rounded-full border border-indigoCraft-700">
              <ShieldCheck className="w-3.5 h-3.5 text-ochre-400" />
              Editorial Verification Enabled
            </div>
          </div>

          {/* Directory */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.16em] text-ochre-400 font-semibold mb-4">
              Explore Directory
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/" className="hover:text-ivory transition-colors">
                  Home / Discover
                </Link>
              </li>
              <li>
                <Link to="/artisans" className="hover:text-ivory transition-colors">
                  Artisan Directory
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-ivory transition-colors">
                  Search &amp; Filters
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-ivory transition-colors">
                  About &amp; Craft Preservation
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.16em] text-ochre-400 font-semibold mb-4">
              For Artisans &amp; Admins
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/artisan-studio" className="hover:text-ivory transition-colors">
                  Artisan Profile Studio
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-ivory transition-colors">
                  Member &amp; Artisan Sign In
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-ivory transition-colors">
                  Admin Verification Dashboard
                </Link>
              </li>
              <li>
                <Link to="/about#measures" className="hover:text-ivory transition-colors">
                  Success Measures &amp; Data Model
                </Link>
              </li>
            </ul>
          </div>

          {/* Official References */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.16em] text-ochre-400 font-semibold mb-4">
              Authoritative Sources
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <a
                  href="https://handicrafts.nic.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-ivory transition-colors"
                >
                  O/o DC (Handicrafts) <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://texmin.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-ivory transition-colors"
                >
                  Ministry of Textiles <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://handlooms.nic.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-ivory transition-colors"
                >
                  O/o DC (Handlooms) <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-indigoCraft-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/60">
          <p>© {new Date().getFullYear()} The Traditional Craft Directory. Built for Indian craft visibility &amp; preservation.</p>
          <p>Responsible contact handling • No middleman commission</p>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  BookOpen,
  HeartHandshake,
  Database,
  BarChart3,
  Sparkles,
  ExternalLink,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { SUCCESS_MEASURES_DOCS } from '../data/seedData';

const FUTURE_ENHANCEMENTS = [
  'Multilingual support (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, and more)',
  'Assisted field onboarding for artisans with limited smartphone literacy',
  'Direct integration with Pehchan ID, GI Registry, and government scheme updates',
  'Optional e-commerce checkout, fair-trade escrow payments, and logistics tracking',
  'Mobile-first offline-capable app for rural craft cluster coordinators',
  'AI-assisted craft discovery & natural-language technique search',
];

export function AboutPage() {
  const { stats } = useDirectory();

  const metricValues = {
    totalArtisans: stats.totalArtisans,
    profileViews: stats.totalProfileViews,
    searchEngagement: stats.searchEngagement,
    verifiedPercentage: `${stats.verifiedPercentage}%`,
    platformAdoption: `${stats.registeredUsers} accounts • ${stats.totalInquiries} inquiries`,
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Intro */}
      <section className="max-w-3xl">
        <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
          About &amp; Craft Preservation
        </span>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink mt-1 leading-tight">
          Giving India’s living crafts lasting visibility &amp; trust.
        </h1>
        <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed">
          Traditional artisans across India hold centuries of specialized knowledge in handloom
          weaving, mineral ceramics, folk painting, metalwork, and woodcraft. Yet limited online
          visibility often pushes them to depend on middlemen, while buyers, researchers, and
          cultural institutions struggle to locate trustworthy, direct craft information.
        </p>
        <p className="mt-3 text-base text-muted leading-relaxed">
          <strong>The Traditional Craft Directory</strong> resolves this gap by centralizing
          verified craft documentation and direct artisan workshop profiles in one accessible,
          community-minded web application.
        </p>
      </section>

      {/* Three Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
          <div className="w-11 h-11 rounded-xl bg-terracotta-50 text-terracotta-700 flex items-center justify-center mb-4">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">Direct Artisan Exposure</h2>
          <p className="text-sm text-muted mt-2 leading-relaxed">
            Artisans create and manage their own profiles with experience, workshop addresses,
            artwork samples, and direct contact forms—connecting directly with buyers and museums.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
          <div className="w-11 h-11 rounded-xl bg-sage-50 text-sage-700 flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">Source-Backed Verification</h2>
          <p className="text-sm text-muted mt-2 leading-relaxed">
            Administrators audit profile completeness and record the official source (such as{' '}
            <a href="https://handicrafts.nic.in/" target="_blank" rel="noreferrer" className="underline text-sage-700">
              handicrafts.nic.in
            </a>{' '}
            or GI registries) along with the exact review date before marking a listing verified.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-parchment p-6 shadow-card">
          <div className="w-11 h-11 rounded-xl bg-indigoCraft-50 text-indigoCraft-700 flex items-center justify-center mb-4">
            <BookOpen className="w-5 h-5" />
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">Cultural Documentation</h2>
          <p className="text-sm text-muted mt-2 leading-relaxed">
            Craft pages preserve regional origins, raw materials, and step-by-step techniques so
            younger generations, students, and designers appreciate the skill behind every piece.
          </p>
        </div>
      </section>

      {/* Success Measures */}
      <section id="measures" className="rounded-3xl bg-white border border-parchment p-6 sm:p-10 shadow-card">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-indigoCraft-700 font-semibold flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" />
              Project Evaluation
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Success Measures &amp; Responsible Interpretation
            </h2>
          </div>
          <Link to="/admin" className="text-sm font-semibold text-terracotta-700 hover:underline">
            View live breakdown in Admin Dashboard →
          </Link>
        </div>

        <div className="mb-6 rounded-xl bg-ochre-100/60 border border-ochre-400/50 p-4 flex items-start gap-2.5 text-xs text-ink/90">
          <Info className="w-4 h-4 text-ochre-600 shrink-0 mt-0.5" />
          <p>
            <strong>Important interpretation note:</strong> The directory metrics below track
            platform visibility, data trust, and engagement. They must <strong>not</strong> be
            treated alone as proof of improved artisan livelihoods or completed sales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUCCESS_MEASURES_DOCS.map((m) => (
            <div key={m.key} className="rounded-2xl bg-ivory border border-parchment p-5 flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                {m.label}
              </span>
              <p className="font-display text-3xl font-bold text-indigoCraft-800 mt-1">
                {metricValues[m.key]}
              </p>
              <p className="text-xs text-ink/85 mt-3 leading-relaxed">
                <strong>What it represents:</strong> {m.meaning}
              </p>
              <p className="text-xs text-muted mt-2 leading-relaxed">
                <strong>Limitation:</strong> {m.limitation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Data Model & Architecture */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-2xl bg-sand/70 border border-parchment p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-ink flex items-center gap-2 mb-4">
            <Database className="w-6 h-6 text-terracotta-700" />
            Data Model &amp; Verification Process
          </h2>
          <div className="space-y-4 text-sm text-ink/85 leading-relaxed">
            <p>
              <strong>Artisan Record:</strong> name, bio/background, craft category &amp;
              specialization, years of experience, state/region, district &amp; cultural origin,
              workshop address, responsible contact phone/email, artwork gallery, technique notes,
              verification status (<code>verified</code> / <code>pending</code>), verification
              source, and last-reviewed date.
            </p>
            <p>
              <strong>Craft Record:</strong> name, slug, category, region of origin, origin city, GI
              tag status, summary &amp; heritage description, verified techniques and materials,
              source reference URL, and dynamic links to artisans practicing the craft.
            </p>
            <p>
              <strong>Full-Stack Architecture:</strong> Built with a React frontend connected to a
              Node.js, Express, and MongoDB backend API for persistent artisan profiles, orders,
              inquiries, and verification records.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <a
              href="https://handicrafts.nic.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-parchment font-medium hover:border-terracotta-500"
            >
              handicrafts.nic.in <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://texmin.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-parchment font-medium hover:border-terracotta-500"
            >
              texmin.gov.in <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://handlooms.nic.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-parchment font-medium hover:border-terracotta-500"
            >
              handlooms.nic.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-indigoCraft-900 text-ivory p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-ochre-400" />
            Future Enhancements Roadmap
          </h2>
          <p className="text-sm text-ivory/75 mb-4">
            Planned extensions beyond the core directory to further support artisan sustainability:
          </p>
          <ul className="space-y-3 text-sm text-ivory/90">
            {FUTURE_ENHANCEMENTS.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-ochre-400/20 text-ochre-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/artisans"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ochre-400 hover:text-ochre-100"
          >
            Explore the live directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

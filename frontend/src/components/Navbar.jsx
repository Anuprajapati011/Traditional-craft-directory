import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Menu,
  X,
  ShieldCheck,
  User,
  LogOut,
  PlusCircle,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';

const NAV_LINKS = [
  { to: '/', label: 'Discover', end: true },
  { to: '/artisans', label: 'Artisans' },
  { to: '/search', label: 'Search' },
  { to: '/orders', label: 'Orders' },
  { to: '/about', label: 'Preservation' },
];

export function Navbar() {
  const { currentUser, logout, trackSearch } = useDirectory();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    trackSearch();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-parchment no-print">
      {/* Subtle heritage top strip */}
      <div className="bg-indigoCraft-800 text-ivory/90 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-ochre-400" />
            Connecting buyers &amp; researchers directly with India’s traditional artisans
          </span>
          <span className="text-ivory/75 hidden sm:inline">
            Craft data referenced from{' '}
            <a
              href="https://handicrafts.nic.in/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-ochre-400/70 hover:text-ivory"
            >
              handicrafts.nic.in
            </a>{' '}
            &amp;{' '}
            <a
              href="https://texmin.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-ochre-400/70 hover:text-ivory"
            >
              texmin.gov.in
            </a>
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-terracotta-600 text-ivory flex items-center justify-center shadow-sm group-hover:bg-terracotta-700 transition-colors">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="8" />
                <path d="M12 4v16M4 12h16" strokeOpacity="0.6" />
                <path d="M12 6l4 6-4 6-4-6 4-6z" fill="currentColor" fillOpacity="0.25" />
              </svg>
            </div>
            <div>
              <span className="block font-display text-xl sm:text-2xl font-bold text-ink leading-none tracking-tight">
                Craft Directory
              </span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-terracotta-700 font-semibold mt-0.5">
                Traditional India
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sand text-terracotta-700'
                      : 'text-ink/80 hover:text-ink hover:bg-sand/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? 'bg-indigoCraft-800 text-ivory'
                    : 'text-indigoCraft-700 hover:bg-indigoCraft-50'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </NavLink>
          </nav>

          {/* Search & Account Controls */}
          <div className="hidden md:flex items-center gap-2.5">
            <form onSubmit={handleQuickSearch} className="relative" role="search">
              <label htmlFor="nav-search" className="sr-only">
                Search artisans or crafts
              </label>
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="nav-search"
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search crafts, regions..."
                className="pl-9 pr-3 py-1.5 w-44 xl:w-56 rounded-full bg-sand/70 border border-parchment text-sm text-ink placeholder:text-muted/80 focus:bg-white focus:border-terracotta-500 transition-colors"
              />
            </form>

            {currentUser ? (
              <div className="flex items-center gap-2">
                {currentUser.role === 'artisan' && (
                  <Link
                    to="/artisan-studio"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-terracotta-600 text-ivory text-xs font-semibold hover:bg-terracotta-700 transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    My Profile
                  </Link>
                )}
                {currentUser.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigoCraft-700 text-ivory text-xs font-semibold hover:bg-indigoCraft-800 transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}
                <div className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full bg-sand border border-parchment">
                  <span className="text-xs font-medium text-ink max-w-[110px] truncate" title={currentUser.name}>
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-white text-muted font-semibold border border-parchment">
                    {currentUser.role}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="p-1 rounded-full text-muted hover:text-terracotta-700 hover:bg-white transition-colors"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-parchment bg-white text-sm font-medium text-ink hover:border-terracotta-500 hover:text-terracotta-700 transition-colors"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Link>
                <Link
                  to="/artisan-studio"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-terracotta-600 text-ivory text-sm font-medium hover:bg-terracotta-700 transition-colors shadow-sm"
                >
                  List Your Craft
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-ink hover:bg-sand transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-parchment bg-ivory px-4 pb-5 pt-3 space-y-3 shadow-warm">
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search artisans, crafts, or states..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-parchment text-sm"
            />
          </form>

          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-sand text-terracotta-700' : 'text-ink hover:bg-sand/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/artisan-studio"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-sand text-terracotta-700' : 'text-ink hover:bg-sand/60'
                }`
              }
            >
              Artisan Studio (Create / Edit Profile)
            </NavLink>
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 ${
                  isActive ? 'bg-indigoCraft-800 text-ivory' : 'text-indigoCraft-700 hover:bg-indigoCraft-50'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Dashboard
            </NavLink>
          </nav>

          <div className="pt-2 border-t border-parchment flex flex-wrap gap-2">
            {currentUser ? (
              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-sand text-ink text-sm font-medium hover:bg-parchment"
              >
                Sign out ({currentUser.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-parchment bg-white text-sm font-medium text-ink"
                >
                  Sign In / Register
                </Link>
                <Link
                  to="/artisan-studio"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-terracotta-600 text-ivory text-sm font-medium"
                >
                  List Your Craft
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { UserCheck, ShieldCheck, Palette, KeyRound, ArrowRight } from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';

export function AuthPage({ defaultMode = 'login' }) {
  const { login, registerUser, loading } = useDirectory();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || null;

  const [mode, setMode] = useState(defaultMode); // login | register
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'visitor',
    organization: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'login') {
      const res = await login(form.email, form.password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (redirectTo) {
        navigate(redirectTo);
      } else if (res.user.role === 'admin') {
        navigate('/admin');
      } else if (res.user.role === 'artisan') {
        navigate('/artisan-studio');
      } else {
        navigate('/artisans');
      }
    } else {
      if (!form.name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      const res = await registerUser(form);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      navigate(res.user.role === 'artisan' ? '/artisan-studio' : '/artisans');
    }
  };

  const quickFill = (email, password) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password }));
    setError('');
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Card */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-parchment p-6 sm:p-10 shadow-warm">
          <div className="flex gap-2 p-1 rounded-full bg-sand mb-6 w-fit">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
                mode === 'login' ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
                mode === 'register' ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            {mode === 'login' ? 'Welcome back' : 'Join The Craft Directory'}
          </h1>
          <p className="text-sm text-muted mt-1.5">
            {mode === 'login'
              ? 'Sign in as a visitor, artisan, or authorized administrator.'
              : 'Create a free account to save inquiries or publish your artisan profile.'}
          </p>

          {error && (
            <div role="alert" className="mt-5 rounded-xl bg-terracotta-50 border border-terracotta-100 p-3.5 text-xs text-terracotta-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-2">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, role: 'visitor' })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        form.role === 'visitor'
                          ? 'border-indigoCraft-700 bg-indigoCraft-50 text-indigoCraft-900'
                          : 'border-parchment bg-ivory/60 text-muted hover:bg-sand'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 mb-1" />
                      <span className="block text-sm font-semibold">Visitor / Buyer</span>
                      <span className="block text-[11px] opacity-80">Discover &amp; contact</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, role: 'artisan' })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        form.role === 'artisan'
                          ? 'border-terracotta-600 bg-terracotta-50 text-terracotta-800'
                          : 'border-parchment bg-ivory/60 text-muted hover:bg-sand'
                      }`}
                    >
                      <Palette className="w-4 h-4 mb-1" />
                      <span className="block text-sm font-semibold">Artisan / Workshop</span>
                      <span className="block text-[11px] opacity-80">Showcase your craft</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-ink mb-1">
                    Full Name *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rajeshwari Devi"
                    className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-ink mb-1">
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-ink mb-1">
                Password *
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
                className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-org" className="block text-xs font-medium text-ink mb-1">
                  Workshop / Organization (Optional)
                </label>
                <input
                  id="auth-org"
                  type="text"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="Craft guild, studio, or institution"
                  className="w-full rounded-xl border border-parchment bg-ivory/60 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* Quick Sign-In Helper */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-sand/80 border border-parchment p-6">
            <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2 mb-2">
              <KeyRound className="w-5 h-5 text-terracotta-700" />
              Quick Access Accounts
            </h2>
            <p className="text-xs text-muted mb-4 leading-relaxed">
              Select a role below to pre-fill credentials and sign in.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => quickFill('visitor@craftdirectory.in', 'Password123!')}
                className="w-full text-left p-3.5 rounded-xl bg-white border border-parchment hover:border-indigoCraft-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">Visitor / Buyer</span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigoCraft-50 text-indigoCraft-700 font-semibold">
                    Visitor
                  </span>
                </div>
                <p className="text-xs text-muted mt-1 font-mono">
                  visitor@craftdirectory.in / Password123!
                </p>
              </button>

              <button
                type="button"
                onClick={() => quickFill('artisan@craftdirectory.in', 'Password123!')}
                className="w-full text-left p-3.5 rounded-xl bg-white border border-parchment hover:border-terracotta-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">Master Artisan</span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-terracotta-50 text-terracotta-700 font-semibold">
                    Artisan
                  </span>
                </div>
                <p className="text-xs text-muted mt-1 font-mono">
                  artisan@craftdirectory.in / Password123!
                </p>
              </button>

              <button
                type="button"
                onClick={() => quickFill('admin@craftdirectory.in', 'Admin123!')}
                className="w-full text-left p-3.5 rounded-xl bg-indigoCraft-900 text-ivory border border-indigoCraft-700 hover:bg-indigoCraft-800 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-ochre-400" />
                    Directory Administrator
                  </span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-ochre-400/20 text-ochre-400 font-semibold">
                    Admin
                  </span>
                </div>
                <p className="text-xs text-ivory/75 mt-1 font-mono">
                  admin@craftdirectory.in / Admin123!
                </p>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-parchment p-5 text-xs text-muted leading-relaxed">
            Want to browse without signing in?{' '}
            <Link to="/artisans" className="text-terracotta-700 font-semibold hover:underline">
              Open the Artisan Directory
            </Link>{' '}
            or read our{' '}
            <Link to="/about" className="text-indigoCraft-700 font-semibold hover:underline">
              Preservation Mission
            </Link>
            .
          </div>
        </aside>
      </div>
    </main>
  );
}

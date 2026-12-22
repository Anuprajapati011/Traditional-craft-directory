import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Link } from 'react-router-dom';
import { DirectoryProvider, useDirectory } from './context/DirectoryContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { ErrorState } from './components/StateViews';
import { HomePage } from './pages/HomePage';
import { ArtisanDirectoryPage } from './pages/ArtisanDirectoryPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { CraftDetailsPage } from './pages/CraftDetailsPage';
import { ArtisanProfilePage } from './pages/ArtisanProfilePage';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { ArtisanStudioPage } from './pages/ArtisanStudioPage';
import { OrdersPage } from './pages/OrdersPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <main className="max-w-xl mx-auto px-4 py-24 text-center">
      <h1 className="font-display text-5xl font-bold text-ink">Page not found</h1>
      <p className="text-sm text-muted mt-3">
        The page you requested does not exist in The Traditional Craft Directory.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block px-6 py-2.5 rounded-full bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700"
      >
        Return to Discover
      </Link>
    </main>
  );
}

function AppShell() {
  const { error, refreshDirectory } = useDirectory();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-ink">
      <Navbar />
      <div className="flex-1">
        {error ? (
          <div className="px-4 py-12">
            <ErrorState
              title="Backend API Unreachable"
              message={`${error} Run "npm.cmd run backend" in a terminal to start the Express backend on port 5000.`}
              onRetry={refreshDirectory}
            />
          </div>
        ) : (
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/artisans" element={<ArtisanDirectoryPage />} />
            <Route path="/artisans/:id" element={<ArtisanProfilePage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/crafts/:slug" element={<CraftDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/login" element={<AuthPage defaultMode="login" />} />
            <Route path="/register" element={<AuthPage defaultMode="register" />} />
            <Route path="/artisan-studio" element={<ArtisanStudioPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </div>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <DirectoryProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppShell />
      </BrowserRouter>
    </DirectoryProvider>
  );
}

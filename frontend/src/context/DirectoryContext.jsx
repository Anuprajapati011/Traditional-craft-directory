import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { api, getAuthToken, setAuthToken } from '../services/api';

const DirectoryContext = createContext(null);

const EMPTY_METRICS = {
  searchCount: 0,
  filterInteractions: 0,
  craftViews: 0,
};

export function DirectoryProvider({ children }) {
  const [artisans, setArtisans] = useState([]);
  const [crafts, setCrafts] = useState([]);
  const [regions, setRegions] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [serverStats, setServerStats] = useState(null);
  const [dbMode, setDbMode] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.bootstrap();
      setArtisans(data.artisans || []);
      setCrafts(data.crafts || []);
      setRegions(data.regions || []);
      setInquiries(data.inquiries || []);
      setOrders(data.orders || []);
      setMetrics(data.metrics || EMPTY_METRICS);
      setServerStats(data.stats || null);
      setDbMode(data.database || null);
    } catch (err) {
      setError(
        err.message ||
          'Unable to reach the backend API server. Make sure the Express server is running on port 5000.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const hydrateAuthAndLoad = useCallback(async () => {
    const token = getAuthToken();
    if (token) {
      try {
        const res = await api.me();
        setCurrentUser(res.user);
      } catch {
        setAuthToken(null);
        setCurrentUser(null);
      }
    }
    await refreshDirectory();
  }, [refreshDirectory]);

  useEffect(() => {
    hydrateAuthAndLoad();
  }, [hydrateAuthAndLoad]);

  // --- Engagement & Analytics tracking (persisted on backend) ---
  const trackSearch = useCallback(() => {
    setMetrics((prev) => ({ ...prev, searchCount: (prev.searchCount || 0) + 1 }));
    api.trackEvent('search').catch(() => {});
  }, []);

  const trackFilter = useCallback(() => {
    setMetrics((prev) => ({ ...prev, filterInteractions: (prev.filterInteractions || 0) + 1 }));
    api.trackEvent('filter').catch(() => {});
  }, []);

  const trackCraftView = useCallback(() => {
    setMetrics((prev) => ({ ...prev, craftViews: (prev.craftViews || 0) + 1 }));
    api.trackEvent('craftView').catch(() => {});
  }, []);

  const incrementArtisanViews = useCallback((artisanId) => {
    api
      .trackArtisanView(artisanId)
      .then((res) => {
        if (res && typeof res.views === 'number') {
          setArtisans((prev) =>
            prev.map((a) => (a.id === artisanId ? { ...a, views: res.views } : a))
          );
        }
      })
      .catch(() => {});
  }, []);

  // --- Authentication ---
  const login = useCallback(
    async (email, password) => {
      setAuthLoading(true);
      try {
        const res = await api.login(email, password);
        setAuthToken(res.token);
        setCurrentUser(res.user);
        await refreshDirectory();
        showToast(`Welcome back, ${res.user.name}!`);
        return { ok: true, user: res.user };
      } catch (err) {
        return { ok: false, message: err.message || 'Sign in failed.' };
      } finally {
        setAuthLoading(false);
      }
    },
    [refreshDirectory, showToast]
  );

  const registerUser = useCallback(
    async (payload) => {
      setAuthLoading(true);
      try {
        const res = await api.register(payload);
        setAuthToken(res.token);
        setCurrentUser(res.user);
        await refreshDirectory();
        showToast(`Account created for ${res.user.name}.`);
        return { ok: true, user: res.user };
      } catch (err) {
        return { ok: false, message: err.message || 'Registration failed.' };
      } finally {
        setAuthLoading(false);
      }
    },
    [refreshDirectory, showToast]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setCurrentUser(null);
    setInquiries([]);
    setOrders([]);
    showToast('You have been signed out.', 'info');
  }, [showToast]);

  // --- Artisan CRUD ---
  const addArtisan = useCallback(
    async (payload) => {
      const created = await api.createArtisan(payload);
      setArtisans((prev) => [created, ...prev]);
      if (currentUser && created.ownerUserId === currentUser.id) {
        setCurrentUser((prev) => (prev ? { ...prev, artisanProfileId: created.id } : prev));
      }
      showToast(`Artisan profile for ${created.name} saved to server.`);
      return created;
    },
    [currentUser, showToast]
  );

  const updateArtisan = useCallback(
    async (id, updates) => {
      const updated = await api.updateArtisan(id, updates);
      setArtisans((prev) => prev.map((a) => (a.id === id ? updated : a)));
      showToast('Artisan profile updated.');
      return updated;
    },
    [showToast]
  );

  const verifyArtisan = useCallback(
    async (id, payload) => {
      const updated = await api.verifyArtisan(id, payload);
      setArtisans((prev) => prev.map((a) => (a.id === id ? updated : a)));
      showToast(
        payload.verificationStatus === 'verified'
          ? 'Artisan profile marked as verified.'
          : 'Artisan profile set to pending review.'
      );
      return updated;
    },
    [showToast]
  );

  const deleteArtisan = useCallback(
    async (id) => {
      await api.deleteArtisan(id);
      setArtisans((prev) => prev.filter((a) => a.id !== id));
      showToast('Artisan profile removed.', 'info');
    },
    [showToast]
  );

  // --- Crafts & Regions ---
  const addCraft = useCallback(
    async (payload) => {
      const created = await api.createCraft(payload);
      setCrafts((prev) => [...prev, created]);
      showToast(`Craft "${created.name}" added.`);
      return created;
    },
    [showToast]
  );

  const deleteCraft = useCallback(
    async (id) => {
      await api.deleteCraft(id);
      setCrafts((prev) => prev.filter((c) => c.id !== id));
      showToast('Craft entry removed.', 'info');
    },
    [showToast]
  );

  const addRegion = useCallback(
    async (payload) => {
      const created = await api.createRegion(payload);
      setRegions((prev) => [...prev, created]);
      showToast(`Region "${created.name}" added.`);
      return created;
    },
    [showToast]
  );

  const deleteRegion = useCallback(
    async (id) => {
      await api.deleteRegion(id);
      setRegions((prev) => prev.filter((r) => r.id !== id));
      showToast('Region removed.', 'info');
    },
    [showToast]
  );

  // --- Inquiries ---
  const submitInquiry = useCallback(
    async (payload) => {
      const created = await api.submitInquiry(payload);
      setInquiries((prev) => [created, ...prev]);
      setServerStats((prev) =>
        prev ? { ...prev, totalInquiries: (prev.totalInquiries || 0) + 1 } : prev
      );
      showToast(`Your inquiry was sent directly to ${payload.artisanName}.`);
      return created;
    },
    [showToast]
  );

  const updateInquiryStatus = useCallback(
    async (id, status, artisanReply) => {
      const updated = await api.updateInquiryStatus(id, status, artisanReply);
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
      showToast(artisanReply ? 'Reply sent and saved.' : 'Inquiry status updated.', 'info');
      return updated;
    },
    [showToast]
  );

  // --- Orders ---
  const placeOrder = useCallback(
    async (payload) => {
      const created = await api.placeOrder(payload);
      setOrders((prev) => [created, ...prev]);
      setServerStats((prev) =>
        prev ? { ...prev, totalOrders: (prev.totalOrders || 0) + 1 } : prev
      );
      showToast(`Order placed! Tracking ID: ${created.orderCode}`);
      return created;
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    async (id, status, trackingNote = '') => {
      const updated = await api.updateOrderStatus(id, status, trackingNote);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      const labelMap = {
        in_progress: 'In Progress',
        sent: 'Sent / Dispatched',
        completed: 'Completed',
        cancelled: 'Cancelled',
        placed: 'Placed',
      };
      showToast(`Order ${updated.orderCode} marked as ${labelMap[status] || status}.`);
      return updated;
    },
    [showToast]
  );

  const trackOrderByCode = useCallback(async (code) => {
    return api.trackOrder(code);
  }, []);

  const uploadImage = useCallback(async (file) => {
    return api.uploadImage(file);
  }, []);

  const resetDemoData = useCallback(async () => {
    const data = await api.resetDemoData();
    setArtisans(data.artisans || []);
    setCrafts(data.crafts || []);
    setRegions(data.regions || []);
    setInquiries(data.inquiries || []);
    setOrders(data.orders || []);
    setMetrics(data.metrics || EMPTY_METRICS);
    setServerStats(data.stats || null);
    showToast('Directory reset to initial data.', 'info');
  }, [showToast]);

  const stats = useMemo(() => {
    const totalArtisans = artisans.length;
    const verifiedArtisans = artisans.filter((a) => a.verificationStatus === 'verified').length;
    const pendingArtisans = totalArtisans - verifiedArtisans;
    const totalProfileViews = artisans.reduce((sum, a) => sum + (a.views || 0), 0);
    const verifiedPercentage =
      totalArtisans > 0 ? Math.round((verifiedArtisans / totalArtisans) * 100) : 0;
    const searchCount = metrics.searchCount || 0;
    const filterInteractions = metrics.filterInteractions || 0;
    const craftViews = metrics.craftViews || 0;

    return {
      totalArtisans,
      verifiedArtisans,
      pendingArtisans,
      totalCrafts: crafts.length,
      totalRegions: regions.length,
      totalProfileViews,
      verifiedPercentage,
      searchCount,
      filterInteractions,
      craftViews,
      searchEngagement: searchCount + filterInteractions + craftViews,
      registeredUsers: serverStats?.registeredUsers ?? 3,
      totalInquiries: Math.max(serverStats?.totalInquiries ?? 0, inquiries.length),
    };
  }, [artisans, crafts, regions, inquiries, metrics, serverStats]);

  const value = {
    artisans,
    crafts,
    regions,
    inquiries,
    orders,
    currentUser,
    metrics,
    stats,
    dbMode,
    loading: loading || authLoading,
    error,
    setError,
    refreshDirectory,
    toasts,
    showToast,
    dismissToast,
    trackSearch,
    trackFilter,
    trackCraftView,
    incrementArtisanViews,
    login,
    registerUser,
    logout,
    addArtisan,
    updateArtisan,
    verifyArtisan,
    deleteArtisan,
    addCraft,
    deleteCraft,
    addRegion,
    deleteRegion,
    submitInquiry,
    updateInquiryStatus,
    placeOrder,
    updateOrderStatus,
    trackOrderByCode,
    uploadImage,
    resetDemoData,
  };

  return <DirectoryContext.Provider value={value}>{children}</DirectoryContext.Provider>;
}

export function useDirectory() {
  const ctx = useContext(DirectoryContext);
  if (!ctx) throw new Error('useDirectory must be used inside DirectoryProvider');
  return ctx;
}

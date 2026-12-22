/**
 * Live REST API Client for The Traditional Craft Directory
 * Connects to the Node.js + Express backend (proxied via Vite at /api).
 * Authentication uses JWT Bearer tokens stored under TOKEN_KEY.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'tcd_auth_token';

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  health: () => request('/health'),
  bootstrap: () => request('/bootstrap'),

  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request('/auth/me'),

  // Artisans
  getArtisans: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(qs ? `/artisans?${qs}` : '/artisans');
  },
  getArtisan: (id) => request(`/artisans/${id}`),
  createArtisan: (payload) =>
    request('/artisans', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateArtisan: (id, payload) =>
    request(`/artisans/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  verifyArtisan: (id, payload) =>
    request(`/admin/artisans/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteArtisan: (id) =>
    request(`/artisans/${id}`, {
      method: 'DELETE',
    }),
  trackArtisanView: (id) =>
    request(`/artisans/${id}/view`, {
      method: 'POST',
    }),

  // Crafts
  getCrafts: () => request('/crafts'),
  createCraft: (payload) =>
    request('/crafts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteCraft: (id) =>
    request(`/crafts/${id}`, {
      method: 'DELETE',
    }),

  // Regions
  getRegions: () => request('/regions'),
  createRegion: (payload) =>
    request('/regions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteRegion: (id) =>
    request(`/regions/${id}`, {
      method: 'DELETE',
    }),

  // Inquiries
  getInquiries: () => request('/inquiries'),
  submitInquiry: (payload) =>
    request('/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateInquiryStatus: (id, status, artisanReply) =>
    request(`/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(
        artisanReply !== undefined ? { status, artisanReply } : { status }
      ),
    }),

  // Orders & Order Tracking
  getOrders: () => request('/orders'),
  trackOrder: (code) => request(`/orders/track/${encodeURIComponent(code.trim())}`),
  placeOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (id, status, trackingNote = '') =>
    request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, trackingNote }),
    }),

  // Uploads
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/uploads', {
      method: 'POST',
      body: formData,
    });
  },

  // Metrics
  getMetrics: () => request('/metrics'),
  trackEvent: (event) =>
    request('/metrics/track', {
      method: 'POST',
      body: JSON.stringify({ event }),
    }),

  // Admin Reset
  resetDemoData: () =>
    request('/admin/reset-demo', {
      method: 'POST',
    }),
};

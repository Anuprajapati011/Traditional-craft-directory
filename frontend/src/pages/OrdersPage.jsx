import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Package,
  MapPin,
  Clock,
  ArrowRight,
  Truck,
  CheckCircle2,
  User,
} from 'lucide-react';
import { useDirectory } from '../context/DirectoryContext';
import { OrderStatusBadge, OrderTimeline } from '../components/ArtisanOrdersDashboard';
import { formatDate } from '../utils/completeness';

export function OrdersPage() {
  const { currentUser, orders, trackOrderByCode } = useDirectory();
  const [searchParams, setSearchParams] = useSearchParams();

  const [codeInput, setCodeInput] = useState(searchParams.get('code') || '');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [searching, setSearching] = useState(false);

  const performTrack = async (code) => {
    const trimmed = String(code || '').trim();
    if (!trimmed) return;
    setSearching(true);
    setTrackError('');
    setTrackedOrder(null);
    try {
      const result = await trackOrderByCode(trimmed);
      setTrackedOrder(result);
    } catch (err) {
      setTrackError(
        err.message || 'No order found with that tracking code. Try TCD-2026-1001.'
      );
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const initialCode = searchParams.get('code');
    if (initialCode) {
      setCodeInput(initialCode);
      performTrack(initialCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setTrackError('Please enter your Order ID (for example: TCD-2026-1001).');
      return;
    }
    setSearchParams({ code: trimmed }, { replace: true });
    performTrack(trimmed);
  };

  const renderOrderCard = (order) => (
    <article
      key={order.id}
      className="rounded-2xl bg-white border border-parchment p-5 sm:p-6 shadow-card space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-indigoCraft-800 bg-indigoCraft-50 px-2.5 py-0.5 rounded-full border border-indigoCraft-100">
              {order.orderCode}
            </span>
            <OrderStatusBadge status={order.status} />
            <span className="text-xs text-muted">Placed {formatDate(order.createdAt)}</span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1.5">
            {order.itemTitle}{' '}
            <span className="text-base font-sans font-semibold text-terracotta-700">
              × {order.quantity}
            </span>
          </h3>
          <p className="text-xs text-muted mt-1">
            Craft: <strong className="text-ink">{order.craftName}</strong> • Artisan:{' '}
            <Link
              to={`/artisans/${order.artisanId}`}
              className="font-semibold text-terracotta-700 hover:underline"
            >
              {order.artisanName}
            </Link>
          </p>
        </div>
        <Link
          to={`/artisans/${order.artisanId}`}
          className="text-xs font-semibold text-indigoCraft-700 hover:underline shrink-0"
        >
          View Artisan Profile →
        </Link>
      </div>

      {/* Live Status Timeline */}
      <div className="pt-2">
        <OrderTimeline status={order.status} />
      </div>

      {order.trackingNote && (
        <div className="rounded-xl bg-indigoCraft-50 border border-indigoCraft-100 px-4 py-2.5 text-xs text-indigoCraft-800 flex items-start gap-2">
          <Truck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Dispatch / Status Note:</strong> {order.trackingNote}
          </span>
        </div>
      )}

      {/* Details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-ivory/70 rounded-xl p-4 border border-parchment/70">
        <div className="space-y-1">
          <p className="uppercase tracking-wider text-[10px] text-muted font-semibold">
            Buyer &amp; Shipping Details
          </p>
          <p className="font-semibold text-ink flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-terracotta-600" />
            {order.buyerName} ({order.buyerEmail})
          </p>
          {order.shippingAddress && (
            <p className="text-ink/80 flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-terracotta-600 shrink-0 mt-0.5" />
              <span>{order.shippingAddress}</span>
            </p>
          )}
          {order.notes && <p className="text-muted italic mt-1">Note: “{order.notes}”</p>}
        </div>

        <div className="space-y-1.5">
          <p className="uppercase tracking-wider text-[10px] text-muted font-semibold">
            Status History
          </p>
          {(order.statusHistory || []).map((h, idx) => (
            <div key={idx} className="flex items-start gap-2 text-ink/85">
              <Clock className="w-3 h-3 text-muted shrink-0 mt-0.5" />
              <span>
                <strong className="capitalize">{h.status.replace('_', ' ')}</strong> — {h.note}{' '}
                <span className="text-muted">({formatDate(h.updatedAt)})</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );

  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'completed').length;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <div>
        <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
          Direct Order Tracking
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink mt-1">
          Orders &amp; Status Tracking
        </h1>
        <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
          Track any order using its Order ID or sign in to view all orders you have placed directly
          with India’s artisans.
        </p>
      </div>

      {/* Track by Order ID */}
      <section className="rounded-3xl bg-white border border-parchment p-6 shadow-warm">
        <h2 className="font-display text-2xl font-bold text-ink mb-2">Track by Order ID</h2>
        <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Enter Order ID (e.g. TCD-2026-1001)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-parchment bg-ivory/60 text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-6 py-2.5 rounded-xl bg-terracotta-600 text-ivory text-sm font-semibold hover:bg-terracotta-700 transition-colors disabled:opacity-60"
          >
            {searching ? 'Checking...' : 'Track Order'}
          </button>
        </form>

        {trackError && (
          <div role="alert" className="mt-4 rounded-xl bg-terracotta-50 border border-terracotta-100 p-3 text-xs text-terracotta-700">
            {trackError}
          </div>
        )}

        {trackedOrder && (
          <div className="mt-5 pt-5 border-t border-parchment">{renderOrderCard(trackedOrder)}</div>
        )}
      </section>

      {/* Signed-in User Orders */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-bold text-ink flex items-center gap-2">
              <Package className="w-6 h-6 text-terracotta-600" />
              {currentUser?.role === 'artisan'
                ? 'Orders Received on Your Craft'
                : currentUser?.role === 'admin'
                ? 'All Directory Orders'
                : 'Your Placed Orders'}
            </h2>
            {currentUser && (
              <p className="text-xs text-muted mt-1">
                {totalOrders} total • {completedOrders} completed
              </p>
            )}
          </div>
          {currentUser?.role === 'artisan' && (
            <Link
              to="/artisan-studio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-700 hover:underline"
            >
              Manage Orders in Artisan Studio <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {!currentUser ? (
          <div className="rounded-2xl bg-sand/70 border border-parchment p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-indigoCraft-700 mx-auto mb-2 opacity-80" />
            <p className="text-sm text-ink font-medium">
              Sign in to automatically see all orders associated with your account.
            </p>
            <Link
              to="/login"
              state={{ from: '/orders' }}
              className="mt-4 inline-block px-6 py-2.5 rounded-full bg-indigoCraft-800 text-ivory text-sm font-semibold hover:bg-indigoCraft-900"
            >
              Sign In / Create Account
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-parchment p-10 text-center text-sm text-muted">
            No orders found for your account yet. Explore the{' '}
            <Link to="/artisans" className="text-terracotta-700 font-semibold underline">
              Artisan Directory
            </Link>{' '}
            to place your first direct order.
          </div>
        ) : (
          <div className="space-y-4">{orders.map((order) => renderOrderCard(order))}</div>
        )}
      </section>
    </main>
  );
}

import React, { useState } from 'react';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  Send,
  Hammer,
  MapPin,
  Mail,
  Phone,
} from 'lucide-react';
import { formatDate } from '../utils/completeness';

const STATUS_META = {
  placed: {
    label: 'Order Placed',
    badge: 'bg-ochre-100 text-ochre-600 border-ochre-400/40',
    icon: Clock,
    step: 0,
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-indigoCraft-50 text-indigoCraft-700 border-indigoCraft-100',
    icon: Hammer,
    step: 1,
  },
  sent: {
    label: 'Sent / Dispatched',
    badge: 'bg-terracotta-50 text-terracotta-700 border-terracotta-100',
    icon: Truck,
    step: 2,
  },
  completed: {
    label: 'Completed',
    badge: 'bg-sage-100 text-sage-700 border-sage-100',
    icon: CheckCircle2,
    step: 3,
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
    step: -1,
  },
};

const TIMELINE_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'in_progress', label: 'Crafting' },
  { key: 'sent', label: 'Sent' },
  { key: 'completed', label: 'Completed' },
];

export function OrderStatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.placed;
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${meta.badge}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {meta.label}
    </span>
  );
}

export function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-700 font-medium inline-flex items-center gap-1.5">
        <XCircle className="w-4 h-4" />
        This order was cancelled.
      </div>
    );
  }
  const currentStep = (STATUS_META[status] || STATUS_META.placed).step;

  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-2 relative">
        {TIMELINE_STEPS.map((step, idx) => {
          const done = idx <= currentStep;
          const active = idx === currentStep;
          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div className="w-full flex items-center">
                <div
                  className={`h-1 flex-1 rounded-l-full ${
                    idx === 0 ? 'opacity-0' : idx <= currentStep ? 'bg-sage-600' : 'bg-parchment'
                  }`}
                />
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0 transition-colors ${
                    done
                      ? active
                        ? 'bg-terracotta-600 border-terracotta-600 text-ivory shadow-sm'
                        : 'bg-sage-600 border-sage-600 text-ivory'
                      : 'bg-white border-parchment text-muted'
                  }`}
                >
                  {done && !active ? '✓' : idx + 1}
                </div>
                <div
                  className={`h-1 flex-1 rounded-r-full ${
                    idx === TIMELINE_STEPS.length - 1
                      ? 'opacity-0'
                      : idx < currentStep
                      ? 'bg-sage-600'
                      : 'bg-parchment'
                  }`}
                />
              </div>
              <span
                className={`mt-1.5 text-[11px] font-semibold ${
                  done ? 'text-ink' : 'text-muted'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ArtisanOrdersDashboard({
  artisanName,
  orders = [],
  inquiries = [],
  onUpdateOrderStatus,
  onUpdateInquiry,
}) {
  const [tab, setTab] = useState('orders'); // orders | messages
  const [trackingInputs, setTrackingInputs] = useState({});
  const [replyInputs, setReplyInputs] = useState({});
  const [busyId, setBusyId] = useState(null);

  const totalOrders = orders.length;
  const activeOrders = orders.filter((o) => o.status === 'placed' || o.status === 'in_progress').length;
  const sentOrders = orders.filter((o) => o.status === 'sent').length;
  const completedOrders = orders.filter((o) => o.status === 'completed').length;
  const newMessages = inquiries.filter((i) => i.status === 'new').length;

  const handleStatusChange = async (orderId, nextStatus) => {
    setBusyId(orderId);
    try {
      const note = trackingInputs[orderId] || '';
      await onUpdateOrderStatus(orderId, nextStatus, note);
      setTrackingInputs((prev) => ({ ...prev, [orderId]: '' }));
    } finally {
      setBusyId(null);
    }
  };

  const handleSendReply = async (inqId) => {
    const replyText = (replyInputs[inqId] || '').trim();
    if (!replyText) return;
    setBusyId(inqId);
    try {
      await onUpdateInquiry(inqId, 'responded', replyText);
      setReplyInputs((prev) => ({ ...prev, [inqId]: '' }));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-3xl bg-white border border-parchment p-6 sm:p-8 shadow-warm space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-terracotta-700 font-semibold">
            Artisan Dashboard
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
            Orders &amp; Messages {artisanName ? `— ${artisanName}` : ''}
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Track incoming craft orders, mark orders as in progress, sent, or completed, and reply
            directly to buyer messages.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-ivory border border-parchment p-4">
          <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">
            Total Orders
          </span>
          <p className="font-display text-3xl font-bold text-ink mt-1">{totalOrders}</p>
        </div>
        <div className="rounded-2xl bg-ochre-100/40 border border-ochre-400/40 p-4">
          <span className="text-[11px] uppercase tracking-wider text-ochre-600 font-semibold">
            Pending / Active
          </span>
          <p className="font-display text-3xl font-bold text-ochre-600 mt-1">{activeOrders}</p>
        </div>
        <div className="rounded-2xl bg-terracotta-50 border border-terracotta-100 p-4">
          <span className="text-[11px] uppercase tracking-wider text-terracotta-700 font-semibold">
            Sent / Shipped
          </span>
          <p className="font-display text-3xl font-bold text-terracotta-700 mt-1">{sentOrders}</p>
        </div>
        <div className="rounded-2xl bg-sage-50 border border-sage-100 p-4">
          <span className="text-[11px] uppercase tracking-wider text-sage-700 font-semibold">
            Completed
          </span>
          <p className="font-display text-3xl font-bold text-sage-700 mt-1">{completedOrders}</p>
        </div>
        <div className="rounded-2xl bg-indigoCraft-50 border border-indigoCraft-100 p-4">
          <span className="text-[11px] uppercase tracking-wider text-indigoCraft-700 font-semibold">
            Messages
          </span>
          <p className="font-display text-3xl font-bold text-indigoCraft-700 mt-1">
            {inquiries.length}
            {newMessages > 0 && (
              <span className="ml-1.5 text-xs font-sans font-semibold text-terracotta-700">
                ({newMessages} new)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-parchment pb-3">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
            tab === 'orders'
              ? 'bg-indigoCraft-800 text-ivory'
              : 'bg-sand text-ink/80 hover:bg-parchment'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
            tab === 'messages'
              ? 'bg-indigoCraft-800 text-ivory'
              : 'bg-sand text-ink/80 hover:bg-parchment'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Messages ({inquiries.length})
        </button>
      </div>

      {/* Orders List */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl bg-ivory/70 border border-dashed border-parchment p-10 text-center text-sm text-muted">
              No orders received yet. When visitors place an order from your profile page, they will
              appear here.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-ivory/60 border border-parchment p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigoCraft-800 bg-white px-2.5 py-0.5 rounded-full border border-parchment">
                        {order.orderCode}
                      </span>
                      <OrderStatusBadge status={order.status} />
                      <span className="text-xs text-muted">
                        Placed {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-ink mt-1.5">
                      {order.itemTitle}{' '}
                      <span className="text-base font-sans font-semibold text-terracotta-700">
                        × {order.quantity}
                      </span>
                    </h3>
                  </div>
                </div>

                {/* Buyer details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-white rounded-xl p-3.5 border border-parchment/70">
                  <div className="space-y-1">
                    <p className="font-semibold text-ink">Buyer: {order.buyerName}</p>
                    <p className="text-muted inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-terracotta-600" />
                      {order.buyerEmail}
                    </p>
                    {order.buyerPhone && (
                      <p className="text-muted flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-terracotta-600" />
                        {order.buyerPhone}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    {order.shippingAddress && (
                      <p className="text-ink/85 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-indigoCraft-600 shrink-0 mt-0.5" />
                        <span>{order.shippingAddress}</span>
                      </p>
                    )}
                    {order.notes && (
                      <p className="text-muted italic">“{order.notes}”</p>
                    )}
                  </div>
                </div>

                {/* Status Timeline */}
                <OrderTimeline status={order.status} />

                {order.trackingNote && (
                  <p className="text-xs text-indigoCraft-800 bg-indigoCraft-50 border border-indigoCraft-100 rounded-xl px-3.5 py-2">
                    <strong>Latest Update:</strong> {order.trackingNote}
                  </p>
                )}

                {/* Action Bar */}
                {order.status !== 'completed' && order.status !== 'cancelled' && (
                  <div className="pt-2 border-t border-parchment/80 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                    <input
                      type="text"
                      value={trackingInputs[order.id] || ''}
                      onChange={(e) =>
                        setTrackingInputs((prev) => ({ ...prev, [order.id]: e.target.value }))
                      }
                      placeholder="Optional dispatch / tracking note (e.g. India Post tracking #)..."
                      className="flex-1 rounded-xl border border-parchment bg-white px-3.5 py-2 text-xs"
                    />
                    <div className="flex flex-wrap gap-2">
                      {order.status === 'placed' && (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => handleStatusChange(order.id, 'in_progress')}
                          className="px-3.5 py-2 rounded-xl bg-indigoCraft-700 text-ivory text-xs font-semibold hover:bg-indigoCraft-800 disabled:opacity-60"
                        >
                          Mark In Progress
                        </button>
                      )}
                      {(order.status === 'placed' || order.status === 'in_progress') && (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => handleStatusChange(order.id, 'sent')}
                          className="px-3.5 py-2 rounded-xl bg-terracotta-600 text-ivory text-xs font-semibold hover:bg-terracotta-700 inline-flex items-center gap-1.5 disabled:opacity-60"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Mark as Sent
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleStatusChange(order.id, 'completed')}
                        className="px-3.5 py-2 rounded-xl bg-sage-600 text-ivory text-xs font-semibold hover:bg-sage-700 inline-flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Completed
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Messages List */}
      {tab === 'messages' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl bg-ivory/70 border border-dashed border-parchment p-10 text-center text-sm text-muted">
              No messages yet. Inquiries sent via your profile contact form will appear here.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-2xl bg-ivory/60 border border-parchment p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-ink">
                      {inq.senderName}{' '}
                      <span className="text-xs font-sans font-normal text-muted">
                        ({inq.organization})
                      </span>
                    </h3>
                    <p className="text-xs text-muted">
                      {inq.senderEmail} {inq.senderPhone ? `• ${inq.senderPhone}` : ''} •{' '}
                      {inq.inquiryType} • {formatDate(inq.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      inq.status === 'responded'
                        ? 'bg-sage-100 text-sage-700'
                        : 'bg-ochre-100 text-ochre-600'
                    }`}
                  >
                    {inq.status === 'responded' ? 'Responded' : 'New Message'}
                  </span>
                </div>

                <p className="text-sm text-ink/85 bg-white rounded-xl p-3.5 border border-parchment/70">
                  {inq.message}
                </p>

                {inq.artisanReply && (
                  <div className="text-xs bg-sage-50 border border-sage-100 rounded-xl p-3 text-sage-700">
                    <strong>Your Reply:</strong> {inq.artisanReply}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replyInputs[inq.id] || ''}
                    onChange={(e) =>
                      setReplyInputs((prev) => ({ ...prev, [inq.id]: e.target.value }))
                    }
                    placeholder="Write a quick reply note to save with this inquiry..."
                    className="flex-1 rounded-xl border border-parchment bg-white px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={busyId === inq.id}
                    onClick={() => handleSendReply(inq.id)}
                    className="px-4 py-2 rounded-xl bg-terracotta-600 text-ivory text-xs font-semibold hover:bg-terracotta-700 inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Save Reply
                  </button>
                  {inq.status !== 'responded' && (
                    <button
                      type="button"
                      onClick={() => onUpdateInquiry(inq.id, 'responded')}
                      className="px-3.5 py-2 rounded-xl border border-parchment bg-white text-xs font-semibold text-ink hover:bg-sand"
                    >
                      Mark Responded
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}

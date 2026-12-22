import React from 'react';
import { Loader2, SearchX, AlertTriangle } from 'lucide-react';

export function LoadingState({ message = 'Loading directory records...' }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center text-center">
      <Loader2 className="w-8 h-8 text-terracotta-600 animate-spin mb-3" />
      <p className="text-sm text-muted font-medium">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = 'No matching results found',
  description = 'Try clearing one or more filters or searching with a broader craft, state, or technique keyword.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="py-14 px-6 rounded-2xl bg-white border border-dashed border-parchment text-center max-w-xl mx-auto my-8">
      <div className="w-12 h-12 mx-auto rounded-full bg-sand flex items-center justify-center text-terracotta-600 mb-4">
        <SearchX className="w-6 h-6" />
      </div>
      <h3 className="font-display text-2xl font-bold text-ink">{title}</h3>
      <p className="text-sm text-muted mt-2 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 px-5 py-2.5 rounded-full bg-terracotta-600 text-ivory text-sm font-medium hover:bg-terracotta-700 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="py-10 px-6 rounded-2xl bg-terracotta-50 border border-terracotta-100 text-center max-w-xl mx-auto my-8"
    >
      <AlertTriangle className="w-8 h-8 text-terracotta-700 mx-auto mb-3" />
      <h3 className="font-display text-2xl font-bold text-terracotta-800">{title}</h3>
      <p className="text-sm text-terracotta-700 mt-1.5">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-5 py-2 rounded-full bg-terracotta-700 text-ivory text-sm font-medium hover:bg-terracotta-800"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

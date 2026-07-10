import React from 'react';

export function LoadingOverlay() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-white/60 backdrop-blur-[1px]"
    >
      <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-md ring-1 ring-slate-200">
        <svg
          className="h-4 w-4 animate-spin text-brand-600"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
        <span className="text-sm font-medium text-slate-600">Updating table…</span>
      </div>
    </div>
  );
}

export function EmptyState() {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-2 py-20 text-center">
      <p className="text-base font-semibold text-slate-700">No results found</p>
      <p className="max-w-sm text-sm text-slate-500">
        No rows match your current filters. Try adjusting or clearing them.
      </p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-2 py-20 text-center">
      <p className="text-base font-semibold text-red-600">Something went wrong</p>
      <p className="max-w-sm text-sm text-slate-500">{message}</p>
    </div>
  );
}

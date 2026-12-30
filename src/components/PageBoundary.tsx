import React, { Component, Suspense } from 'react';
import type { Translations } from '../i18n/translations';

interface PageBoundaryProps {
  t: Translations;
  children: React.ReactNode;
}

/** Shows a placeholder while a page loads. After an update of the site the files of an open tab are gone, so a failed page offers a reload; what was chosen is in the address. */
export class PageBoundary extends Component<PageBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { t, children } = this.props;
    if (this.state.failed)
      return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
            {t.detailsFailed}
            <button type="button" onClick={() => window.location.reload()} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
              {t.retry}
            </button>
          </div>
        </div>
      );
    return (
      <Suspense
        fallback={
          <div role="status" aria-label={t.detailsLoading} className="mx-auto min-h-screen max-w-7xl animate-pulse px-4 py-6 sm:px-6">
            <div className="mb-6 h-14 max-w-md rounded-xl bg-slate-800/60" />
            <div className="mb-4 h-28 rounded-2xl bg-slate-800/60" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, n) => (
                <div key={n} className="h-36 rounded-2xl bg-slate-800/60" />
              ))}
            </div>
          </div>
        }
      >
        {children}
      </Suspense>
    );
  }
}

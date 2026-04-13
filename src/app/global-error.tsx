'use client';

// CHG-0061: Traceability header added during drift remediation

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 p-6 text-slate-950">
        <section className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-rose-50 p-8 shadow-sm" role="alert">
          <h1 className="text-2xl font-semibold text-rose-900">Something went wrong</h1>
          <p className="mt-3 text-sm text-rose-800">
            The application hit an unexpected error. You can retry the last action or return to the dashboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={reset} className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-medium text-white">
              Try again
            </button>
            <a href="/" className="rounded-xl border border-rose-300 px-4 py-2 text-sm font-medium text-rose-900">
              Go to dashboard
            </a>
          </div>
        </section>
      </body>
    </html>
  );
}

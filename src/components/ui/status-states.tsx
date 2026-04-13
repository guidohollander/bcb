// CHG-0061: Traceability header added during drift remediation
export function LoadingState({ title = 'Loading', message = 'Please wait while the page loads.' }: { title?: string; message?: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-busy="true">
      <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
    </section>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
    </section>
  );
}

export function ErrorState({ title, message }: { title: string; message: string }) {
  return (
    <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 shadow-sm" role="alert">
      <h2 className="text-xl font-semibold text-rose-900">{title}</h2>
      <p className="mt-2 text-sm text-rose-800">{message}</p>
    </section>
  );
}

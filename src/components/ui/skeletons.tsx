// CHG-0061: Traceability header added during drift remediation
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <section className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="h-6 w-40 rounded bg-slate-200" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <div key={`skeleton-line-${index + 1}`} className="h-4 rounded bg-slate-200" />
        ))}
      </div>
    </section>
  );
}

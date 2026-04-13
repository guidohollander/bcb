// CHG-0061: Traceability header added during drift remediation
export default function NotFound() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-950">Not found</h1>
      <p className="mt-2 text-sm text-slate-600">The requested resource could not be found.</p>
    </section>
  );
}

// CHG-0061: Traceability header added during drift remediation
import Link from 'next/link';

export function GovernanceDocs() {
  return (
    <section id="governance" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Governance and data policy</h2>
      <div className="mt-4 space-y-4 text-sm text-slate-700">
        <p><strong>Data minimization:</strong> only workflow-relevant patient identifiers and assay context are stored.</p>
        <p><strong>Purpose limitation:</strong> records support coagulation interpretation and auditability only.</p>
        <p><strong>Auditability:</strong> workflow runs, status changes, outputs, and escalation notes are appended to the case audit trail.</p>
        <p><strong>Role access:</strong> technologist, chemist, and admin roles influence screen access and administrative visibility.</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/docs" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Docs home</Link>
        <Link href="/config" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Admin config</Link>
      </div>
    </section>
  );
}

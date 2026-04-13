'use client';

// CHG-0061: Traceability header added during drift remediation

export function ConsultNotePanel({ caseId, patientId, comments, reportNote }: { caseId: string; patientId: string; comments: string[]; reportNote?: string | null }) {
  const exportHtml = () => {
    const html = `<!doctype html><html><head><title>Consult note ${caseId}</title></head><body><h1>Consult note</h1><p>Case ${caseId}</p><p>Patient ${patientId}</p><ul>${comments.map((comment) => `<li>${comment}</li>`).join('')}</ul><p>${reportNote ?? ''}</p></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${caseId}-consult-note.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none">
      <h2 className="text-xl font-semibold text-slate-950">Consult note export</h2>
      <p className="mt-2 text-sm text-slate-600">Export or print the current standardized outputs as a consult artifact.</p>
      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        <button type="button" onClick={() => window.print()} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Print consult note
        </button>
        <button type="button" onClick={exportHtml} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Export HTML
        </button>
      </div>
    </section>
  );
}

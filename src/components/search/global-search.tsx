'use client';

// CHG-0061: Traceability header added during drift remediation

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { CaseListItem } from '@/components/cases/cases-list-view-model';

export function GlobalSearch({ cases }: { cases: CaseListItem[] }) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return [];
    }

    return cases.filter((item) => {
      const values = [
        item.id,
        item.externalData.patientId,
        item.externalData.mrn,
        item.externalData.encounterId ?? '',
        item.externalData.orderingProvider ?? '',
        item.status,
        item.scenario,
      ];

      return values.some((value) => value.toLowerCase().includes(needle));
    });
  }, [cases, query]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Global search</h2>
      <input
        aria-label="Global search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search cases by ID, MRN, patient, provider, or status"
        className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-950"
      />
      {results.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {results.slice(0, 8).map((item) => (
            <li key={item.id}>
              <Link href={`/cases/${item.id}`} className="text-sm font-medium text-sky-700 hover:underline">
                {item.externalData.patientId} · {item.id}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {results.length === 0 && query ? <p className="mt-4 text-sm text-slate-600">No results found.</p> : null}
    </section>
  );
}

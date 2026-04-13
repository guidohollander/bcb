'use client';

// Cases List - Dense queue table with key flags

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { StatusChip, UrgencyChip, CaseStatusChip } from '@/components/design-system/status-chip';
import {
  buildCaseListViewModel,
  caseScenarioOptions,
  caseStatusOptions,
  caseUrgencyOptions,
  defaultCaseListFilters,
  formatCaseDate,
  formatEnumLabel,
  type CaseListFilters,
  type CaseListItem,
} from './cases-list-view-model';

type CasesListClientProps = {
  cases: CaseListItem[];
};

// Key flags for display based on scenario
function getKeyFlags(scenario: CaseListItem['scenario']): string[] {
  const flags: Record<string, string[]> = {
    'ABNORMAL_SCREENING': ['PT+aPTT prolonged'],
    'ANTICOAGULANT_QUESTION': ['DOAC present'],
    'SUSPECTED_DIC': ['DIC suspected'],
    'MAJOR_HEMORRHAGE': ['Hemorrhage active'],
  };
  return flags[scenario] || [];
}

function EmptyState({ hasActiveFilters }: { hasActiveFilters: boolean }) {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">
        {hasActiveFilters ? 'No cases match the current filters' : 'No open cases available'}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {hasActiveFilters
          ? 'Try broadening the search or clearing one of the selected filters.'
          : 'Create a new case or wait for case intake data to populate this list.'}
      </p>
    </section>
  );
}

function Filters({
  filters,
  onChange,
  includeArchived,
  onIncludeArchivedChange,
}: {
  filters: CaseListFilters;
  onChange: (next: CaseListFilters) => void;
  includeArchived: boolean;
  onIncludeArchivedChange: (next: boolean) => void;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm" htmlFor="case-query">
          <span className="text-slate-600">Search</span>
          <input
            id="case-query"
            type="search"
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value, page: 1 })}
            placeholder="ID, MRN, patient..."
            className="mt-1 block w-48 rounded border border-slate-300 px-2 py-1 text-sm text-slate-950 focus:border-sky-500 focus:outline-none"
          />
        </label>

        <label className="block text-sm" htmlFor="case-status-filter">
          <span className="text-slate-600">Status</span>
          <select
            id="case-status-filter"
            value={filters.status}
            onChange={(event) => onChange({ ...filters, status: event.target.value as CaseListFilters['status'], page: 1 })}
            className="mt-1 block rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-950 focus:border-sky-500 focus:outline-none"
          >
            <option value="ALL">All</option>
            {caseStatusOptions.map((option) => (
              <option key={option} value={option}>
                {formatEnumLabel(option)}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm" htmlFor="case-urgency-filter">
          <span className="text-slate-600">Urgency</span>
          <select
            id="case-urgency-filter"
            value={filters.urgency}
            onChange={(event) => onChange({ ...filters, urgency: event.target.value as CaseListFilters['urgency'], page: 1 })}
            className="mt-1 block rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-950 focus:border-sky-500 focus:outline-none"
          >
            <option value="ALL">All</option>
            {caseUrgencyOptions.map((option) => (
              <option key={option} value={option}>
                {formatEnumLabel(option)}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm" htmlFor="case-scenario-filter">
          <span className="text-slate-600">Scenario</span>
          <select
            id="case-scenario-filter"
            value={filters.scenario}
            onChange={(event) => onChange({ ...filters, scenario: event.target.value as CaseListFilters['scenario'], page: 1 })}
            className="mt-1 block rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-950 focus:border-sky-500 focus:outline-none"
          >
            <option value="ALL">All</option>
            {caseScenarioOptions.map((option) => (
              <option key={option} value={option}>
                {formatEnumLabel(option)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-600" htmlFor="include-archived">
          <input 
            id="include-archived" 
            type="checkbox" 
            checked={includeArchived} 
            onChange={(event) => onIncludeArchivedChange(event.target.checked)} 
            className="rounded border-slate-300"
          />
          <span>Archived</span>
        </label>
      </div>
    </section>
  );
}

function CasesTable({ items }: { items: CaseListItem[] }) {
  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <caption className="sr-only">Cases list</caption>
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Case
              </th>
              <th scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Key Flags
              </th>
              <th scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Status
              </th>
              <th scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Urgency
              </th>
              <th scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Updated
              </th>
              <th scope="col" className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-600">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="p-3 align-top">
                  <Link href={`/cases/${item.id}`} className="font-medium text-sky-700 hover:underline">
                    {item.externalData.patientId}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap gap-1 text-xs text-slate-500">
                    <span>{item.id.slice(0, 8)}</span>
                    <span className="text-slate-300">|</span>
                    <span>MRN: {item.externalData.mrn}</span>
                  </div>
                </td>
                <td className="p-3 align-top">
                  <div className="flex flex-wrap gap-1">
                    {getKeyFlags(item.scenario).map((flag) => (
                      <StatusChip key={flag} variant="warning" label={flag} size="sm" />
                    ))}
                    <StatusChip variant="neutral" label={formatEnumLabel(item.scenario)} size="sm" />
                  </div>
                </td>
                <td className="p-3 align-top">
                  <CaseStatusChip status={item.status} />
                </td>
                <td className="p-3 align-top">
                  <UrgencyChip urgency={item.urgency} />
                </td>
                <td className="p-3 align-top text-sm text-slate-600">
                  {formatCaseDate(item.updatedAt ?? item.createdAt)}
                </td>
                <td className="p-3 align-top text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/cases/${item.id}`}
                      className="inline-flex items-center rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Open
                    </Link>
                    <Link
                      href={`/workflows?caseId=${item.id}`}
                      className="inline-flex items-center rounded bg-sky-600 px-2 py-1 text-xs font-medium text-white hover:bg-sky-700"
                    >
                      Workflow
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
      <p className="text-slate-600">
        Page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="rounded border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="rounded border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </nav>
  );
}

export function CasesListClient({ cases }: CasesListClientProps) {
  const [filters, setFilters] = useState(defaultCaseListFilters);
  const [includeArchived, setIncludeArchived] = useState(false);

  const visibleCases = useMemo(
    () => (includeArchived ? cases : cases.filter((item) => !item.archived)),
    [cases, includeArchived],
  );

  const viewModel = useMemo(() => buildCaseListViewModel(visibleCases, filters), [visibleCases, filters]);

  return (
    <div className="space-y-4">
      <Filters 
        filters={filters} 
        onChange={setFilters} 
        includeArchived={includeArchived} 
        onIncludeArchivedChange={setIncludeArchived} 
      />

      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600">
          Showing <span className="font-medium text-slate-900">{viewModel.pageItems.length}</span> of{' '}
          <span className="font-medium text-slate-900">{viewModel.totalItems}</span> cases
        </span>
      </div>

      {viewModel.isEmpty ? (
        <EmptyState hasActiveFilters={viewModel.hasActiveFilters} />
      ) : (
        <CasesTable items={viewModel.pageItems} />
      )}

      <Pagination
        currentPage={viewModel.currentPage}
        totalPages={viewModel.totalPages}
        onPageChange={(page) => setFilters({ ...filters, page })}
      />
    </div>
  );
}

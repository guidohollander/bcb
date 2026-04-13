// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import {
  buildCaseListViewModel,
  defaultCaseListFilters,
  formatCaseDate,
  formatEnumLabel,
  type CaseListItem,
} from './cases-list-view-model';

const items: CaseListItem[] = [
  {
    id: 'case-1',
    createdAt: '2026-04-11T10:00:00.000Z',
    status: 'OPEN',
    urgency: 'PRIORITY',
    scenario: 'ABNORMAL_SCREENING',
    externalData: {
      patientId: 'PAT-001',
      mrn: 'MRN-001',
      encounterId: 'ENC-001',
      orderingProvider: 'Dr. Alpha',
    },
  },
  {
    id: 'case-2',
    createdAt: '2026-04-11T11:00:00.000Z',
    status: 'IN_PROGRESS',
    urgency: 'STAT',
    scenario: 'MAJOR_HEMORRHAGE',
    externalData: {
      patientId: 'PAT-002',
      mrn: 'MRN-002',
      encounterId: 'ENC-002',
      orderingProvider: 'Dr. Bravo',
    },
  },
  {
    id: 'case-3',
    createdAt: '2026-04-11T12:00:00.000Z',
    status: 'ESCALATED',
    urgency: 'ROUTINE',
    scenario: 'SUSPECTED_DIC',
    externalData: {
      patientId: 'PAT-003',
      mrn: 'MRN-003',
      encounterId: 'ENC-003',
      orderingProvider: 'Dr. Charlie',
    },
  },
];

describe('buildCaseListViewModel', () => {
  it('returns all cases by default', () => {
    const viewModel = buildCaseListViewModel(items, defaultCaseListFilters);

    expect(viewModel.totalItems).toBe(3);
    expect(viewModel.pageItems).toHaveLength(3);
    expect(viewModel.isEmpty).toBe(false);
  });

  it('filters by free-text query across identifiers and provider', () => {
    const viewModel = buildCaseListViewModel(items, {
      ...defaultCaseListFilters,
      query: 'bravo',
    });

    expect(viewModel.totalItems).toBe(1);
    expect(viewModel.pageItems[0]?.id).toBe('case-2');
  });

  it('filters by status, urgency, and scenario together', () => {
    const viewModel = buildCaseListViewModel(items, {
      ...defaultCaseListFilters,
      status: 'IN_PROGRESS',
      urgency: 'STAT',
      scenario: 'MAJOR_HEMORRHAGE',
    });

    expect(viewModel.totalItems).toBe(1);
    expect(viewModel.pageItems[0]?.id).toBe('case-2');
  });

  it('calculates pagination safely', () => {
    const viewModel = buildCaseListViewModel(items, {
      ...defaultCaseListFilters,
      page: 2,
      pageSize: 2,
    });

    expect(viewModel.totalPages).toBe(2);
    expect(viewModel.currentPage).toBe(2);
    expect(viewModel.pageItems).toHaveLength(1);
    expect(viewModel.pageItems[0]?.id).toBe('case-3');
  });
});

describe('format helpers', () => {
  it('formats enum labels for UI display', () => {
    expect(formatEnumLabel('MAJOR_HEMORRHAGE')).toBe('Major Hemorrhage');
  });

  it('formats case dates and handles invalid values', () => {
    expect(formatCaseDate('2026-04-11T10:00:00.000Z')).toContain('2026');
    expect(formatCaseDate('bad-date')).toBe('Unknown');
    expect(formatCaseDate()).toBe('Unknown');
  });
});

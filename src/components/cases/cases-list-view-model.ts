// CHG-0061: Traceability header added during drift remediation
import { isNonEmptyString } from '@/lib/utils/isNonEmptyString';

export const caseStatusOptions = ['OPEN', 'IN_PROGRESS', 'ESCALATED', 'CLOSED'] as const;
export const caseUrgencyOptions = ['ROUTINE', 'PRIORITY', 'STAT'] as const;
export const caseScenarioOptions = [
  'ABNORMAL_SCREENING',
  'ANTICOAGULANT_QUESTION',
  'MAJOR_HEMORRHAGE',
  'SUSPECTED_DIC',
] as const;

export type CaseStatusOption = (typeof caseStatusOptions)[number];
export type CaseUrgencyOption = (typeof caseUrgencyOptions)[number];
export type CaseScenarioOption = (typeof caseScenarioOptions)[number];

export type CaseListItem = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  status: CaseStatusOption;
  urgency: CaseUrgencyOption;
  scenario: CaseScenarioOption;
  archived?: boolean;
  externalData: {
    patientId: string;
    mrn: string;
    encounterId?: string | null;
    orderingProvider?: string | null;
  };
};

export type CaseListFilters = {
  query: string;
  status: 'ALL' | CaseStatusOption;
  urgency: 'ALL' | CaseUrgencyOption;
  scenario: 'ALL' | CaseScenarioOption;
  page: number;
  pageSize: number;
};

export type CaseListViewModel = {
  filteredItems: CaseListItem[];
  pageItems: CaseListItem[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  hasActiveFilters: boolean;
  isEmpty: boolean;
};

const normalize = (value: string) => value.trim().toLowerCase();

const matchesQuery = (item: CaseListItem, query: string) => {
  if (!isNonEmptyString(query)) {
    return true;
  }

  const normalizedQuery = normalize(query);
  const candidates = [
    item.id,
    item.status,
    item.urgency,
    item.scenario,
    item.externalData.patientId,
    item.externalData.mrn,
    item.externalData.encounterId ?? '',
    item.externalData.orderingProvider ?? '',
  ];

  return candidates.some((candidate) => normalize(candidate).includes(normalizedQuery));
};

export const defaultCaseListFilters: CaseListFilters = {
  query: '',
  status: 'ALL',
  urgency: 'ALL',
  scenario: 'ALL',
  page: 1,
  pageSize: 10,
};

export function buildCaseListViewModel(
  items: CaseListItem[],
  filters: CaseListFilters = defaultCaseListFilters,
): CaseListViewModel {
  const filteredItems = items.filter((item) => {
    if (filters.status !== 'ALL' && item.status !== filters.status) {
      return false;
    }

    if (filters.urgency !== 'ALL' && item.urgency !== filters.urgency) {
      return false;
    }

    if (filters.scenario !== 'ALL' && item.scenario !== filters.scenario) {
      return false;
    }

    return matchesQuery(item, filters.query);
  });

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / filters.pageSize));
  const currentPage = Math.min(Math.max(filters.page, 1), totalPages);
  const startIndex = (currentPage - 1) * filters.pageSize;
  const pageItems = filteredItems.slice(startIndex, startIndex + filters.pageSize);
  const hasActiveFilters =
    isNonEmptyString(filters.query) || filters.status !== 'ALL' || filters.urgency !== 'ALL' || filters.scenario !== 'ALL';

  return {
    filteredItems,
    pageItems,
    totalItems,
    totalPages,
    currentPage,
    hasActiveFilters,
    isEmpty: totalItems === 0,
  };
}

export function formatEnumLabel(value?: string | null) {
  if (!value) {
    return 'Unknown';
  }
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatCaseDate(value?: string | Date) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return 'Unknown';
    }

    return new Intl.DateTimeFormat('en', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(value);
  }

  if (!isNonEmptyString(value)) {
    return 'Unknown';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getCaseDisplayName(caseLike: {
  externalData?: {
    patientId?: string | null;
    mrn?: string | null;
    encounterId?: string | null;
  };
}) {
  const patientId = caseLike.externalData?.patientId?.trim();
  if (patientId) {
    return patientId;
  }

  const encounterId = caseLike.externalData?.encounterId?.trim();
  if (encounterId) {
    return `Encounter ${encounterId}`;
  }

  const mrn = caseLike.externalData?.mrn?.trim();
  if (mrn) {
    return `MRN ${mrn}`;
  }

  return 'Case';
}

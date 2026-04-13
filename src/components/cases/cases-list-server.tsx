// CHG-0061: Traceability header added during drift remediation
import { ErrorState } from '@/components/ui/status-states';
import { CasesListClient } from './cases-list-client';
import type { CaseListItem } from './cases-list-view-model';

interface CasesListServerProps {
  statusFilter?: string;
  urgencyFilter?: string;
}

async function fetchCases(): Promise<{ data?: CaseListItem[]; error?: string }> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:3000';

  try {
    const response = await fetch(`${baseUrl}/api/cases`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return { error: `Cases request failed with status ${response.status}` };
    }

    const payload = (await response.json()) as { data?: CaseListItem[] };
    return { data: payload.data ?? [] };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { error: `Cases request failed: ${message}` };
  }
}

export async function CasesListServer({ statusFilter, urgencyFilter }: CasesListServerProps) {
  const result = await fetchCases();

  if (result.error) {
    return <ErrorState title="Cases unavailable" message={result.error} />;
  }

  // Apply filters if provided
  let filteredCases = result.data ?? [];
  
  if (statusFilter) {
    filteredCases = filteredCases.filter(c => c.status === statusFilter);
  }
  
  if (urgencyFilter) {
    filteredCases = filteredCases.filter(c => c.urgency === urgencyFilter);
  }

  return <CasesListClient cases={filteredCases} />;
}

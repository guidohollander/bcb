// CHG-0073: Persist active case across workflow navigation
// Workflows Page - Operational awareness with stage map
import { ClinicalWorkflows } from './clinical-workflows';
import { PageGuide } from './page-client';
import { cookies } from 'next/headers';
import { caseSchema } from '@/domains/cases';
import type { Case } from '@/domains/cases';
import { activeCaseCookieKey } from '@/lib/active-case';

type WorkflowSearchParams = Promise<Record<string, string | string[] | undefined>>;

interface WorkflowPageProps {
  searchParams?: WorkflowSearchParams;
}

async function fetchCases(): Promise<{ id: string; patientId: string; status: string; scenario: string; urgency: string }[]> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:3000';
  try {
    const response = await fetch(`${baseUrl}/api/cases`, { cache: 'no-store' });
    if (!response.ok) return [];
    const payload = await response.json() as { data?: { id: string; externalData: { patientId: string }; status: string; scenario: string; urgency: string }[] };
    return (payload.data ?? []).map(c => ({
      id: c.id,
      patientId: c.externalData.patientId,
      status: c.status,
      scenario: c.scenario,
      urgency: c.urgency,
    }));
  } catch {
    return [];
  }
}

async function fetchCaseDetail(id: string): Promise<Case | undefined> {
  if (!id) return undefined;
  try {
    // Use relative URL for server-side fetch
    const response = await fetch(`http://127.0.0.1:3000/api/cases/${id}`, { cache: 'no-store' });
    if (!response.ok) {
      console.error(`fetchCaseDetail: API error ${response.status} for case ${id}`);
      return undefined;
    }
    const payload = await response.json() as { data?: unknown };
    if (!payload.data) {
      console.error(`fetchCaseDetail: No data returned for case ${id}`);
      return undefined;
    }
    try {
      const parsed = caseSchema.parse(payload.data);
      console.log(`fetchCaseDetail: Successfully parsed case ${id}`);
      return parsed;
    } catch (parseError) {
      console.error(`fetchCaseDetail: Parse error for case ${id}`, parseError);
      return undefined;
    }
  } catch (error) {
    console.error(`fetchCaseDetail: Network error for case ${id}`, error);
    return undefined;
  }
}

export default async function WorkflowsPage({ searchParams }: WorkflowPageProps) {
  const cases = await fetchCases();
  const resolved = searchParams ? await searchParams : {};
  const cookieStore = await cookies();
  const persistedCaseId = cookieStore.get(activeCaseCookieKey)?.value ?? '';
  const selectedCaseId = typeof resolved.caseId === 'string' ? resolved.caseId : persistedCaseId;
  
  let selectedCase: Case | undefined;
  let fetchError: string | undefined;
  
  if (selectedCaseId) {
    try {
      selectedCase = await fetchCaseDetail(selectedCaseId);
    } catch (e) {
      fetchError = e instanceof Error ? e.message : 'Unknown error';
      console.error(`WorkflowsPage: Error fetching case: ${fetchError}`);
    }
  }

  return (
    <>
      <PageGuide />
      {fetchError && (
        <div className="bg-red-100 p-2 text-red-800 text-xs">
          Error loading case: {fetchError}
        </div>
      )}
      <ClinicalWorkflows cases={cases} selectedCase={selectedCase} />
    </>
  );
}

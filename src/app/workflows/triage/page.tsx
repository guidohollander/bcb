// CHG-0073: Persist active case across workflow navigation
// Specimen Integrity Triage Workflow Page
import { SpecimenTriageForm } from '@/components/workflows/specimen-triage-form';
import { cookies } from 'next/headers';
import { activeCaseCookieKey } from '@/lib/active-case';
import { PageGuide } from './page-client';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TriagePage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const cookieStore = await cookies();
  const initialCaseId =
    typeof caseIdParam === 'string' ? caseIdParam : cookieStore.get(activeCaseCookieKey)?.value ?? '';

  return (
    <>
      <PageGuide />
      <SpecimenTriageForm initialCaseId={initialCaseId} />
    </>
  );
}

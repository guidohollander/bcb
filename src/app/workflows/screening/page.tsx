// CHG-0073: Persist active case across workflow navigation
// Screening Interpretation Workflow Page
import { ScreeningForm } from '@/components/workflows/screening-form';
import { cookies } from 'next/headers';
import { activeCaseCookieKey } from '@/lib/active-case';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ScreeningPage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const cookieStore = await cookies();
  const initialCaseId =
    typeof caseIdParam === 'string' ? caseIdParam : cookieStore.get(activeCaseCookieKey)?.value ?? '';

  return <ScreeningForm initialCaseId={initialCaseId} />;
}

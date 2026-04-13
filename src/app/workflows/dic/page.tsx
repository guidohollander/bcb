// CHG-0073: Persist active case across workflow navigation
// DIC Scoring Workflow Page
import { DicForm } from '@/components/workflows/dic-form';
import { cookies } from 'next/headers';
import { activeCaseCookieKey } from '@/lib/active-case';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DICPage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const cookieStore = await cookies();
  const initialCaseId =
    typeof caseIdParam === 'string' ? caseIdParam : cookieStore.get(activeCaseCookieKey)?.value ?? '';

  return <DicForm initialCaseId={initialCaseId} />;
}

// CHG-0073: Persist active case across workflow navigation
// Anticoagulant Interference Workflow Page
import { AnticoagulantForm } from '@/components/workflows/anticoagulant-form';
import { cookies } from 'next/headers';
import { activeCaseCookieKey } from '@/lib/active-case';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AnticoagulantPage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const cookieStore = await cookies();
  const initialCaseId =
    typeof caseIdParam === 'string' ? caseIdParam : cookieStore.get(activeCaseCookieKey)?.value ?? '';

  return <AnticoagulantForm initialCaseId={initialCaseId} />;
}

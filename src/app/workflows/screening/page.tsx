// Screening Interpretation Workflow Page
import { ScreeningForm } from '@/components/workflows/screening-form';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ScreeningPage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const initialCaseId = typeof caseIdParam === 'string' ? caseIdParam : '';

  return <ScreeningForm initialCaseId={initialCaseId} />;
}

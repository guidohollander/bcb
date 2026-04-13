// DIC Scoring Workflow Page
import { DicForm } from '@/components/workflows/dic-form';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DICPage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const initialCaseId = typeof caseIdParam === 'string' ? caseIdParam : '';

  return <DicForm initialCaseId={initialCaseId} />;
}

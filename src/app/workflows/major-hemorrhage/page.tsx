// Major Hemorrhage Support Workflow Page
import { MajorHemorrhageForm } from '@/components/workflows/major-hemorrhage-form';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function MajorHemorrhagePage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const initialCaseId = typeof caseIdParam === 'string' ? caseIdParam : '';

  return <MajorHemorrhageForm initialCaseId={initialCaseId} />;
}

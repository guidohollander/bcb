// Anticoagulant Interference Workflow Page
import { AnticoagulantForm } from '@/components/workflows/anticoagulant-form';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AnticoagulantPage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const initialCaseId = typeof caseIdParam === 'string' ? caseIdParam : '';

  return <AnticoagulantForm initialCaseId={initialCaseId} />;
}

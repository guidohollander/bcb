// Specimen Integrity Triage Workflow Page
import { SpecimenTriageForm } from '@/components/workflows/specimen-triage-form';
import { PageGuide } from './page-client';

type WorkflowPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TriagePage({ searchParams }: WorkflowPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const caseIdParam = resolved.caseId;
  const initialCaseId = typeof caseIdParam === 'string' ? caseIdParam : '';

  return (
    <>
      <PageGuide />
      <SpecimenTriageForm initialCaseId={initialCaseId} />
    </>
  );
}

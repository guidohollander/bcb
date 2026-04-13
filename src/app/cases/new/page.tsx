// CHG-0061: Traceability header added during drift remediation
import { Suspense } from 'react';
import { NewCaseWizard } from '@/components/cases/new-case-wizard';

export default function NewCasePage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center py-8">
        <div className="text-slate-500">Loading new case form...</div>
      </div>
    }>
      <NewCaseWizard />
    </Suspense>
  );
}

// Cases Page - Main queue and triage page
// Dense, operational layout with key flags

import { Suspense } from 'react';
import { CasesListServer } from '@/components/cases/cases-list-server';
import { PageHeader } from '@/components/design-system/page-header';
import { PageGuide } from './page-client';
import Link from 'next/link';

interface CasesPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function CasesPageContent({ statusFilter, urgencyFilter }: { 
  statusFilter?: string; 
  urgencyFilter?: string; 
}) {
  // Build filter description for subtitle
  const filters = [];
  if (statusFilter) filters.push(`Status: ${statusFilter}`);
  if (urgencyFilter) filters.push(`Urgency: ${urgencyFilter}`);
  const filterText = filters.length > 0 ? ` (${filters.join(', ')})` : '';
  
  return (
    <div className="space-y-4">
      <PageGuide />
      <PageHeader
        breadcrumbs={[{ label: 'Cases', href: '/cases' }]}
        title="Case Queue"
        subtitle={`Review and triage coagulation cases${filterText}`}
        actions={
          <Link 
            href="/cases/new" 
            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            New Case
          </Link>
        }
      />
      <CasesListServer statusFilter={statusFilter} urgencyFilter={urgencyFilter} />
    </div>
  );
}

export default async function CasesPage({ searchParams }: CasesPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const statusFilter = typeof resolved.status === 'string' ? resolved.status : undefined;
  const urgencyFilter = typeof resolved.urgency === 'string' ? resolved.urgency : undefined;
  
  return (
    <Suspense fallback={
      <div className="space-y-4">
        <PageGuide />
        <PageHeader
          breadcrumbs={[{ label: 'Cases', href: '/cases' }]}
          title="Case Queue"
          subtitle="Loading cases..."
        />
        <div className="flex justify-center py-8">
          <div className="text-slate-500">Loading cases...</div>
        </div>
      </div>
    }>
      <CasesPageContent statusFilter={statusFilter} urgencyFilter={urgencyFilter} />
    </Suspense>
  );
}

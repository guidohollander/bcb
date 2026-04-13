// Clinical Dashboard - Shift Command Center
// Operational, dense layout with high signal density

import { ClinicalDashboard } from '@/components/dashboard/clinical-dashboard';
import { CaseListItem } from '@/components/cases/cases-list-view-model';
import { PageGuide } from './page-client';

async function fetchCases(): Promise<CaseListItem[]> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:3000';
  try {
    const response = await fetch(`${baseUrl}/api/cases`, { cache: 'no-store' });
    if (!response.ok) return [];
    const payload = await response.json();
    return payload.data ?? [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const cases = await fetchCases();
  
  return (
    <>
      <PageGuide />
      <ClinicalDashboard cases={cases} />
    </>
  );
}

// Case Detail Page - Interpretation Dossier
import { notFound } from 'next/navigation';
import { ClinicalCaseDetail } from '@/components/cases/clinical-case-detail';
import { caseSchema } from '@/domains/cases';

function normalizeNulls(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeNulls(item));
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(([key, entry]) => {
      if (entry === null) return [key, undefined];
      return [key, normalizeNulls(entry)];
    });
    return Object.fromEntries(entries);
  }
  return value;
}

type CaseDetailPageParams = {
  params: Promise<{ id: string }>;
};

async function fetchCase(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://127.0.0.1:3000';
  const response = await fetch(`${baseUrl}/api/cases/${id}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Case request failed with status ${response.status}`);
  const payload = (await response.json()) as { data?: unknown };
  if (!payload.data) return null;
  return caseSchema.parse(normalizeNulls(payload.data));
}

export default async function CaseDetailPage({ params }: CaseDetailPageParams) {
  const { id } = await params;
  const record = await fetchCase(id);
  if (!record) notFound();
  return <ClinicalCaseDetail caseData={record} />;
}

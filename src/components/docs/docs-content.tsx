// Docs Page - Light reference style
import Link from 'next/link';
import { PageHeader } from '@/components/design-system/page-header';
import { GovernanceDocs } from './governance-docs';

type DocEntry = {
  slug: string;
  title: string;
  summary: string;
  content: string[];
  relatedLinks: Array<{ href: string; label: string }>;
};

export const docEntries: DocEntry[] = [
  {
    slug: 'specimen-integrity',
    title: 'Specimen Integrity Triage',
    summary: 'Guidance for citrate tube validation, fill ratio review, and pre-analytical rejection decisions.',
    content: [
      'Use citrate tube verification, fill percentage, and clot detection as the first safety gate before further interpretation.',
      'Line draws, transport delay, hemolysis, and high hematocrit should trigger hold/review steps or recollection decisions depending on severity.',
    ],
    relatedLinks: [
      { href: '/workflows/triage', label: 'Open Specimen Integrity workflow' },
      { href: '/cases/new', label: 'Start a new case' },
    ],
  },
  {
    slug: 'screening-interpretation',
    title: 'Screening Interpretation',
    summary: 'Pattern-based PT/aPTT interpretation with TT, anti-Xa, and mixing study prompts.',
    content: [
      'Classify isolated PT, isolated aPTT, and combined prolongation before choosing downstream prompts.',
      'Always check anticoagulant context before excluding inhibitor or mixing-study pathways.',
    ],
    relatedLinks: [{ href: '/workflows/screening', label: 'Open Screening workflow' }],
  },
  {
    slug: 'anticoagulant-interference',
    title: 'Anticoagulant Interference',
    summary: 'Decision support for DOAC, UFH, LMWH, and warfarin-related assay interference.',
    content: [
      'Use drug and timing history to determine whether targeted assays are blocked, acceptable, or require neutralization.',
      'Store standardized comments when documenting blocked pathways or mitigation steps.',
    ],
    relatedLinks: [{ href: '/workflows/anticoagulant', label: 'Open Anticoagulant workflow' }],
  },
  {
    slug: 'dic-scoring',
    title: 'DIC Scoring',
    summary: 'Eligibility-gated DIC scoring with component review and interpretation.',
    content: [
      'Confirm risk context first, then capture platelet count, PT prolongation, fibrin markers, and fibrinogen.',
      'Scores should be interpreted with trends and clinical status rather than as isolated numbers.',
    ],
    relatedLinks: [{ href: '/workflows/dic', label: 'Open DIC workflow' }],
  },
  {
    slug: 'major-hemorrhage',
    title: 'Major Hemorrhage Support',
    summary: 'Rapid-mode support with repeat lab cadence and structured escalation logging.',
    content: [
      'Display threshold breaches clearly and maintain a visible cadence timer for repeat laboratory assessment.',
      'Document who was called, when, and what was communicated to support governance and turnaround review.',
    ],
    relatedLinks: [{ href: '/workflows/major-hemorrhage', label: 'Open Major Hemorrhage workflow' }],
  },
];

function DocsNavPanel() {
  return (
    <nav aria-label="Documentation topics" className="space-y-1">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Topics</p>
      {docEntries.map((entry) => (
        <a
          key={entry.slug}
          href={`#${entry.slug}`}
          className="block rounded px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          {entry.title}
        </a>
      ))}
    </nav>
  );
}

function DocsSupportRail() {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Related Workflow</p>
        <Link href="/workflows" className="text-sm text-sky-700 hover:underline">
          View all workflows →
        </Link>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Protocol Version</p>
        <p className="text-sm text-slate-600">v2.1 (2024-03-15)</p>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Last Updated</p>
        <p className="text-sm text-slate-600">{new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
}

function DocArticle({ entry }: { entry: DocEntry }) {
  return (
    <article id={entry.slug} className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-slate-900">{entry.title}</h2>
      <p className="mt-1 text-sm text-slate-500">{entry.summary}</p>
      
      <div className="mt-3 space-y-2 text-sm text-slate-700">
        <p className="font-medium text-slate-900">When to use:</p>
        <ul className="list-disc pl-4">
          {entry.content.map((paragraph, i) => (
            <li key={i}>{paragraph}</li>
          ))}
        </ul>
      </div>
      
      <div className="mt-3 flex flex-wrap gap-2">
        {entry.relatedLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </article>
  );
}

export function DocsContent() {
  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={[{ label: 'Docs', href: '/docs' }]}
        title="Bench Reference"
        subtitle="Quick clinical guidance for coagulation workflows"
      />

      <div className="grid gap-4 lg:grid-cols-[200px_minmax(0,1fr)_200px]">
        {/* Left Nav Panel */}
        <aside className="hidden lg:block">
          <div className="sticky top-4 rounded-lg border border-slate-200 bg-white p-3">
            <DocsNavPanel />
          </div>
        </aside>

        {/* Center Content Panel */}
        <div className="space-y-3">
          {docEntries.map((entry) => (
            <DocArticle key={entry.slug} entry={entry} />
          ))}
          <GovernanceDocs />
        </div>

        {/* Right Support Rail */}
        <aside className="hidden lg:block">
          <div className="sticky top-4 rounded-lg border border-slate-200 bg-white p-3">
            <DocsSupportRail />
          </div>
        </aside>
      </div>
    </div>
  );
}

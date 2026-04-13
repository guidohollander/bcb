'use client';

// CHG-0072: In-app hover notification when a new case is created (manual or automatic)
//
// Detection strategy:
//   1. On first poll, record the most recent case `knownMaxId` and `knownMaxDate`.
//   2. On every subsequent poll, detect any case with a created-MS greater
//      than `knownMaxDate` that we have not yet displayed.
//   3. A server-sent "latest case id" marker via /api/cases/latest could
//      replace polling, but polling every 5 s is sufficient for the current
//      architecture.

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

const POLL_MS = 5_000;
const TOAST_EXPIRY_MS = 8_000;
const MAX_VISIBLE_TOASTS = 4;

interface CaseRecord {
  id: string;
  scenario: string;
  urgency: string;
  externalData: { patientId: string };
}

type NotificationToast = {
  id: string;
  caseId: string;
  patientId: string;
  scenarioLabel: string;
  urgency: string;
  urgencyLabel: string;
};

const SCENARIO_LABELS: Record<string, string> = {
  ABNORMAL_SCREENING: 'Abnormal Screening',
  ANTICOAGULANT_QUESTION: 'Anticoagulant',
  SUSPECTED_DIC: 'Suspected DIC',
  MAJOR_HEMORRHAGE: 'Major Haemorrhage',
};

const URGENCY_META: Record<string, { emoji: string; badgeBg: string; badgeText: string; pulseBg: string; cardBorder: string; cardBg: string; cardText: string }> = {
  STAT: {
    emoji: '🚨',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-700',
    pulseBg: 'bg-rose-500',
    cardBorder: 'border-l-rose-400',
    cardBg: 'bg-rose-50/90',
    cardText: 'text-rose-900',
  },
  PRIORITY: {
    emoji: '⚡',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-700',
    pulseBg: 'bg-amber-500',
    cardBorder: 'border-l-amber-400',
    cardBg: 'bg-amber-50/90',
    cardText: 'text-amber-900',
  },
  ROUTINE: {
    emoji: '📋',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-700',
    pulseBg: 'bg-sky-500',
    cardBorder: 'border-l-sky-400',
    cardBg: 'bg-white',
    cardText: 'text-slate-800',
  },
};

async function fetchCasesJson(): Promise<CaseRecord[]> {
  try {
    const res = await fetch('/api/cases', { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data ?? []) as CaseRecord[];
  } catch {
    return [];
  }
}

function caseCreatedMs(record: CaseRecord): number {
  // Cases created via the simulator have `createdAt` from the server.
  // We look for the most recently created case by sorting on `id` (ObjectId
  // embeds a timestamp), falling back to the `createdAt` field if available.
  try {
    const hex = record.id;
    // Mongo ObjectId first 8 hex chars are a unix timestamp in seconds
    if (/^[0-9a-f]{24}$/i.test(hex)) {
      return parseInt(hex.slice(0, 8), 16) * 1000;
    }
  } catch {
    // fall through
  }
  return 0;
}

export function CaseArrivalNotifier() {
  const initializedRef = useRef(false);
  const knownMaxMs = useRef(0);
  const shownCaseIds = useRef(new Set<string>());
  const [toasts, setToasts] = useState<NotificationToast[]>([]);

  const dismiss = useCallback((caseId: string) => {
    setToasts((prev) => prev.filter((t) => t.caseId !== caseId));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  const poll = useCallback(async () => {
    const records = await fetchCasesJson();
    if (records.length === 0) return;

    // Sort by created-MS descending
    records.sort((a, b) => caseCreatedMs(b) - caseCreatedMs(a));
    const newestMs = Math.max(...records.map(caseCreatedMs));

    // First poll — just establish baseline, no toasts
    if (!initializedRef.current) {
      initializedRef.current = true;
      knownMaxMs.current = newestMs;
      return;
    }

    // Already saw all cases
    if (newestMs <= knownMaxMs.current) return;

    const newToasts: NotificationToast[] = [];
    for (const record of records) {
      const ms = caseCreatedMs(record);
      if (ms <= knownMaxMs.current) break; // older than threshold, no new cases remain
      if (shownCaseIds.current.has(record.id)) continue;

      shownCaseIds.current.add(record.id);
      const scenarioLabel = SCENARIO_LABELS[record.scenario] ?? record.scenario.replace(/_/g, ' ');
      const urgencyLabel = record.urgency.charAt(0) + record.urgency.slice(1).toLowerCase();

      newToasts.push({
        id: record.id,
        caseId: record.id,
        patientId: record.externalData?.patientId ?? '',
        scenarioLabel,
        urgency: record.urgency,
        urgencyLabel,
      });
    }

    knownMaxMs.current = Math.max(knownMaxMs.current, newestMs);

    if (newToasts.length > 0) {
      setToasts((prev) => [...newToasts, ...prev].slice(0, MAX_VISIBLE_TOASTS));

      // Auto-dismiss each after timeout
      for (const t of newToasts) {
        setTimeout(() => dismiss(t.caseId), TOAST_EXPIRY_MS);
      }
    }
  }, [dismiss]);

  // Start polling
  useEffect(() => {
    const id = setInterval(poll, POLL_MS);
    void poll();
    return () => clearInterval(id);
  }, [poll]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-0 right-0 z-50 flex w-full max-w-sm flex-col gap-2 p-4 pb-6"
    >
      {/* Stack header */}
      {toasts.length > 1 && (
        <div className="pointer-events-auto flex items-center justify-between pr-1">
          <span className="text-[11px] font-medium text-slate-400">
            {toasts.length} new case{toasts.length > 1 ? 's' : ''}
          </span>
          <button
            onClick={dismissAll}
            className="rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-400 transition hover:bg-slate-700 hover:text-slate-200"
          >
            Dismiss all
          </button>
        </div>
      )}

      {toasts.map((toast) => {
        const meta = URGENCY_META[toast.urgency] ?? URGENCY_META.ROUTINE;

        return (
          <section
            key={toast.caseId}
            className={`pointer-events-auto relative overflow-hidden rounded-lg border-l-4 ${meta.cardBorder} ${meta.cardBg} shadow-2xl backdrop-blur`}
            role="status"
          >
            <div className="flex min-h-[60px] items-start gap-3 px-4 py-3">
              {/* Pulse indicator */}
              <div className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${meta.pulseBg}`}
                  />
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${meta.pulseBg}`} />
                </span>
                <span className="text-sm">{meta.emoji}</span>
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold leading-tight ${meta.cardText}`}>
                  {toast.patientId ? `${toast.patientId}` : 'New case'}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className={`text-[11px] font-medium text-slate-500`}>
                    {toast.scenarioLabel}
                  </span>
                  <span className={`inline-flex items-center rounded-sm px-1 py-px text-[9px] font-bold uppercase tracking-wide ${meta.badgeBg} ${meta.badgeText}`}>
                    {toast.urgencyLabel}
                  </span>
                </div>
                <Link
                  href={`/cases/${toast.caseId}`}
                  className="mt-1 inline-flex items-center text-[11px] font-semibold text-sky-600 transition hover:text-sky-700 hover:underline"
                  onClick={() => dismiss(toast.caseId)}
                >
                  Review case
                  <svg className="ml-1 h-3 w-3" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2}>
                    <path d="M4 2l4 4-4 4" />
                  </svg>
                </Link>
              </div>

              {/* Dismiss button */}
              <button
                onClick={() => dismiss(toast.caseId)}
                className="mt-0.5 rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}

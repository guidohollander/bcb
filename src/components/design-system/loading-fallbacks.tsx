// Loading Fallback Components for Suspense boundaries
// Provides consistent loading states for different content types

'use client';

import {
  CardSkeleton,
  TableSkeleton,
  FormSkeleton,
  ChartSkeleton,
  DetailPaneSkeleton,
  ListSkeleton,
  PageSkeleton,
  StatsSkeleton,
  Skeleton,
} from './skeleton';

/**
 * AsyncContent Wrapper
 * Wraps async content with consistent loading and error states
 */
interface AsyncContentProps {
  children: React.ReactNode;
  loading?: boolean;
  error?: Error | null;
  fallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
  onRetry?: () => void;
}

export function AsyncContent({
  children,
  loading = false,
  error = null,
  fallback,
  errorFallback,
  onRetry,
}: AsyncContentProps) {
  if (loading) {
    return fallback || <DefaultLoading />;
  }

  if (error) {
    return (
      errorFallback || (
        <ErrorState error={error} onRetry={onRetry} />
      )
    );
  }

  return <>{children}</>;
}

function DefaultLoading() {
  return (
    <div className="flex h-32 items-center justify-center">
      <Skeleton className="h-8 w-32" />
    </div>
  );
}

function ErrorState({
  error,
  onRetry,
}: {
  error: Error;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-32 flex-col items-center justify-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
      <p className="text-sm text-red-800">Failed to load content</p>
      <p className="text-xs text-red-600">{error.message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-md bg-red-100 px-3 py-1 text-xs font-medium text-red-800 hover:bg-red-200"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

/**
 * Dashboard Loading Fallback
 */
export function DashboardFallback() {
  return (
    <div className="space-y-6">
      <StatsSkeleton cards={4} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <CardSkeleton rows={4} />
          <ChartSkeleton />
        </div>
        <div className="space-y-6">
          <CardSkeleton rows={3} />
          <CardSkeleton rows={5} />
        </div>
      </div>
    </div>
  );
}

/**
 * Cases List Loading Fallback
 */
export function CasesListFallback() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <div className="flex gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24 flex-1" />
          </div>
        </div>
        <ListSkeleton items={8} />
      </div>
    </div>
  );
}

/**
 * Case Detail Loading Fallback
 */
export function CaseDetailFallback() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <CardSkeleton header rows={4} />
        <FormSkeleton fields={6} showButtons />
      </div>
      <div className="space-y-6">
        <DetailPaneSkeleton sections={3} />
      </div>
    </div>
  );
}

/**
 * Workflow Loading Fallback
 */
export function WorkflowFallback() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <CardSkeleton rows={5} footer />
    </div>
  );
}

/**
 * Reports Loading Fallback
 */
export function ReportsFallback() {
  return (
    <div className="space-y-6">
      <div className="mb-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="mt-1 h-3 w-64" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <CardSkeleton rows={4} />
        <CardSkeleton rows={4} />
      </div>
    </div>
  );
}

/**
 * Form Loading Fallback
 */
export function FormFallback({
  fields = 6,
  columns = 2,
}: {
  fields?: number;
  columns?: number;
}) {
  return <FormSkeleton fields={fields} columns={columns} showButtons />;
}

/**
 * Table Loading Fallback
 */
export function TableFallback({
  rows = 8,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return <TableSkeleton rows={rows} columns={columns} />;
}

/**
 * Chart Loading Fallback
 */
export function ChartFallback() {
  return <ChartSkeleton />;
}

/**
 * Page Level Loading Fallback
 */
export function PageFallback({
  showHeader = true,
}: {
  showHeader?: boolean;
}) {
  return <PageSkeleton showHeader={showHeader} />;
}

/**
 * Dialog Loading Fallback
 */
export function DialogFallback() {
  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>
      <Skeleton variant="text" lines={3} />
      <div className="flex justify-end gap-2 pt-4">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
}

/**
 * Empty State Component
 * Shows when content is loaded but empty
 */
interface EmptyStateProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-8 text-center">
      {icon && (
        <div className="mb-4 rounded-full bg-slate-100 p-3">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-medium text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// Export all loading fallbacks
export default {
  AsyncContent,
  DashboardFallback,
  CasesListFallback,
  CaseDetailFallback,
  WorkflowFallback,
  ReportsFallback,
  FormFallback,
  TableFallback,
  ChartFallback,
  PageFallback,
  DialogFallback,
  EmptyState,
};

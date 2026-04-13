// Workflows Page Loading State
import { WorkflowFallback } from '@/components/design-system/loading-fallbacks';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <WorkflowFallback />
    </div>
  );
}

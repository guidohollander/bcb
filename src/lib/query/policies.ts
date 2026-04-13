// CHG-0061: Traceability header added during drift remediation
export const queryPolicyGuide = {
  defaults: {
    staleTimeMs: 30_000,
    gcTimeMs: 300_000,
    refetchOnWindowFocus: false,
    retryCount: 1,
  },
  dashboard: {
    refetchIntervalMs: 60_000,
    invalidationTargets: ['reports', 'cases'],
  },
  reports: {
    refetchIntervalMs: 120_000,
    invalidationTargets: ['reports'],
  },
  mutations: {
    createCase: ['cases', 'reports'],
    updateCase: ['cases', 'reports'],
    runWorkflow: ['cases', 'reports'],
    appendAudit: ['cases', 'reports'],
  },
} as const;

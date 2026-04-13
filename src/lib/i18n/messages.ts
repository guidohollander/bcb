// CHG-0061: Traceability header added during drift remediation
export const messages = {
  en: {
    dashboard: 'Dashboard',
    cases: 'Cases',
    docs: 'Docs',
    workflows: 'Workflows',
  },
  nl: {
    dashboard: 'Dashboard',
    cases: 'Casussen',
    docs: 'Documentatie',
    workflows: 'Workflows',
  },
} as const;

export type Locale = keyof typeof messages;

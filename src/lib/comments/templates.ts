// CHG-0061: Traceability header added during drift remediation
export type CommentTemplate = {
  id: string;
  workflow: 'screening' | 'anticoagulant';
  label: string;
  template: string;
  requiredTokens: string[];
};

export const commentTemplates: CommentTemplate[] = [
  {
    id: 'screening-isolated-aptt',
    workflow: 'screening',
    label: 'Isolated aPTT prolonged',
    template:
      'Isolated aPTT prolongation detected. Anticoagulant context: {{anticoagulant}}. Immediate mixing: {{mixingImmediate}}. Incubated mixing: {{mixingIncubated}}.',
    requiredTokens: ['anticoagulant', 'mixingImmediate', 'mixingIncubated'],
  },
  {
    id: 'screening-both-prolonged',
    workflow: 'screening',
    label: 'Both PT and aPTT prolonged',
    template:
      'Combined PT and aPTT prolongation observed. Review fibrinogen {{fibrinogenStatus}} and platelet status {{plateletStatus}}.',
    requiredTokens: ['fibrinogenStatus', 'plateletStatus'],
  },
  {
    id: 'anticoagulant-doac-block',
    workflow: 'anticoagulant',
    label: 'DOAC block comment',
    template:
      'Active DOAC exposure blocks {{gate}} interpretation. Recommended action: {{recommendedAction}}.',
    requiredTokens: ['gate', 'recommendedAction'],
  },
  {
    id: 'anticoagulant-ufh-neutralized',
    workflow: 'anticoagulant',
    label: 'UFH neutralized comment',
    template:
      'UFH exposure was reviewed. Neutralized: {{neutralized}}. Proceed with {{proceedingNote}}.',
    requiredTokens: ['neutralized', 'proceedingNote'],
  },
];

export function getTemplatesForWorkflow(workflow: CommentTemplate['workflow']) {
  return commentTemplates.filter((template) => template.workflow === workflow);
}

export function renderCommentTemplate(template: CommentTemplate, tokens: Record<string, string>) {
  const missing = template.requiredTokens.filter((token) => !tokens[token] || tokens[token].trim().length === 0);

  if (missing.length > 0) {
    throw new Error(`Missing template tokens: ${missing.join(', ')}`);
  }

  return template.requiredTokens.reduce(
    (output, token) => output.replaceAll(`{{${token}}}`, tokens[token].trim()),
    template.template,
  );
}

// CHG-0061: Traceability header added during drift remediation
import { describe, expect, it } from 'vitest';
import { commentTemplates, getTemplatesForWorkflow, renderCommentTemplate } from './templates';

describe('comment templates', () => {
  it('filters templates by workflow', () => {
    const screeningTemplates = getTemplatesForWorkflow('screening');
    expect(screeningTemplates.every((template) => template.workflow === 'screening')).toBe(true);
  });

  it('renders a template using provided tokens', () => {
    const template = commentTemplates.find((item) => item.id === 'anticoagulant-doac-block');
    expect(template).toBeDefined();

    const rendered = renderCommentTemplate(template!, {
      gate: 'LA testing',
      recommendedAction: 'wait 48 hours',
    });

    expect(rendered).toContain('LA testing');
    expect(rendered).toContain('wait 48 hours');
  });

  it('throws when required tokens are missing', () => {
    const template = commentTemplates.find((item) => item.id === 'screening-isolated-aptt');
    expect(template).toBeDefined();

    expect(() =>
      renderCommentTemplate(template!, {
        anticoagulant: 'none',
        mixingImmediate: 'pending',
      }),
    ).toThrow(/Missing template tokens/);
  });
});

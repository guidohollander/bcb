// CHG-0073: Persistent active case context utilities

export const activeCaseStorageKey = 'coagulation-buddy:active-case-id';
export const activeCaseCookieKey = 'active-case-id';
export const activeCaseCookieMaxAgeSeconds = 60 * 60 * 24 * 30;
export const activeCaseRefreshEvent = 'coagulation-buddy:active-case-refresh';

export function normalizeCaseId(value: string | null | undefined) {
  return value?.trim() ?? '';
}

export function notifyActiveCaseRefresh(caseId: string) {
  if (typeof window === 'undefined') {
    return;
  }

  const normalizedCaseId = normalizeCaseId(caseId);
  if (!normalizedCaseId) {
    return;
  }

  window.dispatchEvent(new CustomEvent(activeCaseRefreshEvent, {
    detail: { caseId: normalizedCaseId },
  }));
}

// CHG-0073: Persistent active case context utilities

export const activeCaseStorageKey = 'coagulation-buddy:active-case-id';
export const activeCaseCookieKey = 'active-case-id';
export const activeCaseCookieMaxAgeSeconds = 60 * 60 * 24 * 30;

export function normalizeCaseId(value: string | null | undefined) {
  return value?.trim() ?? '';
}

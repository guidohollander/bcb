// CHG-0061: Traceability header added during drift remediation
import { AppError } from '@/lib/errors/app-error';

export const appRoles = ['technologist', 'chemist', 'admin'] as const;

export type AppRole = (typeof appRoles)[number];

export const defaultAppRole: AppRole = 'technologist';

const normalizeRole = (value: string | null | undefined): AppRole => {
  if (!value) {
    return defaultAppRole;
  }

  const lowered = value.toLowerCase();
  if (appRoles.includes(lowered as AppRole)) {
    return lowered as AppRole;
  }

  return defaultAppRole;
};

export function getRoleFromSource(value: string | null | undefined): AppRole {
  return normalizeRole(value);
}

export function getRoleFromCookieHeader(cookieHeader: string | null | undefined): AppRole | null {
  if (!cookieHeader) {
    return null;
  }

  const roleCookie = cookieHeader
    .split(';')
    .map((token) => token.trim())
    .find((token) => token.startsWith('app-role='));

  if (!roleCookie) {
    return null;
  }

  const [, value] = roleCookie.split('=', 2);
  return normalizeRole(value ?? null);
}

export function getRoleFromHeaders(headers: Headers): AppRole {
  const cookieRole = getRoleFromCookieHeader(headers.get('cookie'));
  if (cookieRole) {
    return cookieRole;
  }

  return normalizeRole(headers.get('x-app-role'));
}

export function getRoleFromSearchParams(searchParams: URLSearchParams): AppRole {
  return normalizeRole(searchParams.get('role'));
}

export function canAccessConfig(role: AppRole) {
  return role === 'admin';
}

export function canUseWorkflow(role: AppRole, workflow: 'triage' | 'screening' | 'anticoagulant' | 'dic' | 'major-hemorrhage') {
  if (role === 'admin' || role === 'chemist') {
    return true;
  }

  return workflow !== 'dic';
}

export function requireRole(
  currentRole: AppRole,
  predicate: (role: AppRole) => boolean,
  code = 'FORBIDDEN',
  message = 'You do not have permission to perform this action',
) {
  if (!predicate(currentRole)) {
    throw new AppError({
      code,
      message,
      statusCode: 403,
      details: { role: currentRole },
    });
  }
}

'use client';

// CHG-0061: Traceability header added during drift remediation

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { appRoles, defaultAppRole, type AppRole } from '@/lib/auth/roles';

type RoleContextValue = {
  role: AppRole;
  setRole: (role: AppRole) => void;
  isHydrated: boolean;
};

const roleStorageKey = 'coagulation-buddy:role';
const roleCookieKey = 'app-role';
const RoleContext = createContext<RoleContextValue | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<AppRole>(defaultAppRole);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const storedRole = window.localStorage.getItem(roleStorageKey);
    if (storedRole && appRoles.includes(storedRole as AppRole)) {
      setRoleState(storedRole as AppRole);
      document.cookie = `${roleCookieKey}=${storedRole}; path=/; max-age=31536000; samesite=lax`;
      setIsHydrated(true);
      return;
    }

    const url = new URL(window.location.href);
    const queryRole = url.searchParams.get('role');
    if (queryRole && appRoles.includes(queryRole as AppRole)) {
      setRoleState(queryRole as AppRole);
      window.localStorage.setItem(roleStorageKey, queryRole);
      document.cookie = `${roleCookieKey}=${queryRole}; path=/; max-age=31536000; samesite=lax`;
    }

    setIsHydrated(true);
  }, []);

  const value = useMemo<RoleContextValue>(
    () => ({
      role,
      isHydrated,
      setRole: (nextRole) => {
        setRoleState(nextRole);
        window.localStorage.setItem(roleStorageKey, nextRole);
        document.cookie = `${roleCookieKey}=${nextRole}; path=/; max-age=31536000; samesite=lax`;
      },
    }),
    [isHydrated, role],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within RoleProvider');
  }

  return context;
}

'use client';

// CHG-0073: Persistent active case provider for app-wide workflow context

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  activeCaseCookieKey,
  activeCaseCookieMaxAgeSeconds,
  activeCaseStorageKey,
  normalizeCaseId,
} from '@/lib/active-case';

type ActiveCaseContextValue = {
  activeCaseId: string;
  clearActiveCase: () => void;
  isHydrated: boolean;
  setActiveCaseId: (caseId: string) => void;
};

const ActiveCaseContext = createContext<ActiveCaseContextValue | undefined>(undefined);

function persistActiveCase(caseId: string) {
  window.localStorage.setItem(activeCaseStorageKey, caseId);
  document.cookie = `${activeCaseCookieKey}=${caseId}; path=/; max-age=${activeCaseCookieMaxAgeSeconds}; samesite=lax`;
}

function clearPersistedActiveCase() {
  window.localStorage.removeItem(activeCaseStorageKey);
  document.cookie = `${activeCaseCookieKey}=; path=/; max-age=0; samesite=lax`;
}

export function ActiveCaseProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const [activeCaseId, setActiveCaseIdState] = useState('');
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const storedCaseId = normalizeCaseId(window.localStorage.getItem(activeCaseStorageKey));
    if (storedCaseId) {
      setActiveCaseIdState(storedCaseId);
      document.cookie = `${activeCaseCookieKey}=${storedCaseId}; path=/; max-age=${activeCaseCookieMaxAgeSeconds}; samesite=lax`;
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    const queryCaseId = normalizeCaseId(searchParams.get('caseId'));
    if (!queryCaseId) {
      return;
    }

    setActiveCaseIdState((previous) => {
      if (previous === queryCaseId) {
        return previous;
      }

      persistActiveCase(queryCaseId);
      return queryCaseId;
    });
  }, [searchParams]);

  const value = useMemo<ActiveCaseContextValue>(
    () => ({
      activeCaseId,
      isHydrated,
      setActiveCaseId: (caseId: string) => {
        const normalized = normalizeCaseId(caseId);
        if (!normalized) {
          clearPersistedActiveCase();
          setActiveCaseIdState('');
          return;
        }

        persistActiveCase(normalized);
        setActiveCaseIdState(normalized);
      },
      clearActiveCase: () => {
        clearPersistedActiveCase();
        setActiveCaseIdState('');
      },
    }),
    [activeCaseId, isHydrated],
  );

  return <ActiveCaseContext.Provider value={value}>{children}</ActiveCaseContext.Provider>;
}

export function useActiveCase() {
  const context = useContext(ActiveCaseContext);
  if (!context) {
    throw new Error('useActiveCase must be used within ActiveCaseProvider');
  }

  return context;
}

'use client';

import { Suspense } from 'react';
import { ActiveCaseProvider } from './active-case-provider';

export function ActiveCaseProviderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ActiveCaseProvider>{children}</ActiveCaseProvider>
    </Suspense>
  );
}

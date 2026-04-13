'use client';

// CHG-0061: Traceability header added during drift remediation

import { createContext, useCallback, useContext, useMemo, useState } from 'react';

type Toast = {
  id: string;
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'error';
};

type FeedbackContextValue = {
  addToast: (toast: Omit<Toast, 'id'>) => void;
};

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

function createToastId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const nextToast = { ...toast, id: createToastId() };
    setToasts((previous) => [...previous, nextToast]);
    window.setTimeout(() => {
      setToasts((previous) => previous.filter((item) => item.id !== nextToast.id));
    }, 4000);
  }, []);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => {
          const toneStyles = {
            info: 'border-sky-200 bg-sky-50 text-sky-900',
            success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
            error: 'border-rose-200 bg-rose-50 text-rose-900',
          } as const;
          const tone = toast.tone ?? 'info';

          return (
            <section key={toast.id} className={`pointer-events-auto rounded-2xl border p-4 shadow-lg ${toneStyles[tone]}`} role="status">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description ? <p className="mt-2 text-sm">{toast.description}</p> : null}
            </section>
          );
        })}
      </div>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useFeedback must be used within FeedbackProvider');
  }

  return context;
}

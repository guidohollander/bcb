'use client';

// CHG-0061: Traceability header added during drift remediation

import { useState } from 'react';
import { useFeedback } from '@/components/providers/feedback-provider';
import { useRole } from '@/components/providers/role-provider';

export function AuthPanel() {
  const { role, setRole } = useRole();
  const { addToast } = useFeedback();
  const [sessionActive, setSessionActive] = useState(true);

  const toggleSession = () => {
    const next = !sessionActive;
    setSessionActive(next);
    addToast({
      title: next ? 'Session restored' : 'Session ended',
      description: next ? `Role ${role} restored.` : 'Protected actions are now considered logged out.',
      tone: next ? 'success' : 'info',
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-950">Authentication baseline</h2>
      <p className="mt-2 text-sm text-slate-600">Placeholder session controls for MVP auth gating and role mapping.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={toggleSession} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          {sessionActive ? 'Log out' : 'Log in'}
        </button>
        <button type="button" onClick={() => setRole('admin')} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Assume admin
        </button>
      </div>
      <p className="mt-4 text-sm text-slate-700">Session status: {sessionActive ? 'Active' : 'Logged out'} · Role: {role}</p>
    </section>
  );
}

'use client';

/**
 * HelpButton - Floating help button and menu
 * 
 * Features:
 * - Always accessible from any page
 * - Opens system introduction or page guides
 * - Can reset onboarding for replay
 */

import { useState } from 'react';
import { useGuide } from '../providers/guide-provider';

export function HelpButton() {
  const guideContext = useGuide();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  if (!guideContext || !guideContext.showHelpButton) return null;

  const { openSystemIntroduction, resetOnboarding, dismissHelpButton } = guideContext;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Menu */}
      {isMenuOpen && (
        <div className="mb-2 w-56 rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-100 px-4 py-2">
            <p className="text-xs font-medium text-slate-500">Help & Guides</p>
          </div>
          
          <button
            onClick={() => {
              openSystemIntroduction();
              setIsMenuOpen(false);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            System Introduction
          </button>
          
          <button
            onClick={() => {
              resetOnboarding();
              setIsMenuOpen(false);
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Restart Full Tour
          </button>
          
          <div className="border-t border-slate-100 px-4 py-2">
            <button
              onClick={() => {
                dismissHelpButton();
                setIsMenuOpen(false);
              }}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Hide this button
            </button>
          </div>
        </div>
      )}

      {/* Main button */}
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all ${
          isMenuOpen 
            ? 'bg-slate-800 text-white' 
            : 'bg-sky-600 text-white hover:bg-sky-700'
        }`}
        aria-label="Help"
      >
        {isMenuOpen ? (
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
      </button>
    </div>
  );
}

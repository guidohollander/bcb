'use client';

/**
 * GuideModal - Interactive tour and help modal
 * 
 * Features:
 * - Step-by-step guided tours
 * - Clinical chemist perspective explanations
 * - Navigation controls
 * - Can be reopened anytime
 */

import { useGuide } from '../providers/guide-provider';

export function GuideModal() {
  const guideContext = useGuide();

  if (!guideContext) return null;

  const {
    currentGuide,
    currentStepIndex,
    isGuideOpen,
    nextStep,
    prevStep,
    closeGuide,
  } = guideContext;

  if (!isGuideOpen || !currentGuide) return null;

  const currentStep = currentGuide.steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === currentGuide.steps.length - 1;
  const totalSteps = currentGuide.steps.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {currentGuide.pageName}
              </p>
              <h2 className="text-lg font-semibold text-slate-900">
                {currentStep.title}
              </h2>
            </div>
            <button
              onClick={closeGuide}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close guide"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Progress bar */}
          {totalSteps > 1 && (
            <div className="mt-3 flex gap-1">
              {currentGuide.steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-1 flex-1 rounded-full ${
                    index <= currentStepIndex ? 'bg-sky-500' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          <div className="max-w-none text-slate-700">
            {currentStep.content.split('\n').map((paragraph, index) => {
              const trimmed = paragraph.trim();
              if (!trimmed) return null;
              
              // Helper to parse bold text
              const parseBold = (text: string) => {
                const parts = text.split(/(\*\*.*?\*\*)/g);
                return parts.map((part, i) => {
                  if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
                  }
                  return part;
                });
              };
              
              if (trimmed.startsWith('•')) {
                // Bullet points with bold parsing
                return (
                  <p key={index} className="ml-4 text-sm mb-2">
                    {parseBold(trimmed)}
                  </p>
                );
              }
              if (/^\d\./.test(trimmed)) {
                // Numbered lists with bold parsing
                return (
                  <p key={index} className="ml-4 text-sm mb-2">
                    {parseBold(trimmed)}
                  </p>
                );
              }
              
              // Regular paragraphs with bold parsing
              return (
                <p key={index} className="mb-3 text-sm leading-relaxed">
                  {parseBold(trimmed)}
                </p>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {totalSteps > 1 ? (
                <span>Step {currentStepIndex + 1} of {totalSteps}</span>
              ) : (
                <span>Clinical Chemist Guide</span>
              )}
            </div>
            
            <div className="flex gap-2">
              {!isFirstStep && (
                <button
                  onClick={prevStep}
                  className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Previous
                </button>
              )}
              <button
                onClick={isLastStep ? closeGuide : nextStep}
                className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                {isLastStep ? 'Finish' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

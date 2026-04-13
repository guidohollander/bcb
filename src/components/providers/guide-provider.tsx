'use client';

/**
 * GuideProvider - User onboarding and help system
 * 
 * Features:
 * - First-time user detection (localStorage)
 * - Page-specific guided tours
 * - Help button accessible from any page
 * - Clinical chemist perspective explanations
 * - Can be reset/replayed anytime
 */

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

type GuideStep = {
  id: string;
  title: string;
  content: string;
  target?: string; // CSS selector for element to highlight
  position?: 'top' | 'bottom' | 'left' | 'right';
};

type PageGuide = {
  pageId: string;
  pageName: string;
  description: string;
  steps: GuideStep[];
};

// Comprehensive guides for each page from clinical chemist perspective
const pageGuides: PageGuide[] = [
  {
    pageId: 'dashboard',
    pageName: 'Dashboard',
    description: 'Your command center for coagulation case management',
    steps: [
      {
        id: 'dashboard-intro',
        title: 'Welcome to Coagulation Portal',
        content: 'This system helps clinical chemists interpret coagulation results and guide clinical decisions. Unlike a standard LIS, this portal adds expert interpretation logic, workflow guidance, and clinical decision support for complex coagulation scenarios.',
      },
      {
        id: 'dashboard-cases',
        title: 'Case Overview',
        target: '[data-guide="cases-list"]',
        content: 'Active cases appear here. Each case represents a patient with coagulation concerns - from abnormal screening results to active bleeding. Click any case to see details and available workflows.',
      },
      {
        id: 'dashboard-workflows',
        title: 'Workflow Access',
        target: '[data-guide="workflows-nav"]',
        content: 'Access the 5 core workflows: Specimen Triage → Screening → Anticoagulant Assessment → DIC Scoring → Hemorrhage Support. Each workflow guides you through expert-level interpretation.',
      },
    ],
  },
  {
    pageId: 'cases',
    pageName: 'Cases',
    description: 'Manage patient cases with coagulation concerns',
    steps: [
      {
        id: 'cases-intro',
        title: 'Case Management',
        content: 'Cases are created automatically when abnormal coagulation results arrive from the LIS, or manually for clinical consultation requests. Each case tracks the full interpretation journey.',
      },
      {
        id: 'cases-scenarios',
        title: 'Clinical Scenarios',
        content: 'Cases are categorized by scenario: Abnormal Screening (isolated or combined PT/aPTT prolongation), Anticoagulant Questions (interference concerns), Suspected DIC, or Major Hemorrhage.',
      },
      {
        id: 'cases-workflow',
        title: 'Workflow Status',
        target: '[data-guide="workflow-status"]',
        content: 'The colored indicators show which interpretation workflows have been completed. Green = completed, Blue = ready to start, Gray = waiting on previous steps.',
      },
    ],
  },
  {
    pageId: 'workflows',
    pageName: 'Workflows',
    description: 'Step-by-step clinical interpretation workflows',
    steps: [
      {
        id: 'workflows-intro',
        title: 'Interpretation Workflows',
        content: 'These workflows embed expert clinical chemistry knowledge. They guide you from raw results to clinically actionable interpretations, ensuring no critical steps are missed.',
      },
      {
        id: 'workflows-sequence',
        title: 'Workflow Sequence',
        content: '1. Specimen Triage - Validate sample quality before interpretation\n2. Screening - Pattern recognition for PT/aPTT abnormalities\n3. Anticoagulant - Assess drug interference\n4. DIC Scoring - Calculate ISTH score\n5. Hemorrhage - Guide massive transfusion',
      },
      {
        id: 'workflows-prefill',
        title: 'Case Context',
        target: '[data-guide="case-context"]',
        content: 'When you open workflows from a case, patient data and results are prefilled automatically. This ensures the interpretation is tied to the correct clinical context.',
      },
    ],
  },
  {
    pageId: 'workflow-triage',
    pageName: 'Specimen Triage',
    description: 'Pre-analytical validation for coagulation testing',
    steps: [
      {
        id: 'triage-intro',
        title: 'Why Specimen Triage Matters',
        content: 'Coagulation results are only valid if the specimen is adequate. This workflow applies CLSI guidelines to catch pre-analytical errors before interpretation begins.',
      },
      {
        id: 'triage-tube',
        title: 'Tube Type Validation',
        content: 'Only sodium citrate (blue top) tubes are valid. Other tubes (EDTA, heparin) cause catastrophic interference.',
      },
      {
        id: 'triage-fill',
        title: 'Fill Volume',
        content: 'Underfilled tubes (<90%) concentrate citrate anticoagulant, falsely prolonging PT/aPTT. High hematocrit (>55%) also requires volume adjustment.',
      },
      {
        id: 'triage-clots',
        title: 'Clot Detection',
        content: 'Any clots observed in the tube invalidate the specimen. Pre-analytic activation consumes clotting factors.',
      },
      {
        id: 'triage-time',
        title: 'Transport Time',
        content: 'Specimens should be tested within 4 hours (room temp) or 24 hours (refrigerated). Longer delays cause factor degradation.',
      },
    ],
  },
  {
    pageId: 'workflow-screening',
    pageName: 'Screening Interpretation',
    description: 'PT and aPTT pattern analysis',
    steps: [
      {
        id: 'screening-intro',
        title: 'Pattern Recognition',
        content: 'The first step in coagulation interpretation is identifying the pattern: Isolated PT prolongation, isolated aPTT prolongation, or both prolonged? Each pattern suggests different pathologies.',
      },
      {
        id: 'screening-isolated-pt',
        title: 'Isolated PT Prolongation',
        content: 'Suggests Factor VII deficiency (rare) or early vitamin K deficiency/warfarin effect. Factor VII has the shortest half-life.',
      },
      {
        id: 'screening-isolated-aptt',
        title: 'Isolated aPTT Prolongation',
        content: 'Common causes: Heparin contamination, lupus anticoagulant, Factor VIII/IX/XI deficiency. Mixing studies help differentiate.',
      },
      {
        id: 'screening-both',
        title: 'Both Prolonged',
        content: 'Suggests: DIC, liver disease, vitamin K deficiency, combined factor deficiency, or severe heparin overdose. Check fibrinogen and D-dimer.',
      },
      {
        id: 'screening-confidence',
        title: 'Confidence Scoring',
        target: '[data-guide="confidence-badge"]',
        content: 'Results show confidence levels: HIGH (full context + history), MODERATE (partial context), LOW (minimal info). Low confidence results should be reviewed by senior staff.',
      },
      {
        id: 'screening-clinical',
        title: 'Clinical Consistency',
        target: '[data-guide="clinical-consistency"]',
        content: 'Always ask: "Does this result fit the clinical picture?" If not, consider specimen errors, pre-analytical issues, or rare clinical presentations.',
      },
    ],
  },
  {
    pageId: 'workflow-anticoagulant',
    pageName: 'Anticoagulant Interference',
    description: 'Assess drug effects on coagulation testing',
    steps: [
      {
        id: 'anticoagulant-intro',
        title: 'Drug Interference Assessment',
        content: 'Anticoagulants (warfarin, heparin, DOACs) affect coagulation tests differently. This workflow determines if results reflect true pathology or drug effects.',
      },
      {
        id: 'anticoagulant-warfarin',
        title: 'Warfarin (Vitamin K Antagonist)',
        content: 'Prolongs PT first, then aPTT at higher doses. Effect is predictable based on INR. Does not interfere with mixing studies.',
      },
      {
        id: 'anticoagulant-heparin',
        title: 'Unfractionated Heparin (UFH)',
        content: 'Primarily prolongs aPTT. Can be neutralized with heparinase for testing. Thrombin time is very sensitive to heparin.',
      },
      {
        id: 'anticoagulant-doac',
        title: 'DOACs (Apixaban, Rivaroxaban, etc.)',
        content: 'Anti-Xa drugs affect both PT and aPTT variably by drug. May need anti-Xa levels or specific assays. Mixing studies unreliable.',
      },
      {
        id: 'anticoagulant-lmwk',
        title: 'Low Molecular Weight Heparin',
        content: 'Minimal effect on aPTT. Requires anti-Xa assay for monitoring.',
      },
    ],
  },
  {
    pageId: 'workflow-dic',
    pageName: 'DIC Scoring',
    description: 'ISTH DIC scoring algorithm',
    steps: [
      {
        id: 'dic-intro',
        title: 'Disseminated Intravascular Coagulation',
        content: 'DIC is not a single disease but a clinicopathologic syndrome. The ISTH scoring system standardizes diagnosis using platelets, PT, fibrin markers, and fibrinogen.',
      },
      {
        id: 'dic-platelets',
        title: 'Platelet Count',
        content: '>100K = 0 points, (50-100K) = 1 point, <50K = 2 points. Falling platelets are more significant than absolute count.',
      },
      {
        id: 'dic-pt',
        title: 'PT Prolongation',
        content: '<3s = 0, 3-6s = 1 point, >6s = 2 points. Calculate from upper limit of normal.',
      },
      {
        id: 'dic-fibrin',
        title: 'Fibrin Markers',
        content: 'D-dimer or FDP: No increase = 0, Moderate = 2 points, Strong = 3 points. Strong elevation strongly suggests DIC.',
      },
      {
        id: 'dic-fibrinogen',
        title: 'Fibrinogen',
        content: '>1.0 g/L = 0, <1.0 g/L = 1 point. Fibrinogen is an acute phase reactant - may be falsely normal in inflammatory DIC.',
      },
      {
        id: 'dic-interpretation',
        title: 'Scoring',
        content: 'Cumulative score ≥5: Overt DIC - treat immediately. Score <5: Suggestive - repeat daily.',
      },
    ],
  },
  {
    pageId: 'workflow-hemorrhage',
    pageName: 'Major Hemorrhage Support',
    description: 'Guided massive transfusion protocol',
    steps: [
      {
        id: 'hemorrhage-intro',
        title: 'Major Bleeding Management',
        content: 'This workflow guides massive transfusion for trauma, obstetric hemorrhage, or surgical bleeding. Based on hemostatic resuscitation principles.',
      },
      {
        id: 'hemorrhage-triggers',
        title: 'Lab Triggers',
        content: 'Fibrinogen <1.5 g/L, Platelets <100K, PT >1.5x ULN, or aPTT >1.5x ULN suggest need for blood product support.',
      },
      {
        id: 'hemorrhage-cadence',
        title: 'Lab Monitoring',
        content: 'Initial: Every 30 minutes. Extends if no return. Goal: Fibrinogen >2.0, PT <1.5x, Platelets >50K.',
      },
      {
        id: 'hemorrhage-call',
        title: 'Communication Log',
        content: 'Document all calls to clinicians. This creates an audit trail for quality assurance and medicolegal protection.',
      },
    ],
  },
];

// System-wide introduction for clinical chemists
const systemIntroduction = {
  title: 'Coagulation Portal: Clinical Chemist Guide',
  content: `Welcome to the Coagulation Portal - a clinical decision support system designed specifically for laboratory medicine professionals.

**What makes this different from a standard LIS?**

A standard Laboratory Information System (LIS) stores and reports results. This portal adds **interpretation intelligence**:

• **Pattern Recognition**: Identifies coagulation abnormality patterns and suggests differential diagnoses
• **Workflow Logic**: Guides you through expert-level interpretation steps that junior staff might miss
• **Drug Interference Assessment**: Determines if results reflect true pathology or anticoagulant effects
• **DIC Scoring**: Automated ISTH scoring with clinical recommendations
• **Hemorrhage Support**: Evidence-based massive transfusion guidance
• **LIS Simulation**: Built-in simulator that generates realistic incoming lab results so you can practice workflows, test edge cases, or demonstrate the system without connecting to a live LIS. Access it at Admin → Case Simulator.

**When to use this system:**

1. Abnormal coagulation screening results needing interpretation
2. Questions about anticoagulant interference
3. Suspected DIC requiring standardized scoring
4. Major bleeding episodes requiring protocol guidance
5. Teaching/training staff on coagulation interpretation

**Key Principle:**
This system does not replace clinical judgment - it augments it. All interpretations should be reviewed in the context of the patient's clinical presentation (hence the "Clinical Consistency" check on results).`,
};

type GuideContextType = {
  isFirstTimeUser: boolean;
  seenPages: string[];
  currentGuide: PageGuide | null;
  currentStepIndex: number;
  isGuideOpen: boolean;
  showHelpButton: boolean;
  startGuide: (pageId: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  closeGuide: () => void;
  resetOnboarding: () => void;
  openSystemIntroduction: () => void;
  dismissHelpButton: () => void;
};

const GuideContext = createContext<GuideContextType | null>(null);

const STORAGE_KEY = 'coagulation-portal-guide-seen';
const PAGE_GUIDES_KEY = 'coagulation-portal-page-guides';

function getSeenPageGuides(): string[] {
  if (typeof window === 'undefined') return [];
  const seen = localStorage.getItem(PAGE_GUIDES_KEY);
  return seen ? JSON.parse(seen) : [];
}

function markPageGuideSeen(pageId: string) {
  if (typeof window === 'undefined') return;
  const seen = getSeenPageGuides();
  if (!seen.includes(pageId)) {
    seen.push(pageId);
    localStorage.setItem(PAGE_GUIDES_KEY, JSON.stringify(seen));
  }
}

export function GuideProvider({ children }: { children: ReactNode }) {
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);
  const [seenPages, setSeenPages] = useState<string[]>([]);
  const [currentGuide, setCurrentGuide] = useState<PageGuide | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [showHelpButton, setShowHelpButton] = useState(false);

  useEffect(() => {
    // Check if user has seen the guide before
    const hasSeenGuide = localStorage.getItem(STORAGE_KEY);
    const seenPageGuides = getSeenPageGuides();
    setSeenPages(seenPageGuides);
    
    if (!hasSeenGuide) {
      setIsFirstTimeUser(true);
      // Show system introduction for first-time users after a brief delay
      setTimeout(() => {
        openSystemIntroduction();
      }, 1000);
    } else {
      setShowHelpButton(true);
    }
  }, []);

  const startGuide = useCallback((pageId: string) => {
    const guide = pageGuides.find(g => g.pageId === pageId);
    if (guide) {
      setCurrentGuide(guide);
      setCurrentStepIndex(0);
      setIsGuideOpen(true);
    }
  }, []);

  const nextStep = useCallback(() => {
    if (currentGuide && currentStepIndex < currentGuide.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      closeGuide();
    }
  }, [currentGuide, currentStepIndex]);

  const prevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }, [currentStepIndex]);

  const closeGuide = useCallback(() => {
    // Mark this page guide as seen
    if (currentGuide?.pageId && currentGuide.pageId !== 'introduction') {
      markPageGuideSeen(currentGuide.pageId);
      setSeenPages(prev => [...prev, currentGuide.pageId]);
    }
    
    setIsGuideOpen(false);
    setCurrentGuide(null);
    
    // Mark global guide as seen
    if (isFirstTimeUser) {
      localStorage.setItem(STORAGE_KEY, 'true');
      setIsFirstTimeUser(false);
      setShowHelpButton(true);
    }
  }, [isFirstTimeUser, currentGuide]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PAGE_GUIDES_KEY);
    setIsFirstTimeUser(true);
    setSeenPages([]);
    setShowHelpButton(false);
    openSystemIntroduction();
  }, []);

  const openSystemIntroduction = useCallback(() => {
    setCurrentGuide({
      pageId: 'introduction',
      pageName: 'System Introduction',
      description: systemIntroduction.title,
      steps: [{
        id: 'intro-main',
        title: systemIntroduction.title,
        content: systemIntroduction.content,
      }],
    });
    setCurrentStepIndex(0);
    setIsGuideOpen(true);
  }, []);

  const dismissHelpButton = useCallback(() => {
    setShowHelpButton(false);
  }, []);

  return (
    <GuideContext.Provider
      value={{
        isFirstTimeUser,
        seenPages,
        currentGuide,
        currentStepIndex,
        isGuideOpen,
        showHelpButton,
        startGuide,
        nextStep,
        prevStep,
        closeGuide,
        resetOnboarding,
        openSystemIntroduction,
        dismissHelpButton,
      }}
    >
      {children}
    </GuideContext.Provider>
  );
}

export function useGuide() {
  const context = useContext(GuideContext);
  return context;
}

// Helper to detect current page for auto-starting guides
export function usePageGuide(pageId: string) {
  const guideContext = useGuide();

  useEffect(() => {
    // Guard: if GuideProvider is not available (e.g., during loading/error states), skip
    if (!guideContext) return;

    const { startGuide, seenPages, isFirstTimeUser } = guideContext;

    // Don't show if already seen this page
    if (seenPages.includes(pageId)) return;

    // For first-time users: wait for system intro to close, then show page guide
    // For returning users: show immediately
    const delay = isFirstTimeUser ? 2000 : 500;

    const timer = setTimeout(() => {
      startGuide(pageId);
    }, delay);

    return () => clearTimeout(timer);
  }, [pageId, guideContext]);
}

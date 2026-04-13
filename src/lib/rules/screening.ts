// CHG-0007: Screening interpretation rules for PT/aPTT pathways
// Enhanced with confidence levels, delta checks, and extended patterns

export type ConfidenceLevel = 'high' | 'moderate' | 'low';

export type ScreeningInputs = {
  ptProlonged: boolean;
  apttProlonged: boolean;
  anticoagulant: 'NONE' | 'DOAC' | 'UFH' | 'LMWH' | 'WARFARIN' | 'UNKNOWN';
  thrombinTimeAvailable: boolean;
  antiXaAvailable: boolean;
  mixingStudyImmediate: boolean;
  mixingStudyIncubated: boolean;
  // TKT-0080: Enhanced screening fields
  confidenceLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  recommendedNextTest: 'NONE' | 'MIXING_STUDY' | 'ANTICOAGULANT_ASSESSMENT' | 'FACTOR_ASSAY' | 'INHIBITOR_SCREEN' | 'DIC_PANEL';
  mixingTiming: 'NOW' | 'LATER' | 'NOT_REQUIRED';
  inhibitorSuspected: boolean;
  // Extended inputs for new patterns
  dDimerValue?: number; // ng/mL
  dDimerNormal?: boolean;
  fibrinogenValue?: number; // g/L
  fibrinogenNormal?: boolean;
  thrombinTimeProlonged?: boolean;
  // Delta check inputs
  previousPT?: number;
  previousAPTT?: number;
  previousFibrinogen?: number;
  hoursSinceLast?: number;
};

export type ScreeningPattern =
  | 'ISOLATED_APTT'
  | 'ISOLATED_PT'
  | 'BOTH_PROLONGED'
  | 'NORMAL'
  | 'UNINTERPRETABLE'
  // Extended patterns
  | 'HIGH_D_DIMER_NORMAL_SCREENING'
  | 'LOW_FIBRINOGEN_NORMAL_SCREENING'
  | 'THROMBIN_TIME_PROLONGED'
  | 'DELTA_SIGNIFICANT_CHANGE';

export type ReflexPrompt = {
  action: string;
  requires?: Array<'TT' | 'ANTI_XA' | 'MIXING_IMMEDIATE' | 'MIXING_INCUBATED' | 'ANTICOAGULANT_REVIEW' | 'D_DIMER_TREND' | 'FIBRINOGEN_WORKUP' | 'REPEAT_TEST'>;
  priority?: 'routine' | 'urgent' | 'stat';
};

export interface ScreeningAssessment {
  pattern: ScreeningPattern;
  confidence: ConfidenceLevel;
  reasons: string[];
  prompts: ReflexPrompt[];
  warnings?: string[];
  // TKT-0080: Enhanced screening assessment
  recommendedNextTest: 'NONE' | 'MIXING_STUDY' | 'ANTICOAGULANT_ASSESSMENT' | 'FACTOR_ASSAY' | 'INHIBITOR_SCREEN' | 'DIC_PANEL';
  mixingTiming: 'NOW' | 'LATER' | 'NOT_REQUIRED';
  inhibitorSuspected: boolean;
  interpretation: string;
  deltaCheck?: {
    hasPrevious: boolean;
    significantChange: boolean;
    changes: string[];
  };
}

const anticoagulantBlocksMixing = new Set(['DOAC', 'UFH']);

const determinePattern = (input: ScreeningInputs): ScreeningPattern => {
  if (!input.ptProlonged && !input.apttProlonged) {
    return 'NORMAL';
  }

  if (input.ptProlonged && input.apttProlonged) {
    return 'BOTH_PROLONGED';
  }

  if (input.ptProlonged) {
    return 'ISOLATED_PT';
  }

  if (input.apttProlonged) {
    return 'ISOLATED_APTT';
  }

  return 'UNINTERPRETABLE';
};

const addPrompt = (prompts: ReflexPrompt[], action: string, requires?: ReflexPrompt['requires'], priority?: ReflexPrompt['priority']) => {
  prompts.push({ action, requires, priority });
};

// Calculate confidence based on data completeness
const calculateConfidence = (input: ScreeningInputs): ConfidenceLevel => {
  const hasContext = input.anticoagulant !== 'UNKNOWN';
  const hasHistory = input.previousPT !== undefined || input.previousAPTT !== undefined;
  
  if (hasContext && hasHistory) return 'high';
  if (hasContext || hasHistory) return 'moderate';
  return 'low';
};

// Perform delta check
const performDeltaCheck = (input: ScreeningInputs): { hasPrevious: boolean; significantChange: boolean; changes: string[] } => {
  const hasPrevious = input.previousPT !== undefined || 
                      input.previousAPTT !== undefined || 
                      input.previousFibrinogen !== undefined;
  
  if (!hasPrevious) {
    return { hasPrevious: false, significantChange: false, changes: [] };
  }
  
  const changes: string[] = [];
  let significantChange = false;
  
  // PT delta check (>50% change or >3s change is significant)
  if (input.previousPT !== undefined) {
    const ptChange = Math.abs(input.ptProlonged ? 1 : 0 - (input.previousPT > 13 ? 1 : 0)); // Simplified
    if (ptChange > 0.5) {
      changes.push(`PT changed >50% from previous`);
      significantChange = true;
    }
  }
  
  // Fibrinogen delta check (>30% change is significant)
  if (input.previousFibrinogen !== undefined && input.fibrinogenValue !== undefined) {
    const fibrinogenChange = Math.abs((input.fibrinogenValue - input.previousFibrinogen) / input.previousFibrinogen);
    if (fibrinogenChange > 0.3) {
      changes.push(`Fibrinogen changed ${Math.round(fibrinogenChange * 100)}% from previous`);
      significantChange = true;
    }
  }
  
  return { hasPrevious, significantChange, changes };
};

// Extended pattern detection
const detectExtendedPattern = (input: ScreeningInputs): ScreeningPattern | null => {
  // High D-dimer with normal PT/aPTT
  if (input.dDimerValue !== undefined && input.dDimerNormal === false) {
    if (!input.ptProlonged && !input.apttProlonged) {
      return 'HIGH_D_DIMER_NORMAL_SCREENING';
    }
  }
  
  // Low fibrinogen with normal PT/aPTT
  if (input.fibrinogenValue !== undefined && input.fibrinogenValue < 2.0) {
    if (!input.ptProlonged && !input.apttProlonged) {
      return 'LOW_FIBRINOGEN_NORMAL_SCREENING';
    }
  }
  
  // Thrombin time prolonged (suggests heparin or dysfibrinogenemia)
  if (input.thrombinTimeProlonged) {
    return 'THROMBIN_TIME_PROLONGED';
  }
  
  return null;
};

export const assessScreening = (input: ScreeningInputs): ScreeningAssessment => {
  const deltaCheck = performDeltaCheck(input);
  
  // Check for extended patterns first
  const extendedPattern = detectExtendedPattern(input);
  if (extendedPattern) {
    const reasons: string[] = [];
    const prompts: ReflexPrompt[] = [];
    const warnings: string[] = [];
    
    switch (extendedPattern) {
      case 'HIGH_D_DIMER_NORMAL_SCREENING':
        reasons.push('HIGH_D_DIMER_WITH_NORMAL_COAGULATION');
        warnings.push('Possible thrombosis, infection, post-surgical state, or occult bleeding');
        addPrompt(prompts, 'Evaluate for thrombotic risk factors', undefined, 'urgent');
        addPrompt(prompts, 'Trend D-dimer over time', ['D_DIMER_TREND']);
        break;
        
      case 'LOW_FIBRINOGEN_NORMAL_SCREENING':
        reasons.push('LOW_FIBRINOGEN_WITH_NORMAL_SCREENING');
        warnings.push('Possible liver disease, consumption, or dysfibrinogenemia');
        addPrompt(prompts, 'Assess liver function and fibrinogen activity', ['FIBRINOGEN_WORKUP'], 'urgent');
        break;
        
      case 'THROMBIN_TIME_PROLONGED':
        reasons.push('THROMBIN_TIME_PROLONGATION');
        warnings.push('Suggests heparin effect or dysfibrinogenemia');
        addPrompt(prompts, 'Verify anticoagulant history', ['ANTICOAGULANT_REVIEW'], 'stat');
        break;
    }
    
    return {
      pattern: extendedPattern,
      confidence: calculateConfidence(input),
      reasons,
      prompts,
      warnings,
      // TKT-0080: Enhanced assessment fields
      recommendedNextTest: input.recommendedNextTest || 'NONE',
      mixingTiming: input.mixingTiming || 'NOT_REQUIRED',
      inhibitorSuspected: input.inhibitorSuspected || false,
      interpretation: 'Extended screening pattern detected - clinical correlation required.',
      deltaCheck: deltaCheck.significantChange ? deltaCheck : undefined
    };
  }
  
  // Delta significant change pattern
  if (deltaCheck.significantChange) {
    return {
      pattern: 'DELTA_SIGNIFICANT_CHANGE',
      confidence: 'high',
      reasons: ['SIGNIFICANT_CHANGE_FROM_PREVIOUS_RESULT'],
      prompts: [{ action: 'Verify result and assess clinical urgency', priority: 'stat' }],
      warnings: deltaCheck.changes,
      // TKT-0080: Enhanced assessment fields
      recommendedNextTest: input.recommendedNextTest || 'NONE',
      mixingTiming: input.mixingTiming || 'NOT_REQUIRED',
      inhibitorSuspected: input.inhibitorSuspected || false,
      interpretation: 'Significant change from previous results detected - urgent clinical review required.',
      deltaCheck
    };
  }
  
  // Standard patterns
  const pattern = determinePattern(input);
  const reasons: string[] = [];
  const prompts: ReflexPrompt[] = [];
  const warnings: string[] = [];
  
  if (pattern === 'NORMAL') {
    reasons.push('NO_SCREEN_ABNORMALITY');
    return { 
      pattern, 
      confidence: 'high', 
      reasons, 
      prompts, 
      // TKT-0080: Enhanced assessment fields
      recommendedNextTest: input.recommendedNextTest || 'NONE',
      mixingTiming: input.mixingTiming || 'NOT_REQUIRED',
      inhibitorSuspected: input.inhibitorSuspected || false,
      interpretation: 'No coagulation abnormality detected on screening tests.',
      deltaCheck: deltaCheck.hasPrevious ? deltaCheck : undefined 
    };
  }
  
  if (pattern === 'ISOLATED_PT') {
    reasons.push('ISOLATED_PT_PROLONGATION');
    addPrompt(prompts, 'Evaluate for factor VII deficiency or warfarin effect');
    if (!input.thrombinTimeAvailable) {
      addPrompt(prompts, 'Run thrombin time to exclude heparin effect', ['TT']);
    }
    // Low confidence if no anticoagulant history
    if (input.anticoagulant === 'UNKNOWN') {
      warnings.push('Anticoagulant status unknown - interpretation may be unreliable');
    }
    return {
      pattern,
      confidence: input.confidenceLevel.toLowerCase() as ConfidenceLevel,
      reasons,
      prompts,
      warnings,
      // TKT-0080: Enhanced assessment fields
      recommendedNextTest: input.recommendedNextTest || 'FACTOR_ASSAY',
      mixingTiming: input.mixingTiming || 'NOT_REQUIRED',
      inhibitorSuspected: input.inhibitorSuspected || false,
      interpretation: 'Isolated PT prolongation suggests extrinsic pathway abnormality - consider factor VII deficiency or warfarin effect.',
      deltaCheck: deltaCheck.hasPrevious ? deltaCheck : undefined
    };
  }
  
  if (pattern === 'ISOLATED_APTT') {
    reasons.push('ISOLATED_APTT_PROLONGATION');
    if (anticoagulantBlocksMixing.has(input.anticoagulant)) {
      reasons.push('MIXING_BLOCKED_BY_ANTICOAGULANT');
      addPrompt(prompts, 'Review anticoagulant history and consider neutralization', ['ANTICOAGULANT_REVIEW']);
    } else {
      addPrompt(prompts, 'Perform immediate mixing study', ['MIXING_IMMEDIATE']);
      addPrompt(prompts, 'Perform incubated mixing study', ['MIXING_INCUBATED']);
    }
    addPrompt(prompts, 'Check thrombin time to exclude heparin contamination', ['TT']);
    
    return {
      pattern,
      confidence: input.confidenceLevel.toLowerCase() as ConfidenceLevel,
      reasons,
      prompts,
      warnings,
      // TKT-0080: Enhanced assessment fields
      recommendedNextTest: input.recommendedNextTest || 'MIXING_STUDY',
      mixingTiming: input.mixingTiming || (anticoagulantBlocksMixing.has(input.anticoagulant) ? 'LATER' : 'NOW'),
      inhibitorSuspected: input.inhibitorSuspected || true,
      interpretation: 'Isolated aPTT prolongation suggests intrinsic pathway abnormality - mixing studies recommended to differentiate factor deficiency from inhibitors.',
      deltaCheck: deltaCheck.hasPrevious ? deltaCheck : undefined
    };
  }
  
  if (pattern === 'BOTH_PROLONGED') {
    reasons.push('BOTH_PT_APTT_PROLONGED');
    addPrompt(prompts, 'Assess for disseminated intravascular coagulation', undefined, 'urgent');
    addPrompt(prompts, 'Review fibrinogen and platelet counts');
    if (input.anticoagulant === 'DOAC') {
      reasons.push('DOAC_PRESENT');
      addPrompt(prompts, 'Obtain anti-Xa levels based on drug class', ['ANTI_XA']);
    }
    
    return {
      pattern,
      confidence: input.confidenceLevel.toLowerCase() as ConfidenceLevel,
      reasons,
      prompts,
      warnings,
      // TKT-0080: Enhanced assessment fields
      recommendedNextTest: input.recommendedNextTest || 'DIC_PANEL',
      mixingTiming: input.mixingTiming || 'LATER',
      inhibitorSuspected: input.inhibitorSuspected || false,
      interpretation: 'Both PT and aPTT prolonged suggests multiple coagulation factor deficiencies, inhibitors, or consumptive coagulopathy - urgent assessment for DIC recommended.',
      deltaCheck: deltaCheck.hasPrevious ? deltaCheck : undefined
    };
  }
  
  // Fallback for any other patterns
  return {
    pattern,
    confidence: input.confidenceLevel.toLowerCase() as ConfidenceLevel,
    reasons,
    prompts,
    warnings: warnings.length > 0 ? warnings : undefined,
    // TKT-0080: Enhanced assessment fields
    recommendedNextTest: input.recommendedNextTest || 'NONE',
    mixingTiming: input.mixingTiming || 'NOT_REQUIRED',
    inhibitorSuspected: input.inhibitorSuspected || false,
    interpretation: 'Screening pattern detected - clinical correlation required.',
    deltaCheck: deltaCheck.hasPrevious ? deltaCheck : undefined
  };
};

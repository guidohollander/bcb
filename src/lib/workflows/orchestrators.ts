// CHG-0012: Combined orchestrator exports
export { runSpecimenIntegrityWorkflow } from './specimen-integrity-workflow';
export { runScreeningWorkflow } from './screening-workflow';
export { runMajorHemorrhageWorkflow } from './major-hemorrhage-workflow';
export { evaluateAnticoagulantInterference } from '@/lib/rules/anticoagulant';
export { runDicWorkflow } from './dic-workflow';

// CHG-0012: Workflow orchestrator for specimen integrity triage
import { assessSpecimenIntegrity } from '@/lib/rules/specimen-integrity';

export const runSpecimenIntegrityWorkflow = assessSpecimenIntegrity;

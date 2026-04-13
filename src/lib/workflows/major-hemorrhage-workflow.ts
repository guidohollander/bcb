// CHG-0012: Workflow orchestrator for major hemorrhage support
import { assessMajorHemorrhage } from '@/lib/rules/major-hemorrhage';

export const runMajorHemorrhageWorkflow = assessMajorHemorrhage;

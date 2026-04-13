// CHG-0012: Workflow orchestrator for DIC scoring
import { calculateDicScore } from '@/lib/rules/dic-scoring';

export const runDicWorkflow = calculateDicScore;

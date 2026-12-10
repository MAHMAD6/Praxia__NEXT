import type { TaskStatus } from "@/db/schema";

export interface AiTaskContext {
  id: string;
  name: string;
  phase: string;
  status: TaskStatus;
  progress: number;
  isMilestone: boolean;
}

export interface AiInput {
  project: { name: string; type: string };
  tasks: AiTaskContext[];
  /** Text typed in the web form. */
  text?: string | null;
  /** An uploaded PDF or image with clear typed text. */
  file?: { data: Buffer; mime: string; name: string } | null;
}

export interface AiSuggestion {
  taskId: string;
  proposedStatus: TaskStatus | null;
  proposedProgress: number | null;
  /** The words in the update that support the suggestion. */
  evidence: string;
  /** 0 to 100. */
  confidence: number;
}

export interface AiResult {
  /** Text read from the file (null for a typed update). */
  extractedText: string | null;
  summary: string;
  suggestions: AiSuggestion[];
}

/**
 * The one door to an AI provider (SRS 9.2): swap the provider here without touching the
 * project, task or approval logic.
 */
export interface AiProvider {
  name: string;
  analyze(input: AiInput): Promise<AiResult>;
}

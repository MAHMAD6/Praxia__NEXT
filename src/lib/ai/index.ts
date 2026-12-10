import "server-only";

import { env } from "@/lib/config/env";

import { localProvider } from "./local";
import { createOpenAiProvider } from "./openai";
import type { AiInput, AiProvider, AiResult } from "./types";

export function getAiProvider(): AiProvider {
  return env.OPENAI_API_KEY
    ? createOpenAiProvider(env.OPENAI_API_KEY, env.OPENAI_MODEL)
    : localProvider;
}

/** Runs the provider and drops anything that does not point at a real task of this project. */
export async function analyzeUpdate(input: AiInput): Promise<AiResult & { provider: string }> {
  const provider = getAiProvider();
  const result = await provider.analyze(input);
  const byId = new Map(input.tasks.map((t) => [t.id, t]));
  const seen = new Set<string>();
  const suggestions = result.suggestions.filter((s) => {
    const task = byId.get(s.taskId);
    if (!task || seen.has(s.taskId)) return false;
    seen.add(s.taskId);
    // Skip "changes" that change nothing.
    return !(
      (s.proposedStatus === null || s.proposedStatus === task.status) &&
      (s.proposedProgress === null || s.proposedProgress === task.progress)
    );
  });
  return { ...result, suggestions, provider: provider.name };
}

export type { AiResult, AiSuggestion } from "./types";

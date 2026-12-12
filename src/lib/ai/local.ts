import "server-only";

import type { TaskStatus } from "@/db/schema";

import { imageText } from "./ocr";
import { pdfText } from "./pdf";
import type { AiInput, AiProvider, AiResult, AiSuggestion } from "./types";

const STOP = new Set([
  "and",
  "of",
  "the",
  "for",
  "to",
  "a",
  "in",
  "on",
  "with",
  "installation",
  "delivered",
  "site",
  "roof",
  "project",
  "check",
  "review",
  "readiness",
  "equipment",
  "main",
  "completed",
  "started",
  "installed",
  "approved",
  "available",
  "initiated",
  "service",
]);

function keywords(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9/ ]/g, " ")
    .split(/[\s/]+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

/**
 * Stand-in used when no OpenAI key is set, so the review flow can be tried locally. It reads the
 * PDF text layer or reads images with local OCR, then matches sentences to task names by keywords.
 */
export const localProvider: AiProvider = {
  name: "local-keyword-matcher",
  async analyze(input: AiInput): Promise<AiResult> {
    let extractedText: string | null = null;
    if (input.file) {
      if (input.file.mime === "application/pdf") {
        extractedText = await pdfText(input.file.data);
        if (!extractedText) throw new Error("This PDF has no typed text layer to read.");
      } else {
        extractedText = await imageText(input.file.data);
        if (!extractedText) throw new Error("No typed text could be read from this image.");
      }
    }
    const body = [input.text, extractedText].filter(Boolean).join("\n");
    const sentences = body
      .split(/(?<=[.!?\n])\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    const suggestions: AiSuggestion[] = [];

    for (const task of input.tasks) {
      const words = keywords(task.name);
      if (words.length === 0) continue;
      let best: { sentence: string; hits: number } | null = null;
      for (const sentence of sentences) {
        const lower = sentence.toLowerCase();
        const hits = words.filter((w) => lower.includes(w)).length;
        if (hits > 0 && (!best || hits > best.hits)) best = { sentence, hits };
      }
      // Most of the task name must appear in one sentence.
      if (!best || best.hits < Math.max(1, Math.ceil(words.length * 0.67))) continue;
      const lower = best.sentence.toLowerCase();
      const pct = lower.match(/(\d{1,3})\s?%/);
      let status: TaskStatus | null = null;
      let progress: number | null = pct ? Math.min(100, Number(pct[1])) : null;
      if (progress !== null && progress < 100) {
        // "40% complete" is progress, not completion.
        status = /\b(blocked|stopped|halted|waiting for)\b/.test(lower) ? "blocked" : "in_progress";
      } else if (
        /\b(complete[d]?|finished|done)\b/.test(lower) &&
        !/\bnot (yet )?(complete|finished|done)/.test(lower)
      ) {
        status = "done";
        progress = 100;
      } else if (/\b(blocked|stopped|halted|waiting for|delayed)\b/.test(lower)) {
        status = "blocked";
      } else if (
        progress !== null ||
        /\b(started|ongoing|in progress|underway|began)\b/.test(lower)
      ) {
        status = "in_progress";
      }
      if (status === null && progress === null) continue;
      suggestions.push({
        taskId: task.id,
        proposedStatus: status,
        proposedProgress: progress,
        evidence: best.sentence,
        confidence: Math.round(40 + 40 * (best.hits / words.length)),
      });
    }
    return {
      extractedText,
      summary:
        suggestions.length > 0
          ? `Matched ${suggestions.length} task${suggestions.length === 1 ? "" : "s"} by keywords (offline reader).`
          : "No task could be matched (offline reader).",
      suggestions,
    };
  },
};

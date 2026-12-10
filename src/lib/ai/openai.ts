import "server-only";

import OpenAI from "openai";

import { pdfText } from "./pdf";
import type { AiInput, AiProvider, AiResult } from "./types";

const STATUSES = ["not_started", "in_progress", "blocked", "done"] as const;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["extracted_text", "summary", "suggestions"],
  properties: {
    extracted_text: {
      type: ["string", "null"],
      description: "All readable typed text from the attached file, verbatim. Null if no file.",
    },
    summary: { type: "string", description: "One or two sentences on what the update reports." },
    suggestions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task_id", "proposed_status", "proposed_progress", "evidence", "confidence"],
        properties: {
          task_id: { type: "string" },
          proposed_status: { type: ["string", "null"], enum: [...STATUSES, null] },
          proposed_progress: { type: ["integer", "null"], minimum: 0, maximum: 100 },
          evidence: { type: "string", description: "Exact words from the update that support it." },
          confidence: { type: "integer", minimum: 0, maximum: 100 },
        },
      },
    },
  },
} as const;

const INSTRUCTIONS = `You read field updates for solar construction projects and propose task progress changes.
Rules:
- Only use task_id values from the task list given. Never invent tasks.
- Propose a change only when the update states progress or status for that task. Skip tasks it does not mention.
- Use a percentage only when the update states one or states the work is complete (100). Otherwise set proposed_progress to null.
- "done" only when the update clearly says the work is finished. Use "blocked" when it reports a blocker for the task.
- Quote the supporting words exactly in evidence. Lower confidence when the match is uncertain.
- If a file is attached, copy its typed text into extracted_text. Do not read handwriting.`;

export function createOpenAiProvider(apiKey: string, model: string): AiProvider {
  const client = new OpenAI({ apiKey });
  return {
    name: `openai:${model}`,
    async analyze(input: AiInput): Promise<AiResult> {
      const taskList = input.tasks
        .map(
          (t) =>
            `${t.id} | ${t.phase} | ${t.name}${t.isMilestone ? " (milestone)" : ""} | ${t.status} | ${t.progress}%`,
        )
        .join("\n");
      const content: OpenAI.Responses.ResponseInputContent[] = [
        {
          type: "input_text",
          text: `Project: ${input.project.name} (${input.project.type})\nTasks (id | phase | name | status | progress):\n${taskList}`,
        },
      ];
      if (input.text) content.push({ type: "input_text", text: `Update text:\n${input.text}` });

      let localText: string | null = null;
      if (input.file) {
        const base64 = input.file.data.toString("base64");
        if (input.file.mime === "application/pdf") {
          // Typed PDFs carry a text layer; reading it locally keeps the request small and exact.
          localText = await pdfText(input.file.data).catch(() => "");
          if (localText) {
            content.push({ type: "input_text", text: `Text of attached PDF:\n${localText}` });
          } else {
            content.push({
              type: "input_file",
              filename: input.file.name,
              file_data: `data:application/pdf;base64,${base64}`,
            });
          }
        } else {
          content.push({
            type: "input_image",
            detail: "high",
            image_url: `data:${input.file.mime};base64,${base64}`,
          });
        }
      }

      const response = await client.responses.create({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        instructions: INSTRUCTIONS,
        input: [{ role: "user", content }],
        text: {
          format: { type: "json_schema", name: "praxia_update", strict: true, schema: SCHEMA },
        },
      });
      const parsed = JSON.parse(response.output_text) as {
        extracted_text: string | null;
        summary: string;
        suggestions: {
          task_id: string;
          proposed_status: (typeof STATUSES)[number] | null;
          proposed_progress: number | null;
          evidence: string;
          confidence: number;
        }[];
      };
      return {
        extractedText: input.file ? localText || parsed.extracted_text : null,
        summary: parsed.summary,
        suggestions: parsed.suggestions.map((s) => ({
          taskId: s.task_id,
          proposedStatus: s.proposed_status,
          proposedProgress: s.proposed_progress,
          evidence: s.evidence,
          confidence: s.confidence,
        })),
      };
    },
  };
}

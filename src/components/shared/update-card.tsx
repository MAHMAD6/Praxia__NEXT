import { Bot, FileText, ImageIcon, MessageSquareText, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { ConfidenceBadge, DecisionBadge, TaskStatusBadge } from "@/components/shared/badges";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { decideSuggestion } from "@/lib/actions";
import type { UpdateWithSuggestions } from "@/lib/data";
import { formatDateTime, TASK_STATUS_LABEL } from "@/lib/labels";
import { buttonVariants, inputClass } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

const SOURCE = {
  form: { icon: MessageSquareText, label: "Web form" },
  pdf: { icon: FileText, label: "PDF" },
  image: { icon: ImageIcon, label: "Image" },
} as const;

/**
 * One field update: the original exactly as received, what the AI read, and each suggestion with
 * its decision. Pending suggestions can be approved (optionally amended) or rejected.
 */
export function UpdateCard({
  update,
  showProject = false,
  canReview = false,
}: {
  update: UpdateWithSuggestions;
  showProject?: boolean;
  /** Show approve and reject controls (Project Manager, Director, Administrator). */
  canReview?: boolean;
}) {
  const source = SOURCE[update.source];
  const SourceIcon = source.icon;
  return (
    <article className="flex flex-col gap-4 rounded-card bg-surface p-4 shadow-card dash-in md:p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          {showProject ? (
            <Link
              href={`/projects/${update.project.id}/updates`}
              className="text-sm font-semibold hover:text-brand"
            >
              {update.project.code} · {update.project.name}
            </Link>
          ) : null}
          <span className="text-sm text-ink-muted tabular">
            Received {formatDateTime(update.createdAt)}
            {update.reportedBy ? ` · reported by ${update.reportedBy}` : ""}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge>
            <SourceIcon aria-hidden />
            {source.label}
          </Badge>
          {update.status === "failed" ? (
            <Badge tone="danger">
              <TriangleAlert aria-hidden />
              Not read
            </Badge>
          ) : null}
        </div>
      </header>

      {update.originalText ? (
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
            Original text
          </h3>
          <blockquote className="rounded-field border-s-4 border-hairline bg-ground px-3 py-2 text-sm whitespace-pre-line">
            {update.originalText}
          </blockquote>
        </section>
      ) : null}

      {update.fileKey ? (
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
            Original file
          </h3>
          <a
            href={`/api/updates/${update.id}/file`}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 self-start text-sm font-medium text-brand underline-offset-4 hover:underline"
          >
            <SourceIcon aria-hidden className="block-4 inline-4" />
            {update.fileName}
          </a>
          {update.extractedText ? (
            <details className="group rounded-field bg-ground px-3 py-2 text-sm">
              <summary className="font-medium text-ink-muted">Text read from the file</summary>
              <p className="mbs-2 overflow-y-auto whitespace-pre-line max-block-80">
                {update.extractedText}
              </p>
            </details>
          ) : null}
        </section>
      ) : null}

      {update.error ? (
        <p className="rounded-field bg-danger-tint px-3 py-2 text-sm text-danger">{update.error}</p>
      ) : null}

      {update.aiSummary ? (
        <p className="flex items-start gap-2 text-sm text-ink-muted">
          <Bot aria-hidden className="mbs-0.5 shrink-0 block-4 inline-4" />
          <span>{update.aiSummary}</span>
        </p>
      ) : null}

      {update.suggestions.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-bold tracking-wide text-ink-muted uppercase">
            Suggested task changes
          </h3>
          <ul className="flex flex-col gap-2">
            {[...update.suggestions]
              .sort((a, b) => Number(b.decision === "pending") - Number(a.decision === "pending"))
              .map((s) => (
                <li
                  key={s.id}
                  className={cn(
                    "flex flex-col gap-3 rounded-control p-3",
                    s.decision === "pending" ? "bg-brand-tint/60" : "bg-ground",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-col gap-1 min-inline-0">
                      <span className="font-semibold">{s.task?.name ?? s.taskName}</span>
                      <span className="flex flex-wrap items-center gap-1.5 text-sm text-ink-muted">
                        {s.previousStatus ? <TaskStatusBadge value={s.previousStatus} /> : null}
                        <span className="tabular">{s.previousProgress ?? 0}%</span>
                        <span aria-label="changes to">→</span>
                        {s.decision === "approved" ? (
                          <>
                            {s.appliedStatus ? <TaskStatusBadge value={s.appliedStatus} /> : null}
                            <span className="font-semibold text-ink tabular">
                              {s.appliedProgress}%
                            </span>
                          </>
                        ) : (
                          <>
                            {s.proposedStatus ? <TaskStatusBadge value={s.proposedStatus} /> : null}
                            <span className="font-semibold text-ink tabular">
                              {s.proposedProgress === null ? "no %" : `${s.proposedProgress}%`}
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.confidence !== null ? <ConfidenceBadge value={s.confidence} /> : null}
                      <DecisionBadge value={s.decision} />
                    </div>
                  </div>
                  {s.evidence ? (
                    <p className="text-sm text-ink-muted italic">“{s.evidence}”</p>
                  ) : null}
                  {s.decision === "pending" && !canReview ? null : s.decision === "pending" ? (
                    s.task ? (
                      <form action={decideSuggestion} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="id" value={s.id} />
                        <label className="flex flex-col gap-1 text-xs font-bold">
                          Status
                          <Select
                            name="status"
                            defaultValue={s.proposedStatus ?? s.task.status}
                            className="inline-40"
                          >
                            {Object.entries(TASK_STATUS_LABEL).map(([v, l]) => (
                              <option key={v} value={v}>
                                {l}
                              </option>
                            ))}
                          </Select>
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-bold">
                          Progress %
                          <input
                            name="progress"
                            type="number"
                            min={0}
                            max={100}
                            defaultValue={s.proposedProgress ?? s.task.progress}
                            className={cn(inputClass, "bg-surface inline-24")}
                          />
                        </label>
                        <button
                          type="submit"
                          name="decision"
                          value="approved"
                          className={buttonVariants({ size: "sm" })}
                        >
                          Approve
                        </button>
                        <button
                          type="submit"
                          name="decision"
                          value="rejected"
                          className={buttonVariants({ size: "sm", variant: "secondary" })}
                        >
                          Reject
                        </button>
                      </form>
                    ) : (
                      <form action={decideSuggestion}>
                        <input type="hidden" name="id" value={s.id} />
                        <p className="mbe-2 text-sm text-ink-muted">
                          The task was deleted, so this can only be rejected.
                        </p>
                        <button
                          type="submit"
                          name="decision"
                          value="rejected"
                          className={buttonVariants({ size: "sm", variant: "secondary" })}
                        >
                          Reject
                        </button>
                      </form>
                    )
                  ) : (
                    <p className="text-xs text-ink-muted tabular">
                      {s.decision === "approved" ? "Approved" : "Rejected"}{" "}
                      {formatDateTime(s.decidedAt)}
                    </p>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

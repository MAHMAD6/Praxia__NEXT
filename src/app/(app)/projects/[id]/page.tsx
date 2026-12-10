import { Flag } from "lucide-react";
import { notFound } from "next/navigation";
import Link from "next/link";

import { LateBadge, SeverityBadge, TaskStatusBadge } from "@/components/shared/badges";
import { Card, ProgressBar, Stat } from "@/components/shared/page";
import { getProjectSummary, getTasks, listIssues } from "@/lib/data";
import { formatDate, isLate, today, weightedProgress } from "@/lib/labels";
import { PHASES } from "@/lib/templates";
import { cn } from "@/lib/utils";

export default async function ProjectOverview({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const project = await getProjectSummary(id);
  if (!project) notFound();
  const [tasks, issues] = await Promise.all([
    getTasks(id),
    listIssues({ projectId: id, openOnly: true }),
  ]);
  const now = today();
  const late = tasks.filter((t) => isLate(t, now));
  const milestones = tasks.filter((t) => t.isMilestone);
  const phases = [...new Set([...PHASES, ...tasks.map((t) => t.phase)])]
    .map((phase) => {
      const own = tasks.filter((t) => t.phase === phase);
      return { phase, own, progress: weightedProgress(own) };
    })
    .filter((p) => p.own.length > 0);

  const details: [string, string][] = [
    ["Customer / site", project.customer ?? "—"],
    ["Location", project.location ?? "—"],
    [
      "Capacity",
      project.capacityKw ? `${Number(project.capacityKw).toLocaleString("en")} kW` : "—",
    ],
    ["Project manager", project.projectManager ?? "—"],
    ["Project director", project.projectDirector ?? "—"],
    ["Start", formatDate(project.startDate)],
    ["Target completion", formatDate(project.targetDate)],
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat label="Progress" value={`${project.progress}%`} hint="Weighted, validated" />
        <Stat
          label="Tasks done"
          value={`${tasks.filter((t) => !t.isMilestone && t.status === "done").length}/${tasks.filter((t) => !t.isMilestone).length}`}
          stagger={1}
        />
        <Stat
          label="Late tasks"
          value={late.length}
          tone={late.length ? "danger" : "verified"}
          stagger={2}
        />
        <Stat
          label="Open issues"
          value={issues.length}
          tone={issues.length ? "warning" : "neutral"}
          stagger={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4 min-inline-0">
          <Card title="Progress by phase">
            <ul className="flex flex-col gap-3">
              {phases.map((p) => (
                <li
                  key={p.phase}
                  className="grid grid-cols-1 items-center gap-1 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-4"
                >
                  <span className="text-sm font-medium">{p.phase}</span>
                  <ProgressBar value={p.progress} label={`${p.phase} progress`} />
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="Late tasks"
            action={
              <Link href={`/projects/${id}/tasks`} className="text-sm font-medium text-brand">
                All tasks
              </Link>
            }
          >
            {late.length === 0 ? (
              <p className="text-sm text-ink-muted">Nothing is late.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-hairline">
                {late.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex flex-col min-inline-0">
                      <Link
                        href={`/projects/${id}/tasks/${t.id}`}
                        className="truncate text-sm font-semibold hover:text-brand"
                      >
                        {t.name}
                      </Link>
                      <span className="text-xs text-ink-muted">
                        {t.owner ?? "No owner"} · due {formatDate(t.dueDate)}
                      </span>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <TaskStatusBadge value={t.status} />
                      <LateBadge />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {issues.length > 0 ? (
            <Card
              title="Open issues"
              action={
                <Link href={`/projects/${id}/issues`} className="text-sm font-medium text-brand">
                  Issue list
                </Link>
              }
            >
              <ul className="flex flex-col divide-y divide-hairline">
                {issues.slice(0, 5).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link
                      href={`/projects/${id}/issues/${i.id}`}
                      className="truncate text-sm font-semibold hover:text-brand"
                    >
                      {i.title}
                    </Link>
                    <SeverityBadge value={i.severity} />
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 min-inline-0">
          <Card title="Milestones">
            <ol className="flex flex-col">
              {milestones.map((m, i) => {
                const done = m.status === "done";
                const lateM = isLate(m, now);
                return (
                  <li key={m.id} className="relative flex gap-3 pbe-3 last:pbe-0">
                    {i < milestones.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute start-3.75 top-8 bottom-0 border-s-2 border-hairline"
                      />
                    ) : null}
                    <span
                      className={cn(
                        "z-10 flex shrink-0 items-center justify-center rounded-full block-8 inline-8",
                        done
                          ? "bg-verified-tint text-verified"
                          : lateM
                            ? "bg-danger-tint text-danger"
                            : "bg-neutral-tint text-ink-muted",
                      )}
                    >
                      <Flag aria-hidden className="block-4 inline-4" />
                    </span>
                    <div className="flex flex-col pbs-1 min-inline-0">
                      <span className={cn("text-sm font-semibold", done && "text-ink-muted")}>
                        {m.name}
                      </span>
                      <span
                        className={cn(
                          "text-xs tabular",
                          lateM ? "font-semibold text-danger" : "text-ink-muted",
                        )}
                      >
                        {done ? "Reached" : lateM ? "Missed" : "Due"} · {formatDate(m.dueDate)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
          <Card title="Details">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="text-end font-medium break-words">{v}</dd>
                </div>
              ))}
            </dl>
            {project.notes ? (
              <p className="text-sm whitespace-pre-line text-ink-muted">{project.notes}</p>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}

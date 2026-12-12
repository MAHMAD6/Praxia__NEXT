import { CalendarClock, Flag, FolderPlus, Inbox } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  PlannedActualChart,
  SeverityChart,
  TaskStatusChart,
} from "@/components/shared/dashboard-charts";
import { LateBadge, ProjectStatusBadge, SeverityBadge } from "@/components/shared/badges";
import { Card, EmptyState, Page, PageHeader, ProgressBar, Stat } from "@/components/shared/page";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { getDashboard } from "@/lib/data";
import { formatDate, PROJECT_TYPE_LABEL, today } from "@/lib/labels";
import { buttonVariants } from "@/lib/ui/styles";

export const metadata: Metadata = { title: "Dashboard" };

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export default async function DashboardPage() {
  const [data, user] = await Promise.all([getDashboard(), requireUser()]);
  const now = today();

  if (data.projects.length === 0) {
    return (
      <Page>
        <PageHeader title="Dashboard" />
        <EmptyState
          icon={<FolderPlus />}
          title="No projects yet"
          action={
            can(user.role, "project.manage") ? (
              <Link href="/projects/new" className={buttonVariants()}>
                Create a project
              </Link>
            ) : null
          }
        >
          Create a rooftop or ground-mounted project to get its standard plan of tasks and
          milestones.
        </EmptyState>
      </Page>
    );
  }

  const critical = data.openIssues.filter(
    (i) => i.severity === "critical" || i.severity === "high",
  ).length;

  return (
    <Page>
      <PageHeader
        title="Dashboard"
        description={`Portfolio on ${formatDate(now)}`}
        actions={
          data.pendingReviews > 0 && can(user.role, "update.review") ? (
            <Link href="/review" className={buttonVariants()}>
              <Inbox aria-hidden className="block-4 inline-4" />
              Review {data.pendingReviews} suggestion{data.pendingReviews === 1 ? "" : "s"}
            </Link>
          ) : null
        }
      />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat
          label="Active projects"
          value={data.activeCount}
          hint={`${data.projects.length} in total`}
          stagger={0}
        />
        <Stat
          label="Average progress"
          value={`${data.avgProgress}%`}
          hint="Projects not yet completed"
          stagger={1}
        />
        <Stat
          label="Late tasks"
          value={data.late.length}
          tone={data.late.length > 0 ? "danger" : "verified"}
          hint="Past due and not done"
          stagger={2}
        />
        <Stat
          label="Open issues"
          value={data.openIssues.length}
          tone={critical > 0 ? "warning" : "neutral"}
          hint={`${critical} high or critical`}
          stagger={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card
          title="Planned vs actual"
          className="dash-in"
          style={{ "--stagger": 3 } as React.CSSProperties}
        >
          <p className="-mbs-2 text-sm text-ink-muted">
            Planned: share of work due by today. Actual: approved progress.
          </p>
          <PlannedActualChart data={data.charts.byProject} />
        </Card>
        <Card title="Tasks by status" className="dash-in" style={{ "--stagger": 4 } as React.CSSProperties}>
          <TaskStatusChart counts={data.charts.statusCounts} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          className="dash-in"
          style={{ "--stagger": 4 } as React.CSSProperties}
          title="Late tasks"
          action={<span className="text-sm text-ink-muted tabular">{data.late.length}</span>}
        >
          {data.late.length === 0 ? (
            <p className="text-sm text-ink-muted">Nothing is late. Good.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-hairline">
              {data.late.slice(0, 8).map((t) => (
                <li key={t.id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="flex flex-col gap-0.5 min-inline-0">
                    <Link
                      href={`/projects/${t.projectId}/tasks/${t.id}`}
                      className="truncate text-sm font-semibold text-ink hover:text-brand"
                    >
                      {t.name}
                    </Link>
                    <span className="truncate text-xs text-ink-muted">
                      {t.projectCode} · {t.projectName} · {t.owner ?? "No owner"}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <LateBadge />
                    <span className="text-xs text-danger tabular">
                      {daysBetween(t.dueDate!, now)} d · due {formatDate(t.dueDate)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          className="dash-in"
          style={{ "--stagger": 5 } as React.CSSProperties}
          title="Upcoming milestones"
          action={<span className="text-sm text-ink-muted">Next 30 days</span>}
        >
          {data.milestones.length === 0 ? (
            <p className="text-sm text-ink-muted">No milestones due in the next 30 days.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-hairline">
              {data.milestones.slice(0, 8).map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-3 min-inline-0">
                    <span className="flex shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand block-8 inline-8">
                      <Flag aria-hidden className="block-4 inline-4" />
                    </span>
                    <div className="flex flex-col min-inline-0">
                      <span className="truncate text-sm font-semibold">{m.name}</span>
                      <span className="truncate text-xs text-ink-muted">
                        {m.projectCode} · {m.projectName}
                      </span>
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-ink-muted tabular">
                    <CalendarClock aria-hidden className="block-4 inline-4" />
                    {formatDate(m.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card
          className="dash-in"
          style={{ "--stagger": 6 } as React.CSSProperties}
        title="Project progress"
        action={
          <Link href="/projects" className="text-sm font-medium text-brand">
            All projects
          </Link>
        }
      >
        <ul className="flex flex-col divide-y divide-hairline">
          {data.projects.map((p) => (
            <li
              key={p.id}
              className="grid grid-cols-1 items-center gap-2 py-3 md:grid-cols-[minmax(0,1fr)_14rem_8rem] md:gap-4"
            >
              <div className="flex flex-col gap-0.5 min-inline-0">
                <Link
                  href={`/projects/${p.id}`}
                  className="truncate font-semibold text-ink hover:text-brand"
                >
                  {p.name}
                </Link>
                <span className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                  <span className="tabular">{p.code}</span>
                  <span>{PROJECT_TYPE_LABEL[p.type]}</span>
                  {p.lateTasks > 0 ? (
                    <span className="font-semibold text-danger">{p.lateTasks} late</span>
                  ) : null}
                  {p.openIssues > 0 ? <span>{p.openIssues} open issues</span> : null}
                </span>
              </div>
              <ProgressBar value={p.progress} label={`${p.name} progress`} />
              <div className="md:justify-self-end">
                <ProjectStatusBadge value={p.status} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {data.openIssues.length > 0 ? (
        <Card
          className="dash-in"
          style={{ "--stagger": 7 } as React.CSSProperties}
          title="Top open issues"
          action={
            <Link href="/issues" className="text-sm font-medium text-brand">
              All issues
            </Link>
          }
        >
          <SeverityChart counts={data.charts.severityCounts} />
          <ul className="flex flex-col divide-y divide-hairline">
            {data.openIssues.slice(0, 5).map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex flex-col min-inline-0">
                  <Link
                    href={`/projects/${i.projectId}/issues/${i.id}`}
                    className="truncate text-sm font-semibold hover:text-brand"
                  >
                    {i.title}
                  </Link>
                  <span className="truncate text-xs text-ink-muted">
                    {i.projectCode} · {i.owner ?? "No owner"}
                  </span>
                </div>
                <SeverityBadge value={i.severity} />
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </Page>
  );
}

import { Archive, FolderPlus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProjectStatusBadge } from "@/components/shared/badges";
import { EmptyState, Page, PageHeader, ProgressBar } from "@/components/shared/page";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { projectStatus, projectType, type ProjectStatus, type ProjectType } from "@/db/schema";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { listProjects } from "@/lib/data";
import { formatDate, PROJECT_STATUS_LABEL, PROJECT_TYPE_LABEL } from "@/lib/labels";
import { buttonVariants, chipVariants } from "@/lib/ui/styles";

export const metadata: Metadata = { title: "Projects" };

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

export default async function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const type = pick<ProjectType>(sp.type, projectType.enumValues);
  const status = pick<ProjectStatus>(sp.status, projectStatus.enumValues);
  const archived = sp.archived === "1";
  const user = await requireUser();
  const manage = can(user.role, "project.manage");
  const rows = await listProjects({ q: q || undefined, type, status, archived });

  const href = (next: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = {
      q: q || undefined,
      type,
      status,
      archived: archived ? "1" : undefined,
      ...next,
    };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/projects?${s}` : "/projects";
  };
  const filtered = !!(q || type || status);

  return (
    <Page>
      <PageHeader
        title={archived ? "Archived projects" : "Projects"}
        actions={
          manage ? (
            <Link href="/projects/new" className={buttonVariants()}>
              <FolderPlus aria-hidden className="block-4 inline-4" />
              New project
            </Link>
          ) : null
        }
      />

      <div className="flex flex-col gap-3">
        <form action="/projects" className="flex gap-2" role="search">
          {type ? <input type="hidden" name="type" value={type} /> : null}
          {status ? <input type="hidden" name="status" value={status} /> : null}
          {archived ? <input type="hidden" name="archived" value="1" /> : null}
          <div className="flex-1">
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search by name, ID, customer or location"
              aria-label="Search projects"
              icon={<Search />}
              className="bg-surface"
            />
          </div>
          <button type="submit" className={buttonVariants({ variant: "secondary" })}>
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2" aria-label="Filters">
          <span className="text-sm font-semibold text-ink-muted">Type</span>
          <Link
            href={href({ type: undefined })}
            className={chipVariants({ selected: !type })}
            aria-current={!type ? "true" : undefined}
          >
            All
          </Link>
          {projectType.enumValues.map((t) => (
            <Link
              key={t}
              href={href({ type: t })}
              className={chipVariants({ selected: type === t })}
              aria-current={type === t ? "true" : undefined}
            >
              {PROJECT_TYPE_LABEL[t]}
            </Link>
          ))}
          <span className="ms-2 text-sm font-semibold text-ink-muted">Status</span>
          <Link
            href={href({ status: undefined })}
            className={chipVariants({ selected: !status })}
            aria-current={!status ? "true" : undefined}
          >
            All
          </Link>
          {projectStatus.enumValues.map((s) => (
            <Link
              key={s}
              href={href({ status: s })}
              className={chipVariants({ selected: status === s })}
              aria-current={status === s ? "true" : undefined}
            >
              {PROJECT_STATUS_LABEL[s]}
            </Link>
          ))}
          <Link
            href={href({ archived: archived ? undefined : "1" })}
            className={`ms-auto ${chipVariants({ selected: archived })}`}
            aria-current={archived ? "true" : undefined}
          >
            <Archive aria-hidden className="block-4 inline-4" />
            {archived ? "Showing archived" : "Show archived"}
          </Link>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={archived ? <Archive /> : <FolderPlus />}
          title={
            filtered ? "No projects match" : archived ? "No archived projects" : "No projects yet"
          }
          action={
            filtered ? (
              <Link
                href={href({ q: undefined, type: undefined, status: undefined })}
                className={buttonVariants({ variant: "secondary" })}
              >
                Clear filters
              </Link>
            ) : archived || !manage ? null : (
              <Link href="/projects/new" className={buttonVariants()}>
                Create a project
              </Link>
            )
          }
        >
          {filtered ? "Try another search or clear the filters." : null}
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((p, i) => (
            <li
              key={p.id}
              className="dash-in min-inline-0"
              style={{ "--stagger": Math.min(i, 8) } as React.CSSProperties}
            >
              <Link
                href={`/projects/${p.id}`}
                className="flex flex-col gap-4 rounded-card bg-surface p-4 text-ink no-underline shadow-card lift block-full md:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-0.5 min-inline-0">
                    <span className="text-xs font-semibold text-ink-muted tabular">{p.code}</span>
                    <span className="truncate font-display text-lg font-bold">{p.name}</span>
                    <span className="truncate text-sm text-ink-muted">
                      {[p.customer, p.location].filter(Boolean).join(" · ") || "—"}
                    </span>
                  </div>
                  <ProjectStatusBadge value={p.status} />
                </div>
                <ProgressBar value={p.progress} label={`${p.name} progress`} />
                <div className="flex flex-wrap gap-1.5">
                  <Badge>{PROJECT_TYPE_LABEL[p.type]}</Badge>
                  {p.capacityKw ? (
                    <Badge>{Number(p.capacityKw).toLocaleString("en")} kW</Badge>
                  ) : null}
                  {p.lateTasks > 0 ? <Badge tone="danger">{p.lateTasks} late</Badge> : null}
                  {p.openIssues > 0 ? <Badge tone="warning">{p.openIssues} issues</Badge> : null}
                  {p.pendingReviews > 0 ? (
                    <Badge tone="brand">{p.pendingReviews} to review</Badge>
                  ) : null}
                  {p.archivedAt ? (
                    <Badge tone="dashed">
                      <Archive aria-hidden />
                      Archived
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-ink-muted">
                  {p.nextMilestone
                    ? `Next: ${p.nextMilestone.name}, ${formatDate(p.nextMilestone.dueDate)}`
                    : `Target ${formatDate(p.targetDate)}`}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}

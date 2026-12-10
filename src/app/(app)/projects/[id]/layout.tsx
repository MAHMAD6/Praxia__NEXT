import { Archive, ArchiveRestore, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectStatusBadge } from "@/components/shared/badges";
import { Page } from "@/components/shared/page";
import { ProjectTabs } from "@/components/shared/project-tabs";
import { Badge } from "@/components/ui/badge";
import { setArchived } from "@/lib/actions";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";

import { getProject, getProjectSummary } from "@/lib/data";
import { PROJECT_TYPE_LABEL } from "@/lib/labels";
import { buttonVariants } from "@/lib/ui/styles";

export async function generateMetadata({
  params,
}: LayoutProps<"/projects/[id]">): Promise<Metadata> {
  const project = await getProject((await params).id);
  const name = project?.name ?? "Project";
  return { title: { absolute: `${name} · PRAXIA`, template: `%s · ${name} · PRAXIA` } };
}

export default async function ProjectLayout({ params, children }: LayoutProps<"/projects/[id]">) {
  const { id } = await params;
  const [project, user] = await Promise.all([getProjectSummary(id), requireUser()]);
  if (!project) notFound();
  const manage = can(user.role, "project.manage");
  const archive = setArchived.bind(null, project.id, !project.archivedAt);

  return (
    <Page>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5 min-inline-0">
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <Link href="/projects" className="font-medium hover:text-ink">
              Projects
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold tabular">{project.code}</span>
          </div>
          <h1 className="text-3xl md:text-4xl">{project.name}</h1>
          <div className="flex flex-wrap gap-1.5">
            <ProjectStatusBadge value={project.status} />
            <Badge>{PROJECT_TYPE_LABEL[project.type]}</Badge>
            {project.archivedAt ? (
              <Badge tone="dashed">
                <Archive aria-hidden />
                Archived
              </Badge>
            ) : null}
          </div>
        </div>
        {manage ? (
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/projects/${project.id}/edit`}
            className={buttonVariants({ variant: "secondary" })}
          >
            <Pencil aria-hidden className="block-4 inline-4" />
            Edit
          </Link>
          <form action={archive}>
            <button type="submit" className={buttonVariants({ variant: "ghost" })}>
              {project.archivedAt ? (
                <>
                  <ArchiveRestore aria-hidden className="block-4 inline-4" />
                  Restore
                </>
              ) : (
                <>
                  <Archive aria-hidden className="block-4 inline-4" />
                  Archive
                </>
              )}
            </button>
          </form>
        </div>
        ) : null}
      </div>
      <ProjectTabs
        id={project.id}
        counts={{ review: project.pendingReviews, issues: project.openIssues }}
      />
      {children}
    </Page>
  );
}

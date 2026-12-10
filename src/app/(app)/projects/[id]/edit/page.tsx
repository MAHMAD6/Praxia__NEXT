import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requirePermissionOr403 } from "@/lib/auth/guard";
import { Card, Page, PageHeader } from "@/components/shared/page";
import { ProjectForm } from "@/components/shared/project-form";
import { updateProject } from "@/lib/actions";
import { getProject } from "@/lib/data";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: PageProps<"/projects/[id]/edit">) {
  await requirePermissionOr403("project.manage");
  const { id } = await params;
  const project = await getProject(id);
  if (!project) notFound();
  return (
    <Page className="max-inline-3xl">
      <PageHeader eyebrow={project.code} title="Edit project" />
      <Card>
        <ProjectForm
          action={updateProject.bind(null, project.id)}
          project={project}
          cancelHref={`/projects/${project.id}`}
        />
      </Card>
    </Page>
  );
}

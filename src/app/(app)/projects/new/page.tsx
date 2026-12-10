import type { Metadata } from "next";

import { requirePermissionOr403 } from "@/lib/auth/guard";
import { Card, Page, PageHeader } from "@/components/shared/page";
import { ProjectForm } from "@/components/shared/project-form";
import { createProject } from "@/lib/actions";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  await requirePermissionOr403("project.manage");
  return (
    <Page className="max-inline-3xl">
      <PageHeader
        title="New project"
        description="Choose a template to generate the standard plan."
      />
      <Card>
        <ProjectForm action={createProject} cancelHref="/projects" />
      </Card>
    </Page>
  );
}

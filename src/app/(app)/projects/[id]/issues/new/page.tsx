import type { Metadata } from "next";

import { IssueForm } from "@/components/shared/issue-form";
import { requirePermissionOr403 } from "@/lib/auth/guard";
import { Card } from "@/components/shared/page";
import { saveIssue } from "@/lib/actions";
import { getTasks } from "@/lib/data";

export const metadata: Metadata = { title: "Add issue" };

export default async function NewIssuePage({ params }: PageProps<"/projects/[id]/issues/new">) {
  await requirePermissionOr403("issue.manage");
  const { id } = await params;
  const tasks = await getTasks(id);
  return (
    <Card title="Add issue" className="max-inline-3xl">
      <IssueForm
        action={saveIssue.bind(null, id, null)}
        tasks={tasks}
        cancelHref={`/projects/${id}/issues`}
      />
    </Card>
  );
}

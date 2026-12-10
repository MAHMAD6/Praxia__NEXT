import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IssueForm } from "@/components/shared/issue-form";
import { Card } from "@/components/shared/page";
import { saveIssue } from "@/lib/actions";
import { getIssue, getTasks } from "@/lib/data";
import { formatDateTime } from "@/lib/labels";

export const metadata: Metadata = { title: "Edit issue" };

export default async function EditIssuePage({
  params,
}: PageProps<"/projects/[id]/issues/[issueId]">) {
  const { id, issueId } = await params;
  const [issue, tasks] = await Promise.all([getIssue(id, issueId), getTasks(id)]);
  if (!issue) notFound();
  return (
    <Card
      title="Edit issue"
      className="max-inline-3xl"
      action={
        <span className="text-xs text-ink-muted">Logged {formatDateTime(issue.createdAt)}</span>
      }
    >
      <IssueForm
        action={saveIssue.bind(null, id, issue.id)}
        issue={issue}
        tasks={tasks}
        cancelHref={`/projects/${id}/issues`}
      />
    </Card>
  );
}

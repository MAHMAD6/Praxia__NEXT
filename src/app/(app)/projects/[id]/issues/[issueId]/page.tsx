import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { IssueForm } from "@/components/shared/issue-form";
import { IssueStatusBadge, SeverityBadge } from "@/components/shared/badges";
import { Card, DetailList } from "@/components/shared/page";
import { saveIssue } from "@/lib/actions";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { getIssue, getTasks } from "@/lib/data";
import { formatDate, formatDateTime } from "@/lib/labels";

export const metadata: Metadata = { title: "Edit issue" };

export default async function EditIssuePage({
  params,
}: PageProps<"/projects/[id]/issues/[issueId]">) {
  const { id, issueId } = await params;
  const [issue, tasks, user] = await Promise.all([
    getIssue(id, issueId),
    getTasks(id),
    requireUser(),
  ]);
  if (!issue) notFound();
  if (!can(user.role, "issue.manage")) {
    return (
      <Card title={issue.title} className="max-inline-3xl">
        <DetailList
          items={[
            ["Severity", <SeverityBadge key="s" value={issue.severity} />],
            ["Status", <IssueStatusBadge key="t" value={issue.status} />],
            ["Owner", issue.owner ?? "—"],
            ["Due", formatDate(issue.dueDate)],
            ["Related task", tasks.find((t) => t.id === issue.taskId)?.name ?? "—"],
            ["Logged", formatDateTime(issue.createdAt)],
          ]}
        />
        {issue.description ? (
          <p className="text-sm whitespace-pre-line">{issue.description}</p>
        ) : null}
      </Card>
    );
  }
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

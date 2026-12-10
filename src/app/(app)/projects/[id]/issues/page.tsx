import { Plus, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { IssueTable } from "@/components/shared/issue-table";
import { EmptyState } from "@/components/shared/page";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { listIssues } from "@/lib/data";
import { buttonVariants } from "@/lib/ui/styles";

export const metadata: Metadata = { title: "Issues" };

export default async function ProjectIssuesPage({ params }: PageProps<"/projects/[id]/issues">) {
  const { id } = await params;
  const [issues, user] = await Promise.all([listIssues({ projectId: id }), requireUser()]);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-muted">Ordered by severity, most severe first.</p>
        {can(user.role, "issue.manage") ? (
          <Link href={`/projects/${id}/issues/new`} className={buttonVariants()}>
            <Plus aria-hidden className="block-4 inline-4" />
            Add issue
          </Link>
        ) : null}
      </div>
      {issues.length === 0 ? (
        <EmptyState icon={<ShieldCheck />} title="No issues logged">
          Log blockers, risks and defects with a severity, owner and status.
        </EmptyState>
      ) : (
        <IssueTable issues={issues} />
      )}
    </div>
  );
}

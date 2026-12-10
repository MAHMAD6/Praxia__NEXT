import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { IssueTable } from "@/components/shared/issue-table";
import { EmptyState, Page, PageHeader } from "@/components/shared/page";
import { issueSeverity, issueStatus, type IssueSeverity, type IssueStatus } from "@/db/schema";
import { listIssues } from "@/lib/data";
import { ISSUE_STATUS_LABEL, SEVERITY_LABEL } from "@/lib/labels";
import { chipVariants } from "@/lib/ui/styles";

export const metadata: Metadata = { title: "Issues" };

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

export default async function IssuesPage({ searchParams }: PageProps<"/issues">) {
  const sp = await searchParams;
  const severity = pick<IssueSeverity>(sp.severity, issueSeverity.enumValues);
  const status = pick<IssueStatus>(sp.status, issueStatus.enumValues);
  const all = sp.status === "all";
  const issues = await listIssues({ severity, status, openOnly: !status && !all });

  const href = (next: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { severity, status: all ? "all" : status, ...next };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `/issues?${s}` : "/issues";
  };

  return (
    <Page>
      <PageHeader
        title="Issues"
        description="All projects. Add issues from a project's Issues tab."
      />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink-muted">Severity</span>
        <Link
          href={href({ severity: undefined })}
          className={chipVariants({ selected: !severity })}
        >
          All
        </Link>
        {issueSeverity.enumValues.map((s) => (
          <Link
            key={s}
            href={href({ severity: s })}
            className={chipVariants({ selected: severity === s })}
          >
            {SEVERITY_LABEL[s]}
          </Link>
        ))}
        <span className="ms-2 text-sm font-semibold text-ink-muted">Status</span>
        <Link
          href={href({ status: undefined })}
          className={chipVariants({ selected: !status && !all })}
        >
          Open
        </Link>
        {issueStatus.enumValues.map((s) => (
          <Link
            key={s}
            href={href({ status: s })}
            className={chipVariants({ selected: status === s })}
          >
            {ISSUE_STATUS_LABEL[s]}
          </Link>
        ))}
        <Link href={href({ status: "all" })} className={chipVariants({ selected: all })}>
          Any status
        </Link>
      </div>
      {issues.length === 0 ? (
        <EmptyState icon={<ShieldCheck />} title="No issues match">
          Try another filter.
        </EmptyState>
      ) : (
        <IssueTable issues={issues} showProject />
      )}
    </Page>
  );
}

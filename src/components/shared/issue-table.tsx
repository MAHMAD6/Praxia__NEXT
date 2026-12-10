import Link from "next/link";

import { IssueStatusBadge, SeverityBadge } from "@/components/shared/badges";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { IssueRow } from "@/lib/data";
import { formatDate, today } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function IssueTable({
  issues,
  showProject = false,
}: {
  issues: IssueRow[];
  showProject?: boolean;
}) {
  const now = today();
  return (
    <Table className="min-inline-[44rem]">
      <TableHeader>
        <TableRow>
          <TableHead className="inline-[36%]">Issue</TableHead>
          {showProject ? <TableHead>Project</TableHead> : null}
          <TableHead>Severity</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Due</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {issues.map((i) => {
          const overdue =
            !!i.dueDate && i.dueDate < now && (i.status === "open" || i.status === "in_progress");
          return (
            <TableRow key={i.id} className="hover:bg-ground/60">
              <TableCell>
                <Link
                  href={`/projects/${i.projectId}/issues/${i.id}`}
                  className="font-semibold text-ink hover:text-brand"
                >
                  {i.title}
                </Link>
                {i.taskName ? <p className="text-xs text-ink-muted">Task: {i.taskName}</p> : null}
              </TableCell>
              {showProject ? (
                <TableCell className="text-ink-muted">
                  <Link href={`/projects/${i.projectId}`} className="hover:text-brand">
                    <span className="tabular">{i.projectCode}</span> · {i.projectName}
                  </Link>
                </TableCell>
              ) : null}
              <TableCell>
                <SeverityBadge value={i.severity} />
              </TableCell>
              <TableCell className="text-ink-muted">{i.owner ?? "—"}</TableCell>
              <TableCell
                className={cn("whitespace-nowrap tabular", overdue && "font-semibold text-danger")}
              >
                {formatDate(i.dueDate)}
                {overdue ? <span className="sr-only"> (overdue)</span> : null}
              </TableCell>
              <TableCell>
                <IssueStatusBadge value={i.status} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

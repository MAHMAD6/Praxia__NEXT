import { Download, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { LateBadge, MilestoneBadge, TaskStatusBadge } from "@/components/shared/badges";
import { ProgressBar } from "@/components/shared/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { getTasks } from "@/lib/data";
import { formatDate, isLate, today } from "@/lib/labels";
import { PHASES } from "@/lib/templates";
import { buttonVariants } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage({ params }: PageProps<"/projects/[id]/tasks">) {
  const { id } = await params;
  const [tasks, user] = await Promise.all([getTasks(id), requireUser()]);
  const manage = can(user.role, "task.manage");
  const now = today();
  const phases = [...new Set([...PHASES, ...tasks.map((t) => t.phase)])].filter((p) =>
    tasks.some((t) => t.phase === p),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-muted">
          {tasks.length} tasks and milestones. {manage ? "Select a task to change its dates, owner or status." : "Read-only for your role."}
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/projects/${id}/tasks.csv`}
            className={buttonVariants({ variant: "secondary" })}
            download
          >
            <Download aria-hidden className="block-4 inline-4" />
            Export CSV
          </a>
          {manage ? (
            <Link href={`/projects/${id}/tasks/new`} className={buttonVariants()}>
              <Plus aria-hidden className="block-4 inline-4" />
              Add task
            </Link>
          ) : null}
        </div>
      </div>

      {phases.map((phase) => (
        <section key={phase} className="flex flex-col gap-2">
          <h2 className="text-lg">{phase}</h2>
          <Table className="min-inline-[46rem]">
            <TableHeader>
              <TableRow>
                <TableHead className="inline-[34%]">Task</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="inline-40">Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks
                .filter((t) => t.phase === phase)
                .map((t) => {
                  const late = isLate(t, now);
                  return (
                    <TableRow key={t.id} className="hover:bg-ground/60">
                      <TableCell>
                        <Link
                          href={`/projects/${id}/tasks/${t.id}`}
                          className="flex flex-wrap items-center gap-2 font-semibold text-ink hover:text-brand"
                        >
                          {t.name}
                          {t.isMilestone ? <MilestoneBadge /> : null}
                        </Link>
                      </TableCell>
                      <TableCell className="text-ink-muted">{t.owner ?? "—"}</TableCell>
                      <TableCell className="whitespace-nowrap tabular">
                        {formatDate(t.startDate)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "whitespace-nowrap tabular",
                          late && "font-semibold text-danger",
                        )}
                      >
                        {formatDate(t.dueDate)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <TaskStatusBadge value={t.status} />
                          {late ? <LateBadge /> : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <ProgressBar value={t.progress} label={`${t.name} progress`} />
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </section>
      ))}
    </div>
  );
}

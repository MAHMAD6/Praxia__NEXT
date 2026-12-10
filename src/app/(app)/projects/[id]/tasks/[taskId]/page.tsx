import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MilestoneBadge, TaskStatusBadge } from "@/components/shared/badges";
import { Card, DetailList, ProgressBar } from "@/components/shared/page";
import { TaskForm } from "@/components/shared/task-form";
import { deleteTask, saveTask } from "@/lib/actions";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { getTask, getTasks } from "@/lib/data";
import { formatDate, formatDateTime } from "@/lib/labels";
import { PHASES } from "@/lib/templates";
import { buttonVariants } from "@/lib/ui/styles";

export const metadata: Metadata = { title: "Edit task" };

export default async function EditTaskPage({ params }: PageProps<"/projects/[id]/tasks/[taskId]">) {
  const { id, taskId } = await params;
  const [task, tasks, user] = await Promise.all([
    getTask(id, taskId),
    getTasks(id),
    requireUser(),
  ]);
  if (!task) notFound();
  if (!can(user.role, "task.manage")) {
    return (
      <Card title={task.name} className="max-inline-3xl">
        <DetailList
          items={[
            ["Phase", task.phase],
            ["Owner", task.owner ?? "—"],
            ["Start", formatDate(task.startDate)],
            ["Due", formatDate(task.dueDate)],
            ["Status", <TaskStatusBadge key="s" value={task.status} />],
            ["Progress", <ProgressBar key="p" value={task.progress} />],
            ["Type", task.isMilestone ? <MilestoneBadge key="m" /> : "Task"],
            ["Last changed", formatDateTime(task.updatedAt)],
          ]}
        />
      </Card>
    );
  }
  const phases = [...new Set([...PHASES, ...tasks.map((t) => t.phase)])];
  return (
    <div className="flex flex-col gap-4 max-inline-3xl">
      <Card
        title={task.name}
        action={
          <span className="text-xs text-ink-muted">Changed {formatDateTime(task.updatedAt)}</span>
        }
      >
        <TaskForm
          action={saveTask.bind(null, id, task.id)}
          task={task}
          phases={phases}
          cancelHref={`/projects/${id}/tasks`}
        />
      </Card>
      <form action={deleteTask.bind(null, id, task.id)} className="self-start">
        <button type="submit" className={buttonVariants({ variant: "ghost" }) + " text-danger"}>
          <Trash2 aria-hidden className="block-4 inline-4" />
          Delete task
        </button>
      </form>
    </div>
  );
}

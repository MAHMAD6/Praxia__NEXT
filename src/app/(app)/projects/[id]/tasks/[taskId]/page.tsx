import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Card } from "@/components/shared/page";
import { TaskForm } from "@/components/shared/task-form";
import { deleteTask, saveTask } from "@/lib/actions";
import { getTask, getTasks } from "@/lib/data";
import { formatDateTime } from "@/lib/labels";
import { PHASES } from "@/lib/templates";
import { buttonVariants } from "@/lib/ui/styles";

export const metadata: Metadata = { title: "Edit task" };

export default async function EditTaskPage({ params }: PageProps<"/projects/[id]/tasks/[taskId]">) {
  const { id, taskId } = await params;
  const [task, tasks] = await Promise.all([getTask(id, taskId), getTasks(id)]);
  if (!task) notFound();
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

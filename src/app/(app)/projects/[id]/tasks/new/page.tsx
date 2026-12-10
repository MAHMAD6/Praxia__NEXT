import type { Metadata } from "next";

import { requirePermissionOr403 } from "@/lib/auth/guard";
import { Card } from "@/components/shared/page";
import { TaskForm } from "@/components/shared/task-form";
import { saveTask } from "@/lib/actions";
import { getTasks } from "@/lib/data";
import { PHASES } from "@/lib/templates";

export const metadata: Metadata = { title: "Add task" };

export default async function NewTaskPage({ params }: PageProps<"/projects/[id]/tasks/new">) {
  await requirePermissionOr403("task.manage");
  const { id } = await params;
  const tasks = await getTasks(id);
  const phases = [...new Set([...PHASES, ...tasks.map((t) => t.phase)])];
  return (
    <Card title="Add task" className="max-inline-3xl">
      <TaskForm
        action={saveTask.bind(null, id, null)}
        phases={phases}
        cancelHref={`/projects/${id}/tasks`}
      />
    </Card>
  );
}

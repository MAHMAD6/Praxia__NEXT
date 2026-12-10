"use client";

import Link from "next/link";

import { ActionForm, Field, SubmitButton } from "@/components/shared/form";
import { Input, Select } from "@/components/ui/input";
import type { Task } from "@/db/schema";
import type { FormState } from "@/lib/actions";
import { TASK_STATUS_LABEL } from "@/lib/labels";
import { buttonVariants } from "@/lib/ui/styles";

export function TaskForm({
  action,
  task,
  phases,
  cancelHref,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  task?: Task;
  phases: string[];
  cancelHref: string;
}) {
  return (
    <ActionForm action={action}>
      {(state, pending) => {
        const e = state.fieldErrors ?? {};
        return (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Task name" name="name" error={e.name} className="sm:col-span-2">
                <Input id="name" name="name" defaultValue={task?.name} aria-invalid={!!e.name} />
              </Field>
              <Field label="Phase" name="phase" error={e.phase}>
                <Select id="phase" name="phase" defaultValue={task?.phase ?? phases[0]}>
                  {phases.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Owner" name="owner" optional>
                <Input id="owner" name="owner" defaultValue={task?.owner ?? ""} />
              </Field>
              <Field label="Start date" name="startDate" error={e.startDate} optional>
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  defaultValue={task?.startDate ?? ""}
                />
              </Field>
              <Field label="Due date" name="dueDate" error={e.dueDate} optional>
                <Input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  defaultValue={task?.dueDate ?? ""}
                  aria-invalid={!!e.dueDate}
                />
              </Field>
              <Field label="Status" name="status">
                <Select id="status" name="status" defaultValue={task?.status ?? "not_started"}>
                  {Object.entries(TASK_STATUS_LABEL).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Progress (%)" name="progress" error={e.progress} hint="Done sets 100%.">
                <Input
                  id="progress"
                  name="progress"
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  defaultValue={task?.progress ?? 0}
                  aria-invalid={!!e.progress}
                />
              </Field>
              <Field
                label="Weight"
                name="weight"
                error={e.weight}
                hint="Share of project progress. Milestones usually 0."
              >
                <Input
                  id="weight"
                  name="weight"
                  type="number"
                  min={0}
                  max={100}
                  defaultValue={task?.weight ?? 1}
                />
              </Field>
              <label className="flex items-center gap-3 self-end text-sm font-bold control-height">
                <input
                  type="checkbox"
                  name="isMilestone"
                  defaultChecked={task?.isMilestone}
                  className="accent-brand block-5 inline-5"
                />
                This is a milestone
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <SubmitButton pending={pending}>{task ? "Save task" : "Add task"}</SubmitButton>
              <Link href={cancelHref} className={buttonVariants({ variant: "ghost" })}>
                Cancel
              </Link>
            </div>
          </>
        );
      }}
    </ActionForm>
  );
}

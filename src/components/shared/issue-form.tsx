"use client";

import Link from "next/link";

import { ActionForm, Field, SubmitButton } from "@/components/shared/form";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { Issue } from "@/db/schema";
import type { FormState } from "@/lib/actions";
import { ISSUE_STATUS_LABEL, SEVERITY_LABEL } from "@/lib/labels";
import { buttonVariants } from "@/lib/ui/styles";

export function IssueForm({
  action,
  issue,
  tasks,
  cancelHref,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  issue?: Issue;
  tasks: { id: string; name: string; phase: string }[];
  cancelHref: string;
}) {
  return (
    <ActionForm action={action}>
      {(state, pending) => {
        const e = state.fieldErrors ?? {};
        return (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Issue" name="title" error={e.title} className="sm:col-span-2">
                <Input
                  id="title"
                  name="title"
                  defaultValue={issue?.title}
                  aria-invalid={!!e.title}
                />
              </Field>
              <Field label="Description" name="description" optional className="sm:col-span-2">
                <Textarea
                  id="description"
                  name="description"
                  rows={4}
                  defaultValue={issue?.description ?? ""}
                />
              </Field>
              <Field label="Severity" name="severity">
                <Select id="severity" name="severity" defaultValue={issue?.severity ?? "medium"}>
                  {Object.entries(SEVERITY_LABEL).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Status" name="status">
                <Select id="status" name="status" defaultValue={issue?.status ?? "open"}>
                  {Object.entries(ISSUE_STATUS_LABEL).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Owner" name="owner" optional>
                <Input id="owner" name="owner" defaultValue={issue?.owner ?? ""} />
              </Field>
              <Field label="Due date" name="dueDate" error={e.dueDate} optional>
                <Input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  defaultValue={issue?.dueDate ?? ""}
                />
              </Field>
              <Field
                label="Related task"
                name="taskId"
                error={e.taskId}
                optional
                className="sm:col-span-2"
              >
                <Select id="taskId" name="taskId" defaultValue={issue?.taskId ?? ""}>
                  <option value="">None</option>
                  {tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.phase} · {t.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="flex flex-wrap gap-2">
              <SubmitButton pending={pending}>{issue ? "Save issue" : "Add issue"}</SubmitButton>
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

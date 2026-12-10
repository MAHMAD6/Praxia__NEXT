"use client";

import Link from "next/link";

import { ActionForm, Field, SubmitButton } from "@/components/shared/form";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { Project } from "@/db/schema";
import type { FormState } from "@/lib/actions";
import { PROJECT_STATUS_LABEL } from "@/lib/labels";
import { buttonVariants } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

const TEMPLATE_INFO = {
  rooftop: { title: "Rooftop Solar", text: "31 tasks and milestones over about 8 weeks." },
  ground_mounted: {
    title: "Ground-Mounted Solar",
    text: "33 tasks and milestones over about 5 months.",
  },
} as const;

export function ProjectForm({
  action,
  project,
  cancelHref,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  project?: Project;
  cancelHref: string;
}) {
  return (
    <ActionForm action={action}>
      {(state, pending) => {
        const e = state.fieldErrors ?? {};
        return (
          <>
            <fieldset className="flex flex-col gap-2">
              <legend className="mbe-2 text-sm font-bold">Template</legend>
              {project ? (
                <>
                  <input type="hidden" name="type" value={project.type} />
                  <p className="text-sm text-ink-muted">
                    {TEMPLATE_INFO[project.type].title}. The template is fixed once the plan is
                    created.
                  </p>
                </>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(Object.keys(TEMPLATE_INFO) as (keyof typeof TEMPLATE_INFO)[]).map((key, i) => (
                    <label
                      key={key}
                      className={cn(
                        "flex cursor-pointer gap-3 rounded-card border-2 border-transparent bg-neutral-tint p-4 transition-colors duration-150",
                        "has-checked:border-brand has-checked:bg-brand-tint",
                      )}
                    >
                      <input
                        type="radio"
                        name="type"
                        value={key}
                        defaultChecked={i === 0}
                        className="mbs-1 accent-brand"
                      />
                      <span className="flex flex-col gap-0.5">
                        <span className="font-semibold">{TEMPLATE_INFO[key].title}</span>
                        <span className="text-sm text-ink-muted">{TEMPLATE_INFO[key].text}</span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {e.type ? <p className="text-sm font-medium text-danger">{e.type}</p> : null}
            </fieldset>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Project name" name="name" error={e.name} className="sm:col-span-2">
                <Input
                  id="name"
                  name="name"
                  defaultValue={project?.name}
                  required
                  aria-invalid={!!e.name}
                />
              </Field>
              <Field label="Customer / site" name="customer" optional>
                <Input id="customer" name="customer" defaultValue={project?.customer ?? ""} />
              </Field>
              <Field label="Location" name="location" optional>
                <Input id="location" name="location" defaultValue={project?.location ?? ""} />
              </Field>
              <Field label="Capacity (kW)" name="capacityKw" error={e.capacityKw} optional>
                <Input
                  id="capacityKw"
                  name="capacityKw"
                  inputMode="decimal"
                  defaultValue={project?.capacityKw ?? ""}
                  aria-invalid={!!e.capacityKw}
                />
              </Field>
              <Field label="Status" name="status">
                <Select id="status" name="status" defaultValue={project?.status ?? "draft"}>
                  {Object.entries(PROJECT_STATUS_LABEL).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Project manager"
                name="projectManager"
                optional
                hint={project ? undefined : "Becomes the default owner of every task."}
              >
                <Input
                  id="projectManager"
                  name="projectManager"
                  defaultValue={project?.projectManager ?? ""}
                />
              </Field>
              <Field label="Project director" name="projectDirector" optional>
                <Input
                  id="projectDirector"
                  name="projectDirector"
                  defaultValue={project?.projectDirector ?? ""}
                />
              </Field>
              <Field
                label="Start date"
                name="startDate"
                error={e.startDate}
                hint={
                  project
                    ? "Changing it does not move existing task dates."
                    : "Task dates are planned from this date. Defaults to today."
                }
              >
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  defaultValue={project?.startDate ?? ""}
                  aria-invalid={!!e.startDate}
                />
              </Field>
              <Field
                label="Target completion"
                name="targetDate"
                error={e.targetDate}
                optional
                hint={project ? undefined : "Defaults to the end of the template plan."}
              >
                <Input
                  id="targetDate"
                  name="targetDate"
                  type="date"
                  defaultValue={project?.targetDate ?? ""}
                  aria-invalid={!!e.targetDate}
                />
              </Field>
              <Field label="Notes" name="notes" optional className="sm:col-span-2">
                <Textarea id="notes" name="notes" defaultValue={project?.notes ?? ""} rows={3} />
              </Field>
            </div>

            <div className="flex flex-wrap gap-2">
              <SubmitButton pending={pending}>
                {project ? "Save changes" : "Create project"}
              </SubmitButton>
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

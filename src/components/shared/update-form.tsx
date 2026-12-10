"use client";

import { FileText, ImageIcon, Paperclip, X } from "lucide-react";
import { useRef, useState } from "react";

import { ActionForm, Field, SubmitButton } from "@/components/shared/form";
import { Input, Textarea } from "@/components/ui/input";
import type { FormState } from "@/lib/actions";
import { buttonVariants } from "@/lib/ui/styles";

export function UpdateForm({
  action,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
}) {
  return (
    <ActionForm action={action} resetOnSuccess>
      {(state, pending) => <Fields state={state} pending={pending} />}
    </ActionForm>
  );
}

function Fields({ state, pending }: { state: FormState; pending: boolean }) {
  const e = state.fieldErrors ?? {};
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const Icon = file?.type === "application/pdf" ? FileText : ImageIcon;
  return (
    <>
      <Field
        label="What happened on site?"
        name="text"
        error={e.text}
        hint="For example: Module installation is 60% done on roof A. Inverters arrive Friday."
      >
        <Textarea
          id="text"
          name="text"
          rows={4}
          placeholder="Type the update"
          aria-invalid={!!e.text}
        />
      </Field>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="Attach a report"
          name="file"
          error={e.file}
          optional
          hint="PDF or image (PNG, JPEG, WebP) with clear typed text, up to 10 MB. Handwriting is not read."
        >
          <input
            ref={input}
            id="file"
            name="file"
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(ev) => setFile(ev.target.files?.[0] ?? null)}
          />
          {file ? (
            <div className="flex items-center gap-2 rounded-field bg-brand-tint px-3 text-sm field-height">
              <Icon aria-hidden className="shrink-0 text-brand block-4 inline-4" />
              <span className="flex-1 truncate font-medium">{file.name}</span>
              <span className="shrink-0 text-xs text-ink-muted tabular">
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </span>
              <button
                type="button"
                aria-label="Remove file"
                className="flex items-center justify-center rounded-field text-ink-muted block-7 inline-7 hover:bg-surface hover:text-ink"
                onClick={() => {
                  if (input.current) input.current.value = "";
                  setFile(null);
                }}
              >
                <X aria-hidden className="block-4 inline-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => input.current?.click()}
              className={buttonVariants({ variant: "secondary" }) + " justify-start"}
            >
              <Paperclip aria-hidden className="block-4 inline-4" />
              Choose PDF or image
            </button>
          )}
        </Field>
        <Field label="Reported by" name="reportedBy" optional>
          <Input id="reportedBy" name="reportedBy" placeholder="Name of the person on site" />
        </Field>
      </div>
      <div>
        <SubmitButton pending={pending}>
          {pending ? "Reading the update…" : "Submit update"}
        </SubmitButton>
      </div>
    </>
  );
}

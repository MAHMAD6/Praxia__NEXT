"use client";

import { CircleCheck } from "lucide-react";

import { ActionForm, Field, SubmitButton } from "@/components/shared/form";
import { Input, Textarea } from "@/components/ui/input";
import { submitContact } from "@/lib/actions";

export function ContactForm() {
  return (
    <ActionForm action={submitContact} resetOnSuccess>
      {(state, pending) => {
        const e = state.fieldErrors ?? {};
        return (
          <>
            {state.ok ? (
              <p role="status" className="flex items-center gap-2 rounded-control bg-verified-tint px-3 py-2.5 text-sm font-medium text-verified animate-page-in">
                <CircleCheck aria-hidden className="block-4 inline-4" />
                {state.ok}
              </p>
            ) : null}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Name" name="name" error={e.name}>
                <Input id="name" name="name" autoComplete="name" aria-invalid={!!e.name} />
              </Field>
              <Field label="Work email" name="email" error={e.email}>
                <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!e.email} />
              </Field>
              <Field label="Company" name="company" optional className="sm:col-span-2">
                <Input id="company" name="company" autoComplete="organization" />
              </Field>
              <Field label="What should we know?" name="message" error={e.message} className="sm:col-span-2">
                <Textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Number of projects, rooftop or ground-mounted, how sites report today"
                  aria-invalid={!!e.message}
                />
              </Field>
            </div>
            <div aria-hidden className="absolute -start-[9999px]">
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <SubmitButton pending={pending} size="lg">
              Send request
            </SubmitButton>
          </>
        );
      }}
    </ActionForm>
  );
}

"use client";

import { useActionState, useEffect, type ReactNode } from "react";
import { toast } from "sonner";

import { Button, type ButtonProps } from "@/components/ui/button";
import type { FormState } from "@/lib/actions";
import { labelClass } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

/**
 * A server-action form with inline field errors and toasts. Children get the field errors
 * through a render prop so each field shows its own message.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  encType,
}: {
  action: Action;
  children: (state: FormState, pending: boolean) => ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  encType?: "multipart/form-data";
}) {
  const [state, formAction, pending] = useActionState(action, {});
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    else if (state.error) toast.error(state.error);
  }, [state]);
  return (
    <form
      action={formAction}
      encType={encType}
      className={cn("flex flex-col gap-5", className)}
      key={resetOnSuccess ? state.at : undefined}
      noValidate
    >
      {children(state, pending)}
    </form>
  );
}

export function Field({
  label,
  name,
  error,
  hint,
  children,
  className,
  optional,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  optional?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className={labelClass}>
        {label}
        {optional ? <span className="font-normal text-ink-muted"> (optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function SubmitButton({ pending, children, ...props }: ButtonProps & { pending: boolean }) {
  return (
    <Button type="submit" loading={pending} {...props}>
      {children}
    </Button>
  );
}

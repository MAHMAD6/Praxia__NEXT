"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input, PasswordInput } from "@/components/ui/input";
import { login, type FormState } from "@/lib/actions";
import { labelClass } from "@/lib/ui/styles";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="autofill-gray"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          required
          showLabel="Show password"
          hideLabel="Hide password"
          className="autofill-gray"
        />
      </div>
      {state.error ? (
        <p
          role="alert"
          className="rounded-field bg-danger-tint px-3 py-2 text-sm font-medium text-danger"
        >
          {state.error}
        </p>
      ) : null}
      <Button type="submit" size="lg" loading={pending}>
        Sign in
      </Button>
    </form>
  );
}

"use client";

import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";

import { inputClass } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

/**
 * Text input on the Kashi tokens. An optional leading icon or trailing adornment
 * (such as a keyboard hint) sits inside the field; `aria-invalid` turns the border
 * Sindoor. Pass `ref` (React 19) or a react-hook-form `register()` spread straight through.
 */
export function Input({
  className,
  icon,
  endAdornment,
  ...props
}: ComponentProps<"input"> & { icon?: ReactNode; endAdornment?: ReactNode }) {
  if (!icon && !endAdornment) return <input className={cn(inputClass, className)} {...props} />;
  return (
    <div className="group/field relative flex items-center inline-full">
      {icon ? (
        <span
          aria-hidden
          className="pointer-events-none absolute start-3 flex text-ink-muted [&_svg]:block-5 [&_svg]:inline-5"
        >
          {icon}
        </span>
      ) : null}
      <input
        className={cn(inputClass, icon && "ps-10", endAdornment && "pe-12", className)}
        {...props}
      />
      {endAdornment ? (
        <span
          aria-hidden
          className="pointer-events-none absolute end-2.5 flex items-center transition-opacity duration-150 group-focus-within/field:opacity-0"
        >
          {endAdornment}
        </span>
      ) : null}
    </div>
  );
}

/** Password input with a show and hide toggle (labels come from the caller's messages). */
export function PasswordInput({
  className,
  showLabel,
  hideLabel,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { showLabel: string; hideLabel: string }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative flex items-center inline-full">
      <input
        type={visible ? "text" : "password"}
        className={cn(inputClass, "pe-12", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        className="absolute end-0 flex items-center justify-center rounded-control text-ink-muted transition-colors duration-150 control-square hover:text-ink"
      >
        <Icon aria-hidden className="block-5 inline-5" />
      </button>
    </div>
  );
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(inputClass, "py-2", className)} {...props} />;
}

/** Native select (the platform picker on phones) with one chevron in Ink muted. */
export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className={cn("relative flex items-center inline-full", className)}>
      <select className={cn(inputClass, "appearance-none pe-10")} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute end-3 text-ink-muted block-5 inline-5"
      />
    </div>
  );
}

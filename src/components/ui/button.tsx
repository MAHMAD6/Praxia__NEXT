import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";

import { buttonVariants, type ButtonVariantProps } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

import { Spinner } from "./spinner";

/**
 * shadcn/ui Button on the Kashi tokens. Minimum height is the 44px touch
 * target. `loading` disables it, sets `aria-busy` and shows a spinner before
 * the label, so the label (the verb) stays readable.
 */
export interface ButtonProps extends ComponentProps<"button">, ButtonVariantProps {
  asChild?: boolean;
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) {
    return (
      <Slot data-slot="button" className={classes} {...props}>
        {children}
      </Slot>
    );
  }
  return (
    <button
      data-slot="button"
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

export { buttonVariants };

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Small status label. Always pair the tone with an icon and words (T8). */
export const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-plate px-2 py-0.5 text-xs font-bold whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:block-4 [&_svg]:inline-4",
  {
    variants: {
      tone: {
        neutral: "bg-neutral-tint text-ink",
        brand: "bg-brand-tint text-brand",
        verified: "bg-verified-tint text-verified",
        warning: "bg-warning-tint text-warning",
        danger: "bg-danger-tint text-danger",
        dashed: "border border-dashed border-control text-ink-muted",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export function Badge({
  className,
  tone,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props} />;
}

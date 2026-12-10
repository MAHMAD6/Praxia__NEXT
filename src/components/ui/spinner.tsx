import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

/** Busy indicator for buttons and pending regions. Decorative: the caller sets aria-busy. */
export function Spinner({ className }: { className?: string }) {
  return (
    <LoaderCircle
      aria-hidden
      className={cn("shrink-0 animate-spin block-5 inline-5 motion-reduce:animate-none", className)}
    />
  );
}

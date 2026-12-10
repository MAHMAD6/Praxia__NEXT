import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** tailwind-merge taught the DESIGN.md radius names, so `rounded-card` overrides `rounded-plate`. */
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ["plate", "field", "control", "card", "panel", "pill"] } },
});

/** Merges class names and resolves Tailwind conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

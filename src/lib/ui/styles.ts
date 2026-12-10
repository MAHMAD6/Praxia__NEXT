import { cva, type VariantProps } from "class-variance-authority";

/**
 * Shared class recipes so components/shared (which imports lib only) and
 * components/ui render the same buttons and chips.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control px-4 text-sm font-medium whitespace-nowrap no-underline transition-all duration-150 ease-standard select-none active:scale-98 disabled:cursor-not-allowed disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-brand text-surface shadow-sm focus-ring-inverse hover:bg-brand-strong disabled:bg-brand/40 disabled:text-surface/80",
        secondary:
          "bg-neutral-tint text-ink hover:bg-hairline disabled:bg-neutral-tint/60 disabled:text-ink-muted",
        outline:
          "border border-brand bg-surface text-brand hover:bg-brand-tint hover:text-brand-strong disabled:border-brand/40 disabled:text-brand/40",
        ghost:
          "text-ink-muted hover:bg-neutral-tint hover:text-ink disabled:bg-transparent disabled:opacity-60",
        link: "px-0 text-brand underline underline-offset-4 disabled:opacity-60",
        destructive:
          "bg-danger text-surface shadow-sm focus-ring-inverse hover:bg-danger/90 disabled:bg-danger/40 disabled:text-surface/80",
        whatsapp:
          "bg-whatsapp hover:bg-whatsapp-strong disabled:bg-whatsapp/40 text-surface shadow-sm focus-ring-inverse disabled:text-surface/80",
        retry:
          "bg-surface text-danger shadow-sm hover:bg-danger hover:text-surface disabled:bg-surface/60 disabled:text-danger/60",
        call: "bg-brand-tint text-brand hover:bg-brand-tint/70 hover:text-brand-strong disabled:bg-brand-tint/40 disabled:text-brand/40",
      },
      size: {
        default: "control-height",
        sm: "rounded-field px-3 control-height-sm",
        lg: "px-6 text-base font-semibold control-height-lg",
        icon: "px-0 control-square",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;

/**
 * Filter and option chips after the search filter bar: filled, no border or ring. Mist at
 * rest, Lapis tint with Lapis text (and a tick) when selected.
 */
export const chipVariants = cva(
  "inline-flex items-center gap-1 rounded-control px-3 text-sm font-medium whitespace-nowrap transition-all duration-150 ease-standard control-height select-none active:scale-98",
  {
    variants: {
      selected: {
        true: "bg-brand-tint font-semibold text-brand",
        false: "bg-neutral-tint text-ink hover:bg-hairline",
      },
    },
    defaultVariants: { selected: false },
  },
);

/** Fields: a borderless Mist fill that turns Paper with a Lapis edge on focus. */
export const inputClass =
  "field-height inline-full rounded-field border border-transparent bg-neutral-tint px-3 text-base text-ink transition-colors duration-150 ease-standard placeholder:text-ink-muted read-only:text-ink-muted hover:bg-hairline focus:border-brand focus:bg-surface sm:text-sm aria-invalid:border-danger";

export const labelClass = "text-sm font-bold text-ink";

/** Round 44px Paper button with the float shadow, beside Save on the listing page (after Jitty). */
export const roundIconButtonClass =
  "flex shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-float transition duration-150 ease-standard block-touch inline-touch hover:bg-neutral-tint active:scale-95 aria-pressed:bg-brand-tint aria-pressed:text-brand";

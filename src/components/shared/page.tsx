import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Page frame: Kashi ground, 80rem column, title row with actions at the end. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      className={cn(
        "mx-auto flex flex-col gap-6 px-4 py-6 inline-full max-inline-page md:px-6 md:py-8",
        className,
      )}
    >
      {children}
    </main>
  );
}

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1 min-inline-0">
        {eyebrow ? <p className="text-sm font-semibold text-ink-muted">{eyebrow}</p> : null}
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {description ? <p className="text-sm text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Paper card on the ground: no border, a faint shadow (Khitta: Paper on Kashi separates). */
export function Card({
  children,
  className,
  title,
  action,
  style,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  action?: ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-card bg-surface p-4 shadow-card min-inline-0 md:p-5",
        className,
      )}
      style={style}
    >
      {title || action ? (
        <div className="flex items-center justify-between gap-3">
          {title ? <h2 className="text-lg">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card bg-surface px-6 py-12 text-center shadow-card">
      {icon ? (
        <span className="flex items-center justify-center rounded-full bg-brand-tint text-brand block-12 inline-12 [&_svg]:block-6 [&_svg]:inline-6">
          {icon}
        </span>
      ) : null}
      <h2 className="text-xl">{title}</h2>
      {children ? <p className="text-sm text-ink-muted max-inline-prose">{children}</p> : null}
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "neutral",
  stagger = 0,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "neutral" | "warning" | "danger" | "verified";
  stagger?: number;
}) {
  const toneClass = {
    neutral: "text-ink",
    warning: "text-warning",
    danger: "text-danger",
    verified: "text-verified",
  }[tone];
  return (
    <div
      className="flex dash-in flex-col gap-1 rounded-card bg-surface p-4 shadow-card min-inline-0 md:p-5"
      style={{ "--stagger": stagger } as React.CSSProperties}
    >
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      <span className={cn("font-condensed text-4xl font-bold tabular", toneClass)}>{value}</span>
      {hint ? <span className="text-xs text-ink-muted">{hint}</span> : null}
    </div>
  );
}

export function ProgressBar({
  value,
  label,
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("flex items-center gap-2 inline-full", className)}>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
        className="overflow-hidden rounded-full bg-neutral-tint block-2 inline-full"
      >
        <div
          className={cn(
            "bar-grow-x rounded-full block-full",
            pct === 100 ? "bg-verified" : "bg-brand",
          )}
          style={{ inlineSize: `${pct}%` }}
        />
      </div>
      <span className="shrink-0 text-end text-xs font-semibold tabular inline-9">{pct}%</span>
    </div>
  );
}

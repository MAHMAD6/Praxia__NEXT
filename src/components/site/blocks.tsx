import {
  ArrowRight,
  Bot,
  Check,
  CircleCheck,

  FileText,
  Flag,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { buttonVariants } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** A page section with its own view timeline, so children can `rise-in-view` as it scrolls in. */
export function Section({
  children,
  className,
  id,
  tone = "ground",
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  tone?: "ground" | "surface" | "ink";
}) {
  return (
    <section
      id={id}
      className={cn(
        "view-scope",
        tone === "surface" && "bg-surface",
        tone === "ink" && "bg-ink text-surface",
        className,
      )}
    >
      <div className="mx-auto flex flex-col gap-10 px-5 py-20 max-inline-page md:px-8 md:py-28">
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "start",
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "start" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 max-inline-2xl",
        align === "center" && "mx-auto items-center text-center",
      )}
    >
      {eyebrow ? (
        <span className="rise-in-view text-sm font-bold tracking-wide text-brand uppercase">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="rise-in-view text-4xl md:text-5xl" style={v({ "--stagger": 1 })}>
        {title}
      </h2>
      {lead ? (
        <p className="rise-in-view text-lg text-ink-muted" style={v({ "--stagger": 2 })}>
          {lead}
        </p>
      ) : null}
    </div>
  );
}

/** Hero headline whose lines rise out of their own masks, one after the other. */
export function HeroTitle({ lines }: { lines: [string, string] }) {
  return (
    <h1 className="text-5xl tracking-tight md:text-[4.25rem] md:leading-[1.02]">
      <span className="block overflow-hidden pbe-1">
        <span className="block animate-hero-line-1">{lines[0]}</span>
      </span>
      <span className="block overflow-hidden pbe-1">
        <span className="block text-brand animate-hero-line-2">{lines[1]}</span>
      </span>
    </h1>
  );
}

/** Page hero for the inner public pages. */
export function PageHero({
  eyebrow,
  lines,
  lead,
  children,
}: {
  eyebrow: string;
  lines: [string, string];
  lead: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex flex-col items-start gap-6 px-5 pbe-16 pbs-14 max-inline-page md:px-8 md:pbe-20 md:pbs-20">
        <span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-semibold text-brand animate-hero-eyebrow">
          {eyebrow}
        </span>
        <HeroTitle lines={lines} />
        <p className="text-lg text-ink-muted max-inline-2xl animate-hero-search">{lead}</p>
        {children ? <div className="animate-hero-search">{children}</div> : null}
      </div>
    </section>
  );
}

/**
 * A still picture of the app for the home hero: a browser-like window with stat tiles, phase bars
 * that grow in, and an AI suggestion waiting for approval. Decorative; the words around it say
 * what it shows.
 */
export function ProductPreview() {
  const phases = [
    ["Engineering", 100],
    ["Preparation", 80],
    ["Equipment", 65],
    ["Construction", 38],
    ["Testing", 0],
  ] as const;
  return (
    <div aria-hidden className="relative animate-hero-visual">
      <div className="overflow-hidden rounded-panel bg-surface shadow-float ring-1 ring-hairline">
        <div className="flex items-center gap-1.5 border-b border-hairline bg-ground px-4 py-2.5">
          <span className="rounded-full bg-danger/50 block-2.5 inline-2.5" />
          <span className="rounded-full bg-accent block-2.5 inline-2.5" />
          <span className="rounded-full bg-verified/60 block-2.5 inline-2.5" />
          <span className="ms-3 rounded-full bg-surface px-3 py-0.5 text-[0.6875rem] text-ink-muted">
            praxia · PRX-0007 Al Noor Rooftop
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              {[
                ["Progress", "57%", "text-ink"],
                ["Late tasks", "2", "text-danger"],
                ["Open issues", "3", "text-warning"],
              ].map(([label, value, tone], i) => (
                <div key={label} className="dash-in rounded-control bg-ground p-2.5" style={v({ "--stagger": i + 6 })}>
                  <span className="block text-[0.6875rem] text-ink-muted">{label}</span>
                  <span className={cn("font-condensed text-2xl font-bold", tone)}>{value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2 rounded-control bg-ground p-3">
              {phases.map(([name, pct], i) => (
                <div key={name} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2rem] items-center gap-2">
                  <span className="text-[0.6875rem] font-medium">{name}</span>
                  <span className="overflow-hidden rounded-full bg-neutral-tint block-1.5">
                    <span
                      className={cn("block rounded-full bar-grow-x block-full", pct === 100 ? "bg-verified" : "bg-brand")}
                      style={{ inlineSize: `${pct}%`, ...v({ "--stagger": i + 4 }) }}
                    />
                  </span>
                  <span className="text-end text-[0.6875rem] tabular">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="dash-in flex flex-col gap-2 rounded-control bg-brand-tint/70 p-3" style={v({ "--stagger": 10 })}>
              <span className="flex items-center gap-1.5 text-[0.6875rem] font-bold text-brand">
                <Bot className="block-3.5 inline-3.5" />
                AI suggestion
              </span>
              <span className="text-xs font-semibold">Module installation</span>
              <span className="flex items-center gap-1 text-[0.6875rem] text-ink-muted">
                In progress 20% <ArrowRight className="block-3 inline-3" />
                <b className="text-ink">60%</b>
              </span>
              <span className="text-[0.6875rem] text-ink-muted italic">“Modules on roof A are 60% done.”</span>
              <span className="flex gap-1.5">
                <span className="rounded-field bg-brand px-2 py-1 text-[0.6875rem] font-semibold text-surface">Approve</span>
                <span className="rounded-field bg-surface px-2 py-1 text-[0.6875rem] font-semibold">Reject</span>
              </span>
            </div>
            <div className="dash-in flex items-center gap-2 rounded-control bg-ground p-2.5" style={v({ "--stagger": 12 })}>
              <span className="flex items-center justify-center rounded-full bg-brand-tint text-brand block-7 inline-7">
                <Flag className="block-3.5 inline-3.5" />
              </span>
              <span className="flex flex-col">
                <span className="text-[0.6875rem] font-semibold">Modules Installed</span>
                <span className="text-[0.625rem] text-ink-muted">Due in 6 days</span>
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Floating note cards around the window. */}
      <div className="absolute -start-6 -bottom-6 hidden items-center gap-2 rounded-control bg-surface px-3 py-2 shadow-float animate-float lg:flex">
        <FileText className="text-brand block-4 inline-4" />
        <span className="text-xs font-semibold">site-report-12-dec.pdf</span>
        <span className="relative flex block-2 inline-2">
          <span className="absolute inset-0 rounded-full bg-verified live-pulse" />
          <span className="relative rounded-full bg-verified block-2 inline-2" />
        </span>
      </div>
      <div
        className="absolute -end-3 -top-4 hidden items-center gap-2 rounded-control bg-surface px-3 py-2 shadow-float animate-float lg:flex"
        style={{ animationDelay: "1.5s" }}
      >
        <CircleCheck className="text-verified block-4 inline-4" />
        <span className="text-xs font-semibold">Approved by Sara · 09:42</span>
      </div>
    </div>
  );
}

/** A statement on the Ink band whose words brighten one after another as it scrolls in. */
export function Statement({ text, highlight }: { text: string; highlight: string[] }) {
  const words = text.split(" ");
  const step = `${30 / words.length}%`;
  return (
    <Section tone="ink">
      <p className="max-inline-4xl font-display text-3xl leading-tight font-bold tracking-tight md:text-5xl">
        {words.map((word, i) => (
          <span
            key={i}
            className={cn("word-in-view", highlight.includes(word.replace(/[.,]/g, "")) && "text-accent")}
            style={v({ "--w": i, "--step": step })}
          >
            {word}{" "}
          </span>
        ))}
      </p>
    </Section>
  );
}

export function StepList({ steps }: { steps: { icon: LucideIcon; title: string; text: string }[] }) {
  return (
    <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <li
            key={s.title}
            className="rise-in-view lift flex flex-col gap-4 rounded-card bg-surface p-5 shadow-card"
            style={v({ "--stagger": i })}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center justify-center rounded-control bg-brand-tint text-brand block-11 inline-11">
                <Icon aria-hidden className="block-5 inline-5" />
              </span>
              <span className="font-condensed text-3xl font-bold text-hairline tabular">0{i + 1}</span>
            </div>
            <span aria-hidden className="rule-in-view block bg-brand block-0.5 inline-10" style={v({ "--stagger": i })} />
            <h3 className="text-xl">{s.title}</h3>
            <p className="text-sm text-ink-muted">{s.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function FeatureTile({
  icon: Icon,
  title,
  text,
  stagger = 0,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  stagger?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <article
      className={cn("rise-in-view lift flex flex-col gap-3 rounded-card bg-surface p-6 shadow-card", className)}
      style={v({ "--stagger": stagger })}
    >
      <span className="flex items-center justify-center rounded-control bg-brand-tint text-brand block-11 inline-11">
        <Icon aria-hidden className="block-5 inline-5" />
      </span>
      <h3 className="text-xl">{title}</h3>
      <p className="text-sm text-ink-muted">{text}</p>
      {children ? <div className="mbs-auto pbs-2">{children}</div> : null}
    </article>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <li key={item} className="rise-in-view flex items-start gap-2.5 text-sm" style={v({ "--stagger": i * 0.5 })}>
          <span className="mbs-0.5 flex shrink-0 items-center justify-center rounded-full bg-verified-tint text-verified block-5 inline-5">
            <Check aria-hidden className="block-3 inline-3" />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function CtaBand() {
  return (
    <section className="view-scope px-5 pbe-20 md:px-8 md:pbe-28">
      <div className="expand-in-view relative mx-auto flex flex-col items-start gap-6 overflow-hidden rounded-panel bg-brand p-8 text-surface max-inline-page md:flex-row md:items-center md:justify-between md:p-12">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative flex flex-col gap-2">
          <h2 className="text-3xl md:text-4xl">See your next site update become progress.</h2>
          <p className="text-surface/80">Try the demo accounts, or ask us for a walkthrough.</p>
        </div>
        <div className="relative flex flex-wrap gap-2">
          <Link
            href="/contact"
            className={cn(buttonVariants({ size: "lg" }), "bg-surface text-brand hover:bg-brand-tint")}
          >
            Request a demo
          </Link>
          <Link
            href="/login"
            className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "text-surface hover:bg-surface/10 hover:text-surface")}
          >
            Try the app
            <ArrowRight aria-hidden className="block-4 inline-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}


import {
  ArrowRight,
  Bot,
  ClipboardList,
  FileSpreadsheet,
  FileUp,
  FolderKanban,
  History,
  LayoutDashboard,
  ShieldAlert,
  Sun,
  UserCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  CheckList,
  CtaBand,
  FeatureTile,
  HeroTitle,
  ProductPreview,
  Section,
  SectionHeading,
  Statement,
  StepList,
} from "@/components/site/blocks";
import { buttonVariants } from "@/lib/ui/styles";
import { PHASES, TEMPLATES } from "@/lib/templates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: "PRAXIA · Solar project execution control" },
  description:
    "Turn site updates into validated progress for rooftop and ground-mounted solar projects.",
};

export default function HomePage() {
  const rooftop = TEMPLATES.rooftop.tasks;
  const ground = TEMPLATES.ground_mounted.tasks;
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid grid-cols-1 items-center gap-12 px-5 pbe-20 pbs-12 max-inline-page md:px-8 md:pbs-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm font-semibold shadow-xs animate-hero-eyebrow">
              <Sun aria-hidden className="text-warning block-4 inline-4" />
              For rooftop and ground-mounted solar teams
            </span>
            <HeroTitle lines={["Every site update,", "turned into progress."]} />
            <p className="text-lg text-ink-muted max-inline-xl animate-hero-search">
              PRAXIA reads field reports, typed or uploaded, and proposes task progress. A Project
              Manager approves it. Your plan, dashboard and issues stay true without anyone
              retyping.
            </p>
            <div className="flex flex-wrap gap-2 animate-hero-search">
              <Link href="/login" className={buttonVariants({ size: "lg" })}>
                Try the demo
                <ArrowRight aria-hidden className="block-4 inline-4" />
              </Link>
              <Link href="/how-it-works" className={buttonVariants({ size: "lg", variant: "secondary" })}>
                How it works
              </Link>
            </div>
          </div>
          <ProductPreview />
        </div>
      </section>

      <Statement
        text="Sites report progress in messages, PDFs and calls. PRAXIA reads them, proposes the change, and waits for a person to approve it. Nothing moves silently."
        highlight={["approve", "silently"]}
      />

      <Section>
        <SectionHeading
          eyebrow="How it works"
          title="From the roof to the dashboard in four steps"
          lead="The original report is always kept. The plan only changes when someone with the right role says yes."
        />
        <StepList
          steps={[
            { icon: FolderKanban, title: "Create the project", text: "Pick the rooftop or ground-mounted template and get a dated plan of tasks and milestones." },
            { icon: FileUp, title: "Send a field update", text: "Type what happened or upload a PDF or photo of a typed report from site." },
            { icon: Bot, title: "AI proposes changes", text: "PRAXIA reads the text, matches it to tasks and suggests status and progress with its evidence." },
            { icon: UserCheck, title: "A person approves", text: "Approve, amend or reject. Progress, late tasks and milestones update at once." },
          ]}
        />
      </Section>

      <Section tone="surface">
        <SectionHeading
          eyebrow="Everything in the prototype"
          title="One record for plans, updates and issues"
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FeatureTile icon={ClipboardList} title="Standard plans" text="Two templates following the SRS phases, from engineering to handover, with owners and dates you can adjust." stagger={0} className="bg-ground" />
          <FeatureTile icon={Bot} title="AI-read updates" text="Typed text, PDFs and images with clear typed text are read and matched to tasks." stagger={1} className="bg-ground" />
          <FeatureTile icon={History} title="Full history" text="Original wording, file, date, AI reading and every decision with before and after values." stagger={2} className="bg-ground" />
          <FeatureTile icon={ShieldAlert} title="Issue list" text="Severity, owner, status, due date and related task, most severe first." stagger={0} className="bg-ground" />
          <FeatureTile icon={LayoutDashboard} title="Portfolio dashboard" text="Progress, late tasks and milestones due in the next 30 days across every project." stagger={1} className="bg-ground" />
          <FeatureTile icon={FileSpreadsheet} title="CSV export" text="Download any project's task list for reporting or planning tools." stagger={2} className="bg-ground" />
        </div>
      </Section>

      <Section>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <SectionHeading
              eyebrow="Templates"
              title="Rooftop or ground-mounted, planned in seconds"
              lead="Each template follows the six SRS phases and the standard milestone set. Dates start from your project start."
            />
            <CheckList
              items={[
                `Rooftop Solar: ${rooftop.length} tasks and milestones over about ${Math.round(Math.max(...rooftop.map((t) => t.offset + t.days)) / 7)} weeks`,
                `Ground-Mounted Solar: ${ground.length} tasks and milestones over about ${Math.round(Math.max(...ground.map((t) => t.offset + t.days)) / 30)} months`,
                "Owners, dates and weights adjustable per project",
                "Add project-specific tasks without changing the template",
              ]}
            />
          </div>
          <ol className="flex flex-col gap-2">
            {PHASES.map((phase, i) => {
              const count = rooftop.filter((t) => t.phase === phase).length;
              return (
                <li
                  key={phase}
                  className="rise-in-view lift flex items-center gap-4 rounded-card bg-surface p-4 shadow-card"
                  style={{ "--stagger": i * 0.6 } as React.CSSProperties}
                >
                  <span
                    className={cn(
                      "flex shrink-0 items-center justify-center rounded-full font-condensed font-bold block-10 inline-10",
                      i < 3 ? "bg-verified-tint text-verified" : "bg-brand-tint text-brand",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="flex-1 font-semibold">{phase}</span>
                  <span className="text-sm text-ink-muted tabular">{count} items</span>
                </li>
              );
            })}
          </ol>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}

import {
  Archive,
  Bot,
  CalendarClock,
  ClipboardList,
  FileSpreadsheet,
  Filter,
  History,
  LayoutDashboard,
  ShieldAlert,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";

import { CheckList, CtaBand, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Features" };

const GROUPS: {
  eyebrow: string;
  title: string;
  lead: string;
  icon: LucideIcon;
  points: string[];
}[] = [
  {
    eyebrow: "Plan",
    title: "Projects and standard plans",
    lead: "Create, edit, search and archive projects. Each one starts from a rooftop or ground-mounted template.",
    icon: ClipboardList,
    points: [
      "Unique project ID, customer, location, capacity, manager and director",
      "Draft, Active, On hold and Completed statuses",
      "Tasks with owner, start and due dates, status, progress and weight",
      "Milestones from the SRS standard set, from Project Initiated to Handover",
    ],
  },
  {
    eyebrow: "Capture",
    title: "Field updates read by AI",
    lead: "A site engineer types what happened, or uploads a PDF or image of a typed report.",
    icon: Bot,
    points: [
      "Text read from PDFs and clear typed images (no handwriting)",
      "Each suggestion names the task, the new status and progress, and quotes its evidence",
      "A confidence score on every suggestion",
      "Nothing is marked done from an unverified message",
    ],
  },
  {
    eyebrow: "Decide",
    title: "Review and history",
    lead: "Approve, amend or reject every suggestion. The record keeps both what was reported and what was approved.",
    icon: History,
    points: [
      "Original text and file kept unchanged",
      "Before and after values for every approved change",
      "Who decided and when",
      "One review inbox across all projects",
    ],
  },
  {
    eyebrow: "Control",
    title: "Issues and dashboard",
    lead: "See what is late, what is next and what is blocking the work.",
    icon: LayoutDashboard,
    points: [
      "Issue list with severity, owner, status and related task",
      "Portfolio progress, late tasks and milestones due in 30 days",
      "Progress by phase and a milestone timeline per project",
      "Filters by project type and status, and task CSV export",
    ],
  },
];

const SMALL: [LucideIcon, string][] = [
  [Smartphone, "Works in phone and desktop browsers"],
  [Filter, "Filter projects by type and status"],
  [Archive, "Archive and restore projects"],
  [FileSpreadsheet, "Task list CSV export"],
  [CalendarClock, "Late and upcoming at a glance"],
  [ShieldAlert, "Issues ordered by severity"],
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Features"
        lines={["Built for the way", "solar sites report."]}
        lead="Everything in the PRAXIA prototype, from the first template to the last approved update."
      />
      {GROUPS.map((g, i) => {
        const Icon = g.icon;
        return (
          <Section key={g.title} tone={i % 2 === 0 ? "surface" : "ground"}>
            <div className={cn("grid grid-cols-1 items-start gap-10 lg:grid-cols-2", i % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
              <SectionHeading eyebrow={g.eyebrow} title={g.title} lead={g.lead} />
              <div className="expand-in-view flex flex-col gap-5 rounded-panel bg-ground p-6 shadow-card md:p-8">
                <span className="flex items-center justify-center rounded-control bg-brand text-surface block-12 inline-12">
                  <Icon aria-hidden className="block-6 inline-6" />
                </span>
                <CheckList items={g.points} />
              </div>
            </div>
          </Section>
        );
      })}
      <Section>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SMALL.map(([Icon, label], i) => (
            <li
              key={label}
              className="rise-in-view lift flex items-center gap-3 rounded-card bg-surface p-4 shadow-card"
              style={{ "--stagger": i * 0.4 } as React.CSSProperties}
            >
              <Icon aria-hidden className="shrink-0 text-brand block-5 inline-5" />
              <span className="text-sm font-semibold">{label}</span>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}

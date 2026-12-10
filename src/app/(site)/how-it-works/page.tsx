import { ArrowDown, Bot, FileUp, FolderKanban, LayoutDashboard, UserCheck } from "lucide-react";
import type { Metadata } from "next";

import { CtaBand, PageHero, Section } from "@/components/site/blocks";

export const metadata: Metadata = { title: "How it works" };

const STEPS = [
  {
    icon: FolderKanban,
    who: "Project Manager",
    title: "Create the project from a template",
    text: "Choose Rooftop Solar or Ground-Mounted Solar, enter the start date, and PRAXIA lays out every phase, task and milestone with dates. Adjust owners and dates as needed.",
    example: "PRX-0007 · Al Noor Rooftop · 31 tasks and milestones planned",
  },
  {
    icon: FileUp,
    who: "Site Engineer",
    title: "Send what happened on site",
    text: "Type a short update from a phone, or upload the daily report as a PDF or a photo of typed text. The original is stored exactly as received.",
    example: "“Module installation on roof A is 60% done. Inverters arrive Friday.”",
  },
  {
    icon: Bot,
    who: "PRAXIA",
    title: "AI reads it and proposes changes",
    text: "The text is matched to the project's tasks. Each suggestion shows the task, the proposed status and progress, a confidence score and the exact words it is based on.",
    example: "Module installation · In progress 20% → 60% · 86% confident",
  },
  {
    icon: UserCheck,
    who: "Project Manager or Director",
    title: "A person approves, amends or rejects",
    text: "Approve as proposed, change the numbers first, or reject. Only approved changes reach the plan, and the decision is recorded with who made it and when.",
    example: "Approved by Sara Khan · 09:42 · 60%",
  },
  {
    icon: LayoutDashboard,
    who: "Everyone",
    title: "Dashboards update from the approved record",
    text: "Project progress, late tasks, upcoming milestones and open issues recalculate at once, for every role that can see the project.",
    example: "Portfolio progress 57% · 2 late tasks · 3 milestones this month",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        lines={["Report, read, approve.", "Progress you can trust."]}
        lead="Five steps from a message on site to a dashboard the whole team believes."
      />
      <Section>
        <ol className="relative flex flex-col gap-6">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.title} className="flex flex-col items-center gap-6">
                <div
                  className="expand-in-view grid grid-cols-1 gap-6 rounded-panel bg-surface p-6 shadow-card inline-full md:grid-cols-[auto_minmax(0,1fr)_minmax(0,0.9fr)] md:items-center md:p-8"
                >
                  <span className="flex items-center justify-center rounded-card bg-brand text-surface block-14 inline-14">
                    <Icon aria-hidden className="block-7 inline-7" />
                  </span>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold tracking-wide text-brand uppercase">
                      Step {i + 1} · {s.who}
                    </span>
                    <h2 className="text-2xl md:text-3xl">{s.title}</h2>
                    <p className="text-ink-muted">{s.text}</p>
                  </div>
                  <p className="rounded-control border-s-4 border-brand bg-brand-tint/60 px-4 py-3 text-sm font-medium">
                    {s.example}
                  </p>
                </div>
                {i < STEPS.length - 1 ? (
                  <ArrowDown aria-hidden className="text-control block-6 inline-6 animate-float" />
                ) : null}
              </li>
            );
          })}
        </ol>
      </Section>
      <CtaBand />
    </>
  );
}

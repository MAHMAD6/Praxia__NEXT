import { CalendarCheck, MonitorPlay, UserRound } from "lucide-react";
import type { Metadata } from "next";

import { PageHero, Section } from "@/components/site/blocks";

import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Request a demo" };

const POINTS = [
  { icon: MonitorPlay, title: "A live walkthrough", text: "We show a project from template to approved update, on your kind of site." },
  { icon: UserRound, title: "Your roles", text: "See what managers, directors, engineers and viewers each get." },
  { icon: CalendarCheck, title: "A pilot plan", text: "How a first pilot could run with your team and projects." },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Request a demo"
        lines={["Let's look at", "your next project."]}
        lead="Tell us about your team and we will set up a walkthrough. You can also try the demo accounts on the sign-in page right now."
      />
      <Section className="-mbs-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
          <ul className="flex flex-col gap-3">
            {POINTS.map((p, i) => {
              const Icon = p.icon;
              return (
                <li
                  key={p.title}
                  className="rise-in-view flex gap-4 rounded-card bg-surface p-5 shadow-card"
                  style={{ "--stagger": i * 0.6 } as React.CSSProperties}
                >
                  <span className="flex shrink-0 items-center justify-center rounded-control bg-brand-tint text-brand block-11 inline-11">
                    <Icon aria-hidden className="block-5 inline-5" />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="font-semibold">{p.title}</span>
                    <span className="text-sm text-ink-muted">{p.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="expand-in-view rounded-panel bg-surface p-6 shadow-card md:p-8">
            <ContactForm />
          </div>
        </div>
      </Section>
    </>
  );
}

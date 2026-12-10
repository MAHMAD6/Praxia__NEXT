import { Check, Eye, HardHat, Minus, ShieldCheck, Stamp, Wrench } from "lucide-react";
import type { Metadata } from "next";

import { CtaBand, PageHero, Section, SectionHeading } from "@/components/site/blocks";
import type { UserRole } from "@/db/schema";
import { can, ROLE_LABEL, ROLE_SUMMARY, type Permission } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Roles" };

const ROLES: { role: UserRole; icon: typeof Eye }[] = [
  { role: "admin", icon: ShieldCheck },
  { role: "director", icon: Stamp },
  { role: "manager", icon: Wrench },
  { role: "engineer", icon: HardHat },
  { role: "viewer", icon: Eye },
];

const PERMISSIONS: [Permission | "view", string][] = [
  ["view", "View projects, dashboard and history"],
  ["project.manage", "Create, edit and archive projects"],
  ["task.manage", "Edit tasks and milestones"],
  ["update.submit", "Send field updates"],
  ["update.review", "Approve or reject AI suggestions"],
  ["issue.manage", "Log and edit issues"],
];

export default function RolesPage() {
  return (
    <>
      <PageHero
        eyebrow="Roles"
        lines={["The right people", "approve the right things."]}
        lead="Five roles from the PRAXIA specification. Each demo account shows exactly what that role can do."
      />
      <Section>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ROLES.map(({ role, icon: Icon }, i) => (
            <li
              key={role}
              className="rise-in-view lift flex flex-col gap-3 rounded-card bg-surface p-5 shadow-card"
              style={{ "--stagger": i * 0.5 } as React.CSSProperties}
            >
              <span className="flex items-center justify-center rounded-control bg-brand-tint text-brand block-11 inline-11">
                <Icon aria-hidden className="block-5 inline-5" />
              </span>
              <h2 className="text-lg">{ROLE_LABEL[role]}</h2>
              <p className="text-sm text-ink-muted">{ROLE_SUMMARY[role]}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="surface">
        <SectionHeading eyebrow="Permissions" title="Who can do what" />
        <div className="expand-in-view overflow-x-auto rounded-card bg-ground">
          <table className="text-sm inline-full min-inline-[44rem]">
            <thead>
              <tr>
                <th scope="col" className="p-4 text-start font-bold">
                  Action
                </th>
                {ROLES.map(({ role }) => (
                  <th key={role} scope="col" className="p-4 text-center font-bold">
                    {ROLE_LABEL[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {PERMISSIONS.map(([perm, label]) => (
                <tr key={perm}>
                  <th scope="row" className="p-4 text-start font-medium">
                    {label}
                  </th>
                  {ROLES.map(({ role }) => {
                    const yes = perm === "view" || can(role, perm);
                    return (
                      <td key={role} className="p-4 text-center">
                        {yes ? (
                          <span className="inline-flex items-center justify-center rounded-full bg-verified-tint text-verified block-7 inline-7">
                            <Check aria-label="Allowed" className="block-4 inline-4" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center rounded-full bg-neutral-tint text-ink-muted block-7 inline-7">
                            <Minus aria-label="Not allowed" className="block-4 inline-4" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

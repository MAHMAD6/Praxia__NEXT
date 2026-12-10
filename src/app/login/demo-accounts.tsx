import { ArrowRight, Eye, HardHat, ShieldCheck, Stamp, Wrench, type LucideIcon } from "lucide-react";

import type { UserRole } from "@/db/schema";
import { demoLogin } from "@/lib/actions";
import { ROLE_LABEL, ROLE_SUMMARY } from "@/lib/auth/roles";

const ICON: Record<UserRole, LucideIcon> = {
  admin: ShieldCheck,
  director: Stamp,
  manager: Wrench,
  engineer: HardHat,
  viewer: Eye,
};

/** One-click sign-in as each role (demo accounts only). */
export function DemoAccounts({ accounts }: { accounts: { email: string; name: string; role: UserRole }[] }) {
  return (
    <section aria-labelledby="demo-title" className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-hairline" />
        <h2 id="demo-title" className="text-xs font-bold tracking-wide text-ink-muted uppercase">
          Or try a demo account
        </h2>
        <span className="h-px flex-1 bg-hairline" />
      </div>
      <ul className="flex flex-col gap-2">
        {accounts.map((a, i) => {
          const Icon = ICON[a.role];
          return (
            <li key={a.email} className="dash-in" style={{ "--stagger": i + 2 } as React.CSSProperties}>
              <form action={demoLogin}>
                <input type="hidden" name="email" value={a.email} />
                <button
                  type="submit"
                  className="group flex items-center gap-3 rounded-control bg-surface p-3 text-start shadow-card transition-all duration-200 ease-standard inline-full hover:-translate-y-0.5 hover:shadow-card-hover active:scale-99"
                >
                  <span className="flex shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand transition-colors duration-200 block-10 inline-10 group-hover:bg-brand group-hover:text-surface">
                    <Icon aria-hidden className="block-5 inline-5" />
                  </span>
                  <span className="flex flex-1 flex-col min-inline-0">
                    <span className="text-sm font-semibold">
                      {ROLE_LABEL[a.role]} <span className="font-normal text-ink-muted">· {a.name}</span>
                    </span>
                    <span className="truncate text-xs text-ink-muted">{ROLE_SUMMARY[a.role]}</span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="shrink-0 text-ink-muted transition-transform duration-200 block-4 inline-4 group-hover:translate-x-1 group-hover:text-brand"
                  />
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function ProjectTabs({
  id,
  counts,
}: {
  id: string;
  counts: { review: number; issues: number };
}) {
  const pathname = usePathname();
  const base = `/projects/${id}`;
  const tabs = [
    { href: base, label: "Overview", exact: true },
    { href: `${base}/tasks`, label: "Tasks" },
    { href: `${base}/updates`, label: "Updates", count: counts.review },
    { href: `${base}/issues`, label: "Issues", count: counts.issues },
  ];
  return (
    <nav aria-label="Project" className="-mx-4 no-scrollbar overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex gap-1 border-b border-hairline">
        {tabs.map((tab) => {
          const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-2 px-3 text-sm font-medium whitespace-nowrap no-underline transition-colors duration-150 control-height",
                  "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand after:transition-transform after:duration-300 after:ease-standard",
                  active
                    ? "font-semibold text-brand after:scale-x-100"
                    : "text-ink-muted after:scale-x-0 hover:text-ink hover:after:scale-x-50",
                )}
              >
                {tab.label}
                {tab.count ? (
                  <span className="rounded-full bg-neutral-tint px-2 text-xs font-semibold text-ink-muted tabular">
                    {tab.count}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

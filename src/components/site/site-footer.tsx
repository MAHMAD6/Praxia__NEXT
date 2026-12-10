import Link from "next/link";

import { PraxiaIcon } from "@/components/shared/praxia-icon";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/roles", label: "Roles" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: "/contact", label: "Request a demo" },
      { href: "/login", label: "Sign in" },
    ],
  },
];

/** Ink footer band, the closing note of every public page. */
export function SiteFooter() {
  return (
    <footer className="mbs-auto bg-ink text-surface">
      <div className="mx-auto grid grid-cols-1 gap-10 px-6 py-14 max-inline-page sm:grid-cols-[minmax(0,1.4fr)_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <span className="inline-flex items-center gap-2 font-display text-xl font-bold">
            <PraxiaIcon size={30} />
            PRAXIA
          </span>
          <p className="max-inline-xs text-sm text-surface/70">
            Execution control for solar EPC teams: plans, field updates, progress and issues in one
            record.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title} className="flex flex-col gap-3">
            <h2 className="text-sm font-bold text-surface/60">{c.title}</h2>
            <ul className="flex flex-col gap-2">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-surface/90 no-underline hover:text-surface hover:underline focus-ring-inverse">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-surface/10">
        <p className="mx-auto px-6 py-5 text-xs text-surface/60 max-inline-page">
          © {new Date().getFullYear()} PRAXIA. Prototype.
        </p>
      </div>
    </footer>
  );
}

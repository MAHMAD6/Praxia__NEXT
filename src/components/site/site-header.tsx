"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { PraxiaIcon } from "@/components/shared/praxia-icon";
import { buttonVariants } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/roles", label: "Roles" },
  { href: "/contact", label: "Contact" },
];

/**
 * Public header after Khitta's home bar: clear and full width at the top of the page, then a
 * narrower frosted Paper pill once the page scrolls. Below 768px the links open in a sheet.
 */
export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const node = header.current;
    if (!node) return;
    const update = () => {
      if (window.scrollY > 24) node.dataset.scrolled = "";
      else delete node.dataset.scrolled;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const cta = signedIn ? (
    <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
      Open app
      <ArrowRight aria-hidden className="block-4 inline-4" />
    </Link>
  ) : (
    <>
      <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        Sign in
      </Link>
      <Link href="/contact" className={buttonVariants({ size: "sm" })}>
        Request a demo
      </Link>
    </>
  );

  return (
    <header
      ref={header}
      data-site-header
      className="sticky inset-bs-0 z-40 px-3 pbs-3 animate-hero-eyebrow md:px-6 md:pbs-4 print:hidden"
    >
      <div
        className={cn(
          "mx-auto flex items-center gap-4 rounded-card bg-ground/60 px-3 backdrop-blur-md transition-header block-14 max-inline-page md:gap-8 md:px-5",
          "scrolled:-translate-y-1 scrolled:rounded-pill scrolled:bg-surface/75 scrolled:shadow-float scrolled:backdrop-blur-2xl md:scrolled:max-inline-4xl",
        )}
      >
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-control font-display text-xl font-bold tracking-tight text-ink no-underline"
        >
          <PraxiaIcon size={30} />
          PRAXIA
        </Link>
        <nav aria-label="Site" className="hidden flex-1 md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className="relative rounded-control px-3 py-2 text-sm font-medium text-ink-muted no-underline transition-colors duration-150 hover:text-ink current:text-ink after:absolute after:inset-x-3 after:-bottom-0.5 after:block after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 hover:after:scale-x-100 current:after:scale-x-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto hidden items-center gap-2 md:flex">{cta}</div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "ms-auto md:hidden")}
        >
          {open ? <X aria-hidden className="block-5 inline-5" /> : <Menu aria-hidden className="block-5 inline-5" />}
        </button>
      </div>
      <div
        id="site-menu"
        className="transition-expand mx-auto max-inline-page md:hidden"
        data-expanded={open ? "true" : "false"}
      >
        <div>
          <nav aria-label="Site" className="mbs-2 flex flex-col gap-1 rounded-card bg-surface p-3 shadow-float">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className="rounded-control px-3 py-2.5 font-medium text-ink no-underline hover:bg-ground current:bg-brand-tint current:text-brand"
              >
                {l.label}
              </Link>
            ))}
            <div className="mbs-2 flex flex-wrap gap-2 border-t border-hairline pbs-3">{cta}</div>
          </nav>
        </div>
      </div>
    </header>
  );
}

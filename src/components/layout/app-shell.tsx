"use client";

import {
  AlertTriangle,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { PraxiaIcon } from "@/components/shared/praxia-icon";
import { logout } from "@/lib/actions";
import { buttonVariants } from "@/lib/ui/styles";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  countTone?: "neutral" | "warning" | "danger";
}

const COUNT_TONE = {
  neutral: "bg-neutral-tint text-ink-muted",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
} as const;

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Workspace frame after Khitta's SidebarShell: from 768px a Paper sidebar panel on the Kashi
 * ground (brand, links with the current one a Lapis-tint pill, the user card); below 768px a
 * Paper top bar with a menu button that opens the same links in a bottom sheet.
 */
export function AppShell({
  user,
  pendingReviews,
  openIssues,
  children,
}: {
  user: { name: string; email: string; roleLabel: string };
  pendingReviews: number;
  openIssues: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const items: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/projects", label: "Projects", icon: FolderKanban },
    {
      href: "/review",
      label: "Review inbox",
      icon: Inbox,
      count: pendingReviews,
      countTone: "warning",
    },
    {
      href: "/issues",
      label: "Issues",
      icon: AlertTriangle,
      count: openIssues,
      countTone: "neutral",
    },
  ];

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (menuOpen && !node.open) node.showModal();
    if (!menuOpen && node.open) node.close();
  }, [menuOpen]);

  // Navigating closes the phone menu.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  const links = (
    <ul className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group/nav flex items-center gap-3 rounded-control px-3.25 text-sm font-medium no-underline transition-all duration-150 ease-standard control-height",
                active
                  ? "bg-brand-tint/80 font-semibold text-brand shadow-xs"
                  : "text-ink-muted hover:bg-ground hover:text-ink",
              )}
            >
              <Icon
                aria-hidden
                className={cn("shrink-0 block-5 inline-5", active && "text-brand")}
              />
              <span className="truncate whitespace-nowrap">{item.label}</span>
              {item.count ? (
                <span
                  className={cn(
                    "ms-auto rounded-full px-2 text-xs font-semibold tabular",
                    COUNT_TONE[item.countTone ?? "neutral"],
                  )}
                >
                  {item.count}
                  <span className="sr-only">
                    {" "}
                    {item.countTone === "warning" ? "waiting" : "open"}
                  </span>
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const userCard = (
    <div className="flex items-center gap-3 rounded-card border border-hairline/70 bg-ground/70 p-2">
      <span
        aria-hidden
        className="flex shrink-0 items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand block-9 inline-9"
      >
        {initials(user.name) || "P"}
      </span>
      <span className="flex flex-1 flex-col min-inline-0">
        <span className="truncate text-sm font-semibold text-ink">{user.name}</span>
        <span className="truncate text-xs text-ink-muted">{user.roleLabel}</span>
      </span>
      <form action={logout}>
        <button
          type="submit"
          aria-label="Sign out"
          title="Sign out"
          className="flex shrink-0 items-center justify-center rounded-control text-ink-muted transition-colors duration-150 block-8 inline-8 hover:bg-neutral-tint hover:text-ink"
        >
          <LogOut aria-hidden className="block-4 inline-4" />
        </button>
      </form>
    </div>
  );

  const brand = (
    <Link
      href="/dashboard"
      className="inline-flex items-center gap-2 rounded-control font-display text-xl font-bold tracking-tight text-ink no-underline"
    >
      <PraxiaIcon size={30} />
      <span>PRAXIA</span>
    </Link>
  );

  return (
    <div className="flex flex-1 flex-col bg-ground text-ink min-block-dvh md:flex-row">
      <aside className="sticky inset-bs-0 hidden shrink-0 p-3 pe-0 block-dvh inline-sidebar md:flex print:hidden">
        <div className="flex flex-1 flex-col gap-6 overflow-hidden rounded-panel border border-hairline/70 bg-surface p-2.5 shadow-xs min-inline-0">
          <div className="ps-1.5 pbs-2">{brand}</div>
          <nav
            aria-label="Main"
            className="no-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto"
          >
            {links}
          </nav>
          {userCard}
        </div>
      </aside>

      <header className="sticky inset-bs-0 z-30 flex items-center justify-between gap-3 bg-surface px-4 block-header md:hidden print:hidden">
        {brand}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-label="Open menu"
          className={buttonVariants({ variant: "ghost", size: "icon" })}
        >
          <Menu aria-hidden className="block-5 inline-5" />
        </button>
      </header>

      <dialog
        ref={dialog}
        onClose={() => setMenuOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}
        aria-label="Menu"
        className="m-0 mbs-auto rounded-t-panel bg-surface p-0 text-ink shadow-float inline-full max-block-sheet max-inline-full md:hidden"
      >
        <div className="flex items-center justify-between px-4 pbs-3">
          <span className="font-display text-lg font-bold">Menu</span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <X aria-hidden className="block-5 inline-5" />
          </button>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-5 overflow-y-auto p-4 pbe-safe">
          {links}
          {userCard}
        </nav>
      </dialog>

      <div className="flex flex-1 flex-col min-inline-0">{children}</div>
    </div>
  );
}

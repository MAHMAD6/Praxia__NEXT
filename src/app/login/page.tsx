import type { Metadata } from "next";
import Link from "next/link";

import { PraxiaIcon } from "@/components/shared/praxia-icon";
import { DEMO_USERS, demoEnabled } from "@/lib/auth/demo";

import { DemoAccounts } from "./demo-accounts";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
      <div className="relative flex flex-col gap-6 inline-full max-inline-md">
        <div className="flex flex-col items-center gap-3 text-center animate-hero-eyebrow">
          <Link href="/" aria-label="PRAXIA home" className="rounded-control">
            <PraxiaIcon size={48} />
          </Link>
          <h1 className="text-3xl">Sign in to PRAXIA</h1>
          <p className="text-sm text-ink-muted">
            Solar project plans, field updates and issues in one place.
          </p>
        </div>
        <div className="rounded-panel bg-surface p-6 shadow-card dash-in" style={{ "--stagger": 1 } as React.CSSProperties}>
          <LoginForm next={typeof next === "string" ? next : ""} />
        </div>
        {demoEnabled() ? <DemoAccounts accounts={DEMO_USERS} /> : null}
      </div>
    </main>
  );
}

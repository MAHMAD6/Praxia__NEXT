import type { Metadata } from "next";

import { PraxiaIcon } from "@/components/shared/praxia-icon";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="flex flex-col gap-8 inline-full max-inline-sm">
        <div className="flex flex-col items-center gap-3 text-center">
          <PraxiaIcon size={48} />
          <h1 className="text-3xl">Sign in to PRAXIA</h1>
          <p className="text-sm text-ink-muted">
            Solar project plans, field updates and issues in one place.
          </p>
        </div>
        <div className="rounded-panel bg-surface p-6 shadow-card">
          <LoginForm next={typeof next === "string" ? next : ""} />
        </div>
      </div>
    </main>
  );
}

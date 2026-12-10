import { ShieldX } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/lib/ui/styles";

export default function Forbidden() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center animate-page-in">
      <span className="flex items-center justify-center rounded-full bg-warning-tint text-warning block-14 inline-14">
        <ShieldX aria-hidden className="block-7 inline-7" />
      </span>
      <h1 className="text-4xl">Not available for your role</h1>
      <p className="max-inline-prose text-ink-muted">
        Your account can view this project but cannot make this change. Ask a Project Manager or
        Administrator.
      </p>
      <Link href="/dashboard" className={buttonVariants()}>
        Go to dashboard
      </Link>
    </main>
  );
}

import Link from "next/link";

import { buttonVariants } from "@/lib/ui/styles";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-4xl">Page not found</h1>
      <p className="text-ink-muted">The project, task or issue may have been removed.</p>
      <Link href="/dashboard" className={buttonVariants()}>
        Go to dashboard
      </Link>
    </main>
  );
}

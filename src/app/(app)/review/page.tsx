import { Inbox } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState, Page, PageHeader } from "@/components/shared/page";
import { UpdateCard } from "@/components/shared/update-card";
import { listUpdates } from "@/lib/data";

export const metadata: Metadata = { title: "Review inbox" };

export default async function ReviewPage() {
  const all = await listUpdates();
  const pending = all.filter((u) => u.suggestions.some((s) => s.decision === "pending"));
  const failed = all.filter((u) => u.status === "failed").slice(0, 5);
  return (
    <Page className="max-inline-4xl">
      <PageHeader
        title="Review inbox"
        description="AI suggestions from field updates across all projects. Approve, amend or reject each one."
      />
      {pending.length === 0 ? (
        <EmptyState icon={<Inbox />} title="All caught up">
          New suggestions appear here when someone submits a field update.
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-3">
          {pending.map((u) => (
            <UpdateCard key={u.id} update={u} showProject />
          ))}
        </div>
      )}
      {failed.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg">Updates that could not be read</h2>
          {failed.map((u) => (
            <UpdateCard key={u.id} update={u} showProject />
          ))}
        </section>
      ) : null}
    </Page>
  );
}

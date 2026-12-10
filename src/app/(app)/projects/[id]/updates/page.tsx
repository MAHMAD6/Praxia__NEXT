import { History } from "lucide-react";
import type { Metadata } from "next";

import { Card, EmptyState } from "@/components/shared/page";
import { UpdateCard } from "@/components/shared/update-card";
import { UpdateForm } from "@/components/shared/update-form";
import { submitUpdate } from "@/lib/actions";
import { can } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { getProject, listUpdates } from "@/lib/data";

export const metadata: Metadata = { title: "Updates" };

export default async function UpdatesPage({ params }: PageProps<"/projects/[id]/updates">) {
  const { id } = await params;
  const [project, history, user] = await Promise.all([
    getProject(id),
    listUpdates(id),
    requireUser(),
  ]);
  const canReview = can(user.role, "update.review");
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
      <Card title="New field update" className="lg:sticky lg:top-4">
        {!can(user.role, "update.submit") ? (
          <p className="text-sm text-ink-muted">Your role can read updates but not send them.</p>
        ) : project?.archivedAt ? (
          <p className="text-sm text-ink-muted">
            This project is archived. Restore it to add updates.
          </p>
        ) : (
          <>
            <p className="-mbs-2 text-sm text-ink-muted">
              PRAXIA reads the update and suggests task changes. Nothing changes until you approve
              it.
            </p>
            <UpdateForm action={submitUpdate.bind(null, id)} />
          </>
        )}
      </Card>
      <section className="flex flex-col gap-3" aria-labelledby="history">
        <h2 id="history" className="text-lg">
          Update history
        </h2>
        {history.length === 0 ? (
          <EmptyState icon={<History />} title="No updates yet">
            Updates you submit appear here with the original text, the date and each decision.
          </EmptyState>
        ) : (
          history.map((u) => <UpdateCard key={u.id} update={u} canReview={canReview} />)
        )}
      </section>
    </div>
  );
}

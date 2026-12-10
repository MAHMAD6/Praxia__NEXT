import { AppShell } from "@/components/layout/app-shell";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { requireUser } from "@/lib/auth/session";
import { listIssues, pendingReviewCount } from "@/lib/data";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const [pending, open] = await Promise.all([pendingReviewCount(), listIssues({ openOnly: true })]);
  return (
    <AppShell user={{ ...user, roleLabel: ROLE_LABEL[user.role] }} pendingReviews={pending} openIssues={open.length}>
      {children}
    </AppShell>
  );
}

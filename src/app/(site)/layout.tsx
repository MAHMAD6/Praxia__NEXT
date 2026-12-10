import { cookies } from "next/headers";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { verifyToken } from "@/lib/auth/session";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const signedIn = !!(await verifyToken((await cookies()).get(SESSION_COOKIE)?.value));
  return (
    <div className="flex min-block-dvh flex-col">
      <SiteHeader signedIn={signedIn} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </div>
  );
}

import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import { updates } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";
import { readStoredFile } from "@/lib/storage";

/** The original uploaded file of a field update, shown inline. */
export async function GET(_: Request, ctx: RouteContext<"/api/updates/[id]/file">) {
  await requireUser();
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const db = await getDb();
  const [row] = await db.select().from(updates).where(eq(updates.id, id));
  if (!row?.fileKey) return new Response("Not found", { status: 404 });
  const data = await readStoredFile(row.fileKey);
  const safeName = (row.fileName ?? "file").replace(/["\\\r\n]/g, "_");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": row.fileType ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "Cache-Control": "private, no-store",
    },
  });
}

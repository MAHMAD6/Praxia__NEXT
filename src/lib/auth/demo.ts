import "server-only";

import { randomBytes } from "node:crypto";

import bcrypt from "bcryptjs";
import { inArray } from "drizzle-orm";

import { getDb } from "@/db";
import { users, type UserRole } from "@/db/schema";
import { env } from "@/lib/config/env";

/** One dummy account per role, for demos and testing. */
export const DEMO_USERS: { email: string; name: string; role: UserRole }[] = [
  { email: "admin@demo.praxia.app", name: "Amira Haddad", role: "admin" },
  { email: "director@demo.praxia.app", name: "Daniel Okafor", role: "director" },
  { email: "manager@demo.praxia.app", name: "Sara Khan", role: "manager" },
  { email: "engineer@demo.praxia.app", name: "Omar Ali", role: "engineer" },
  { email: "viewer@demo.praxia.app", name: "Lena Fischer", role: "viewer" },
];

export function demoEnabled(): boolean {
  return env.DEMO_ACCOUNTS ?? env.NODE_ENV !== "production";
}

/**
 * Creates any missing demo accounts. Their password is DEMO_PASSWORD when set; otherwise a
 * random one nobody knows, so they can only be entered with the sign-in page's demo buttons.
 */
export async function ensureDemoUsers(): Promise<void> {
  if (!demoEnabled()) return;
  const db = await getDb();
  const existing = await db
    .select({ email: users.email })
    .from(users)
    .where(inArray(users.email, DEMO_USERS.map((u) => u.email)));
  const missing = DEMO_USERS.filter((u) => !existing.some((e) => e.email === u.email));
  if (missing.length === 0) return;
  const hash = await bcrypt.hash(env.DEMO_PASSWORD ?? randomBytes(24).toString("base64url"), 12);
  await db
    .insert(users)
    .values(missing.map((u) => ({ ...u, passwordHash: hash, isDemo: true })))
    .onConflictDoNothing();
}

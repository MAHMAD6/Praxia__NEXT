import "server-only";

import path from "node:path";

import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

import { env } from "@/lib/config/env";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * One database per server process: PostgreSQL when DATABASE_URL is set (AWS RDS in production),
 * otherwise an embedded PGlite database in ./.data/pglite for local development. Migrations run
 * once on first use. Kept on globalThis so dev hot reloads reuse the connection.
 */
const globalForDb = globalThis as unknown as { praxiaDb?: Promise<Database> };

async function connect(): Promise<Database> {
  if (env.DATABASE_URL) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const client = postgres(env.DATABASE_URL, { max: 10 });
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: MIGRATIONS });
    return db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { mkdir } = await import("node:fs/promises");
  const dir = path.join(process.cwd(), ".data", "pglite");
  await mkdir(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  // Same query API; only the driver differs.
  return db as unknown as Database;
}

export function getDb(): Promise<Database> {
  globalForDb.praxiaDb ??= connect().catch((error) => {
    globalForDb.praxiaDb = undefined;
    throw error;
  });
  return globalForDb.praxiaDb;
}

export { schema };

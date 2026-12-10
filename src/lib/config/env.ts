import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

/**
 * Validated server environment. Nothing here reaches the browser.
 * Optional values switch on production services (Postgres, OpenAI, S3); without them the app
 * runs locally on embedded stand-ins.
 */
export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().url().optional(),
    AUTH_SECRET: z.string().min(32),
    ADMIN_EMAIL: z.string().email().default("admin@praxia.local"),
    ADMIN_PASSWORD: z.string().min(8).optional(),
    ADMIN_NAME: z.string().default("Project Manager"),
    /** Show one-click demo accounts (one per role) on the sign-in page. Defaults to on in development. */
    DEMO_ACCOUNTS: z
      .enum(["true", "false"])
      .transform((v) => v === "true")
      .optional(),
    /** Optional shared password for the demo accounts. */
    DEMO_PASSWORD: z.string().min(8).optional(),
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_MODEL: z.string().default("gpt-5-mini"),
    S3_BUCKET: z.string().optional(),
    S3_REGION: z.string().optional(),
  },
  client: {},
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
});

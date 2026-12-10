import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page reads the signed-in session and live project data, so pages render per request.
  cacheComponents: false,
  // A self-contained server build for the Docker image (AWS ECS/Fargate).
  output: "standalone",
  // PGlite ships a WASM build of Postgres; keep it (and the AWS SDK) out of the server bundle.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  experimental: {
    // forbidden() renders src/app/forbidden.tsx for roles without access.
    authInterrupts: true,
    serverActions: {
      // Field reports may be PDF or image uploads up to 10 MB.
      bodySizeLimit: "12mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

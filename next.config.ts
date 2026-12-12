import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page reads the signed-in session and live project data, so pages render per request.
  cacheComponents: false,
  // A self-contained server build for the Docker image (AWS ECS/Fargate).
  output: "standalone",
  // PGlite ships a WASM build of Postgres; keep it (and the AWS SDK) out of the server bundle.
  // Local OCR loads its worker, wasm core and English model at run time; keep them in the build.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/@tesseract.js-data/eng/4.0.0/**",
      "./node_modules/.pnpm/tesseract.js@*/node_modules/**",
      "./node_modules/.pnpm/{bmp-js,is-url,node-fetch,regenerator-runtime,wasm-feature-detect,zlibjs,idb-keyval,whatwg-url,tr46,webidl-conversions}@*/node_modules/**",
      "./node_modules/@electric-sql/pglite/dist/**",
    ],
  },
  // Never ship the local database, uploads or OCR cache (the tracer sees process.cwd()/.data).
  outputFileTracingExcludes: {
    "/**": ["./.data/**"],
  },
  serverExternalPackages: [
    "@electric-sql/pglite",
    "postgres",
    "tesseract.js",
    "@tesseract.js-data/eng",
  ],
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

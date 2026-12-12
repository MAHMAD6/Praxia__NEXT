import "server-only";

import { mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Reads clear typed text from an image on this server with Tesseract (no API key, no network:
 * the English model ships in @tesseract.js-data/eng). Handwriting is out of scope.
 */
export async function imageText(data: Buffer): Promise<string> {
  const [{ createWorker }, eng] = await Promise.all([
    import("tesseract.js"),
    import("@tesseract.js-data/eng"),
  ]);
  const lang = (eng as unknown as { default?: { langPath: string } }).default ?? (eng as unknown as { langPath: string });
  const cachePath = path.join(process.cwd(), ".data", "tesseract");
  await mkdir(cachePath, { recursive: true });
  let workerError: unknown = null;
  const worker = await createWorker("eng", 1, {
    langPath: lang.langPath,
    cachePath,
    gzip: true,
    // Report worker failures on this update instead of crashing the server.
    errorHandler: (error: unknown) => {
      workerError = error;
    },
  });
  try {
    const { data: result } = await worker.recognize(data);
    if (workerError) throw new Error("The image could not be read.");
    return result.text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  } finally {
    await worker.terminate();
  }
}

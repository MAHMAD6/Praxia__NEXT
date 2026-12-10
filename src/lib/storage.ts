import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "@/lib/config/env";

const LOCAL_ROOT = path.join(process.cwd(), ".data", "uploads");

async function s3() {
  const { S3Client } = await import("@aws-sdk/client-s3");
  return new S3Client({ region: env.S3_REGION });
}

/** Stores an original upload unchanged (S3 when configured, else local disk). Returns its key. */
export async function saveFile(
  projectId: string,
  name: string,
  data: Buffer,
  mime: string,
): Promise<string> {
  const safe = name.replace(/[^\w.\-]+/g, "_").slice(-80);
  const key = `projects/${projectId}/updates/${randomUUID()}-${safe}`;
  if (env.S3_BUCKET) {
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    await (
      await s3()
    ).send(
      new PutObjectCommand({ Bucket: env.S3_BUCKET, Key: key, Body: data, ContentType: mime }),
    );
  } else {
    const file = path.join(LOCAL_ROOT, key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
  }
  return key;
}

export async function readStoredFile(key: string): Promise<Buffer> {
  if (env.S3_BUCKET) {
    const { GetObjectCommand } = await import("@aws-sdk/client-s3");
    const res = await (await s3()).send(new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
    return Buffer.from(await res.Body!.transformToByteArray());
  }
  const file = path.resolve(LOCAL_ROOT, key);
  if (!file.startsWith(LOCAL_ROOT)) throw new Error("Invalid file key");
  return readFile(file);
}

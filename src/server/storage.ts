import "server-only";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Two storage drivers behind the same two functions (saveUpload / readUpload):
//  - S3-compatible object storage (AletCloud Object Storage in production) when S3_BUCKET is set.
//    App Hosting has no permanent disk, so production must use this.
//  - Local disk (UPLOAD_DIR) otherwise, for development or a VPS.
// Either way files are never public by themselves: public files are served by /api/files/public/...,
// private files (receipts, member photos) only through routes that check permissions.
// Keep the bucket PRIVATE; the app reads with its own key.
const ROOT = path.resolve(process.env.UPLOAD_DIR || "./storage/uploads");
const BUCKET = process.env.S3_BUCKET || "";

let _s3: S3Client | null = null;
function s3() {
  return (_s3 ??= new S3Client({
    endpoint: process.env.S3_ENDPOINT || undefined,
    region: process.env.S3_REGION || "us-east-1",
    // Newer AWS SDKs add CRC checksums that some S3-compatible services reject; only send them when required.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    forcePathStyle: true, // bucket in the path (https://s3.aletcloud.com/<bucket>/...), works with any S3-compatible service
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID || "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "" },
  }));
}

const ALLOWED: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": {
    ext: "png",
    magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  "image/webp": {
    ext: "webp",
    magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
  },
  "application/pdf": { ext: "pdf", magic: (b) => b.subarray(0, 5).toString() === "%PDF-" },
};

export type Visibility = "public" | "private";

export class UploadError extends Error {}

export async function saveUpload(
  file: File,
  opts: { visibility: Visibility; folder: string; maxBytes?: number; allowPdf?: boolean },
) {
  const max = opts.maxBytes ?? 5 * 1024 * 1024;
  if (file.size === 0) throw new UploadError("The file is empty.");
  if (file.size > max) throw new UploadError(`File is larger than ${Math.round(max / 1024 / 1024)}MB.`);
  const rule = ALLOWED[file.type];
  if (!rule || (file.type === "application/pdf" && !opts.allowPdf))
    throw new UploadError("Unsupported file type. Use JPG, PNG or WebP" + (opts.allowPdf ? " or PDF." : "."));
  const buf = Buffer.from(await file.arrayBuffer());
  if (!rule.magic(buf)) throw new UploadError("The file content does not match its type.");
  const folder = opts.folder.replace(/[^a-z0-9-]/gi, "");
  const name = `${Date.now().toString(36)}-${randomBytes(12).toString("hex")}.${rule.ext}`;
  const key = `${opts.visibility}/${folder}/${name}`;
  if (BUCKET) {
    await s3().send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: buf, ContentType: file.type }));
  } else {
    const dir = path.join(ROOT, opts.visibility, folder);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), buf);
  }
  return key;
}

const KEY_RE = /^(public|private)\/[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp|pdf)$/i;

export async function readUpload(key: string) {
  if (!KEY_RE.test(key)) throw new UploadError("Invalid file key");
  const ext = path.extname(key).slice(1).toLowerCase();
  const type =
    ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  if (BUCKET) {
    try {
      const res = await s3().send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
      return { data: Buffer.from(await res.Body!.transformToByteArray()), type };
    } catch (e) {
      if (e instanceof NoSuchKey || (e as { name?: string }).name === "NoSuchKey") throw new UploadError("Not found");
      throw e;
    }
  }
  const full = path.join(ROOT, key);
  if (!full.startsWith(ROOT)) throw new UploadError("Invalid path");
  return { data: await readFile(full), type };
}

/** URL for an uploaded public file. */
export const publicUrl = (key: string) => `/api/files/${key}`;

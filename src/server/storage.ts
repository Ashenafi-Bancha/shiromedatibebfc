import "server-only";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

// Local-disk storage driver. To move to S3/R2/Cloudinary, re-implement saveUpload/readUpload.
// Files live OUTSIDE /public. Public files are served by /api/files/public/...;
// private files (receipts, member photos) only through routes that check permissions.
const ROOT = path.resolve(process.env.UPLOAD_DIR || "./storage/uploads");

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
  const dir = path.join(ROOT, opts.visibility, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return `${opts.visibility}/${folder}/${name}`;
}

const KEY_RE = /^(public|private)\/[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp|pdf)$/i;

export async function readUpload(key: string) {
  if (!KEY_RE.test(key)) throw new UploadError("Invalid file key");
  const full = path.join(ROOT, key);
  if (!full.startsWith(ROOT)) throw new UploadError("Invalid path");
  const ext = path.extname(full).slice(1);
  const type =
    ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return { data: await readFile(full), type };
}

/** URL for an uploaded public file. */
export const publicUrl = (key: string) => `/api/files/${key}`;

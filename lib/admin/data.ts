import "server-only";
import { createDecipheriv, scryptSync } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import encrypted from "./data.enc.json";
import { ADMIN_COOKIE, adminPassword, sessionIsValid } from "./session";
import type { AdminData } from "./types";

let cache: { password: string; data: AdminData } | null = null;
let fileCache: { password: string; files: Map<string, string> } | null = null;

/** Middleware is the first gate, not the only one: every read checks the session again. */
async function requirePassword(): Promise<string> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await sessionIsValid(token))) redirect("/admin/login");
  return adminPassword()!;
}

function decrypt(password: string, salt: Buffer, iv: Buffer, tag: Buffer, data: Buffer): Buffer {
  const key = scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const decipher = createDecipheriv("aes-256-gcm", key, iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

/** Returns null if the password does not open the data file. */
export async function loadAdminData(): Promise<AdminData | null> {
  const password = await requirePassword();
  if (cache?.password === password) return cache.data;
  try {
    const bytes = (value: string) => Buffer.from(value, "base64");
    const plain = decrypt(
      password,
      bytes(encrypted.salt),
      bytes(encrypted.iv),
      bytes(encrypted.tag),
      bytes(encrypted.data),
    );
    const data = JSON.parse(plain.toString("utf8")) as AdminData;
    cache = { password, data };
    return data;
  } catch {
    return null;
  }
}

/** Opens a locked binary. Layout: 16 bytes salt, 12 bytes iv, 16 bytes tag, then the gzipped text. */
export async function openLocked(raw: Buffer): Promise<string> {
  const password = await requirePassword();
  const plain = decrypt(password, raw.subarray(0, 16), raw.subarray(16, 28), raw.subarray(28, 44), raw.subarray(44));
  return gunzipSync(plain).toString("utf8");
}

/** One file from the locked bundle, or null if there is no such file. */
export async function loadAdminFile(path: string): Promise<Buffer | null> {
  const password = await requirePassword();
  if (fileCache?.password !== password) {
    // The text is JSON of path to base64.
    const raw = await readFile(join(process.cwd(), "lib/admin/files.enc"));
    const contents = JSON.parse(await openLocked(raw)) as Record<string, string>;
    fileCache = { password, files: new Map(Object.entries(contents)) };
  }
  const found = fileCache.files.get(path);
  return found === undefined ? null : Buffer.from(found, "base64");
}

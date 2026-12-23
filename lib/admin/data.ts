import "server-only";
import { createDecipheriv, scryptSync } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import encrypted from "./data.enc.json";
import { ADMIN_COOKIE, adminPassword, sessionIsValid } from "./session";
import type { AdminData } from "./types";

let cache: { password: string; data: AdminData } | null = null;

/**
 * Checks the session again (middleware is the first gate, not the only one),
 * then decrypts. Returns null if the password does not open the data file.
 */
export async function loadAdminData(): Promise<AdminData | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await sessionIsValid(token))) redirect("/admin/login");
  const password = adminPassword()!;
  if (cache?.password === password) return cache.data;
  try {
    const bytes = (value: string) => Buffer.from(value, "base64");
    const key = scryptSync(password, bytes(encrypted.salt), 32, {
      N: 32768,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });
    const decipher = createDecipheriv("aes-256-gcm", key, bytes(encrypted.iv), { authTagLength: 16 });
    decipher.setAuthTag(bytes(encrypted.tag));
    const plain = Buffer.concat([decipher.update(bytes(encrypted.data)), decipher.final()]);
    const data = JSON.parse(plain.toString("utf8")) as AdminData;
    cache = { password, data };
    return data;
  } catch {
    return null;
  }
}

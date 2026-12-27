import { createCipheriv, randomBytes, scryptSync } from "node:crypto";

const password = process.env.ADMIN_DASHBOARD_PASSWORD?.trim();
if (!password || password.length < 20) {
  console.error("Set ADMIN_DASHBOARD_PASSWORD (20+ random characters).");
  process.exit(1);
}

/** Same settings as decrypt in lib/admin/data.ts. */
export function encrypt(plain) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain), cipher.final()]);
  return { salt, iv, tag: cipher.getAuthTag(), data };
}

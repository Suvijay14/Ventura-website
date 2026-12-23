// Encrypts the private dashboard data so it can live in this public repository.
// Usage: ADMIN_DASHBOARD_PASSWORD=... node scripts/encrypt-admin-data.mjs <path to data.json>
// Keep data.json outside the repository. Re-run this after changing the data or the password.
import { createCipheriv, randomBytes, scryptSync } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const password = process.env.ADMIN_DASHBOARD_PASSWORD;
const source = process.argv[2];
if (!password || password.length < 20 || !source) {
  console.error("Set ADMIN_DASHBOARD_PASSWORD (20+ random characters) and pass the path to data.json.");
  process.exit(1);
}
const plain = JSON.stringify(JSON.parse(readFileSync(source, "utf8")));
const salt = randomBytes(16);
const iv = randomBytes(12);
const key = scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const cipher = createCipheriv("aes-256-gcm", key, iv);
const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
const b64 = (b) => b.toString("base64");
writeFileSync(
  new URL("../lib/admin/data.enc.json", import.meta.url),
  JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), tag: b64(cipher.getAuthTag()), data: b64(data) }) + "\n",
);
console.log("Wrote lib/admin/data.enc.json");

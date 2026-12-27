// Encrypts the private dashboard data and files so they can live in this public repository.
// Usage: ADMIN_DASHBOARD_PASSWORD=... node scripts/encrypt-admin-data.mjs <data.json> [files folder]
// Keep the sources outside the repository. Re-run this after changing them or the password.
// Without a files folder the locked files are left alone, and data.json must already hold "files".
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { encrypt } from "./admin-crypto.mjs";

const [source, folder] = process.argv.slice(2);
if (!source) {
  console.error("Pass the path to data.json.");
  process.exit(1);
}

const out = (name) => new URL(`../lib/admin/${name}`, import.meta.url);

const board = JSON.parse(readFileSync(source, "utf8"));
if (folder) {
  const files = readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  const contents = {};
  board.files = files.map((file) => {
    const bytes = readFileSync(file);
    const path = relative(folder, file).split(sep).join("/");
    contents[path] = bytes.toString("base64");
    return [path, bytes.length];
  });
  const { salt, iv, tag, data } = encrypt(gzipSync(JSON.stringify(contents), { level: 9 }));
  writeFileSync(out("files.enc"), Buffer.concat([salt, iv, tag, data]));
  console.log(`Wrote lib/admin/files.enc (${files.length} files)`);
} else if (!Array.isArray(board.files)) {
  console.error("Pass the files folder too: data.json has no file list.");
  process.exit(1);
}
const { salt, iv, tag, data } = encrypt(Buffer.from(JSON.stringify(board), "utf8"));
const b64 = (b) => b.toString("base64");
writeFileSync(
  out("data.enc.json"),
  JSON.stringify({ v: 1, salt: b64(salt), iv: b64(iv), tag: b64(tag), data: b64(data) }) + "\n",
);
console.log("Wrote lib/admin/data.enc.json");

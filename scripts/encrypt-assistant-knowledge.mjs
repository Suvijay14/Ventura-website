// Encrypts the assistant's private notes so they can live in this public repository.
// Usage: ADMIN_DASHBOARD_PASSWORD=... node scripts/encrypt-assistant-knowledge.mjs <knowledge.json>
// The source is {"built": ISO date, "chunks": [{kind, title, text, date?, href?}]}. Keep it outside the repository.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { encrypt } from "./admin-crypto.mjs";

const source = process.argv[2];
if (!source) {
  console.error("Pass the path to knowledge.json.");
  process.exit(1);
}
const { built, chunks } = JSON.parse(readFileSync(source, "utf8"));
if (!built || !chunks?.every((c) => c.kind && c.title && c.text)) {
  console.error("knowledge.json needs a build date and passages with a kind, title and text.");
  process.exit(1);
}
const { salt, iv, tag, data } = encrypt(gzipSync(JSON.stringify({ built, chunks }), { level: 9 }));
writeFileSync(new URL("../lib/assistant/knowledge.enc", import.meta.url), Buffer.concat([salt, iv, tag, data]));
console.log(`Wrote lib/assistant/knowledge.enc (${chunks.length} passages)`);

import { loadAdminFile } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

const PREFIX = "/admin/files/";
const types: Record<string, string> = {
  html: "text/html; charset=utf-8",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
};
const plainText = new Set(["txt", "md", "json", "csv", "patch", "py", "jsx", "js", "ts", "tsx", "yaml", "yml"]);
/** Only our own two interactive pages run scripts. Packs quote other people's code, so theirs stay off. */
const mayRunScripts = (path: string) => path.startsWith("3 Learn the AI Act/") || path.endsWith("/Check a pack.html");

export async function GET(request: Request) {
  let path: string;
  try {
    path = decodeURIComponent(new URL(request.url).pathname.slice(PREFIX.length));
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const file = await loadAdminFile(path);
  if (!file) return new Response("Not found", { status: 404 });

  const name = path.split("/").pop()!;
  const extension = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
  const type = types[extension] ?? (plainText.has(extension) ? "text/plain; charset=utf-8" : null);
  const headers = new Headers({
    "Content-Type": type ?? "application/octet-stream",
    "Content-Disposition": `${type ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(name)}`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer",
  });
  if (extension === "html") {
    headers.set(
      "Content-Security-Policy",
      [
        "default-src 'none'",
        "style-src 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src data:",
        mayRunScripts(path) ? "script-src 'unsafe-inline'" : "script-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
      ].join("; "),
    );
  }
  return new Response(new Uint8Array(file), { headers });
}

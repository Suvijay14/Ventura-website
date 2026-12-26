import Link from "next/link";
import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import { FileLink } from "@/components/admin/parts";
import { folderHref } from "@/lib/admin/paths";
import { loadAdminData } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

const size = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
const byName = new Intl.Collator("en", { numeric: true }).compare;

export default async function Page({ searchParams }: { searchParams: Promise<{ in?: string | string[] }> }) {
  const data = await loadAdminData();
  if (!data) {
    return (
      <AdminShell active="/admin/folders" title="Folders">
        <DataLocked />
      </AdminShell>
    );
  }
  const asked = (await searchParams).in;
  const current = typeof asked === "string" ? asked : "";
  const prefix = current ? `${current}/` : "";
  const folders = new Map<string, number>();
  const files: [string, number][] = [];
  for (const [path, bytes] of data.files) {
    if (!path.startsWith(prefix)) continue;
    const rest = path.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash < 0) files.push([rest, bytes]);
    else folders.set(rest.slice(0, slash), (folders.get(rest.slice(0, slash)) ?? 0) + 1);
  }
  const parts = current ? current.split("/") : [];
  const row = "flex items-baseline justify-between gap-4 py-3 text-sm";
  return (
    <AdminShell active="/admin/folders" title="Folders">
      <nav aria-label="Folder path" className="mb-4 flex flex-wrap gap-2 text-sm text-[#64748b]">
        <Link href={folderHref("")} prefetch={false} className="underline">All folders</Link>
        {parts.map((part, i) => (
          <span key={i} className="flex gap-2">
            <span aria-hidden>/</span>
            <Link
              href={folderHref(parts.slice(0, i + 1).join("/"))}
              prefetch={false}
              aria-current={i === parts.length - 1 ? "page" : undefined}
              className={i === parts.length - 1 ? "text-[#0f172a]" : "underline"}
            >
              {part}
            </Link>
          </span>
        ))}
      </nav>
      {folders.size + files.length === 0 ? (
        <p className="text-sm text-[#475569]">There is no such folder.</p>
      ) : (
        <ul className="divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
          {[...folders].sort((a, b) => byName(a[0], b[0])).map(([name, count]) => (
            <li key={name} className={row}>
              <Link href={folderHref(prefix + name)} prefetch={false} className="font-medium text-[#0f172a] underline">
                {name}/
              </Link>
              <span className="shrink-0 text-[#64748b]">{count === 1 ? "1 file" : `${count} files`}</span>
            </li>
          ))}
          {files.sort((a, b) => byName(a[0], b[0])).map(([name, bytes]) => (
            <li key={name} className={row}>
              <FileLink path={prefix + name}>{name}</FileLink>
              <span className="shrink-0 text-[#64748b]">{size(bytes)}</span>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}

import Link from "next/link";
import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import { FileLink, Level, Notice, Points } from "@/components/admin/parts";
import { folderHref } from "@/lib/admin/paths";
import { loadAdminData } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await loadAdminData();
  if (!data) {
    return (
      <AdminShell active="/admin/audits" title="Audits">
        <DataLocked />
      </AdminShell>
    );
  }
  return (
    <AdminShell active="/admin/audits" title="Audits">
      <Notice>
        One made-up demo company and six public GitHub projects, each audited as if it were sold in the EU. These are
        internal drafts. They are not legal advice and have not been sent to the projects&rsquo; authors.
      </Notice>
      <ul className="mt-8 space-y-6">
        {data.audits.map((a) => {
          const fixed = a.links.some(([label]) => label === "Pack after the fix");
          return (
            <li key={a.name} id={a.folder.split("/").pop()} className="scroll-mt-24 border border-[#e2e8f0] p-6">
              <Level level={a.level} />
              <h2 className="mt-2 text-xl font-light text-[#0f172a]">{a.name}</h2>
              <p className="mt-1 text-sm text-[#0f172a]">{a.result}</p>
              {a.note && <p className="mt-1 text-sm text-[#64748b]">{a.note}</p>}
              {a.scan && (
                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                  <Points title="What Ventura found" items={a.scan} />
                  <Points title="What we found by reading the code" items={a.hand} />
                  <Points title="How to fix it" items={a.fixes} />
                </div>
              )}
              {fixed && (
                <p className="mt-6 border border-[#e2e8f0] bg-[#f8fafc] p-4 text-sm text-[#475569]">
                  We fixed this one as an example, so there is a pack from before and after. The product is still
                  high-risk after the fix, so the paperwork is still needed. The changes passed a syntax check, but we
                  did not run the product.
                </p>
              )}
              <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {a.links.map(([label, path]) => (
                  <FileLink key={path} path={path}>{label}</FileLink>
                ))}
                <Link href={folderHref(a.folder)} prefetch={false} className="underline text-[#0f172a]">All files</Link>
                {a.repo && (
                  <a href={a.repo} target="_blank" rel="noopener noreferrer" className="underline text-[#0f172a]">
                    Public code on GitHub
                  </a>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}

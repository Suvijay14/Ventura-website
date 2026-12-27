import Link from "next/link";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/assistant", label: "Assistant" },
  { href: "/admin/companies", label: "Companies" },
  { href: "/admin/audits", label: "Audits" },
  { href: "/admin/folders", label: "Folders" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/programs", label: "Funding and partners" },
  { href: "/admin/plan", label: "Launch plan" },
];

export default function AdminShell({
  active,
  title,
  updated,
  children,
}: {
  active: string;
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-20 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e8f0] mb-8">
        <nav aria-label="Private area" className="flex flex-wrap gap-x-6">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={false}
              aria-current={active === tab.href ? "page" : undefined}
              className={`py-3 text-sm border-b-2 -mb-px ${
                active === tab.href
                  ? "border-[#0f172a] text-[#0f172a] font-medium"
                  : "border-transparent text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <form action="/api/admin/logout" method="post">
          <button type="submit" className="py-3 text-sm text-[#64748b] hover:text-[#0f172a]">
            Sign out
          </button>
        </form>
      </div>
      <h1 className="text-3xl font-light text-[#0f172a]">{title}</h1>
      {updated && <p className="mt-1 text-sm text-[#64748b]">Leads and funding updated {updated}</p>}
      <div className="mt-8">{children}</div>
    </main>
  );
}

export function DataLocked() {
  return (
    <p className="border border-[#e2e8f0] bg-[#f8fafc] p-6 text-sm text-[#475569]">
      The password on this server does not open the data file. Set the password the file was
      encrypted with, or encrypt it again with scripts/encrypt-admin-data.mjs.
    </p>
  );
}

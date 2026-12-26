import Link from "next/link";
import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import { FileLink, Level, Notice, Points } from "@/components/admin/parts";
import { loadAdminData } from "@/lib/admin/data";
import type { Company } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

function Companies({ companies }: { companies: Company[] }) {
  return (
    <ul className="mt-4 border-t border-[#e2e8f0]">
      {companies.map((c) => (
        <li key={c.name} className="border-b border-[#e2e8f0]">
          <details>
            <summary className="cursor-pointer py-4 text-sm hover:bg-[#f8fafc]">
              <span className="mx-2 text-base font-medium text-[#0f172a]">{c.name}</span>
              <Level level={c.level} />
              <span className="mt-1 block pl-6 text-[#475569]">{c.point}</span>
            </summary>
            <div className="grid gap-6 pb-6 pl-6 lg:grid-cols-3">
              <Points title="What we saw" items={c.seen} />
              <Points title="What to ask them" items={c.ask} />
              <Points title="What Ventura could help with" items={c.help} />
              <p className="flex gap-4 text-sm lg:col-span-3">
                <FileLink path={c.review}>Full review page</FileLink>
                <a href={c.website} target="_blank" rel="noopener noreferrer" className="underline text-[#0f172a]">
                  Website
                </a>
              </p>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

export default async function Page() {
  const data = await loadAdminData();
  if (!data) {
    return (
      <AdminShell active="/admin/companies" title="Companies">
        <DataLocked />
      </AdminShell>
    );
  }
  const website = data.companies.filter((c) => c.basis === "Website");
  const partial = data.companies.filter((c) => c.basis === "Public code");
  const projects = data.audits.filter((a) => a.repo);
  const heading = "text-xl font-light text-[#0f172a]";
  const text = "mt-1 max-w-3xl text-sm text-[#475569]";
  return (
    <AdminShell active="/admin/companies" title="Companies">
      <Notice>
        Nobody here has been contacted. Risk levels are our first reading of public information, not legal advice and
        not a statement that anyone broke the law. When you write to a company, say you read its website, not that you
        audited it. Its real audit needs its agreement and runs on its own computer.
      </Notice>
      <section className="mt-10">
        <h2 className={heading}>Website only ({website.length})</h2>
        <p className={text}>
          The companies to target, strongest leads first. No code is public, so each has questions to ask, not findings.
        </p>
        <Companies companies={website} />
      </section>
      <section className="mt-12">
        <h2 className={heading}>Partial code check ({partial.length})</h2>
        <p className={text}>
          These publish some or all of their code. We read the parts that matter for the AI Act.{" "}
          {data.overview.partial_note}
        </p>
        <Companies companies={partial} />
      </section>
      <section className="mt-12">
        <h2 className={heading}>Full code audit ({projects.length})</h2>
        <p className={text}>
          Public GitHub projects, mostly personal, student or open source. Use them as demos, not as customers.
        </p>
        <ul className="mt-4 border-t border-[#e2e8f0]">
          {projects.map((a) => (
            <li key={a.name} className="border-b border-[#e2e8f0] py-4 pl-6 text-sm">
              <Link
                href={`/admin/audits#${encodeURIComponent(a.folder.split("/").pop()!)}`}
                prefetch={false}
                className="mr-2 text-base font-medium text-[#0f172a] underline"
              >
                {a.name}
              </Link>
              <Level level={a.level} />
              <span className="mt-1 block text-[#475569]">{a.result}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}

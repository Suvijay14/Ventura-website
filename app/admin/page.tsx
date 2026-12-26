import Link from "next/link";
import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import { fileHref } from "@/lib/admin/paths";
import { loadAdminData } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

const method = [
  ["Full code audit", "The whole source code is public, so we ran Ventura on all of it, read the key parts by hand and made the paperwork."],
  ["Partial code check", "The company publishes some code. We read the parts that matter for the AI Act, not the full product."],
  ["Website only", "No code is public. We read what the company says about its product and wrote questions to ask. This is not an audit."],
];

export default async function Page() {
  const data = await loadAdminData();
  if (!data) {
    return (
      <AdminShell active="/admin" title="Overview">
        <DataLocked />
      </AdminShell>
    );
  }
  const { overview } = data;
  const card = "block h-full border border-[#e2e8f0] p-6 hover:border-[#0f172a]";
  return (
    <AdminShell active="/admin" title="Overview">
      <p className="max-w-3xl text-[#475569]">{overview.intro}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overview.start.map((item) => {
          const body = (
            <>
              <span className="block text-lg font-medium text-[#0f172a]">{item.title}</span>
              <span className="mt-2 block text-sm text-[#475569]">{item.text}</span>
            </>
          );
          return (
            <li key={item.title}>
              {item.file ? (
                <a href={fileHref(item.file)} target="_blank" className={card}>{body}</a>
              ) : (
                <Link href={item.href ?? "/admin"} prefetch={false} className={card}>{body}</Link>
              )}
            </li>
          );
        })}
      </ul>
      <section className="mt-12">
        <h2 className="text-xl font-light text-[#0f172a]">How we checked each company</h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-3">
          {method.map(([title, text]) => (
            <div key={title} className="border border-[#e2e8f0] bg-[#f8fafc] p-6">
              <dt className="text-sm font-medium text-[#0f172a]">{title}</dt>
              <dd className="mt-2 text-sm text-[#475569]">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-light text-[#0f172a]">What we did</h2>
          <ol className="mt-4 space-y-6">
            {overview.done.map((day) => (
              <li key={day.date}>
                <h3 className="text-sm font-medium text-[#0f172a]">{day.date}</h3>
                <ul className="mt-2 list-disc pl-5 space-y-1.5 text-sm text-[#475569]">
                  {day.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="text-xl font-light text-[#0f172a]">Still to do</h2>
          <ul className="mt-4 list-disc pl-5 space-y-2 text-sm text-[#475569]">
            {overview.open.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      </div>
    </AdminShell>
  );
}

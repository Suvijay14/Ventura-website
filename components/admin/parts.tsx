import { fileHref } from "@/lib/admin/paths";

export function Level({ level }: { level: string }) {
  const tone = level.startsWith("Possibly banned")
    ? "border-red-200 bg-red-50 text-red-800"
    : /^(Likely high-risk|High-risk)/.test(level)
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]";
  return <span className={`inline-block border px-2 py-0.5 text-xs font-medium ${tone}`}>{level}</span>;
}

export function Points({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div className="min-w-0">
      <h4 className="text-sm font-medium text-[#0f172a]">{title}</h4>
      <ul className="mt-2 list-disc pl-5 space-y-1.5 text-sm text-[#475569] [overflow-wrap:anywhere]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function FileLink({ path, children }: { path: string; children: React.ReactNode }) {
  return (
    <a href={fileHref(path)} target="_blank" className="underline text-[#0f172a]">
      {children}
    </a>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="max-w-3xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-sm text-[#475569]">{children}</p>;
}

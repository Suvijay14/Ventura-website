"use client";

import { useSaved } from "@/lib/admin/useSaved";
import type { AdminData } from "@/lib/admin/types";

export default function PlanList({
  plan,
  sources,
}: {
  plan: AdminData["plan"];
  sources: AdminData["plan_sources"];
}) {
  const { saved, update } = useSaved<{ done: boolean }>("ventura-admin-plan");
  return (
    <div className="max-w-3xl space-y-10">
      {plan.map((section) => (
        <section key={section.title}>
          <h2 className="text-lg font-medium text-[#0f172a] mb-3">{section.title}</h2>
          <ul className="divide-y divide-[#e2e8f0] border-y border-[#e2e8f0]">
            {section.items.map((item) => (
              <li key={item}>
                <label className="flex gap-3 py-3 text-sm text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#0f172a]"
                    checked={saved[item]?.done ?? false}
                    onChange={(e) => update(item, { done: e.target.checked })}
                  />
                  <span className={saved[item]?.done ? "line-through text-[#64748b]" : ""}>{item}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-[#64748b]">
        Sources:{" "}
        {sources.map(([label, href], i) => (
          <span key={href}>
            {i > 0 && ", "}
            <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
              {label}
            </a>
          </span>
        ))}
        . This is not legal advice.
      </p>
    </div>
  );
}

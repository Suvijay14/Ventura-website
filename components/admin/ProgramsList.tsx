"use client";

import { useMemo, useState } from "react";
import type { Program } from "@/lib/admin/types";

const typeLabels: Record<Program["type"], string> = {
  grant: "Grants",
  gov: "Government and EU",
  accelerator: "Accelerators",
  network: "Networks",
  event: "Events",
  partner: "Partners",
};
const fitLabels: Record<Program["fit"], string> = {
  best: "Start here",
  good: "Good fit",
  stretch: "Hard to win",
  later: "Later",
};
const fitOrder: Program["fit"][] = ["best", "good", "stretch", "later"];

export default function ProgramsList({ programs }: { programs: Program[] }) {
  const [type, setType] = useState("");
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  const shown = useMemo(
    () =>
      programs
        .filter((p) => !type || p.type === type)
        .sort(
          (a, b) =>
            fitOrder.indexOf(a.fit) - fitOrder.indexOf(b.fit) ||
            (a.deadline_date || "9").localeCompare(b.deadline_date || "9"),
        ),
    [programs, type],
  );
  const next = useMemo(
    () =>
      programs
        .filter((p) => p.deadline_date >= today && p.deadline_date && p.fit !== "later")
        .sort((a, b) => a.deadline_date.localeCompare(b.deadline_date))
        .slice(0, 5),
    [programs, today],
  );

  return (
    <>
      {next.length > 0 && (
        <section className="mb-8 border border-[#e2e8f0] bg-[#f8fafc] p-6">
          <h2 className="text-sm font-medium text-[#0f172a] mb-3">Next dates</h2>
          <ul className="space-y-2 text-sm text-[#475569]">
            {next.map((p) => (
              <li key={p.id} className="sm:flex sm:gap-4">
                <span className="block sm:w-56 shrink-0 text-[#0f172a]">{p.deadline}</span>
                <span>{p.name}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap gap-2 mb-6">
        {["", ...Object.keys(typeLabels)].map((value) => (
          <button
            key={value || "all"}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType(value)}
            className={`border px-4 py-2 text-sm ${
              type === value
                ? "border-[#0f172a] bg-[#0f172a] text-white"
                : "border-[#e2e8f0] text-[#475569] hover:border-[#0f172a]"
            }`}
          >
            {value ? typeLabels[value as Program["type"]] : "All"} (
            {value ? programs.filter((p) => p.type === value).length : programs.length})
          </button>
        ))}
      </div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((p) => {
          const past = Boolean(p.deadline_date) && p.deadline_date < today;
          return (
            <li key={p.id} className="flex flex-col border border-[#e2e8f0] p-6">
              <p className="text-xs text-[#64748b]">
                {fitLabels[p.fit]} · {typeLabels[p.type]} · {p.region}
              </p>
              <h2 className="mt-2 text-lg font-medium text-[#0f172a]">{p.name}</h2>
              <p className="mt-2 text-sm text-[#475569]">{p.what}</p>
              <p className="mt-3 text-sm text-[#0f172a]">{p.fit_note}</p>
              <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className={past ? "text-[#64748b]" : "text-[#0f172a] font-medium"}>
                  {p.deadline}
                  {past && " (passed)"}
                </span>
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="underline text-[#0f172a]">
                  Open page
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

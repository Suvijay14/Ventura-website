"use client";

import { Fragment, useMemo, useState } from "react";
import { useSaved } from "@/lib/admin/useSaved";
import { fileHref } from "@/lib/admin/paths";
import type { AdminData, Lead, LeadStatus } from "@/lib/admin/types";

const statuses: LeadStatus[] = ["new", "contacted", "replied", "qualified", "dropped"];
const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const emailNote: Record<Lead["email_kind"], string> = {
  "": "",
  site: "On their site",
  hunter: "Published online",
  guess: "Guessed, not published",
};

type SortKey = "priority" | "company" | "country" | "sector" | "contact_name" | "status";
const columns: { key: SortKey; label: string }[] = [
  { key: "priority", label: "Priority" },
  { key: "company", label: "Company" },
  { key: "sector", label: "Sector" },
  { key: "country", label: "Country" },
  { key: "contact_name", label: "Contact" },
  { key: "status", label: "Status" },
];

/** Quotes a CSV cell, and stops spreadsheets from running text as a formula. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function LeadsTable({
  leads,
  templates,
}: {
  leads: Lead[];
  templates: AdminData["templates"];
}) {
  const { saved, update, failed } = useSaved<{ status: LeadStatus; notes: string }>("ventura-admin-leads");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [country, setCountry] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "priority", dir: 1 });
  const [open, setOpen] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const rows = useMemo(() => leads.map((lead) => ({ ...lead, ...saved[lead.id] })), [leads, saved]);
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return rows
      .filter((l) => {
        if (sector && l.sector !== sector) return false;
        if (country && l.country !== country) return false;
        if (status && l.status !== status) return false;
        if (priority && l.priority !== priority) return false;
        const text = [l.company, l.sector, l.city, l.why_relevant, l.contact_name, l.role, l.email, l.notes]
          .join(" ")
          .toLowerCase();
        return words.every((w) => text.includes(w));
      })
      .sort((a, b) => {
        const by =
          sort.key === "status"
            ? statuses.indexOf(a.status) - statuses.indexOf(b.status)
            : Number(!a[sort.key]) - Number(!b[sort.key]) || a[sort.key].localeCompare(b[sort.key]);
        return by * sort.dir || a.company.localeCompare(b.company);
      });
  }, [rows, query, sector, country, status, priority, sort]);

  const options = (key: "sector" | "country") => [...new Set(leads.map((l) => l[key]))].sort();

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${what} copied.`);
    } catch {
      setMessage("Copy was blocked. Select the text and copy it by hand.");
    }
  }

  function draft(lead: Lead, lang: "fr" | "en") {
    const first = lead.contact_name.split(" ")[0];
    const fill = (text: string) =>
      text
        .replaceAll("{company}", () => lead.company)
        .replaceAll("{name}", () => (first ? ` ${first}` : ""))
        .replaceAll("{hook}", () => (lang === "fr" ? lead.hook_fr : lead.hook_en))
        .replaceAll("{source}", () => (lang === "fr" ? lead.origin_fr : lead.origin_en));
    return `${fill(templates[lang].subject)}\n\n${fill(templates[lang].body)}`;
  }

  function exportCsv() {
    const fields = [
      "id", "company", "country", "sector", "why_relevant", "website", "contact_name", "role", "email",
      "source", "status", "notes", "priority", "city", "staff", "email_kind", "register",
    ] as const;
    const lines = [fields.join(","), ...shown.map((l) => fields.map((f) => csvCell(l[f])).join(","))];
    const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ventura-leads.csv";
    link.click();
    URL.revokeObjectURL(url);
    setMessage(`${shown.length} leads exported.`);
  }

  const field = "border border-[#e2e8f0] bg-white px-3 py-2 text-sm text-[#0f172a]";
  const button = "border border-[#e2e8f0] px-3 py-2 text-sm text-[#0f172a] hover:border-[#0f172a]";

  const statusPicker = (l: Lead) => (
    <select
      aria-label={`Status for ${l.company}`}
      value={l.status}
      onChange={(e) => update(l.id, { status: e.target.value as LeadStatus })}
      className={field}
    >
      {statuses.map((s) => (
        <option key={s} value={s}>
          {label(s)}
        </option>
      ))}
    </select>
  );
  const toggle = (l: Lead) => (
    <button type="button" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)} className={button}>
      {open === l.id ? "Close" : "Open"}
    </button>
  );

  const details = (l: Lead) => (
    <div className="grid gap-6 lg:grid-cols-2 bg-[#f8fafc] p-4 sm:p-6 text-sm">
      <div className="space-y-4">
        <p className="text-[#0f172a]">{l.why_relevant}</p>
        <dl className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-2 text-[#475569]">
          <dt>Contact</dt>
          <dd>{l.contact_name ? `${l.contact_name}, ${l.role}` : "No named person found. Use the company address or their contact form."}</dd>
          <dt>Email</dt>
          <dd className="break-all">{l.email ? `${l.email} (${emailNote[l.email_kind].toLowerCase()})` : "None found"}</dd>
          <dt>City</dt>
          <dd>{l.city || "Not checked"}</dd>
          <dt>Staff</dt>
          <dd>{l.staff || "Not checked"}</dd>
          <dt>Links</dt>
          <dd className="flex flex-wrap gap-x-4 gap-y-1">
            <a href={l.website} target="_blank" rel="noopener noreferrer" className="underline">Website</a>
            {l.review && (
              <a href={fileHref(l.review)} target="_blank" className="underline">Our review</a>
            )}
            <a href={l.source} target="_blank" rel="noopener noreferrer" className="underline">Source</a>
            {l.register && (
              <a href={l.register} target="_blank" rel="noopener noreferrer" className="underline">
                Company register{l.register_match === "name" && " (matched by name, check)"}
              </a>
            )}
          </dd>
        </dl>
        <label className="block text-[#475569]">
          Notes
          <textarea
            rows={4}
            value={l.notes}
            onChange={(e) => update(l.id, { notes: e.target.value })}
            className={`${field} mt-2 w-full`}
          />
        </label>
      </div>
      <div>
        <div className="flex flex-wrap gap-2 mb-3">
          <button type="button" className={button} onClick={() => copy(draft(l, "fr"), "French draft")}>Copy French draft</button>
          <button type="button" className={button} onClick={() => copy(draft(l, "en"), "English draft")}>Copy English draft</button>
        </div>
        <pre className="whitespace-pre-wrap break-words font-sans text-[#475569] border border-[#e2e8f0] bg-white p-4 max-h-96 overflow-y-auto">
          {draft(l, l.country === "France" ? "fr" : "en")}
        </pre>
      </div>
    </div>
  );

  return (
    <>
      <dl className="grid grid-cols-3 md:grid-cols-6 border border-[#e2e8f0] mb-3">
        <div className="p-4">
          <dt className="text-xs text-[#64748b]">All leads</dt>
          <dd className="text-2xl font-light text-[#0f172a]">{rows.length}</dd>
        </div>
        {statuses.map((s) => (
          <div key={s} className="p-4">
            <dt className="text-xs text-[#64748b]">{label(s)}</dt>
            <dd className="text-2xl font-light text-[#0f172a]">{rows.filter((l) => l.status === s).length}</dd>
          </div>
        ))}
      </dl>
      <p className="mb-6 text-sm text-[#64748b]">
        By country:{" "}
        {options("country").map((c) => `${c} ${rows.filter((l) => l.country === c).length}`).join(", ")}. Status and
        notes are saved in this browser only. Export the CSV to keep a copy.
      </p>
      {failed && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          This browser is not saving your changes. Export the CSV before you leave.
        </p>
      )}

      <div className="flex flex-wrap gap-3 mb-3">
        <input
          type="search"
          aria-label="Search leads"
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${field} w-full sm:w-64`}
        />
        <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={field}>
          <option value="">All priorities</option>
          <option value="A">A: contact first</option>
          <option value="B">B: next</option>
          <option value="C">C: check fit</option>
        </select>
        <select aria-label="Sector" value={sector} onChange={(e) => setSector(e.target.value)} className={field}>
          <option value="">All sectors</option>
          {options("sector").map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Country" value={country} onChange={(e) => setCountry(e.target.value)} className={field}>
          <option value="">All countries</option>
          {options("country").map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <button type="button" onClick={exportCsv} className="bg-[#0f172a] text-white px-4 py-2 text-sm hover:bg-[#1e293b]">
          Export CSV
        </button>
      </div>
      <p aria-live="polite" className="mb-4 text-sm text-[#64748b]">
        {shown.length} shown. {message}
      </p>

      <div className="hidden lg:block">
        <table className="w-full text-sm border border-[#e2e8f0]">
          <thead className="bg-[#f8fafc] text-left">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                  className="px-4 py-3 font-medium"
                >
                  <button
                    type="button"
                    className="text-[#475569] hover:text-[#0f172a]"
                    onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key && s.dir === 1 ? -1 : 1 }))}
                  >
                    {c.label} {sort.key === c.key ? (sort.dir === 1 ? "↑" : "↓") : ""}
                  </button>
                </th>
              ))}
              <th scope="col" className="px-4 py-3 font-medium text-[#475569]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((l) => (
              <Fragment key={l.id}>
                <tr className="border-t border-[#e2e8f0] align-top">
                  <td className="px-4 py-3 text-[#0f172a]">{l.priority}</td>
                  <td className="px-4 py-3 max-w-sm">
                    <a href={l.website} target="_blank" rel="noopener noreferrer" className="font-medium text-[#0f172a] hover:underline">
                      {l.company}
                    </a>
                    <p className="mt-1 text-[#64748b] line-clamp-2">{l.why_relevant}</p>
                  </td>
                  <td className="px-4 py-3 text-[#475569]">{l.sector}</td>
                  <td className="px-4 py-3 text-[#475569]">{l.country}</td>
                  <td className="px-4 py-3 text-[#475569] max-w-56">
                    {l.contact_name && <span className="block text-[#0f172a]">{l.contact_name}</span>}
                    {l.role && <span className="block">{l.role}</span>}
                    {l.email && <span className="block break-all">{l.email}</span>}
                    {l.email_kind === "guess" && <span className="block text-amber-800">{emailNote.guess}</span>}
                    {!l.contact_name && !l.email && "Use their contact form"}
                  </td>
                  <td className="px-4 py-3">{statusPicker(l)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {l.email && (
                        <button type="button" className={`${button} whitespace-nowrap`} onClick={() => copy(l.email, `Email for ${l.company}`)}>
                          Copy email
                        </button>
                      )}
                      {toggle(l)}
                    </div>
                  </td>
                </tr>
                {open === l.id && (
                  <tr>
                    <td colSpan={columns.length + 1}>{details(l)}</td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="lg:hidden space-y-4">
        {shown.map((l) => (
          <li key={l.id} className="border border-[#e2e8f0]">
            <div className="p-4 text-sm">
              <p className="text-xs text-[#64748b]">Priority {l.priority} · {l.sector} · {l.country}</p>
              <h2 className="mt-1 text-base font-medium text-[#0f172a]">{l.company}</h2>
              <p className="mt-1 text-[#475569]">{l.contact_name || l.email || "Use their contact form"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {statusPicker(l)}
                {l.email && (
                  <button type="button" className={button} onClick={() => copy(l.email, `Email for ${l.company}`)}>
                    Copy email
                  </button>
                )}
                {toggle(l)}
              </div>
            </div>
            {open === l.id && details(l)}
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="py-8 text-sm text-[#64748b]">No leads match these filters.</p>}
    </>
  );
}

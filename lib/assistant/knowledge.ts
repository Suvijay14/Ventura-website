import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadAdminData, openLocked } from "@/lib/admin/data";
import { fileHref } from "@/lib/admin/paths";
import type { AdminData, Lead } from "@/lib/admin/types";
import law from "./law.json";
import type { Passage } from "./types";

interface Knowledge {
  passages: Passage[];
  /** When the private notes and chat were last collected. Null if they could not be opened. */
  built: string | null;
}

let notes: { built: string; chunks: Passage[] } | null = null;

const lawPassages: Passage[] = law.passages.map((passage) => ({
  ...passage,
  kind: "law",
  date: law.version,
  href: "https://eur-lex.europa.eu/eli/reg/2024/1689",
}));

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

function counts(leads: Lead[], field: "priority" | "country" | "sector" | "status"): string {
  const totals = new Map<string, number>();
  for (const lead of leads) totals.set(lead[field], (totals.get(lead[field]) ?? 0) + 1);
  return [...totals].sort((a, b) => b[1] - a[1]).map(([name, n]) => `${name} ${n}`).join(", ");
}

/** Read from the board each time, so numbers here always match the other tabs. No contact names or addresses. */
function boardPassages(data: AdminData): Passage[] {
  const top = data.leads.filter((lead) => lead.priority === "A");
  const sectors = [...new Set(top.map((lead) => lead.sector))];
  return [
    { title: "Board: what Ventura is", text: data.overview.intro, href: "/admin" },
    ...data.overview.done.map((day) => ({ title: `Board: work done on ${day.date}`, text: list(day.items), href: "/admin" })),
    { title: "Board: still to do, open tasks and blockers", text: list(data.overview.open), href: "/admin" },
    {
      title: "Board: lead and prospect counts",
      text: [
        `${data.leads.length} companies in the leads table, updated ${data.updated}.`,
        `By priority: ${counts(data.leads, "priority")}.`,
        `By sector: ${counts(data.leads, "sector")}.`,
        `By country: ${counts(data.leads, "country")}.`,
        `By status in the board file: ${counts(data.leads, "status")}. Status changes people make on the Leads tab stay in their own browser, so they are not counted here.`,
      ].join("\n"),
      href: "/admin/leads",
    },
    ...sectors.map((sector) => ({
      title: `Board: priority A leads, ${sector}, top targets`,
      text: list(top.filter((lead) => lead.sector === sector).map((lead) => `${lead.company} (${lead.country})`)),
      href: "/admin/leads",
    })),
    {
      title: "Board: companies we reviewed",
      text: list(data.companies.map((company) => `${company.name}: ${company.level}. Based on: ${company.basis}.`)),
      href: "/admin/companies",
    },
    {
      title: "Board: audits we made",
      text: list(data.audits.map((audit) => `${audit.name}: ${audit.level}. ${audit.result}`)),
      href: "/admin/audits",
    },
    ...data.plan.map((section) => ({ title: `Board: launch plan, ${section.title}`, text: list(section.items), href: "/admin/plan" })),
    ...data.programs.map((program) => ({
      title: `Board: funding and partners, ${program.name}`,
      text: `${program.type}, ${program.region}. ${program.what} Deadline: ${program.deadline}. Fit: ${program.fit}. ${program.fit_note}`,
      href: "/admin/programs",
    })),
  ].map((passage) => ({ ...passage, kind: "board" as const }));
}

/** Public law notes in kb/, split at headings. */
async function publicNotes(): Promise<Passage[]> {
  const folder = join(process.cwd(), "kb");
  const files = (await readdir(folder)).filter((name) => name.endsWith(".md")).sort();
  const texts = await Promise.all(files.map((name) => readFile(join(folder, name), "utf8")));
  return texts.flatMap((text) => {
    const [head, ...sections] = text.split(/\n(?=## )/);
    const title = head.match(/^# (.+)/)?.[1] ?? "Notes";
    return sections.map((section): Passage => {
      const end = section.indexOf("\n");
      return { kind: "law", title: `${title}, ${section.slice(3, end)}`, text: section.slice(end).trim() };
    });
  });
}

/** Call only after the session check: opening the locked parts needs the signed-in password. */
export async function loadKnowledge(): Promise<Knowledge> {
  const [board, extra] = await Promise.all([loadAdminData(), publicNotes()]);
  if (!notes) {
    try {
      notes = JSON.parse(await openLocked(await readFile(join(process.cwd(), "lib/assistant/knowledge.enc"))));
    } catch {
      console.error("assistant: knowledge.enc is missing or does not open with this password");
    }
  }
  const locked = (notes?.chunks ?? []).map((chunk) => ({ ...chunk, href: chunk.href && fileHref(chunk.href) }));
  return {
    passages: [...(board ? boardPassages(board) : []), ...locked, ...extra, ...lawPassages],
    built: notes?.built ?? null,
  };
}

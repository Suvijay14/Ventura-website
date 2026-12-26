export type LeadStatus = "new" | "contacted" | "replied" | "qualified" | "dropped";

export interface Lead {
  id: string;
  company: string;
  country: string;
  sector: string;
  priority: "A" | "B" | "C";
  why_relevant: string;
  website: string;
  contact_name: string;
  role: string;
  email: string;
  /** site: printed on their site. hunter: published elsewhere. guess: built from a name pattern. */
  email_kind: "" | "site" | "hunter" | "guess";
  source: string;
  register: string;
  register_match: "" | "exact" | "name";
  city: string;
  staff: string;
  status: LeadStatus;
  notes: string;
  hook_fr: string;
  hook_en: string;
  origin_fr: string;
  origin_en: string;
  /** Path of our review page in the locked files, when we have written one. */
  review?: string;
}

export interface Program {
  id: string;
  name: string;
  type: "grant" | "accelerator" | "gov" | "network" | "event" | "partner";
  region: string;
  what: string;
  deadline: string;
  deadline_date: string;
  link: string;
  fit: "best" | "good" | "stretch" | "later";
  fit_note: string;
}

export interface Template {
  subject: string;
  body: string;
}

export interface Audit {
  name: string;
  level: string;
  result: string;
  /** Label and path in the locked files. */
  links: [string, string][];
  folder: string;
  repo?: string;
  note?: string;
  scan?: string[];
  hand?: string[];
  fixes?: string[];
}

export interface Company {
  name: string;
  website: string;
  basis: "Website" | "Public code";
  level: string;
  point: string;
  review: string;
  seen: string[];
  ask: string[];
  help: string[];
}

export interface Overview {
  intro: string;
  partial_note: string;
  start: { title: string; text: string; file?: string; href?: string }[];
  done: { date: string; items: string[] }[];
  open: string[];
}

export interface AdminData {
  updated: string;
  leads: Lead[];
  programs: Program[];
  templates: { fr: Template; en: Template };
  plan: { title: string; items: string[] }[];
  plan_sources: [string, string][];
  audits: Audit[];
  companies: Company[];
  overview: Overview;
  /** Path and size in bytes of every locked file. */
  files: [string, number][];
}

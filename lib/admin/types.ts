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

export interface AdminData {
  updated: string;
  leads: Lead[];
  programs: Program[];
  templates: { fr: Template; en: Template };
  plan: { title: string; items: string[] }[];
  plan_sources: [string, string][];
}

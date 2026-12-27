export type Kind = "board" | "chat" | "note" | "audit" | "change" | "law" | "news";

export interface Passage {
  kind: Kind;
  title: string;
  text: string;
  date?: string;
  /** Where to read more: a page, or an address on the web. */
  href?: string;
}

export interface Source {
  title: string;
  kind: Kind;
  date?: string;
  href?: string;
  text: string;
}

export interface TeamRequest {
  id: string;
  created: string;
  title: string;
  /** What the person typed. */
  asked: string;
  plan: string;
  done: boolean;
}

export interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

export interface ChatReply {
  /** ai: written by Claude. search: closest passages, because no AI key is set or the AI call failed. */
  mode: "ai" | "search";
  /** Holds [1], [2] marks that point into sources. */
  text: string;
  sources: Source[];
  notice?: string;
  /** Set when the message asked for work, not an answer. */
  request?: TeamRequest;
  /** False when there is nowhere to store the request yet. */
  saved?: boolean;
}

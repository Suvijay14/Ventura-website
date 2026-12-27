import type { Passage } from "./types";

const STOP = new Set(
  "a an and are as at be been but by can could did do does for from had has have how i if in into is it its me my no not of on or our please should so tell than that the their them then there these they this to up us was we were what when where which who why will with would you your about".split(" "),
);
/** The law and the people asking about it use different words. */
const SAME: Record<string, string[]> = {
  ban: ["prohibited", "article5"], banned: ["prohibited", "article5"], forbidden: ["prohibited", "article5"],
  fine: ["penalty", "article99"], fines: ["penalty", "article99"], penalty: ["fine", "article99"], penalties: ["fine", "article99"],
  deadline: ["date", "apply"], deadlines: ["date", "apply"], hiring: ["recruitment", "employment"], hr: ["hiring", "recruitment"],
  lead: ["company", "prospect"], leads: ["companies", "prospect"], prospects: ["leads"], roadmap: ["plan"],
  grants: ["funding"], money: ["funding"], transparency: ["article50"], chatbot: ["article50"],
};

function stem(word: string): string {
  if (word.length < 5) return word;
  return word.replace(/(ies|ing|ed|es|s)$/, (end) => (end === "ies" ? "y" : ""));
}

export function words(text: string): string[] {
  const plain = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // "Article 5" has to match Article 5 and not every text with a 5 in it.
    .replace(/\b(article|annex)\s+(\d+[a-z]?|[ivx]+)\b/g, "$1$2");
  return (plain.match(/[a-z0-9]+/g) ?? []).filter((word) => !STOP.has(word));
}

/** BM25 over titles and text. Titles count three times. */
export function rank(passages: Passage[], query: string, limit: number): Passage[] {
  const asked = words(query);
  const terms = new Map<string, number>();
  for (const word of asked) {
    terms.set(stem(word), 1);
    for (const other of SAME[word] ?? []) if (!terms.has(stem(other))) terms.set(stem(other), 0.6);
  }
  if (!terms.size) return [];

  const docs = passages.map((passage) => {
    const counts = new Map<string, number>();
    let length = 0;
    const add = (text: string, weight: number) => {
      for (const word of words(text)) {
        const key = stem(word);
        if (terms.has(key)) counts.set(key, (counts.get(key) ?? 0) + weight);
        length += weight;
      }
    };
    add(passage.title, 3);
    add(passage.text, 1);
    return { passage, counts, length };
  });
  const average = docs.reduce((sum, doc) => sum + doc.length, 0) / docs.length || 1;
  const found = new Map([...terms.keys()].map((term) => [term, docs.filter((doc) => doc.counts.has(term)).length]));

  return docs
    .map((doc) => {
      let score = 0;
      for (const [term, count] of doc.counts) {
        const n = found.get(term)!;
        const rarity = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
        score += terms.get(term)! * rarity * ((count * 2.2) / (count + 1.2 * (0.25 + 0.75 * (doc.length / average))));
      }
      return { passage: doc.passage, score };
    })
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((doc) => doc.passage);
}

/** Used only without an AI key. With one, Claude decides. */
export function asksForWork(message: string): boolean {
  const text = message.trim().toLowerCase().replace(/^((please|ok|okay|now|hey|hi|claude|can you|could you|i want you to|i need you to|go and|let's|lets)[\s,]+)+/, "");
  return /^(run|send|draft|write|build|create|change|update|fix|deploy|publish|email|contact|message|call|scan|audit|sweep|add|remove|delete|make|prepare|launch|research|apply|schedule|redesign|translate|start)\b/.test(text);
}

export const asksForNews = (message: string) => /\b(news|headlines?|latest|recent(ly)?|this (week|month)|announce\w*)\b/i.test(message);

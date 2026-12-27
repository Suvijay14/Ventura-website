import "server-only";
import type { Passage } from "./types";

const AI = /\b(AI|IA|artificial intelligence|intelligence artificielle)\b/;
const feeds: { name: string; url: string; keep?: RegExp }[] = [
  { name: "Google News", url: "https://news.google.com/rss/search?q=%22EU+AI+Act%22+when:14d&hl=en-GB&gl=GB&ceid=GB:en" },
  { name: "European Commission, digital", url: "https://digital-strategy.ec.europa.eu/en/rss.xml" },
  { name: "CNIL, France", url: "https://www.cnil.fr/en/rss.xml", keep: AI },
  { name: "European Data Protection Board", url: "https://www.edpb.europa.eu/feed/news_en" },
];
const PER_FEED = 8;

function field(item: string, tag: string): string {
  const raw = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, "&")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Headlines from public feeds, kept for an hour. A feed that fails is left out. */
export async function loadNews(): Promise<Passage[]> {
  const loaded = await Promise.allSettled(
    feeds.map(async ({ name, url, keep }) => {
      const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
      if (!response.ok) throw new Error(`${name}: ${response.status}`);
      const items = (await response.text()).match(/<item[\s>][\s\S]*?<\/item>/g) ?? [];
      return items
        .map((item): Passage => {
          const time = Date.parse(field(item, "pubDate"));
          const link = field(item, "link");
          return {
            kind: "news",
            title: field(item, "title").slice(0, 200),
            text: `Headline from ${name}. ${field(item, "description").slice(0, 400)}`.trim(),
            date: Number.isNaN(time) ? undefined : new Date(time).toISOString().slice(0, 10),
            href: link.startsWith("https://") ? link : undefined,
          };
        })
        .filter((item) => item.title && (!keep || keep.test(`${item.title} ${item.text}`)))
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
        .slice(0, PER_FEED);
    }),
  );
  return loaded
    .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

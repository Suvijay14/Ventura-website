import { askClaude, hasKey } from "@/lib/assistant/claude";
import { refuse, reply } from "@/lib/assistant/gate";
import { loadKnowledge } from "@/lib/assistant/knowledge";
import { loadNews } from "@/lib/assistant/news";
import { canStoreRequests, newRequest, saveRequest } from "@/lib/assistant/requests";
import { asksForNews, asksForWork, rank } from "@/lib/assistant/search";
import type { ChatReply, ChatTurn, Passage, Source } from "@/lib/assistant/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_QUESTION = 4000;
const MAX_TURNS = 8;
const PASSAGES = 12;

const toSource = ({ title, kind, date, href, text }: Passage): Source => ({
  title, kind, date, href, text: text.length > 400 ? `${text.slice(0, 400).trimEnd()}…` : text,
});

function readHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  const turns = value
    .filter((turn): turn is ChatTurn => (turn?.role === "user" || turn?.role === "assistant") && typeof turn.text === "string" && turn.text.trim() !== "")
    .slice(-MAX_TURNS)
    .map(({ role, text }) => ({ role, text: text.slice(0, MAX_QUESTION) }));
  // The API needs the first message to come from the user.
  const first = turns.findIndex((turn) => turn.role === "user");
  return first < 0 ? [] : turns.slice(first);
}

async function route(title: string, asked: string, plan: string): Promise<Pick<ChatReply, "request" | "saved">> {
  const request = newRequest(title, asked, plan);
  if (!canStoreRequests()) return { request, saved: false };
  try {
    await saveRequest(request);
    return { request, saved: true };
  } catch (error) {
    console.error("assistant: request not saved", error instanceof Error ? error.name : "unknown");
    return { request, saved: false };
  }
}

export async function POST(request: Request) {
  const refused = await refuse();
  if (refused) return refused;

  const body = (await request.json().catch(() => null)) as { message?: unknown; history?: unknown } | null;
  const question = typeof body?.message === "string" ? body.message.trim() : "";
  if (!question || question.length > MAX_QUESTION) {
    return reply({ error: `Write a message of up to ${MAX_QUESTION} characters.` }, 400);
  }
  const history = readHistory(body?.history);

  const wantsNews = asksForNews(question);
  const [{ passages }, news] = await Promise.all([loadKnowledge(), loadNews()]);
  // A follow-up such as "and in France?" only makes sense with the question before it.
  const before = history.filter((turn) => turn.role === "user").at(-1)?.text ?? "";
  const query = question.split(/\s+/).length < 6 ? `${question} ${before}` : question;
  const found = rank(passages, query, PASSAGES);
  const headlines = wantsNews ? news.slice(0, 14) : rank(news, query, 2);
  const summary = passages.filter((passage) => /^Board: (what Ventura is|still to do|lead and prospect counts)/.test(passage.title));
  const context = [...new Set([...found, ...summary, ...headlines])];

  let notice = "AI is not set up yet, so these are the closest passages, not a written answer.";
  if (hasKey()) {
    const answer = await askClaude(question, history, context);
    if (answer.type === "work") {
      return reply({
        mode: "ai", text: "", sources: found.slice(0, 4).map(toSource), ...(await route(answer.title, question, answer.plan)),
      } satisfies ChatReply);
    }
    if (answer.type === "answer") {
      return reply({ mode: "ai", text: answer.text, sources: answer.cited.map((n) => toSource(context[n])) } satisfies ChatReply);
    }
    notice = `${answer.reason} These are the closest passages instead.`;
  }

  const closest = (wantsNews && news.length ? headlines.slice(0, 8) : found.slice(0, 4)).map(toSource);
  if (asksForWork(question)) {
    const title = question.length > 80 ? `${question.slice(0, 79)}…` : question;
    return reply({ mode: "search", text: "", notice, sources: closest, ...(await route(title, question, "")) } satisfies ChatReply);
  }
  return reply({ mode: "search", text: "", notice, sources: closest } satisfies ChatReply);
}

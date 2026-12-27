"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatReply, ChatTurn, Source, TeamRequest } from "@/lib/assistant/types";

type Item = { who: "you"; text: string } | { who: "assistant"; reply: ChatReply };

const kinds: Record<Source["kind"], string> = {
  board: "Board", chat: "Ventura chat", note: "Note", audit: "Review", change: "Code changes", law: "Law", news: "News",
};
const examples = [
  "What is still to do?",
  "How many priority A leads do we have, and where?",
  "What is the plan for January?",
  "When do the high-risk rules apply?",
  "Any news on the EU AI Act?",
  "Draft a first message to Hiry",
];

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** What earlier turns looked like, sent back so follow-up questions make sense. */
function asTurn(item: Item): ChatTurn {
  if (item.who === "you") return { role: "user", text: item.text };
  const { reply } = item;
  if (reply.request) return { role: "assistant", text: `Put on the team's request list, not done: ${reply.request.title}\n${reply.request.plan}` };
  return { role: "assistant", text: reply.text.replace(/\[\d+\]/g, "") };
}

function Inline({ text, sources }: { text: string; sources: Source[] }) {
  return text.split(/(\*\*[^*]+\*\*|\[\d+\])/).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i} className="font-medium text-[#0f172a]">{part.slice(2, -2)}</strong>;
    const source = sources[Number(part.match(/^\[(\d+)\]$/)?.[1]) - 1];
    if (source) return <sup key={i} title={source.title} className="ml-0.5 text-xs text-[#64748b]">{part}</sup>;
    return part;
  });
}

function Rich({ text, sources = [] }: { text: string; sources?: Source[] }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let open = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim().replace(/^#{1,4} (.+)$/, "**$1**");
    if (!line) { open = false; continue; }
    const list = /^[-•] /.test(line);
    const last = blocks.at(-1);
    if (last && last.list === list && (open || list)) last.lines.push(list ? line.slice(2) : line);
    else blocks.push({ list, lines: [list ? line.slice(2) : line] });
    open = true;
  }
  return (
    <div className="space-y-3 text-[#334155] [overflow-wrap:anywhere]">
      {blocks.map((block, i) =>
        block.list ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5">
            {block.lines.map((line, n) => <li key={n}><Inline text={line} sources={sources} /></li>)}
          </ul>
        ) : (
          <p key={i}>
            {block.lines.map((line, n) => <span key={n}>{n > 0 && <br />}<Inline text={line} sources={sources} /></span>)}
          </p>
        ),
      )}
    </div>
  );
}

function SourceName({ source }: { source: Source }) {
  const label = <>{source.title}</>;
  return (
    <>
      {source.href ? (
        <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-[#0f172a] underline">{label}</a>
      ) : (
        <span className="text-[#0f172a]">{label}</span>
      )}{" "}
      <span className="text-[#64748b]">{kinds[source.kind]}{source.date && `, ${day(source.date)}`}</span>
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState("Copy the request");
  return (
    <button
      type="button"
      className="mt-3 border border-[#0f172a] px-4 py-2 text-sm text-[#0f172a] hover:bg-[#f8fafc]"
      onClick={() => navigator.clipboard.writeText(text).then(() => setState("Copied"), () => setState("Copy failed. Select the text instead"))}
    >
      {state}
    </button>
  );
}

function Reply({ reply }: { reply: ChatReply }) {
  const { request, sources } = reply;
  return (
    <div className="space-y-4 text-sm">
      {reply.notice && <p className="text-[#64748b]">{reply.notice}</p>}
      {request && (
        <div className="border border-amber-200 bg-amber-50 p-4">
          <p className="font-medium text-amber-900">
            {reply.saved ? "Added to the request list. Nothing has been done yet." : "This needs Claude in the Ventura chat. It has not been sent."}
          </p>
          <p className="mt-1 text-amber-900">
            {reply.saved
              ? "Nobody is told automatically. Ask Claude in the Ventura chat to work through the list."
              : "It could not be saved to the request list, so paste this into the Ventura chat."}
          </p>
          {!reply.saved && <CopyButton text={[request.asked, request.plan].filter(Boolean).join("\n\nDraft plan:\n")} />}
        </div>
      )}
      {request?.plan && (
        <div>
          <h3 className="mb-2 font-medium text-[#0f172a]">{request.title}</h3>
          <Rich text={request.plan} />
        </div>
      )}
      {reply.text && <Rich text={reply.text} sources={sources} />}
      {sources.length > 0 && reply.mode === "search" && (
        <ul className="space-y-4">
          {sources.map((source, i) => (
            <li key={i} className="border-l-2 border-[#e2e8f0] pl-4">
              <SourceName source={source} />
              <div className="mt-1"><Rich text={source.text} /></div>
            </li>
          ))}
        </ul>
      )}
      {sources.length > 0 && reply.mode === "ai" && (
        <details className="border-t border-[#e2e8f0] pt-3" open={!request}>
          <summary className="cursor-pointer text-[#64748b]">Sources</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 marker:text-[#64748b]">
            {sources.map((source, i) => <li key={i}><SourceName source={source} /></li>)}
          </ol>
        </details>
      )}
      {reply.mode === "ai" && !request && sources.length === 0 && (
        <p className="text-[#64748b]">No source was quoted for this answer, so check it before relying on it.</p>
      )}
      {!sources.length && reply.mode === "search" && <p className="text-[#334155]">Nothing in the knowledge base matches that.</p>}
    </div>
  );
}

export default function Assistant({ ready, built, boardUpdated }: { ready: boolean; built: string | null; boardUpdated: string | null }) {
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState<{ state: "loading" | "off" | "failed" | "ok"; list: TeamRequest[] }>({ state: "loading", list: [] });
  const end = useRef<HTMLDivElement>(null);

  const loadRequests = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/requests", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setRequests({ state: data.connected ? "ok" : "off", list: data.requests });
    } catch {
      setRequests({ state: "failed", list: [] });
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (items.length) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [items, busy]);

  async function ask(message: string) {
    const text = message.trim();
    if (!text || busy) return;
    const history = items.map(asTurn).filter((turn) => turn.text);
    setBusy(true);
    setError("");
    setDraft("");
    setItems((now) => [...now, { who: "you", text }]);
    try {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      if (res.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error(data?.error);
      setItems((now) => [...now, { who: "assistant", reply: data as ChatReply }]);
      if (data.saved) void loadRequests();
    } catch (problem) {
      // Give the text back so nothing has to be typed twice.
      setItems((now) => now.slice(0, -1));
      setDraft(text);
      setError((problem instanceof Error && problem.message) || "That did not go through. Try again.");
    }
    setBusy(false);
  }

  async function mark(id: string, done: boolean) {
    const change = (value: boolean) =>
      setRequests((now) => ({ ...now, list: now.list.map((r) => (r.id === id ? { ...r, done: value } : r)) }));
    change(done);
    const res = await fetch("/api/admin/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, done }),
    }).catch(() => null);
    if (!res?.ok) change(!done);
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section aria-label="Chat" className="min-w-0">
        {!ready && (
          <p className="mb-6 border border-[#e2e8f0] bg-[#f8fafc] p-4 text-sm text-[#475569]">
            AI not configured yet. Search works, but Claude cannot write answers until ANTHROPIC_API_KEY is set in Vercel.
          </p>
        )}
        <div aria-live="polite" className="space-y-6">
          {items.length === 0 && (
            <div>
              <p className="text-[#475569]">Ask about Ventura, the plan, the leads or the AI Act. Ask for work and it goes on the request list.</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {examples.map((example) => (
                  <li key={example}>
                    <button type="button" onClick={() => ask(example)} disabled={busy} className="border border-[#e2e8f0] px-3 py-2 text-left text-sm text-[#0f172a] hover:border-[#0f172a]">
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {items.map((item, i) =>
            item.who === "you" ? (
              <p key={i} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap bg-[#0f172a] px-4 py-3 text-sm text-white [overflow-wrap:anywhere]">{item.text}</p>
            ) : (
              <div key={i} className="border border-[#e2e8f0] p-5"><Reply reply={item.reply} /></div>
            ),
          )}
          {busy && <p className="text-sm text-[#64748b]">{ready ? "Reading the board and writing an answer…" : "Searching…"}</p>}
        </div>
        <div ref={end} />
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        <form
          className="mt-6 flex items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void ask(draft);
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Message</span>
            <textarea
              rows={2}
              maxLength={4000}
              value={draft}
              placeholder="Ask a question or describe a task"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void ask(draft);
                }
              }}
              className="block w-full resize-y border border-[#cbd5e1] px-4 py-3 text-base text-[#0f172a] focus:border-[#0f172a] focus:outline-none"
            />
          </label>
          <button type="submit" disabled={busy || !draft.trim()} className="bg-[#0f172a] px-6 py-3 text-sm font-medium text-white hover:bg-[#1e293b] disabled:opacity-60">
            Send
          </button>
        </form>
      </section>

      <aside className="space-y-10 text-sm">
        <section>
          <h2 className="text-lg font-medium text-[#0f172a]">Request list</h2>
          {requests.state === "loading" && <p className="mt-2 text-[#64748b]">Loading…</p>}
          {requests.state === "off" && <p className="mt-2 text-[#475569]">Not connected yet. Until a Vercel Blob store is added, requests are not kept. Copy them into the Ventura chat.</p>}
          {requests.state === "failed" && <p className="mt-2 text-red-700">The list could not be loaded. Reload the page to try again.</p>}
          {requests.state === "ok" && requests.list.length === 0 && <p className="mt-2 text-[#475569]">No requests yet.</p>}
          <ul className="mt-3 divide-y divide-[#e2e8f0]">
            {requests.list.map((request) => (
              <li key={request.id} className="flex gap-3 py-3">
                <input
                  type="checkbox"
                  aria-label={`Done: ${request.title}`}
                  checked={request.done}
                  onChange={(event) => mark(request.id, event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#0f172a]"
                />
                <details className="min-w-0">
                  <summary className={`cursor-pointer ${request.done ? "text-[#64748b] line-through" : "text-[#0f172a]"}`}>{request.title}</summary>
                  <p className="my-2 text-[#64748b]">Asked {day(request.created)}: {request.asked}</p>
                  {request.plan && <Rich text={request.plan} />}
                </details>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-medium text-[#0f172a]">What it knows</h2>
          <dl className="mt-3 space-y-3 text-[#475569]">
            <div><dt className="text-[#0f172a]">Board</dt><dd>{boardUpdated ? `Same data as the other tabs, updated ${day(boardUpdated)}` : "Could not be opened"}</dd></div>
            <div><dt className="text-[#0f172a]">Ventura chat, notes and reviews</dt><dd>{built ? `Collected ${day(built)}` : "Could not be opened"}</dd></div>
            <div><dt className="text-[#0f172a]">AI Act</dt><dd>Official text of 27 July 2026</dd></div>
            <div><dt className="text-[#0f172a]">News</dt><dd>Live headlines, refreshed every hour</dd></div>
          </dl>
        </section>
      </aside>
    </div>
  );
}

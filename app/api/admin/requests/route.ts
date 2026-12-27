import { refuse, reply } from "@/lib/assistant/gate";
import { canStoreRequests, listRequests, markRequest } from "@/lib/assistant/requests";

export const dynamic = "force-dynamic";

export async function GET() {
  const refused = await refuse();
  if (refused) return refused;
  if (!canStoreRequests()) return reply({ connected: false, requests: [] });
  try {
    return reply({ connected: true, requests: await listRequests() });
  } catch {
    return reply({ error: "The request list could not be loaded." }, 502);
  }
}

export async function PATCH(request: Request) {
  const refused = await refuse();
  if (refused) return refused;
  const body = (await request.json().catch(() => null)) as { id?: unknown; done?: unknown } | null;
  if (typeof body?.id !== "string" || typeof body.done !== "boolean") return reply({ error: "Bad request." }, 400);
  if (!canStoreRequests()) return reply({ error: "The request list is not connected." }, 503);
  try {
    return (await markRequest(body.id, body.done)) ? reply({ ok: true }) : reply({ error: "No such request." }, 404);
  } catch {
    return reply({ error: "The change was not saved." }, 502);
  }
}

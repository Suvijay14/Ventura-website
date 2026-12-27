import "server-only";
import { get, list, put } from "@vercel/blob";
import type { TeamRequest } from "./types";

/** Vercel sets one of these when a Blob store is connected to the project. */
export const canStoreRequests = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

const FOLDER = "assistant-requests/";
const ID = /^\d{13}-[0-9a-f]{8}$/;
const path = (id: string) => `${FOLDER}${id}.json`;

export function newRequest(title: string, asked: string, plan: string): TeamRequest {
  const now = new Date();
  return { id: `${now.getTime()}-${crypto.randomUUID().slice(0, 8)}`, created: now.toISOString(), title, asked, plan, done: false };
}

/** One private file per request, so two people asking at once cannot overwrite each other. */
export async function saveRequest(request: TeamRequest): Promise<void> {
  await put(path(request.id), JSON.stringify(request), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

async function readRequest(pathname: string): Promise<TeamRequest | null> {
  const found = await get(pathname, { access: "private", useCache: false });
  return found?.statusCode === 200 ? ((await new Response(found.stream).json()) as TeamRequest) : null;
}

/** Newest first, at most 50. */
export async function listRequests(): Promise<TeamRequest[]> {
  const names: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: FOLDER, cursor });
    names.push(...page.blobs.map((blob) => blob.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const found = await Promise.all(names.sort().reverse().slice(0, 50).map(readRequest));
  return found.filter((request) => request !== null);
}

export async function markRequest(id: string, done: boolean): Promise<boolean> {
  const request = ID.test(id) ? await readRequest(path(id)) : null;
  if (!request) return false;
  await saveRequest({ ...request, done });
  return true;
}

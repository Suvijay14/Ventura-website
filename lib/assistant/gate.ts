import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, sessionIsValid } from "@/lib/admin/session";

/** Middleware covers /admin pages, not /api, so each API route calls this first. Null means signed in. */
export async function refuse(): Promise<NextResponse | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return (await sessionIsValid(token)) ? null : reply({ error: "Sign in again." }, 401);
}

export const reply = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

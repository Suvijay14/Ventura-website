import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  adminPassword,
  createSession,
  passwordMatches,
} from "@/lib/admin/session";

/** Best effort: each server instance counts on its own. The long random password is the real protection. */
const failures = new Map<string, { count: number; until: number }>();
const MAX_FAILURES = 8;
const WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  if (!adminPassword()) {
    return NextResponse.json({ error: "This area is not set up yet." }, { status: 503 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const seen = failures.get(ip);
  if (seen && seen.until > now && seen.count >= MAX_FAILURES) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const input = typeof body?.password === "string" ? body.password.trim().slice(0, 200) : "";
  const token = input && (await passwordMatches(input)) ? await createSession() : null;
  if (!token) {
    if (failures.size > 5000) failures.clear();
    failures.set(ip, {
      count: seen && seen.until > now ? seen.count + 1 : 1,
      until: now + WINDOW_MS,
    });
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  failures.delete(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  return response;
}

/** Signed session for the private /admin area. Web Crypto only, so it runs in middleware too. */
export const ADMIN_COOKIE = "admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

/** Null when the password is missing or too short: the area then stays locked. */
export function adminPassword(): string | null {
  const value = process.env.ADMIN_DASHBOARD_PASSWORD?.trim();
  return value && value.length >= 20 ? value : null;
}

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function passwordMatches(input: string): Promise<boolean> {
  const password = adminPassword();
  if (!password) return false;
  // Comparing digests keeps the timing independent of the password itself.
  return sameText(await hmac(password, `login:${input}`), await hmac(password, `login:${password}`));
}

export async function createSession(): Promise<string | null> {
  const password = adminPassword();
  if (!password) return null;
  const expires = Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS;
  const body = `${expires}.${crypto.randomUUID()}`;
  return `${body}.${await hmac(password, `session:${body}`)}`;
}

export async function sessionIsValid(token: string | undefined): Promise<boolean> {
  const password = adminPassword();
  if (!password || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || !/^\d{10}$/.test(parts[0])) return false;
  const expected = await hmac(password, `session:${parts[0]}.${parts[1]}`);
  return sameText(parts[2], expected) && Number(parts[0]) > Date.now() / 1000;
}

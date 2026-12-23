"use client";

import { useState } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.assign("/admin/leads");
        return;
      }
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Sign-in failed. Try again.");
    } catch {
      setError("No connection. Try again.");
    }
    setBusy(false);
  }

  return (
    <main className="max-w-sm mx-auto px-8 py-24">
      <h1 className="text-3xl font-light text-[#0f172a] mb-8">Private area</h1>
      <form onSubmit={signIn} className="space-y-4">
        <label className="block text-sm text-[#475569]">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border border-[#e2e8f0] px-4 py-3 text-base text-[#0f172a] focus:outline-none focus:border-[#0f172a]"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-[#0f172a] text-white px-6 py-3 text-sm font-medium hover:bg-[#1e293b] disabled:opacity-60"
        >
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

// app/api/demo-requests/route.ts
// Uses the service_role key, which bypasses RLS. Only signed-in users listed in
// ADMIN_EMAILS (comma-separated) may read it; with ADMIN_EMAILS unset, nobody can.

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";
import { getStrategyRouteUser } from "@/lib/strategy-route-auth";

function isAdmin(email: string | undefined): boolean {
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(email) && admins.includes(email!.toLowerCase());
}

export async function GET(request: Request) {
  try {
    const { user } = await getStrategyRouteUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!user.email_confirmed_at || !isAdmin(user.email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("demo_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching demo requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch demo requests" },
      { status: 500 }
    );
  }
}

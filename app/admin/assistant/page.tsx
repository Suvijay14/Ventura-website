import AdminShell from "@/components/admin/AdminShell";
import Assistant from "@/components/admin/Assistant";
import { loadAdminData } from "@/lib/admin/data";
import { hasKey } from "@/lib/assistant/claude";
import { loadKnowledge } from "@/lib/assistant/knowledge";

export const dynamic = "force-dynamic";

export default async function Page() {
  // Checks the session, like every other page here.
  const board = await loadAdminData();
  const { built } = await loadKnowledge();
  return (
    <AdminShell active="/admin/assistant" title="Assistant">
      <Assistant ready={hasKey()} built={built} boardUpdated={board?.updated ?? null} />
    </AdminShell>
  );
}

import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import PlanList from "@/components/admin/PlanList";
import { loadAdminData } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await loadAdminData();
  return (
    <AdminShell active="/admin/plan" title="Launch plan" updated={data?.updated}>
      {data ? <PlanList plan={data.plan} sources={data.plan_sources} /> : <DataLocked />}
    </AdminShell>
  );
}

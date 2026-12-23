import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import LeadsTable from "@/components/admin/LeadsTable";
import { loadAdminData } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await loadAdminData();
  return (
    <AdminShell active="/admin/leads" title="Leads" updated={data?.updated}>
      {data ? <LeadsTable leads={data.leads} templates={data.templates} /> : <DataLocked />}
    </AdminShell>
  );
}

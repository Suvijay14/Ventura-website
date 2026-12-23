import AdminShell, { DataLocked } from "@/components/admin/AdminShell";
import ProgramsList from "@/components/admin/ProgramsList";
import { loadAdminData } from "@/lib/admin/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await loadAdminData();
  return (
    <AdminShell active="/admin/programs" title="Funding, support and partners" updated={data?.updated}>
      {data ? <ProgramsList programs={data.programs} /> : <DataLocked />}
    </AdminShell>
  );
}

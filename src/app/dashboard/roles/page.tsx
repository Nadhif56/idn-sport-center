import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import DashboardShell from "@/components/DashboardShell";
import RolesManager from "@/components/RolesManager";

export default async function RolesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  return (
    <DashboardShell userName={session.name} title="Manajemen Role" subtitle="Dashboard Admin">
      <RolesManager />
    </DashboardShell>
  );
}
